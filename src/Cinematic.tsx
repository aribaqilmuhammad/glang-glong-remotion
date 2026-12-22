import {Audio} from '@remotion/media';
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

// Original cinematic proof-of-concept inspired by the technique arib asked
// to dissect: walking/running characters, moving parallax backgrounds, and
// changing shot angles (wide, medium, over-shoulder, low angle, tracking,
// close-up). Story, names, dialogue, and designs are original.
const FONT = "'Noto Sans', Arial, sans-serif";
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const SUBS: readonly {from: number; to: number; text: string; hot?: string}[] = [
  {from: 8, to: 70, text: 'Petir menggelegar', hot: 'menggelegar'},
  {from: 70, to: 135, text: 'ia tetap tidur pulas', hot: 'tidur pulas'},
  {from: 140, to: 205, text: 'Panci dipukul, motor meraung', hot: 'meraung'},
  {from: 205, to: 270, text: 'semua gagal membangunkannya', hot: 'gagal'},
  {from: 275, to: 340, text: 'Bibinya mulai khawatir', hot: 'khawatir'},
  {from: 340, to: 400, text: 'bagaimana ia menjaga Sinta?', hot: 'Sinta'},
  {from: 405, to: 470, text: 'Lalu terdengar suara kecil…', hot: 'suara kecil'},
  {from: 470, to: 525, text: '“Ayah, aku takut.”', hot: 'Ayah'},
  {from: 530, to: 600, text: 'Pak Darma langsung bangun', hot: 'langsung bangun'},
  {from: 600, to: 665, text: 'dan berlari ke kamar putrinya', hot: 'berlari'},
  {from: 670, to: 745, text: 'Garis kapur itu catatan malam-malam ia berjaga', hot: 'berjaga'},
  {from: 745, to: 815, text: 'sejak istrinya pergi', hot: 'pergi'},
  {from: 820, to: 875, text: 'Dunia boleh berisik', hot: 'berisik'},
  {from: 875, to: 925, text: 'suara anaknya selalu sampai ke hatinya', hot: 'hatinya'},
];

const Subtitle: React.FC<{frame: number}> = ({frame}) => {
  const sub = SUBS.find((s) => frame >= s.from && frame < s.to);
  if (!sub) return null;
  const pop = interpolate(frame, [sub.from, sub.from + 6], [0.85, 1], clamp);
  const parts = sub.hot ? sub.text.split(sub.hot) : [sub.text];
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 210,
        left: 50,
        width: 980,
        textAlign: 'center',
        fontFamily: FONT,
        fontSize: 72,
        fontWeight: 1000,
        lineHeight: 1.15,
        color: '#ffffff',
        scale: String(pop),
        textShadow:
          '4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000, 0 7px 0 #000',
        zIndex: 30,
      }}
    >
      {parts[0]}
      {sub.hot ? <span style={{color: '#ffe600'}}>{sub.hot}</span> : null}
      {parts[1] ?? ''}
    </div>
  );
};

const Rain: React.FC<{frame: number; density?: number}> = ({frame, density = 60}) => (
  <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position: 'absolute', inset: 0, zIndex: 12}}>
    {Array.from({length: density}).map((_, i) => {
      const x = ((i * 173) % 1180) - 60;
      const y = ((i * 291 + frame * 34) % 2050) - 80;
      return (
        <line key={i} x1={x} y1={y} x2={x - 18} y2={y + 64} stroke="#a5d8ff" strokeWidth="5" strokeLinecap="round" opacity="0.75" />
      );
    })}
  </svg>
);

type PersonProps = {
  x: number;
  groundY: number;
  scale?: number;
  frame: number;
  pose: 'walk' | 'run' | 'stand' | 'sleep';
  skin: string;
  shirt: string;
  pants: string;
  hair: 'short' | 'ponytail' | 'hijab';
  hairColor: string;
  flip?: boolean;
  eyesOpen?: boolean;
};

const Person: React.FC<PersonProps> = ({
  x, groundY, scale = 1, frame, pose, skin, shirt, pants, hair, hairColor, flip = false, eyesOpen = true,
}) => {
  const speed = pose === 'run' ? 0.62 : 0.42;
  const swing = pose === 'walk' || pose === 'run' ? Math.sin(frame * speed) : 0;
  const bob = pose === 'walk' || pose === 'run' ? Math.abs(Math.cos(frame * speed)) * -14 : Math.sin(frame / 16) * 3;
  const legA = swing * (pose === 'run' ? 52 : 36);
  const armA = -swing * (pose === 'run' ? 58 : 40);
  const lean = pose === 'run' ? 10 : pose === 'walk' ? 4 : 0;

  if (pose === 'sleep') {
    const breathe = Math.sin(frame / 14) * 6;
    return (
      <div style={{position: 'absolute', left: x - 430 * scale, top: groundY - 300 * scale, width: 860 * scale, height: 300 * scale, zIndex: 8}}>
        <svg viewBox="0 0 860 300" width={860 * scale} height={300 * scale}>
          <rect x="30" y="196" width="800" height="72" rx="26" fill="#8d6e63" />
          <rect x="30" y="170" width="800" height="52" rx="24" fill="#ffe8cc" />
          <rect x="70" y="118" width="210" height="86" rx="38" fill="#dbe4ff" />
          <path d={`M250 ${150 + breathe} Q520 ${96 + breathe} 790 158 L800 226 L250 226 Z`} fill="#4dabf7" />
          <path d={`M250 ${150 + breathe} Q520 ${96 + breathe} 790 158 L792 190 Q520 ${140 + breathe} 252 186 Z`} fill="#74c0fc" />
          <circle cx="205" cy={128 + breathe * 0.4} r="92" fill={skin} />
          <path d="M118 112 C118 44 168 22 212 26 C268 31 298 70 296 118 C260 78 160 76 118 112 Z" fill={hairColor} />
          <path d="M150 132 Q172 144 194 132" fill="none" stroke="#2b2118" strokeWidth="7" strokeLinecap="round" />
          <path d="M232 132 Q252 144 272 132" fill="none" stroke="#2b2118" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="214" cy="182" rx="17" ry={10 + Math.abs(Math.sin(frame / 14)) * 7} fill="#7f1d1d" />
          <text x="300" y={86 - (frame % 60)} fontFamily={FONT} fontWeight="1000" fontSize="64" fill="#ffffff" stroke="#2b2118" strokeWidth="2" opacity={1 - (frame % 60) / 70}>Z</text>
          <text x="356" y={60 - (frame % 60) * 0.7} fontFamily={FONT} fontWeight="1000" fontSize="44" fill="#ffffff" stroke="#2b2118" strokeWidth="2" opacity={1 - (frame % 60) / 80}>z</text>
        </svg>
      </div>
    );
  }

  return (
    <div style={{position: 'absolute', left: x - 190 * scale, top: groundY - 640 * scale + bob * scale, width: 380 * scale, height: 640 * scale, zIndex: 8}}>
      <svg viewBox="0 0 380 640" width={380 * scale} height={640 * scale}>
        <g transform={flip ? 'translate(380 0) scale(-1 1)' : undefined}>
          <ellipse cx="190" cy="626" rx="104" ry="14" fill="rgba(0,0,0,0.22)" />
          <g transform={`rotate(${lean} 190 430)`}>
            {/* legs with walk/run cycle */}
            <g transform={`rotate(${legA} 168 452)`}>
              <line x1="168" y1="452" x2="160" y2="596" stroke={pants} strokeWidth="34" strokeLinecap="round" />
              <ellipse cx="150" cy="608" rx="36" ry="15" fill="#343a40" />
            </g>
            <g transform={`rotate(${-legA} 214 452)`}>
              <line x1="214" y1="452" x2="224" y2="596" stroke={pants} strokeWidth="34" strokeLinecap="round" />
              <ellipse cx="236" cy="608" rx="36" ry="15" fill="#343a40" />
            </g>
            {/* far arm */}
            <g transform={`rotate(${armA} 128 356)`}>
              <line x1="128" y1="356" x2="96" y2="482" stroke={skin} strokeWidth="27" strokeLinecap="round" />
              <circle cx="94" cy="490" r="19" fill={skin} />
            </g>
            {/* torso */}
            <path d="M118 470 L130 344 Q134 306 190 306 Q246 306 250 344 L262 470 Q190 490 118 470 Z" fill={shirt} />
            <path d="M126 392 L254 392 L258 432 L122 432 Z" fill="rgba(255,255,255,0.55)" />
            {/* near arm, opposite swing */}
            <g transform={`rotate(${-armA} 252 356)`}>
              <line x1="252" y1="356" x2="286" y2="482" stroke={skin} strokeWidth="27" strokeLinecap="round" />
              <circle cx="288" cy="490" r="19" fill={skin} />
            </g>
            {/* big chibi head */}
            {hair === 'hijab' ? (
              <>
                <path d="M190 22 C102 22 66 96 70 188 C72 268 104 330 190 330 C276 330 308 268 310 188 C314 96 278 22 190 22 Z" fill={hairColor} />
                <ellipse cx="190" cy="182" rx="88" ry="108" fill={skin} />
                <path d="M102 182 C102 98 142 62 190 62 C238 62 278 98 278 182 C278 116 238 88 190 88 C142 88 102 116 102 182 Z" fill={hairColor} />
              </>
            ) : (
              <>
                {hair === 'ponytail' ? (
                  <path d="M268 92 Q344 130 330 250 Q300 190 262 168 Z" fill={hairColor} />
                ) : null}
                <ellipse cx="84" cy="196" rx="19" ry="29" fill={skin} />
                <ellipse cx="296" cy="196" rx="19" ry="29" fill={skin} />
                <ellipse cx="190" cy="184" rx="106" ry="122" fill={skin} />
                <path d="M86 168 C82 70 132 34 190 34 C250 34 298 72 294 168 C262 104 118 104 86 168 Z" fill={hairColor} />
              </>
            )}
            {eyesOpen ? (
              <>
                <circle cx="150" cy="196" r="10" fill="#2b2118" />
                <circle cx="230" cy="196" r="10" fill="#2b2118" />
              </>
            ) : (
              <>
                <path d="M134 196 Q150 208 166 196" fill="none" stroke="#2b2118" strokeWidth="7" strokeLinecap="round" />
                <path d="M214 196 Q230 208 246 196" fill="none" stroke="#2b2118" strokeWidth="7" strokeLinecap="round" />
              </>
            )}
            <path d="M128 168 L168 162 M212 162 L252 168" stroke="#2b2118" strokeWidth="7" strokeLinecap="round" />
            <path d="M194 208 L184 234 L198 238" fill="none" stroke="#2b2118" strokeWidth="5" strokeLinecap="round" />
            <path d="M168 264 Q190 280 212 264" fill="none" stroke="#7f1d1d" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="120" cy="240" rx="18" ry="11" fill="#ffa8a8" opacity="0.75" />
            <ellipse cx="260" cy="240" rx="18" ry="11" fill="#ffa8a8" opacity="0.75" />
          </g>
        </g>
      </svg>
    </div>
  );
};

const Sfx: React.FC<{frame: number; from: number; x: number; y: number; text: string; size?: number}> = ({frame, from, x, y, text, size = 110}) => {
  const pop = interpolate(frame, [from, from + 7], [0, 1], {...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1)});
  if (frame < from) return null;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, fontFamily: FONT, fontSize: size, fontWeight: 1000,
      color: '#ffe600', rotate: '-7deg', scale: String(pop), zIndex: 20,
      textShadow: '4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000',
    }}>{text}</div>
  );
};

const SceneWideHouse: React.FC<{frame: number}> = ({frame}) => {
  const push = interpolate(frame, [0, 135], [1, 1.14], clamp);
  const flash = frame > 42 && frame < 48 ? 0.85 : frame > 96 && frame < 101 ? 0.7 : 0;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#1b2a52 0%,#364fc7 55%,#2b3a67 100%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, scale: String(push)}}>
        <svg viewBox="0 0 1080 1920" width="1080" height="1920">
          <circle cx="880" cy="230" r="76" fill="#f1f3f5" opacity="0.9" />
          <path d="M120 900 L540 560 L960 900 L880 900 L880 1420 L200 1420 L200 900 Z" fill="#8d6e63" />
          <path d="M70 920 L540 520 L1010 920 L920 920 L540 610 L160 920 Z" fill="#a61e4d" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <line key={i} x1="215" y1={980 + i * 74} x2="865" y2={980 + i * 74} stroke="#6d4c41" strokeWidth="8" />
          ))}
          <rect x="330" y="1020" width="190" height="230" rx="14" fill="#ffd43b" />
          <line x1="425" y1="1020" x2="425" y2="1250" stroke="#8d6e63" strokeWidth="12" />
          <line x1="330" y1="1135" x2="520" y2="1135" stroke="#8d6e63" strokeWidth="12" />
          <rect x="620" y="1050" width="150" height="370" rx="12" fill="#5d4037" />
          <circle cx="738" cy="1240" r="13" fill="#ffd43b" />
          <rect x="0" y="1420" width="1080" height="500" fill="#1e3a2f" />
          <path d="M430 1920 L620 1420 L760 1420 L900 1920 Z" fill="#495057" />
          {[60, 170, 920, 1010].map((x, i) => (
            <g key={i}>
              <rect x={x} y="1180" width="26" height="250" fill="#5d4037" />
              <circle cx={x + 13} cy="1120" r="92" fill="#1b4332" />
            </g>
          ))}
        </svg>
      </div>
      <Rain frame={frame} />
      <Sfx frame={frame} from={44} x={500} y={300} text="JEDERR!" size={112} />
      <div style={{position: 'absolute', inset: 0, backgroundColor: '#ffffff', opacity: flash, zIndex: 15}} />
    </AbsoluteFill>
  );
};

const RoomWall: React.FC<{chalk?: boolean}> = ({chalk = false}) => (
  <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
    <rect width="1080" height="1920" fill="#6d4c41" />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
      <line key={i} x1="0" y1={180 + i * 170} x2="1080" y2={180 + i * 170} stroke="#54382e" strokeWidth="9" />
    ))}
    <rect x="0" y="1450" width="1080" height="470" fill="#4e342e" />
    <circle cx="900" cy="330" r="150" fill="#ffd43b" opacity="0.28" />
    <circle cx="900" cy="330" r="52" fill="#ffe066" />
    <line x1="900" y1="120" x2="900" y2="278" stroke="#2b2118" strokeWidth="8" />
    {chalk ? (
      <g stroke="#f8f9fa" strokeWidth="13" strokeLinecap="round" opacity="0.92">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <line key={i} x1={300 + (i % 6) * 86} y1={520 + Math.floor(i / 6) * 190} x2={330 + (i % 6) * 86} y2={650 + Math.floor(i / 6) * 190} />
        ))}
        <line x1="270" y1="650" x2="800" y2="540" />
        <line x1="270" y1="840" x2="800" y2="730" />
      </g>
    ) : null}
  </svg>
);

const ScenePan: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <RoomWall />
    <Person x={430} groundY={1450} scale={1.34} frame={frame} pose="sleep" skin="#c68642" shirt="#0ca678" pants="#795548" hair="short" hairColor="#212529" />
    <Person x={880} groundY={1450} scale={0.92} frame={frame} pose="stand" skin="#e0ac69" shirt="#a61e4d" pants="#5f3dc4" hair="hijab" hairColor="#7048e8" flip />
    <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position: 'absolute', inset: 0, zIndex: 10}}>
      <g transform={`rotate(${Math.sin(frame * 0.9) * 18} 760 760)`}>
        <circle cx="700" cy="700" r="86" fill="#adb5bd" stroke="#495057" strokeWidth="10" />
        <line x1="768" y1="756" x2="856" y2="846" stroke="#495057" strokeWidth="26" strokeLinecap="round" />
      </g>
    </svg>
    <Sfx frame={frame} from={150} x={90} y={430} text="DOR! DOR!" size={104} />
    <Sfx frame={frame} from={212} x={560} y={300} text="BREMM!" size={104} />
  </AbsoluteFill>
);

const SceneChalk: React.FC<{frame: number}> = ({frame}) => {
  const push = interpolate(frame, [270, 400], [1, 1.16], clamp);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, scale: String(push)}}>
        <RoomWall chalk />
      </div>
      {/* over-shoulder: aunt large in foreground, back of hijab to camera */}
      <div style={{position: 'absolute', left: -170, bottom: -60, width: 620, height: 900, zIndex: 9}}>
        <svg viewBox="0 0 620 900" width="620" height="900">
          <path d="M310 30 C150 30 70 190 82 420 C90 600 150 760 310 760 C470 760 530 600 538 420 C550 190 470 30 310 30 Z" fill="#7048e8" />
          <path d="M310 30 C190 30 120 150 108 340 C170 190 450 190 512 340 C500 150 430 30 310 30 Z" fill="#845ef7" />
          <path d="M90 900 L130 700 Q310 620 490 700 L530 900 Z" fill="#a61e4d" />
        </svg>
      </div>
      <Person x={760} groundY={1490} scale={0.98} frame={frame} pose="sleep" skin="#c68642" shirt="#0ca678" pants="#795548" hair="short" hairColor="#212529" />
    </AbsoluteFill>
  );
};

const SceneLowAngle: React.FC<{frame: number}> = ({frame}) => {
  const awake = frame >= 492;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#3b2f4a'}}>
      <RoomWall />
      {/* daughter small in the doorway, background */}
      <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        <rect x="690" y="430" width="300" height="880" rx="18" fill="#2b2118" />
        <rect x="716" y="456" width="248" height="854" rx="12" fill="#ffe8cc" opacity="0.92" />
      </svg>
      <Person x={840} groundY={1310} scale={0.78} frame={frame} pose="stand" skin="#f1c27d" shirt="#ffd43b" pants="#ff8787" hair="ponytail" hairColor="#212529" flip />
      {/* father huge in low-angle foreground */}
      <Person x={390} groundY={1600} scale={1.58} frame={frame} pose="sleep" skin="#c68642" shirt="#0ca678" pants="#795548" hair="short" hairColor="#212529" />
      {awake ? <Sfx frame={frame} from={492} x={300} y={520} text="!" size={190} /> : null}
    </AbsoluteFill>
  );
};

const SceneRun: React.FC<{frame: number}> = ({frame}) => {
  const local = frame - 525;
  const bgShift = -(local * 16) % 540;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#5d4037'}}>
      <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        <rect width="1080" height="1920" fill="#6d4c41" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${bgShift + i * 540} 0)`}>
            <rect x="90" y="520" width="270" height="820" rx="16" fill="#4e342e" />
            <rect x="118" y="548" width="214" height="792" rx="10" fill="#ffe8cc" opacity="0.85" />
            <circle cx="450" cy="430" r="44" fill="#ffe066" />
            <circle cx="450" cy="430" r="110" fill="#ffd43b" opacity="0.22" />
          </g>
        ))}
        <rect x="0" y="1340" width="1080" height="580" fill="#3e2723" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={bgShift * 1.6 + i * 360} y1="1920" x2={bgShift * 1.6 + i * 360 + 190} y2="1340" stroke="#5d4037" strokeWidth="14" />
        ))}
      </svg>
      <Person x={500} groundY={1460} scale={1.12} frame={frame} pose="run" skin="#c68642" shirt="#0ca678" pants="#795548" hair="short" hairColor="#212529" />
      <Sfx frame={frame} from={545} x={650} y={560} text="SINTA!" size={96} />
    </AbsoluteFill>
  );
};

const SceneHug: React.FC<{frame: number}> = ({frame}) => {
  const push = interpolate(frame, [665, 815], [1.08, 1.22], clamp);
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: '#4a3b63'}}>
      <div style={{position: 'absolute', inset: 0, scale: String(push)}}>
        <RoomWall chalk />
        <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
          <rect x="120" y="1180" width="840" height="210" rx="36" fill="#9775fa" />
          <rect x="170" y="1100" width="300" height="130" rx="48" fill="#e5dbff" />
        </svg>
        <Person x={430} groundY={1420} scale={1.02} frame={frame} pose="stand" skin="#c68642" shirt="#0ca678" pants="#795548" hair="short" hairColor="#212529" />
        <Person x={690} groundY={1400} scale={0.82} frame={frame} pose="stand" skin="#f1c27d" shirt="#ffd43b" pants="#ff8787" hair="ponytail" hairColor="#212529" flip />
      </div>
      <div style={{position: 'absolute', top: 360, left: 0, width: 1080, textAlign: 'center', fontSize: 92, zIndex: 15}}>🤍</div>
    </AbsoluteFill>
  );
};

const SceneMorningWalk: React.FC<{frame: number}> = ({frame}) => {
  const local = frame - 815;
  const far = -(local * 3) % 720;
  const mid = -(local * 8) % 620;
  const near = -(local * 17) % 480;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: 'linear-gradient(180deg,#ffe8cc 0%,#a5d8ff 45%,#d3f9d8 100%)'}}>
      <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        <circle cx="880" cy="250" r="92" fill="#ffd43b" />
        {[0, 1, 2].map((i) => (
          <g key={`far-${i}`} transform={`translate(${far + i * 720} 0)`} opacity="0.75">
            <path d="M40 980 L300 760 L560 980 L500 980 L500 1240 L100 1240 L100 980 Z" fill="#fab005" />
            <path d="M10 990 L300 730 L590 990 L500 990 L300 800 L100 990 Z" fill="#e8590c" />
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <g key={`mid-${i}`} transform={`translate(${mid + i * 620} 0)`}>
            <rect x="240" y="1050" width="34" height="300" fill="#795548" />
            <circle cx="257" cy="980" r="128" fill="#2f9e44" />
            <circle cx="170" cy="1040" r="88" fill="#37b24d" />
            <circle cx="350" cy="1040" r="88" fill="#40c057" />
          </g>
        ))}
        <rect x="0" y="1350" width="1080" height="570" fill="#868e96" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={`near-${i}`} x={near + i * 480} y="1600" width="220" height="24" rx="12" fill="#f8f9fa" />
        ))}
      </svg>
      {/* tracking shot: they walk in place while the world moves past */}
      <Person x={420} groundY={1500} scale={1.08} frame={frame} pose="walk" skin="#c68642" shirt="#0ca678" pants="#795548" hair="short" hairColor="#212529" />
      <Person x={680} groundY={1500} scale={0.84} frame={frame} pose="walk" skin="#f1c27d" shirt="#ffd43b" pants="#ff8787" hair="ponytail" hairColor="#212529" />
    </AbsoluteFill>
  );
};

export const CinematicAyah: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{fontFamily: FONT, overflow: 'hidden', backgroundColor: '#1b2a52'}}>
      <Audio src={staticFile('audio/narasi-ayah.mp3')} from={6} />
      {frame < 135 ? <SceneWideHouse frame={frame} /> : null}
      {frame >= 135 && frame < 270 ? <ScenePan frame={frame} /> : null}
      {frame >= 270 && frame < 400 ? <SceneChalk frame={frame} /> : null}
      {frame >= 400 && frame < 525 ? <SceneLowAngle frame={frame} /> : null}
      {frame >= 525 && frame < 665 ? <SceneRun frame={frame} /> : null}
      {frame >= 665 && frame < 815 ? <SceneHug frame={frame} /> : null}
      {frame >= 815 ? <SceneMorningWalk frame={frame} /> : null}
      <Subtitle frame={frame} />
      <div style={{
        position: 'absolute', top: 48, right: 48, width: 112, height: 112, borderRadius: '50%',
        backgroundColor: '#e8590c', border: '5px solid #2b2118', color: '#fff', display: 'flex',
        alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 29,
        fontWeight: 1000, lineHeight: 1.05, zIndex: 40,
      }}>
        GLANG<br />GLONG
      </div>
    </AbsoluteFill>
  );
};
