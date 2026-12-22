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
const OUTLINE = '#2b2118';

const clamp = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;

// Visual style (v2, after dissecting the @golhiburan reference arib sent):
// flat 2D cut-out puppets, oversized heads (about 2/5 of body height),
// stick arms and legs, thin dark outlines, deadpan minimal faces, one flat
// stage background, white speech bubble near the speaker, and big yellow
// subtitles with a thick black outline in the empty lower area.
type CharacterProps = {
  readonly x: number;
  readonly groundY: number;
  readonly active: boolean;
  readonly frame: number;
  readonly enterFrom: number;
  readonly skin: string;
  readonly shirt: string;
  readonly headCover: string;
  readonly kind: 'hijab' | 'cap';
  readonly flip?: boolean;
  readonly glasses?: boolean;
};

const Character: React.FC<CharacterProps> = ({
  x,
  groundY,
  active,
  frame,
  enterFrom,
  skin,
  shirt,
  headCover,
  kind,
  flip = false,
  glasses = false,
}) => {
  // Puppet-style entrance: slide in from the side, then stay on stage.
  const enter = interpolate(frame, [0, 24], [enterFrom, 0], {
    ...clamp,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  // Limited animation: movements step every few frames instead of gliding.
  const step = Math.floor(frame / 4);
  const bob = active ? Math.abs(Math.sin(step * 0.9)) * -10 : Math.sin(step * 0.5 + x) * 3;
  const headTilt = active ? Math.sin(step * 0.8) * 5 : Math.sin(step * 0.3 + x) * 2;
  const armSwing = active ? Math.sin(step * 1.1) * 26 - 30 : 8;
  const mouthOpen = active ? (step % 2 === 0 ? 16 : 5) : 0;
  const blink = frame % 110 < 5;

  return (
    <div
      style={{
        position: 'absolute',
        left: x - 180 + enter,
        top: groundY - 660 + bob,
        width: 360,
        height: 660,
        zIndex: kind === 'cap' ? 4 : 6,
      }}
    >
      <svg viewBox="0 0 360 660" width="360" height="660">
        <g transform={flip ? 'translate(360 0) scale(-1 1)' : undefined}>
          {/* ground shadow */}
          <ellipse cx="180" cy="648" rx="105" ry="14" fill="rgba(0,0,0,0.18)" />
          {/* stick legs */}
          <line x1="150" y1="520" x2="138" y2="632" stroke={skin} strokeWidth="17" strokeLinecap="round" />
          <line x1="212" y1="520" x2="226" y2="632" stroke={skin} strokeWidth="17" strokeLinecap="round" />
          <ellipse cx="130" cy="640" rx="34" ry="13" fill="#343a40" stroke={OUTLINE} strokeWidth="4" />
          <ellipse cx="234" cy="640" rx="34" ry="13" fill="#343a40" stroke={OUTLINE} strokeWidth="4" />
          {/* resting stick arm */}
          <line x1="112" y1="392" x2="58" y2="500" stroke={skin} strokeWidth="16" strokeLinecap="round" />
          <circle cx="56" cy="506" r="15" fill={skin} stroke={OUTLINE} strokeWidth="4" />
          {/* waving stick arm, pivoting stiffly from the shoulder */}
          <g transform={`rotate(${armSwing} 248 392)`}>
            <line x1="248" y1="392" x2="308" y2="486" stroke={skin} strokeWidth="16" strokeLinecap="round" />
            <circle cx="312" cy="492" r="15" fill={skin} stroke={OUTLINE} strokeWidth="4" />
          </g>
          {/* short body: daster for the ibu-ibu, shirt and shorts for Bang Dedi */}
          {kind === 'hijab' ? (
            <>
              <path
                d="M104 540 L118 372 Q122 330 180 330 Q238 330 242 372 L256 540 Q180 562 104 540 Z"
                fill={shirt}
                stroke={OUTLINE}
                strokeWidth="5"
              />
              {[
                [150, 410],
                [205, 445],
                [158, 490],
                [218, 395],
                [185, 520],
              ].map(([cx, cy], i) => (
                <circle key={i} cx={cx} cy={cy} r="11" fill="rgba(255,255,255,0.5)" />
              ))}
              <path d="M118 372 L84 430 L122 448 L132 396 Z" fill={shirt} stroke={OUTLINE} strokeWidth="5" />
              <path d="M242 372 L276 430 L238 448 L228 396 Z" fill={shirt} stroke={OUTLINE} strokeWidth="5" />
            </>
          ) : (
            <>
              <path
                d="M112 470 L120 366 Q124 330 180 330 Q236 330 240 366 L248 470 Z"
                fill={shirt}
                stroke={OUTLINE}
                strokeWidth="5"
              />
              <path d="M120 366 L86 424 L124 442 L132 392 Z" fill={shirt} stroke={OUTLINE} strokeWidth="5" />
              <path d="M240 366 L274 424 L236 442 L228 392 Z" fill={shirt} stroke={OUTLINE} strokeWidth="5" />
              <path
                d="M112 470 L248 470 L242 540 L196 540 L180 492 L164 540 L118 540 Z"
                fill="#495057"
                stroke={OUTLINE}
                strokeWidth="5"
              />
            </>
          )}
          {/* oversized head, no visible neck */}
          <g transform={`rotate(${headTilt} 180 330)`}>
            {kind === 'hijab' ? (
              <>
                <path
                  d="M180 18 C84 18 44 96 48 196 C50 282 82 352 180 352 C278 352 310 282 312 196 C316 96 276 18 180 18 Z"
                  fill={headCover}
                  stroke={OUTLINE}
                  strokeWidth="5"
                />
                <ellipse cx="180" cy="188" rx="94" ry="118" fill={skin} stroke={OUTLINE} strokeWidth="5" />
                <path
                  d="M86 188 C86 96 128 58 180 58 C232 58 274 96 274 188 C274 116 232 86 180 86 C128 86 86 116 86 188 Z"
                  fill={headCover}
                />
              </>
            ) : (
              <>
                <ellipse cx="72" cy="200" rx="20" ry="30" fill={skin} stroke={OUTLINE} strokeWidth="5" />
                <ellipse cx="288" cy="200" rx="20" ry="30" fill={skin} stroke={OUTLINE} strokeWidth="5" />
                <ellipse cx="180" cy="188" rx="108" ry="126" fill={skin} stroke={OUTLINE} strokeWidth="5" />
                <path
                  d="M72 158 C72 66 120 30 180 30 C240 30 288 66 288 158 L72 158 Z"
                  fill={headCover}
                  stroke={OUTLINE}
                  strokeWidth="5"
                />
                <ellipse cx="180" cy="160" rx="138" ry="24" fill={headCover} stroke={OUTLINE} strokeWidth="5" />
                <circle cx="180" cy="40" r="15" fill="#ffd43b" stroke={OUTLINE} strokeWidth="4" />
              </>
            )}
            {/* deadpan minimal face */}
            <path d="M118 168 L156 162" stroke={OUTLINE} strokeWidth="7" strokeLinecap="round" />
            <path d="M204 162 L242 168" stroke={OUTLINE} strokeWidth="7" strokeLinecap="round" />
            {blink ? (
              <>
                <path d="M124 196 L150 196" stroke={OUTLINE} strokeWidth="6" strokeLinecap="round" />
                <path d="M210 196 L236 196" stroke={OUTLINE} strokeWidth="6" strokeLinecap="round" />
              </>
            ) : (
              <>
                <ellipse cx="137" cy="196" rx="15" ry="19" fill="#ffffff" stroke={OUTLINE} strokeWidth="4" />
                <ellipse cx="223" cy="196" rx="15" ry="19" fill="#ffffff" stroke={OUTLINE} strokeWidth="4" />
                <circle cx={active ? 141 : 137} cy="200" r="6" fill={OUTLINE} />
                <circle cx={active ? 227 : 223} cy="200" r="6" fill={OUTLINE} />
              </>
            )}
            {glasses ? (
              <g fill="none" stroke={OUTLINE} strokeWidth="6">
                <circle cx="137" cy="196" r="34" />
                <circle cx="223" cy="196" r="34" />
                <path d="M171 196 L189 196" />
              </g>
            ) : null}
            <path d="M184 210 L172 238 L188 242" fill="none" stroke={OUTLINE} strokeWidth="5" strokeLinecap="round" />
            {active ? (
              <ellipse cx="180" cy="272" rx="17" ry={mouthOpen} fill="#7f1d1d" stroke={OUTLINE} strokeWidth="4" />
            ) : (
              <path d="M162 272 L198 272" stroke={OUTLINE} strokeWidth="6" strokeLinecap="round" />
            )}
            <ellipse cx="112" cy="246" rx="17" ry="10" fill="#ffa8a8" opacity="0.8" />
            <ellipse cx="248" cy="246" rx="17" ry="10" fill="#ffa8a8" opacity="0.8" />
          </g>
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
        padding: '8px 24px',
        borderRadius: 999,
        backgroundColor: active ? color : 'rgba(255,255,255,0.92)',
        color: active ? '#ffffff' : '#263238',
        border: `4px solid ${OUTLINE}`,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 29,
        whiteSpace: 'nowrap',
        letterSpacing: 1,
      }}
    >
      {label}
    </span>
  </div>
);

const Cart: React.FC = () => (
  <div
    style={{
      position: 'absolute',
      left: 540 - 300,
      top: 930,
      width: 600,
      height: 470,
      zIndex: 5,
    }}
  >
    <svg viewBox="0 0 600 470" width="600" height="470">
      <line x1="300" y1="60" x2="300" y2="300" stroke="#795548" strokeWidth="14" />
      <path
        d="M10 160 Q80 36 170 96 Q225 22 300 86 Q375 22 430 96 Q520 36 590 160 Q520 124 460 160 Q390 120 300 160 Q210 120 140 160 Q80 124 10 160 Z"
        fill="#e8590c"
        stroke={OUTLINE}
        strokeWidth="5"
      />
      <g stroke={OUTLINE} strokeWidth="4">
        <circle cx="140" cy="282" r="46" fill="#37b24d" />
        <circle cx="218" cy="266" r="52" fill="#2f9e44" />
        <circle cx="300" cy="280" r="48" fill="#94d82d" />
        <circle cx="384" cy="266" r="52" fill="#e03131" />
        <circle cx="462" cy="282" r="46" fill="#f76707" />
      </g>
      <rect x="60" y="300" width="480" height="118" rx="18" fill="#8d6e63" stroke={OUTLINE} strokeWidth="5" />
      <rect x="60" y="300" width="480" height="34" rx="16" fill="#6d4c41" />
      <rect x="150" y="346" width="300" height="56" rx="14" fill="#fff3bf" stroke={OUTLINE} strokeWidth="4" />
      <text
        x="300"
        y="386"
        textAnchor="middle"
        fontFamily={FONT}
        fontWeight="900"
        fontSize="38"
        fill="#5d4037"
      >
        SAYUR SEGAR
      </text>
      <circle cx="140" cy="440" r="30" fill="#263238" stroke={OUTLINE} strokeWidth="4" />
      <circle cx="460" cy="440" r="30" fill="#263238" stroke={OUTLINE} strokeWidth="4" />
    </svg>
  </div>
);

const Background: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#a5d8ff'}}>
    <svg viewBox="0 0 1080 1920" width="1080" height="1920">
      <circle cx="130" cy="360" r="62" fill="#ffd43b" stroke={OUTLINE} strokeWidth="5" />
      <g fill="#ffffff" stroke={OUTLINE} strokeWidth="4">
        <ellipse cx="760" cy="170" rx="120" ry="44" />
        <ellipse cx="840" cy="140" rx="86" ry="50" />
        <ellipse cx="330" cy="300" rx="96" ry="38" />
      </g>
      {/* flat kampung houses, one stage background */}
      <g stroke={OUTLINE} strokeWidth="5">
        <rect x="-20" y="620" width="330" height="430" fill="#ffd8a8" />
        <path d="M-45 625 L145 490 L335 625 Z" fill="#c2255c" />
        <rect x="95" y="760" width="100" height="170" fill="#795548" />
        <rect x="770" y="600" width="340" height="450" fill="#d0ebff" />
        <path d="M745 605 L940 465 L1135 605 Z" fill="#1971c2" />
        <rect x="890" y="750" width="100" height="180" fill="#5d4037" />
        <rect x="350" y="680" width="380" height="370" fill="#ffec99" />
        <path d="M330 685 L540 560 L750 685 Z" fill="#e8590c" />
      </g>
      {/* ground: characters stand on this line, lower area stays empty for subtitles */}
      <rect x="0" y="1050" width="1080" height="870" fill="#69db7c" />
      <rect x="0" y="1050" width="1080" height="26" fill="#2f9e44" />
      <path d="M0 1330 L1080 1330 L1080 1920 L0 1920 Z" fill="#adb5bd" />
      <path d="M0 1600 L1080 1600" stroke="#f8f9fa" strokeWidth="16" strokeDasharray="90 70" />
    </svg>
  </AbsoluteFill>
);

const SPEAKER_X: Record<SpeakerId, number> = {lastri: 215, dedi: 540, yuni: 865};

export const GlangGlong: React.FC<GlangGlongProps> = ({title}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const line =
    LINES.find((l) => frame >= l.from && frame < l.from + l.durationInFrames) ??
    LINES[LINES.length - 1];
  const outro = frame >= 500;
  const activeSpeaker = outro ? null : line.speaker;
  const bubblePop = spring({
    frame: frame - line.from,
    fps,
    config: {damping: 13, stiffness: 220, mass: 0.6},
  });

  return (
    <AbsoluteFill style={{fontFamily: FONT, overflow: 'hidden'}}>
      <Background />

      {LINES.map((l) => (
        <Audio
          key={l.audio}
          src={staticFile(l.audio)}
          from={l.from}
          durationInFrames={l.durationInFrames + 12}
        />
      ))}

      {/* small title bug, top left */}
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 44,
          padding: '12px 30px',
          borderRadius: 18,
          backgroundColor: '#212529',
          border: `4px solid ${OUTLINE}`,
          color: '#ffd43b',
          fontSize: 46,
          fontWeight: 1000,
          letterSpacing: 2,
          zIndex: 10,
        }}
      >
        {title}
      </div>
      {/* round channel logo, top right */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          right: 44,
          width: 118,
          height: 118,
          borderRadius: '50%',
          backgroundColor: '#e8590c',
          border: `5px solid ${OUTLINE}`,
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          fontSize: 30,
          fontWeight: 1000,
          lineHeight: 1.05,
          zIndex: 10,
        }}
      >
        GLANG
        <br />
        GLONG
      </div>

      {/* white speech bubble popping near the speaker */}
      {!outro ? (
        <Interactive.Div
          name="Speech bubble"
          style={{
            position: 'absolute',
            top: 250,
            left: Math.min(Math.max(SPEAKER_X[line.speaker] - 310, 40), 420),
            width: 620,
            padding: '26px 36px 30px',
            borderRadius: 44,
            backgroundColor: '#ffffff',
            border: `5px solid ${OUTLINE}`,
            scale: String(0.7 + bubblePop * 0.3),
            zIndex: 8,
            boxSizing: 'border-box',
          }}
        >
          <div style={{color: line.color, fontSize: 34, fontWeight: 1000, letterSpacing: 1}}>
            {line.name}
          </div>
          <div style={{color: '#212529', fontSize: 54, lineHeight: 1.15, fontWeight: 950}}>
            {line.chip}
          </div>
        </Interactive.Div>
      ) : null}

      {/* stage row: ibu-ibu at the sides, Bang Dedi behind his cart */}
      <Character
        x={540}
        groundY={1290}
        active={activeSpeaker === 'dedi'}
        frame={frame}
        enterFrom={0}
        skin="#c68642"
        shirt="#0ca678"
        headCover="#795548"
        kind="cap"
      />
      <Cart />
      <Character
        x={215}
        groundY={1330}
        active={activeSpeaker === 'lastri'}
        frame={frame}
        enterFrom={-420}
        skin="#e0ac69"
        shirt="#d6336c"
        headCover="#a61e4d"
        kind="hijab"
        glasses
      />
      <Character
        x={865}
        groundY={1330}
        active={activeSpeaker === 'yuni'}
        frame={frame}
        enterFrom={420}
        skin="#f1c27d"
        shirt="#2b8a3e"
        headCover="#1e6b30"
        kind="hijab"
        flip
      />
      <NameTag x={215} y={1360} label="BU LASTRI" color="#d6336c" active={activeSpeaker === 'lastri'} />
      <NameTag x={865} y={1360} label="BU YUNI" color="#2b8a3e" active={activeSpeaker === 'yuni'} />
      <NameTag x={540} y={1424} label="BANG DEDI" color="#e8590c" active={activeSpeaker === 'dedi'} />

      {/* big yellow subtitle with thick black outline, lower empty area */}
      <Interactive.Div
        name="Subtitle"
        style={{
          position: 'absolute',
          top: 1520,
          left: 60,
          width: 960,
          textAlign: 'center',
          color: '#ffe600',
          fontSize: outro ? 96 : 66,
          lineHeight: 1.18,
          fontWeight: 1000,
          WebkitTextStroke: '3px #000000',
          textShadow:
            '4px 4px 0 #000, -4px 4px 0 #000, 4px -4px 0 #000, -4px -4px 0 #000, 0 6px 0 #000',
          zIndex: 11,
        }}
      >
        {outro ? 'SKORNYA BERAPA?' : line.text}
      </Interactive.Div>
      {outro ? (
        <div
          style={{
            position: 'absolute',
            top: 1700,
            left: 60,
            width: 960,
            textAlign: 'center',
            color: '#ffffff',
            fontSize: 44,
            fontWeight: 900,
            textShadow: '3px 3px 0 #000, -3px 3px 0 #000, 3px -3px 0 #000, -3px -3px 0 #000',
            zIndex: 11,
          }}
        >
          Tulis di komentar, jangan cuma ikut gosip!
        </div>
      ) : null}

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
