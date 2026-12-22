import {Audio} from '@remotion/media';
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type GlangGlongProps = {
  readonly title: string;
};

type SpeakerId = 'lastri' | 'dedi' | 'yuni';

type Line = {
  readonly speaker: SpeakerId;
  readonly name: string;
  readonly text: string;
  readonly chip: string;
  readonly audio: string;
  readonly from: number;
  readonly durationInFrames: number;
  readonly color: string;
};

// Timing follows the measured voiceover files in public/audio (30 fps),
// with a short gap between lines and an outro at the end.
export const LINES: readonly Line[] = [
  {
    speaker: 'lastri',
    name: 'BU LASTRI',
    text: 'Bang Dedi! Prediksi semalam meleset lagi, satu gang ikut deg-degan!',
    chip: 'MELESET LAGI!',
    audio: 'audio/line1-lastri.mp3',
    from: 15,
    durationInFrames: 115,
    color: '#d6336c',
  },
  {
    speaker: 'dedi',
    name: 'BANG DEDI',
    text: 'Sabar, Bu. Bola itu bundar, kangkung saja sampai ikut tegang.',
    chip: 'KANGKUNG TEGANG',
    audio: 'audio/line2-dedi.mp3',
    from: 140,
    durationInFrames: 124,
    color: '#e8590c',
  },
  {
    speaker: 'yuni',
    name: 'BU YUNI',
    text: 'Makanya jangan sok jadi pakar, Bang. Jual sayur dulu yang benar!',
    chip: 'JUAL SAYUR DULU!',
    audio: 'audio/line3-yuni.mp3',
    from: 275,
    durationInFrames: 103,
    color: '#2b8a3e',
  },
  {
    speaker: 'dedi',
    name: 'BANG DEDI',
    text: 'Siap, Bu. Pertandingan berikutnya saya tebus. Skor kalian berapa?',
    chip: 'SKOR KALIAN?',
    audio: 'audio/line4-dedi.mp3',
    from: 388,
    durationInFrames: 109,
    color: '#e8590c',
  },
];

const FONT = "'Noto Sans', Arial, sans-serif";

const clamp = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;

type CharacterProps = {
  readonly x: number;
  readonly y: number;
  readonly active: boolean;
  readonly frame: number;
  readonly fps: number;
  readonly activeSince: number;
  readonly skin: string;
  readonly shirt: string;
  readonly headCover: string;
  readonly kind: 'hijab' | 'cap';
  readonly flip?: boolean;
};

const Character: React.FC<CharacterProps> = ({
  x,
  y,
  active,
  frame,
  fps,
  activeSince,
  skin,
  shirt,
  headCover,
  kind,
  flip = false,
}) => {
  const pop = active
    ? spring({
        frame: frame - activeSince,
        fps,
        config: {damping: 14, stiffness: 160, mass: 0.7},
      })
    : 0;
  const scale = 1 + pop * 0.07;
  const bob = Math.sin(frame / 9 + x) * (active ? 7 : 3);
  const mouth = active ? 5 + Math.abs(Math.sin(frame * 0.85)) * 15 : 4;
  const blink = frame % 96 < 4 ? 1.5 : 8;
  const armAngle = active ? Math.sin(frame / 5) * 16 - 38 : 62;

  return (
    <div
      style={{
        position: 'absolute',
        left: x - 190,
        top: y + bob,
        width: 380,
        height: 560,
        scale: String(scale),
        translate: '0px 0px',
        zIndex: active ? 6 : 4,
        filter: active
          ? 'drop-shadow(0 18px 22px rgba(0,0,0,0.28))'
          : 'drop-shadow(0 10px 14px rgba(0,0,0,0.18))',
      }}
    >
      <svg viewBox="0 0 380 560" width="380" height="560">
        <g transform={flip ? 'translate(380 0) scale(-1 1)' : undefined}>
          {/* raised arm */}
          <g transform={`rotate(${armAngle} 292 330)`}>
            <line
              x1="292"
              y1="330"
              x2="348"
              y2="238"
              stroke={shirt}
              strokeWidth="46"
              strokeLinecap="round"
            />
            <circle cx="350" cy="232" r="25" fill={skin} />
          </g>
          {/* resting arm */}
          <line
            x1="88"
            y1="330"
            x2="42"
            y2="438"
            stroke={shirt}
            strokeWidth="46"
            strokeLinecap="round"
          />
          <circle cx="40" cy="446" r="24" fill={skin} />
          {/* body */}
          <path
            d="M70 560 L82 360 Q86 292 190 292 Q294 292 298 360 L310 560 Z"
            fill={shirt}
          />
          <path
            d="M82 430 Q190 472 298 430 L304 560 L76 560 Z"
            fill="rgba(255,255,255,0.16)"
          />
          {/* neck and face */}
          <rect x="164" y="238" width="52" height="72" rx="22" fill={skin} />
          {kind === 'hijab' ? (
            <>
              <path
                d="M190 34 C96 34 58 112 62 206 C64 282 104 338 190 338 C276 338 316 282 318 206 C322 112 284 34 190 34 Z"
                fill={headCover}
              />
              <ellipse cx="190" cy="178" rx="86" ry="104" fill={skin} />
              <path
                d="M104 178 C104 96 142 62 190 62 C238 62 276 96 276 178 C276 118 238 92 190 92 C142 92 104 118 104 178 Z"
                fill={headCover}
              />
            </>
          ) : (
            <>
              <ellipse cx="190" cy="178" rx="92" ry="108" fill={skin} />
              <path
                d="M98 150 C98 74 140 40 190 40 C240 40 282 74 282 150 L98 150 Z"
                fill={headCover}
              />
              <ellipse cx="190" cy="152" rx="122" ry="24" fill={headCover} />
              <circle cx="190" cy="52" r="17" fill="#ffd43b" />
            </>
          )}
          {/* face */}
          <ellipse cx="152" cy="178" rx="10" ry={blink} fill="#263238" />
          <ellipse cx="228" cy="178" rx="10" ry={blink} fill="#263238" />
          <path
            d="M132 150 Q152 140 172 150"
            fill="none"
            stroke="#263238"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M208 150 Q228 140 248 150"
            fill="none"
            stroke="#263238"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <ellipse cx="128" cy="216" rx="20" ry="12" fill="#ffa8a8" opacity="0.75" />
          <ellipse cx="252" cy="216" rx="20" ry="12" fill="#ffa8a8" opacity="0.75" />
          {active ? (
            <>
              <ellipse cx="190" cy="232" rx="24" ry={mouth} fill="#7f1d1d" />
              <ellipse cx="190" cy={232 + mouth * 0.45} rx="14" ry={mouth * 0.4} fill="#ff8787" />
            </>
          ) : (
            <path
              d="M164 226 Q190 248 216 226"
              fill="none"
              stroke="#7f1d1d"
              strokeWidth="8"
              strokeLinecap="round"
            />
          )}
        </g>
      </svg>
    </div>
  );
};

const NameTag: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly color: string;
  readonly active: boolean;
}> = ({x, y, label, color, active}) => (
  <div
    style={{
      position: 'absolute',
      left: x - 150,
      top: y,
      width: 300,
      textAlign: 'center',
      zIndex: 9,
    }}
  >
    <span
      style={{
        display: 'inline-block',
        padding: '12px 26px',
        borderRadius: 999,
        backgroundColor: active ? color : 'rgba(255,255,255,0.92)',
        color: active ? '#ffffff' : '#263238',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 31,
        whiteSpace: 'nowrap',
        letterSpacing: 1,
        boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
      }}
    >
      {label}
    </span>
  </div>
);

const Cart: React.FC<{readonly frame: number}> = ({frame}) => {
  const bob = Math.sin(frame / 11) * 4;
  const veg = (i: number) => Math.sin(frame / 6 + i * 1.7) * 6;
  return (
    <div
      style={{
        position: 'absolute',
        left: 540 - 330,
        top: 1110 + bob,
        width: 660,
        height: 640,
        zIndex: 5,
      }}
    >
      <svg viewBox="0 0 660 640" width="660" height="640">
        {/* umbrella */}
        <line x1="330" y1="70" x2="330" y2="360" stroke="#795548" strokeWidth="16" />
        <path
          d="M20 190 Q95 52 190 118 Q250 34 330 104 Q410 34 470 118 Q565 52 640 190 Q565 150 500 190 Q430 148 330 190 Q230 148 160 190 Q95 150 20 190 Z"
          fill="#e8590c"
        />
        <path
          d="M190 118 Q250 34 330 104 L330 190 Q230 148 160 190 Q95 150 20 190 Q95 52 190 118 Z"
          fill="#f08c00"
          opacity="0.75"
        />
        {/* vegetables */}
        <g>
          <circle cx="150" cy={330 + veg(0)} r="52" fill="#37b24d" />
          <circle cx="230" cy={312 + veg(1)} r="58" fill="#2f9e44" />
          <circle cx="330" cy={326 + veg(2)} r="54" fill="#94d82d" />
          <circle cx="430" cy={312 + veg(3)} r="58" fill="#e03131" />
          <circle cx="512" cy={330 + veg(4)} r="52" fill="#f76707" />
          <path d="M205 272 q25 -44 58 -34 q-12 42 -58 34" fill="#40c057" />
          <path d="M405 268 q28 -40 58 -28 q-16 40 -58 28" fill="#40c057" />
        </g>
        {/* cart body */}
        <rect x="70" y="350" width="520" height="190" rx="26" fill="#8d6e63" />
        <rect x="70" y="350" width="520" height="44" rx="22" fill="#6d4c41" />
        <rect x="150" y="424" width="360" height="82" rx="20" fill="#fff3bf" />
        <text
          x="330"
          y="480"
          textAnchor="middle"
          fontFamily={FONT}
          fontWeight="900"
          fontSize="46"
          fill="#5d4037"
        >
          SAYUR SEGAR
        </text>
        <line x1="150" y1="540" x2="120" y2="600" stroke="#5d4037" strokeWidth="18" strokeLinecap="round" />
        <line x1="510" y1="540" x2="540" y2="600" stroke="#5d4037" strokeWidth="18" strokeLinecap="round" />
        <circle cx="150" cy="592" r="42" fill="#263238" />
        <circle cx="150" cy="592" r="17" fill="#eceff1" />
        <circle cx="510" cy="592" r="42" fill="#263238" />
        <circle cx="510" cy="592" r="17" fill="#eceff1" />
      </svg>
    </div>
  );
};

const Background: React.FC<{readonly frame: number}> = ({frame}) => {
  const cloud = (offset: number, speed: number) =>
    ((frame * speed + offset) % 1400) - 260;
  return (
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #ffe8cc 0%, #c5f6fa 42%, #e6fcf5 68%, #d3f9d8 100%)',
      }}
    >
      <svg viewBox="0 0 1080 1920" width="1080" height="1920">
        <g transform={`rotate(${frame * 0.25} 905 250)`} opacity="0.55">
          {Array.from({length: 12}).map((_, i) => (
            <line
              key={i}
              x1="905"
              y1="118"
              x2="905"
              y2="62"
              stroke="#ffd43b"
              strokeWidth="14"
              strokeLinecap="round"
              transform={`rotate(${i * 30} 905 250)`}
            />
          ))}
        </g>
        <circle cx="905" cy="250" r="88" fill="#ffd43b" />
        <circle cx="905" cy="250" r="70" fill="#ffe066" />
        {[
          {x: cloud(80, 0.7), y: 300, s: 1},
          {x: cloud(760, 0.45), y: 470, s: 0.75},
          {x: cloud(420, 0.55), y: 150, s: 0.6},
        ].map((c, i) => (
          <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`} fill="#ffffff" opacity="0.92">
            <ellipse cx="0" cy="0" rx="105" ry="46" />
            <ellipse cx="72" cy="-24" rx="78" ry="52" />
            <ellipse cx="-76" cy="-14" rx="70" ry="42" />
          </g>
        ))}
        {/* houses */}
        <g opacity="0.95">
          <rect x="-30" y="900" width="300" height="360" fill="#ffd8a8" />
          <path d="M-55 905 L120 770 L295 905 Z" fill="#c2255c" />
          <rect x="72" y="1010" width="92" height="150" rx="10" fill="#795548" />
          <rect x="810" y="880" width="310" height="380" fill="#a5d8ff" />
          <path d="M785 885 L965 745 L1145 885 Z" fill="#1971c2" />
          <rect x="918" y="1000" width="92" height="160" rx="10" fill="#5d4037" />
          <rect x="330" y="960" width="420" height="300" fill="#ffec99" opacity="0.55" />
        </g>
        {/* ground and road */}
        <rect x="0" y="1250" width="1080" height="670" fill="#8ce99a" />
        <path d="M0 1560 L1080 1480 L1080 1920 L0 1920 Z" fill="#868e96" />
        <path d="M0 1725 L1080 1645" stroke="#f8f9fa" strokeWidth="18" strokeDasharray="90 70" />
      </svg>
    </AbsoluteFill>
  );
};

export const GlangGlong: React.FC<GlangGlongProps> = ({title}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const line =
    LINES.find((l) => frame >= l.from && frame < l.from + l.durationInFrames) ??
    LINES[LINES.length - 1];
  const activeSpeaker = frame >= 500 ? null : line.speaker;
  const bubblePop = spring({
    frame: frame - line.from,
    fps,
    config: {damping: 15, stiffness: 170, mass: 0.7},
  });
  const outro = interpolate(frame, [498, 520], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const titleIn = interpolate(frame, [0, 18], [0, 1], clamp);

  return (
    <AbsoluteFill style={{fontFamily: FONT, overflow: 'hidden'}}>
      <Background frame={frame} />

      {LINES.map((l) => (
        <Audio
          key={l.audio}
          src={staticFile(l.audio)}
          from={l.from}
          durationInFrames={l.durationInFrames + 12}
        />
      ))}

      {/* header */}
      <Interactive.Div
        name="Header"
        style={{
          position: 'absolute',
          top: 86,
          left: 0,
          width: 1080,
          textAlign: 'center',
          opacity: titleIn,
          translate: `0px ${interpolate(titleIn, [0, 1], [-36, 0])}px`,
          zIndex: 10,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '18px 46px 14px',
            borderRadius: 999,
            backgroundColor: '#212529',
            color: '#ffd43b',
            fontSize: 76,
            fontWeight: 1000,
            letterSpacing: 3,
            boxShadow: '0 14px 30px rgba(0,0,0,0.25)',
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 16,
            color: '#343a40',
            fontSize: 36,
            fontWeight: 900,
            letterSpacing: 5,
          }}
        >
          GOSIP BOLA DI TUKANG SAYUR
        </div>
      </Interactive.Div>

      {/* speech bubble */}
      <Interactive.Div
        name="Speech bubble"
        style={{
          position: 'absolute',
          top: 330,
          left: 90,
          width: 900,
          minHeight: 250,
          padding: '34px 44px 40px',
          borderRadius: 52,
          backgroundColor: 'rgba(255,255,255,0.97)',
          boxShadow: '0 24px 48px rgba(0,0,0,0.22)',
          opacity: 1 - outro,
          scale: String(0.92 + bubblePop * 0.08),
          translate: `0px ${interpolate(bubblePop, [0, 1], [34, 0])}px`,
          zIndex: 8,
          boxSizing: 'border-box',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 18}}>
          <span
            style={{
              padding: '9px 22px',
              borderRadius: 999,
              backgroundColor: line.color,
              color: '#fff',
              fontSize: 32,
              fontWeight: 1000,
              letterSpacing: 1,
            }}
          >
            {line.name}
          </span>
          <span
            style={{
              padding: '9px 20px',
              borderRadius: 999,
              backgroundColor: '#fff3bf',
              color: '#e67700',
              fontSize: 30,
              fontWeight: 1000,
            }}
          >
            {line.chip}
          </span>
        </div>
        <div
          style={{
            color: '#212529',
            fontSize: 57,
            lineHeight: 1.22,
            fontWeight: 850,
          }}
        >
          {line.text}
        </div>
      </Interactive.Div>

      {/* cast: Bang Dedi behind the cart, the ibu-ibu in front */}
      <Character
        x={540}
        y={760}
        active={activeSpeaker === 'dedi'}
        frame={frame}
        fps={fps}
        activeSince={line.from}
        skin="#c68642"
        shirt="#0ca678"
        headCover="#795548"
        kind="cap"
      />
      <Cart frame={frame} />
      <Character
        x={205}
        y={1210}
        active={activeSpeaker === 'lastri'}
        frame={frame}
        fps={fps}
        activeSince={line.from}
        skin="#e0ac69"
        shirt="#d6336c"
        headCover="#a61e4d"
        kind="hijab"
      />
      <Character
        x={875}
        y={1210}
        active={activeSpeaker === 'yuni'}
        frame={frame}
        fps={fps}
        activeSince={line.from}
        skin="#f1c27d"
        shirt="#2b8a3e"
        headCover="#1e6b30"
        kind="hijab"
        flip
      />
      <NameTag x={205} y={1732} label="BU LASTRI" color="#d6336c" active={activeSpeaker === 'lastri'} />
      <NameTag x={875} y={1732} label="BU YUNI" color="#2b8a3e" active={activeSpeaker === 'yuni'} />
      <NameTag x={540} y={1796} label="BANG DEDI" color="#e8590c" active={activeSpeaker === 'dedi'} />

      {/* outro */}
      <Interactive.Div
        name="Outro question"
        style={{
          position: 'absolute',
          top: 360,
          left: 80,
          width: 920,
          padding: '52px 40px',
          borderRadius: 56,
          backgroundColor: 'rgba(33,37,41,0.94)',
          color: '#ffffff',
          textAlign: 'center',
          opacity: outro,
          scale: String(0.9 + outro * 0.1),
          translate: `0px ${interpolate(outro, [0, 1], [50, 0])}px`,
          zIndex: 11,
          boxSizing: 'border-box',
          boxShadow: '0 28px 56px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{fontSize: 44, fontWeight: 900, letterSpacing: 4, color: '#ffd43b'}}>
          MENURUT KALIAN
        </div>
        <div style={{fontSize: 92, lineHeight: 1.08, fontWeight: 1000, marginTop: 18}}>
          SKORNYA
          <br />
          BERAPA?
        </div>
        <div style={{fontSize: 40, fontWeight: 800, marginTop: 24, color: '#ced4da'}}>
          Tulis di komentar, jangan cuma ikut gosip!
        </div>
      </Interactive.Div>

      {/* progress bar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          height: 12,
          width: `${(frame / durationInFrames) * 100}%`,
          backgroundColor: '#ffd43b',
          zIndex: 12,
        }}
      />
    </AbsoluteFill>
  );
};
