import React from "react";

const OUTLINE = "#2B2430";

export const MeadowBackground: React.FC<{ frame: number }> = ({ frame }) => {
  const cloudX = (frame * 0.6) % 1300;
  return (
    <g>
      <defs>
        <linearGradient id="meadowSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#72D6FF" />
          <stop offset="100%" stopColor="#D4F4FF" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#meadowSky)" />

      {/* Warm smiling sun */}
      <g transform="translate(880, 240)">
        <circle cx={0} cy={0} r={96} fill="#FFE066" opacity={0.35} />
        <circle cx={0} cy={0} r={68} fill="#FFE066" stroke={OUTLINE} strokeWidth={7} />
      </g>

      {/* Fluffy drifting clouds */}
      <g transform={`translate(${(cloudX - 180) % 1300}, 260)`}>
        <circle cx={0} cy={0} r={46} fill="#FFFFFF" />
        <circle cx={48} cy={-16} r={58} fill="#FFFFFF" />
        <circle cx={104} cy={0} r={44} fill="#FFFFFF" />
      </g>
      <g transform={`translate(${((cloudX + 540) % 1300) - 180}, 420)`} opacity={0.9}>
        <circle cx={0} cy={0} r={36} fill="#FFFFFF" />
        <circle cx={38} cy={-12} r={46} fill="#FFFFFF" />
        <circle cx={80} cy={0} r={34} fill="#FFFFFF" />
      </g>

      {/* Rolling pastel hills */}
      <path
        d="M -60 1540 Q 260 1240 620 1440 Q 880 1560 1160 1320 L 1160 1920 L -60 1920 Z"
        fill="#A3E635"
        stroke={OUTLINE}
        strokeWidth={8}
      />
      <path
        d="M -60 1580 Q 480 1480 1140 1580 L 1140 1920 L -60 1920 Z"
        fill="#8AC926"
        stroke={OUTLINE}
        strokeWidth={8}
      />

      {/* Little decorative flowers */}
      {[
        { x: 130, y: 1680, c: "#FF8FA3" },
        { x: 920, y: 1660, c: "#FFE066" },
        { x: 260, y: 1780, c: "#FFFFFF" },
        { x: 810, y: 1790, c: "#FF8FA3" },
      ].map((f, i) => (
        <g key={i} transform={`translate(${f.x}, ${f.y})`}>
          <circle cx={-12} cy={0} r={10} fill={f.c} />
          <circle cx={12} cy={0} r={10} fill={f.c} />
          <circle cx={0} cy={-12} r={10} fill={f.c} />
          <circle cx={0} cy={12} r={10} fill={f.c} />
          <circle cx={0} cy={0} r={8} fill="#FFCA3A" />
        </g>
      ))}
    </g>
  );
};

export const SnowBackground: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <g>
      <defs>
        <linearGradient id="snowSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#90E0EF" />
          <stop offset="100%" stopColor="#EDF6F9" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#snowSky)" />

      {/* Snowy mountains */}
      <path
        d="M -40 1540 L 280 960 L 580 1540 Z"
        fill="#CAF0F8"
        stroke={OUTLINE}
        strokeWidth={8}
      />
      <path
        d="M 460 1540 L 820 880 L 1160 1540 Z"
        fill="#ADE8F4"
        stroke={OUTLINE}
        strokeWidth={8}
      />
      {/* Gentle snow floor */}
      <path
        d="M -60 1560 Q 540 1500 1140 1560 L 1140 1920 L -60 1920 Z"
        fill="#FFFFFF"
        stroke={OUTLINE}
        strokeWidth={8}
      />
      {/* Falling snowflakes */}
      {Array.from({ length: 14 }).map((_, i) => {
        const sx = (i * 89 + Math.sin(frame * 0.04 + i) * 35 + 1080) % 1080;
        const sy = (i * 150 + frame * (2.2 + (i % 3))) % 1560;
        return (
          <circle
            key={i}
            cx={sx}
            cy={sy}
            r={6 + (i % 4) * 2}
            fill="#FFFFFF"
            opacity={0.85}
          />
        );
      })}
    </g>
  );
};

export const ShinyApple: React.FC<{
  x: number;
  y: number;
  rotation?: number;
  scale?: number;
}> = ({ x, y, rotation = 0, scale = 1 }) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      <circle
        cx={0}
        cy={0}
        r={46}
        fill="#FF4D6D"
        stroke={OUTLINE}
        strokeWidth={8}
      />
      {/* Glossy highlight */}
      <ellipse
        cx={-16}
        cy={-14}
        rx={11}
        ry={16}
        transform="rotate(-22 -16 -14)"
        fill="#FFFFFF"
        opacity={0.6}
      />
      {/* Stem */}
      <path
        d="M 0 -44 Q 6 -64 16 -66"
        fill="none"
        stroke="#6B4423"
        strokeWidth={8}
        strokeLinecap="round"
      />
      {/* Leaf */}
      <ellipse
        cx={22}
        cy={-52}
        rx={16}
        ry={9}
        transform="rotate(-28 22 -52)"
        fill="#8AC926"
        stroke={OUTLINE}
        strokeWidth={5}
      />
    </g>
  );
};

export const GlowingButterfly: React.FC<{
  x: number;
  y: number;
  frame: number;
  rotation?: number;
  scale?: number;
}> = ({ x, y, frame, rotation = 0, scale = 1 }) => {
  const wingFlap = 0.5 + Math.abs(Math.sin(frame * 0.65)) * 0.55;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Soft glow */}
      <circle cx={0} cy={0} r={54} fill="#FFE066" opacity={0.28} />
      {/* Left wings */}
      <g transform={`scale(${wingFlap}, 1)`}>
        <ellipse
          cx={-26}
          cy={-14}
          rx={28}
          ry={22}
          transform="rotate(-18 -26 -14)"
          fill="#FF9F1C"
          stroke={OUTLINE}
          strokeWidth={6}
        />
        <ellipse
          cx={-20}
          cy={14}
          rx={20}
          ry={16}
          transform="rotate(20 -20 14)"
          fill="#FFCA3A"
          stroke={OUTLINE}
          strokeWidth={6}
        />
        {/* Right wings */}
        <ellipse
          cx={26}
          cy={-14}
          rx={28}
          ry={22}
          transform="rotate(18 26 -14)"
          fill="#FF9F1C"
          stroke={OUTLINE}
          strokeWidth={6}
        />
        <ellipse
          cx={20}
          cy={14}
          rx={20}
          ry={16}
          transform="rotate(-20 20 14)"
          fill="#FFCA3A"
          stroke={OUTLINE}
          strokeWidth={6}
        />
      </g>
      {/* Body */}
      <ellipse cx={0} cy={2} rx={7} ry={22} fill={OUTLINE} />
      <path d="M -3 -18 Q -12 -32 -18 -30" fill="none" stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
      <path d="M 3 -18 Q 12 -32 18 -30" fill="none" stroke={OUTLINE} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

export const CookieJarBody: React.FC<{
  x: number;
  y: number;
  rotation?: number;
  scale?: number;
}> = ({ x, y, rotation = 0, scale = 1 }) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      {/* Glass jar body */}
      <rect
        x={-88}
        y={-185}
        width={176}
        height={185}
        rx={42}
        fill="#E0F7FA"
        fillOpacity={0.85}
        stroke={OUTLINE}
        strokeWidth={9}
      />
      {/* Cookies visible inside */}
      <circle cx={-34} cy={-44} r={30} fill="#E5A25D" stroke={OUTLINE} strokeWidth={6} />
      <circle cx={34} cy={-44} r={30} fill="#E5A25D" stroke={OUTLINE} strokeWidth={6} />
      <circle cx={0} cy={-94} r={30} fill="#E5A25D" stroke={OUTLINE} strokeWidth={6} />
      <circle cx={-30} cy={-132} r={26} fill="#E5A25D" stroke={OUTLINE} strokeWidth={6} />
      <circle cx={30} cy={-132} r={26} fill="#E5A25D" stroke={OUTLINE} strokeWidth={6} />
      {/* Jar rim */}
      <rect
        x={-68}
        y={-205}
        width={136}
        height={24}
        rx={10}
        fill="#B2EBF2"
        stroke={OUTLINE}
        strokeWidth={8}
      />
      {/* Glossy glass reflection */}
      <rect
        x={-68}
        y={-162}
        width={18}
        height={120}
        rx={9}
        fill="#FFFFFF"
        opacity={0.65}
      />
    </g>
  );
};

export const CookieJarLid: React.FC<{
  x: number;
  y: number;
  rotation?: number;
  scale?: number;
}> = ({ x, y, rotation = 0, scale = 1 }) => {
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${scale})`}>
      <rect
        x={-76}
        y={-26}
        width={152}
        height={32}
        rx={14}
        fill="#FF595E"
        stroke={OUTLINE}
        strokeWidth={8}
      />
      <circle
        cx={0}
        cy={-40}
        r={20}
        fill="#FF595E"
        stroke={OUTLINE}
        strokeWidth={8}
      />
    </g>
  );
};

export const FloatingHearts: React.FC<{
  x: number;
  y: number;
  progress: number;
}> = ({ x, y, progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  const opacity = progress < 0.7 ? 1 : (1 - progress) / 0.3;
  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      {[-60, 0, 60].map((dx, i) => {
        const lift = progress * (160 + i * 28);
        const sway = Math.sin(progress * 8 + i) * 18;
        const sc = 0.8 + (i === 1 ? 0.3 : 0);
        return (
          <g
            key={i}
            transform={`translate(${dx + sway}, ${-lift}) scale(${sc})`}
          >
            <path
              d="M 0 14 C -20 -4 -30 -24 -12 -32 C -2 -36 0 -24 0 -20 C 0 -24 2 -36 12 -32 C 30 -24 20 -4 0 14 Z"
              fill="#FF595E"
              stroke={OUTLINE}
              strokeWidth={4}
            />
          </g>
        );
      })}
    </g>
  );
};
