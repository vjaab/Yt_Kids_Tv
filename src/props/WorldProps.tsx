import React from "react";

const OUTLINE = "#2B2430";

export const BeachBackground: React.FC<{ frame: number }> = ({ frame }) => {
  const waveShift = Math.sin(frame * 0.08) * 28;
  return (
    <g>
      <defs>
        <linearGradient id="beachSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4CC9F0" />
          <stop offset="100%" stopColor="#BDE0FE" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#beachSky)" />
      {/* Sun */}
      <circle cx={860} cy={260} r={88} fill="#FFE066" opacity={0.35} />
      <circle cx={860} cy={260} r={62} fill="#FFD166" stroke={OUTLINE} strokeWidth={7} />
      {/* Sparkling Ocean */}
      <path
        d={`M -60 1280 Q ${260 + waveShift} 1230 540 1280 Q ${820 + waveShift} 1330 1140 1280 L 1140 1620 L -60 1620 Z`}
        fill="#00B4D8"
        stroke={OUTLINE}
        strokeWidth={7}
      />
      {/* Warm Sandy Beach */}
      <path
        d="M -60 1540 Q 540 1470 1140 1540 L 1140 1920 L -60 1920 Z"
        fill="#FFE5A5"
        stroke={OUTLINE}
        strokeWidth={8}
      />
      {/* Cute Starfish on sand */}
      <path
        d="M 180 1720 L 192 1752 L 226 1754 L 200 1774 L 208 1806 L 180 1788 L 152 1806 L 160 1774 L 134 1754 L 168 1752 Z"
        fill="#FF6B6B"
        stroke={OUTLINE}
        strokeWidth={5}
        strokeLinejoin="round"
      />
    </g>
  );
};

export const NightBackground: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <g>
      <defs>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D2D50" />
          <stop offset="100%" stopColor="#3B5284" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#nightSky)" />
      {/* Crescent Moon */}
      <g transform="translate(840, 260)">
        <circle cx={0} cy={0} r={74} fill="#FFF3B0" />
        <circle cx={26} cy={-14} r={62} fill="#25365F" />
      </g>
      {/* Twinkling stars */}
      {[
        { x: 160, y: 240 },
        { x: 340, y: 180 },
        { x: 540, y: 300 },
        { x: 220, y: 460 },
        { x: 680, y: 420 },
        { x: 920, y: 520 },
      ].map((s, i) => {
        const sc = 0.65 + Math.sin(frame * 0.14 + i * 1.3) * 0.35;
        return (
          <g key={i} transform={`translate(${s.x}, ${s.y}) scale(${sc})`}>
            <path
              d="M 0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z"
              fill="#FFE066"
            />
          </g>
        );
      })}
      {/* Dreamy Indigo Hills */}
      <path
        d="M -60 1560 Q 480 1460 1140 1560 L 1140 1920 L -60 1920 Z"
        fill="#4A6FA5"
        stroke={OUTLINE}
        strokeWidth={8}
      />
    </g>
  );
};

export const AutumnBackground: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <g>
      <defs>
        <linearGradient id="autumnSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFB5A7" />
          <stop offset="100%" stopColor="#FCD5CE" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#autumnSky)" />
      <circle cx={220} cy={260} r={68} fill="#FFE066" stroke={OUTLINE} strokeWidth={7} />
      {/* Warm golden-orange hills */}
      <path
        d="M -60 1520 Q 340 1320 720 1460 Q 940 1540 1160 1380 L 1160 1920 L -60 1920 Z"
        fill="#F4A261"
        stroke={OUTLINE}
        strokeWidth={8}
      />
      <path
        d="M -60 1580 Q 540 1500 1140 1580 L 1140 1920 L -60 1920 Z"
        fill="#E76F51"
        stroke={OUTLINE}
        strokeWidth={8}
      />
      {/* Drifting autumn leaves */}
      {Array.from({ length: 8 }).map((_, i) => {
        const lx = (i * 145 + Math.sin(frame * 0.06 + i) * 55 + 1080) % 1080;
        const ly = (i * 190 + frame * 3.2) % 1540;
        return (
          <ellipse
            key={i}
            cx={lx}
            cy={ly}
            rx={16}
            ry={10}
            transform={`rotate(${frame * 2 + i * 45} ${lx} ${ly})`}
            fill={i % 2 === 0 ? "#E76F51" : "#FFCA3A"}
            stroke={OUTLINE}
            strokeWidth={3}
          />
        );
      })}
    </g>
  );
};

export const CupcakeProp: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <path d="M -36 4 L 36 4 L 26 42 L -26 42 Z" fill="#FFCA3A" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -42 6 C -46 -32 46 -32 42 6 Z" fill="#FF8FA3" stroke={OUTLINE} strokeWidth={7} />
    <circle cx={0} cy={-26} r={12} fill="#E63946" stroke={OUTLINE} strokeWidth={5} />
  </g>
);

export const DonutProp: React.FC<{ x: number; y: number; rotation?: number; scale?: number }> = ({
  x,
  y,
  rotation = 0,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <circle cx={0} cy={0} r={44} fill="#F4A261" stroke={OUTLINE} strokeWidth={8} />
    <circle cx={0} cy={0} r={34} fill="#FF8FA3" />
    <circle cx={0} cy={0} r={14} fill="#FFF4D6" stroke={OUTLINE} strokeWidth={6} />
    <rect x={-22} y={-18} width={10} height={5} rx={2} fill="#FFE066" transform="rotate(25 -22 -18)" />
    <rect x={14} y={-20} width={10} height={5} rx={2} fill="#8AC926" transform="rotate(-20 14 -20)" />
    <rect x={14} y={14} width={10} height={5} rx={2} fill="#66D9FF" transform="rotate(40 14 14)" />
  </g>
);

export const BalloonProp: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <path d="M 0 54 Q -10 88 6 116" fill="none" stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" />
    <ellipse cx={0} cy={0} rx={44} ry={54} fill="#FF595E" stroke={OUTLINE} strokeWidth={8} />
    <ellipse cx={-16} cy={-18} rx={10} ry={18} transform="rotate(-18 -16 -18)" fill="#FFFFFF" opacity={0.65} />
  </g>
);

export const GiftBoxProp: React.FC<{ x: number; y: number; rotation?: number; scale?: number }> = ({
  x,
  y,
  rotation = 0,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <rect x={-46} y={-46} width={92} height={92} rx={12} fill="#A2D2FF" stroke={OUTLINE} strokeWidth={8} />
    <rect x={-12} y={-46} width={24} height={92} fill="#FF595E" stroke={OUTLINE} strokeWidth={6} />
    <rect x={-46} y={-12} width={92} height={24} fill="#FF595E" stroke={OUTLINE} strokeWidth={6} />
    <ellipse cx={-18} cy={-56} rx={18} ry={11} transform="rotate(-20 -18 -56)" fill="#FFCA3A" stroke={OUTLINE} strokeWidth={6} />
    <ellipse cx={18} cy={-56} rx={18} ry={11} transform="rotate(20 18 -56)" fill="#FFCA3A" stroke={OUTLINE} strokeWidth={6} />
  </g>
);

export const StarProp: React.FC<{ x: number; y: number; rotation?: number; scale?: number }> = ({
  x,
  y,
  rotation = 0,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
    <circle cx={0} cy={0} r={54} fill="#FFE066" opacity={0.3} />
    <path
      d="M 0 -46 L 13 -15 L 46 -11 L 21 11 L 28 44 L 0 26 L -28 44 L -21 11 L -46 -11 L -13 -15 Z"
      fill="#FFE066"
      stroke={OUTLINE}
      strokeWidth={7}
      strokeLinejoin="round"
    />
  </g>
);
