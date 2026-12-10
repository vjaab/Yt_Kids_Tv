import React from "react";

const OUTLINE = "#2B2430";

export const KitchenBackground: React.FC<{ frame: number }> = ({ frame }) => {
  const cloudShift = (frame * 0.35) % 240;
  return (
    <g>
      {/* Warm pastel wall */}
      <defs>
        <linearGradient id="wallGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF4D6" />
          <stop offset="100%" stopColor="#FFE5B4" />
        </linearGradient>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8EE3FF" />
          <stop offset="100%" stopColor="#D7F5FF" />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1080} height={1920} fill="url(#wallGrad)" />

      {/* Subtle pastel vertical wallpaper stripes */}
      {Array.from({ length: 12 }).map((_, i) => (
        <rect
          key={i}
          x={i * 96}
          y={0}
          width={48}
          height={1560}
          fill="#FFFFFF"
          opacity={0.18}
        />
      ))}

      {/* Cute arched window showing sky & drifting clouds */}
      <g transform="translate(110, 220)">
        <clipPath id="windowClip">
          <rect x={0} y={0} width={340} height={380} rx={170} ry={170} />
        </clipPath>
        <rect
          x={0}
          y={0}
          width={340}
          height={380}
          rx={170}
          ry={170}
          fill="url(#skyGrad)"
        />
        <g clipPath="url(#windowClip)">
          {/* Sun */}
          <circle cx={260} cy={95} r={44} fill="#FFE066" />
          {/* Drifting clouds */}
          <g transform={`translate(${cloudShift - 80}, 155)`} opacity={0.95}>
            <circle cx={0} cy={0} r={34} fill="#FFFFFF" />
            <circle cx={34} cy={-10} r={42} fill="#FFFFFF" />
            <circle cx={72} cy={0} r={32} fill="#FFFFFF" />
          </g>
          <g transform={`translate(${cloudShift - 200}, 260)`} opacity={0.85}>
            <circle cx={0} cy={0} r={26} fill="#FFFFFF" />
            <circle cx={28} cy={-6} r={32} fill="#FFFFFF" />
            <circle cx={58} cy={0} r={24} fill="#FFFFFF" />
          </g>
        </g>
        {/* Window frame & crossbars */}
        <rect
          x={0}
          y={0}
          width={340}
          height={380}
          rx={170}
          ry={170}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={20}
        />
        <rect
          x={0}
          y={0}
          width={340}
          height={380}
          rx={170}
          ry={170}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={8}
        />
        <line
          x1={170}
          y1={4}
          x2={170}
          y2={376}
          stroke={OUTLINE}
          strokeWidth={8}
        />
        <line
          x1={4}
          y1={210}
          x2={336}
          y2={210}
          stroke={OUTLINE}
          strokeWidth={8}
        />
      </g>

      {/* Baseboard */}
      <rect
        x={0}
        y={1520}
        width={1080}
        height={38}
        fill="#FFFDF9"
        stroke={OUTLINE}
        strokeWidth={7}
      />

      {/* Cozy checkered floor */}
      <rect x={0} y={1558} width={1080} height={362} fill="#FFD6A5" />
      {Array.from({ length: 10 }).map((_, col) =>
        Array.from({ length: 4 }).map((__, row) =>
          (col + row) % 2 === 0 ? (
            <rect
              key={`${col}-${row}`}
              x={col * 120}
              y={1558 + row * 95}
              width={120}
              height={95}
              fill="#FFBE88"
              opacity={0.45}
            />
          ) : null
        )
      )}
      <line
        x1={0}
        y1={1558}
        x2={1080}
        y2={1558}
        stroke={OUTLINE}
        strokeWidth={8}
      />
    </g>
  );
};

export const HighCounter: React.FC = () => {
  return (
    <g transform="translate(650, 970)">
      {/* Counter body */}
      <rect
        x={20}
        y={42}
        width={420}
        height={552}
        rx={16}
        fill="#A8DADC"
        stroke={OUTLINE}
        strokeWidth={9}
      />
      {/* Cabinet doors */}
      <rect
        x={52}
        y={92}
        width={164}
        height={450}
        rx={14}
        fill="#BEE7E8"
        stroke={OUTLINE}
        strokeWidth={7}
      />
      <rect
        x={244}
        y={92}
        width={164}
        height={450}
        rx={14}
        fill="#BEE7E8"
        stroke={OUTLINE}
        strokeWidth={7}
      />
      {/* Knobs */}
      <circle
        cx={190}
        cy={290}
        r={14}
        fill="#FFE066"
        stroke={OUTLINE}
        strokeWidth={6}
      />
      <circle
        cx={270}
        cy={290}
        r={14}
        fill="#FFE066"
        stroke={OUTLINE}
        strokeWidth={6}
      />
      {/* Wooden countertop */}
      <rect
        x={0}
        y={0}
        width={450}
        height={54}
        rx={18}
        fill="#D98B48"
        stroke={OUTLINE}
        strokeWidth={9}
      />
      <rect
        x={14}
        y={10}
        width={410}
        height={12}
        rx={6}
        fill="#F2B477"
        opacity={0.7}
      />
    </g>
  );
};

export const GlowingCookie: React.FC<{
  x: number;
  y: number;
  frame: number;
  scale?: number;
}> = ({ x, y, frame, scale = 1 }) => {
  const pulse = 1 + Math.sin(frame * 0.2) * 0.08;
  const rot = Math.sin(frame * 0.12) * 4;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Plate */}
      <ellipse
        cx={0}
        cy={34}
        rx={72}
        ry={16}
        fill="#FFFFFF"
        stroke={OUTLINE}
        strokeWidth={7}
      />
      {/* Golden aura */}
      <circle
        cx={0}
        cy={0}
        r={64 * pulse}
        fill="#FFE066"
        opacity={0.35}
      />
      {/* Cookie */}
      <g transform={`rotate(${rot})`}>
        <circle
          cx={0}
          cy={0}
          r={44}
          fill="#E5A25D"
          stroke={OUTLINE}
          strokeWidth={8}
        />
        <circle cx={-16} cy={-12} r={7.5} fill="#5C3419" />
        <circle cx={14} cy={-14} r={6.5} fill="#5C3419" />
        <circle cx={-6} cy={14} r={7.5} fill="#5C3419" />
        <circle cx={18} cy={10} r={6} fill="#5C3419" />
        <circle cx={2} cy={-2} r={5} fill="#5C3419" />
      </g>
      {/* Twinkling sparkles */}
      <g
        transform={`translate(-52, -48) scale(${0.7 + Math.sin(frame * 0.25) * 0.3})`}
      >
        <path
          d="M 0 -16 L 4 -4 L 16 0 L 4 4 L 0 16 L -4 4 L -16 0 L -4 -4 Z"
          fill="#FFF3B0"
          stroke={OUTLINE}
          strokeWidth={3}
        />
      </g>
      <g
        transform={`translate(56, -34) scale(${0.7 + Math.cos(frame * 0.25) * 0.3})`}
      >
        <path
          d="M 0 -13 L 3 -3 L 13 0 L 3 3 L 0 13 L -3 3 L -13 0 L -3 -3 Z"
          fill="#FFF3B0"
          stroke={OUTLINE}
          strokeWidth={3}
        />
      </g>
    </g>
  );
};

export const BouncyBall: React.FC<{
  x: number;
  y: number;
  rotation: number;
  scaleX?: number;
  scaleY?: number;
}> = ({ x, y, rotation, scaleX = 1, scaleY = 1 }) => {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scaleX}, ${scaleY}) rotate(${rotation})`}
    >
      <circle
        cx={0}
        cy={0}
        r={74}
        fill="#FF595E"
        stroke={OUTLINE}
        strokeWidth={9}
      />
      {/* Playful yellow stripe */}
      <path
        d="M -68 -24 Q 0 -4 68 -24 Q 72 8 66 24 Q 0 42 -66 24 Q -72 8 -68 -24 Z"
        fill="#FFCA3A"
        stroke={OUTLINE}
        strokeWidth={6}
      />
      {/* Glossy highlight */}
      <ellipse
        cx={-26}
        cy={-34}
        rx={18}
        ry={10}
        transform="rotate(-30 -26 -34)"
        fill="#FFFFFF"
        opacity={0.7}
      />
    </g>
  );
};

export const WoodenStepBox: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Box body (180w x 210h, anchored at bottom center) */}
      <rect
        x={-90}
        y={-210}
        width={180}
        height={210}
        rx={16}
        fill="#C68642"
        stroke={OUTLINE}
        strokeWidth={9}
      />
      {/* Plank lines */}
      <line
        x1={-86}
        y1={-140}
        x2={86}
        y2={-140}
        stroke={OUTLINE}
        strokeWidth={6}
      />
      <line
        x1={-86}
        y1={-70}
        x2={86}
        y2={-70}
        stroke={OUTLINE}
        strokeWidth={6}
      />
      {/* Cute star painted on the box */}
      <path
        d="M 0 -132 L 10 -106 L 38 -104 L 16 -88 L 24 -62 L 0 -78 L -24 -62 L -16 -88 L -38 -104 L -10 -106 Z"
        fill="#FFE066"
        stroke={OUTLINE}
        strokeWidth={5}
        strokeLinejoin="round"
      />
    </g>
  );
};

export const DustPuff: React.FC<{
  x: number;
  y: number;
  progress: number;
}> = ({ x, y, progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  const spread = progress * 110;
  const opacity = 1 - progress;
  const r = 28 * (1 - progress * 0.4);
  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      <circle cx={-spread} cy={-progress * 30} r={r} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
      <circle cx={spread} cy={-progress * 30} r={r} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
      <circle cx={-spread * 0.55} cy={-progress * 55} r={r * 0.8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
      <circle cx={spread * 0.55} cy={-progress * 55} r={r * 0.8} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={4} />
    </g>
  );
};

export const DizzyStars: React.FC<{ x: number; y: number; frame: number }> = ({
  x,
  y,
  frame,
}) => {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {[0, 1, 2].map((i) => {
        const angle = frame * 0.18 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(angle) * 84;
        const sy = Math.sin(angle) * 24;
        const sc = 0.75 + Math.sin(angle) * 0.25;
        return (
          <g key={i} transform={`translate(${sx}, ${sy}) scale(${sc})`}>
            <path
              d="M 0 -20 L 6 -6 L 20 -4 L 9 5 L 12 19 L 0 11 L -12 19 L -9 5 L -20 -4 L -6 -6 Z"
              fill="#FFE066"
              stroke={OUTLINE}
              strokeWidth={4}
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </g>
  );
};

export const IdeaLightbulb: React.FC<{
  x: number;
  y: number;
  progress: number;
}> = ({ x, y, progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  const popScale =
    progress < 0.2
      ? progress * 5.8
      : progress > 0.8
        ? (1 - progress) * 5
        : 1.05;
  return (
    <g transform={`translate(${x}, ${y}) scale(${popScale})`}>
      {/* Rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1={0}
          y1={-46}
          x2={0}
          y2={-62}
          stroke="#FFCA3A"
          strokeWidth={7}
          strokeLinecap="round"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle
        cx={0}
        cy={0}
        r={34}
        fill="#FFF3B0"
        stroke={OUTLINE}
        strokeWidth={6}
      />
      <rect
        x={-14}
        y={28}
        width={28}
        height={16}
        rx={5}
        fill="#ADB5BD"
        stroke={OUTLINE}
        strokeWidth={5}
      />
    </g>
  );
};

export const CelebrationBurst: React.FC<{
  x: number;
  y: number;
  progress: number;
}> = ({ x, y, progress }) => {
  if (progress <= 0 || progress >= 1) return null;
  const colors = ["#FF595E", "#FFCA3A", "#8AC926", "#1982C4", "#FF8FA3"];
  const opacity = progress < 0.7 ? 1 : (1 - progress) / 0.3;
  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        const dist = 40 + progress * 240;
        const px = Math.cos(angle) * dist;
        const py = Math.sin(angle) * dist + progress * progress * 90;
        const color = colors[i % colors.length];
        return (
          <g
            key={i}
            transform={`translate(${px}, ${py}) rotate(${progress * 360})`}
          >
            {i % 2 === 0 ? (
              <path
                d="M 0 -16 L 5 -5 L 16 -3 L 7 4 L 10 15 L 0 9 L -10 15 L -7 4 L -16 -3 L -5 -5 Z"
                fill={color}
                stroke={OUTLINE}
                strokeWidth={3}
              />
            ) : (
              <circle
                cx={0}
                cy={0}
                r={12}
                fill={color}
                stroke={OUTLINE}
                strokeWidth={3}
              />
            )}
          </g>
        );
      })}
    </g>
  );
};
