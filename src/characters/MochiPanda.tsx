import React from "react";

export type PandaExpression =
  | "happy"
  | "curious"
  | "excited"
  | "strain"
  | "surprised"
  | "dizzy"
  | "munching"
  | "wink";

export interface MochiPandaProps {
  /** Center X position in 1080x1920 canvas */
  x: number;
  /** Foot baseline Y position in 1080x1920 canvas */
  y: number;
  /** Horizontal squash & stretch (1 = normal) */
  scaleX?: number;
  /** Vertical squash & stretch (1 = normal) */
  scaleY?: number;
  /** Overall size multiplier */
  size?: number;
  /** Whole body rotation in degrees around feet */
  rotation?: number;
  /** Facial expression */
  expression?: PandaExpression;
  /** Left arm rotation in degrees (0 = resting down, -135 = reaching up) */
  leftArmAngle?: number;
  /** Right arm rotation in degrees (0 = resting down, 135 = reaching up) */
  rightArmAngle?: number;
  /** Pupil look direction offset */
  lookX?: number;
  lookY?: number;
  /** Frame number for subtle breathing, blinking, and ear wiggle */
  frame: number;
  /** Walk cycle phase (0 = idle) */
  walkPhase?: number;
  /** Show cute sweat drop */
  sweatDrop?: boolean;
  /** Show cookie in paws */
  holdingCookie?: boolean;
}

export const MochiPanda: React.FC<MochiPandaProps> = ({
  x,
  y,
  scaleX = 1,
  scaleY = 1,
  size = 1,
  rotation = 0,
  expression = "happy",
  leftArmAngle = 0,
  rightArmAngle = 0,
  lookX = 0,
  lookY = 0,
  frame,
  walkPhase = 0,
  sweatDrop = false,
  holdingCookie = false,
}) => {
  // Subtle organic idle breathing
  const breatheY = 1 + Math.sin(frame * 0.14) * 0.018;
  const breatheX = 1 - Math.sin(frame * 0.14) * 0.012;

  // Periodic cute blink every ~3.2 seconds
  const blinkCycle = frame % 96;
  const isBlinking =
    (blinkCycle >= 88 && blinkCycle <= 92) &&
    expression !== "surprised" &&
    expression !== "dizzy" &&
    expression !== "wink";

  // Subtle ear bounce
  const earWiggle = Math.sin(frame * 0.22) * 3;

  // Walk cycle foot bounce
  const leftFootY = Math.sin(walkPhase) * 14;
  const rightFootY = Math.sin(walkPhase + Math.PI) * 14;

  // Munching jaw bounce
  const munchScale =
    expression === "munching" ? 1 + Math.abs(Math.sin(frame * 0.55)) * 0.06 : 1;

  const outline = "#2B2430";
  const darkFur = "#2F2B3A";
  const whiteFur = "#FFFDF9";
  const blush = "#FF8FA3";

  const renderEye = (cx: number, cy: number, isRight: boolean) => {
    if (expression === "dizzy") {
      const spin = frame * 14 * (isRight ? 1 : -1);
      return (
        <g transform={`translate(${cx}, ${cy}) rotate(${spin})`}>
          <path
            d="M -14 0 A 14 14 0 1 1 14 0 A 9 9 0 1 1 -9 0 A 4 4 0 1 1 4 0"
            fill="none"
            stroke="#FFFDF9"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </g>
      );
    }

    if (expression === "strain") {
      return isRight ? (
        <path
          d={`M ${cx + 14} ${cy - 10} L ${cx - 10} ${cy} L ${cx + 14} ${cy + 10}`}
          fill="none"
          stroke="#FFFDF9"
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d={`M ${cx - 14} ${cy - 10} L ${cx + 10} ${cy} L ${cx - 14} ${cy + 10}`}
          fill="none"
          stroke="#FFFDF9"
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    }

    if (
      isBlinking ||
      expression === "munching" ||
      (expression === "wink" && isRight)
    ) {
      return (
        <path
          d={`M ${cx - 16} ${cy + 3} Q ${cx} ${cy - 14} ${cx + 16} ${cy + 3}`}
          fill="none"
          stroke="#FFFDF9"
          strokeWidth={6}
          strokeLinecap="round"
        />
      );
    }

    const pupilR = expression === "excited" || expression === "surprised" ? 13 : 10;
    return (
      <g>
        <circle cx={cx + lookX} cy={cy + lookY} r={pupilR} fill="#141118" />
        {/* Big glossy highlight */}
        <circle
          cx={cx + lookX - 4}
          cy={cy + lookY - 4}
          r={expression === "excited" ? 5.5 : 4.2}
          fill="#FFFFFF"
        />
        {/* Secondary sparkle highlight */}
        <circle
          cx={cx + lookX + 4.5}
          cy={cy + lookY + 4}
          r={2.4}
          fill="#FFFFFF"
        />
        {expression === "excited" && (
          <path
            d={`M ${cx + lookX + 6} ${cy + lookY - 9} L ${cx + lookX + 8} ${cy + lookY - 4} L ${cx + lookX + 13} ${cy + lookY - 2} L ${cx + lookX + 8} ${cy + lookY} L ${cx + lookX + 6} ${cy + lookY + 5} L ${cx + lookX + 4} ${cy + lookY} L ${cx + lookX - 1} ${cy + lookY - 2} L ${cx + lookX + 4} ${cy + lookY - 4} Z`}
            fill="#FFE066"
          />
        )}
      </g>
    );
  };

  const renderMouth = () => {
    if (expression === "surprised") {
      return (
        <ellipse
          cx={0}
          cy={-166}
          rx={12}
          ry={15}
          fill="#FF6B8B"
          stroke={outline}
          strokeWidth={5}
        />
      );
    }
    if (expression === "dizzy") {
      return (
        <path
          d="M -16 -166 Q -8 -174 0 -166 Q 8 -158 16 -166"
          fill="none"
          stroke={outline}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      );
    }
    if (expression === "strain") {
      return (
        <path
          d="M -18 -164 Q 0 -174 18 -164"
          fill="none"
          stroke={outline}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      );
    }
    if (expression === "excited") {
      return (
        <path
          d="M -20 -172 Q 0 -144 20 -172 Z"
          fill="#FF6B8B"
          stroke={outline}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      );
    }
    if (expression === "munching") {
      const open = 6 + Math.abs(Math.sin(frame * 0.55)) * 10;
      return (
        <ellipse
          cx={0}
          cy={-166}
          rx={14}
          ry={open}
          fill="#FF6B8B"
          stroke={outline}
          strokeWidth={5}
        />
      );
    }
    // Classic cute ':3' cat/panda smile
    return (
      <path
        d="M -18 -172 Q -9 -160 0 -170 Q 9 -160 18 -172"
        fill="none"
        stroke={outline}
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  };

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${
        scaleX * breatheX * size
      }, ${scaleY * breatheY * size})`}
    >
      {/* Cute round feet */}
      <g transform={`translate(-46, ${-24 + Math.min(0, leftFootY)})`}>
        <ellipse
          cx={0}
          cy={0}
          rx={30}
          ry={24}
          fill={darkFur}
          stroke={outline}
          strokeWidth={8}
        />
        <ellipse cx={0} cy={4} rx={12} ry={9} fill="#FFA8B8" opacity={0.85} />
      </g>
      <g transform={`translate(46, ${-24 + Math.min(0, rightFootY)})`}>
        <ellipse
          cx={0}
          cy={0}
          rx={30}
          ry={24}
          fill={darkFur}
          stroke={outline}
          strokeWidth={8}
        />
        <ellipse cx={0} cy={4} rx={12} ry={9} fill="#FFA8B8" opacity={0.85} />
      </g>

      {/* Left Arm */}
      <g transform={`translate(-76, -118) rotate(${leftArmAngle})`}>
        <ellipse
          cx={-18}
          cy={28}
          rx={24}
          ry={42}
          transform="rotate(24 -18 28)"
          fill={darkFur}
          stroke={outline}
          strokeWidth={8}
        />
      </g>

      {/* Right Arm */}
      <g transform={`translate(76, -118) rotate(${rightArmAngle})`}>
        <ellipse
          cx={18}
          cy={28}
          rx={24}
          ry={42}
          transform="rotate(-24 18 28)"
          fill={darkFur}
          stroke={outline}
          strokeWidth={8}
        />
      </g>

      {/* Chubby round torso */}
      <ellipse
        cx={0}
        cy={-94}
        rx={88}
        ry={76}
        fill={whiteFur}
        stroke={outline}
        strokeWidth={9}
      />
      {/* Black shoulder band */}
      <path
        d="M -78 -124 Q 0 -98 78 -124 Q 84 -102 72 -88 Q 0 -68 -72 -88 Q -84 -102 -78 -124 Z"
        fill={darkFur}
      />

      {/* Ears */}
      <g transform={`translate(-84, -278) rotate(${-14 + earWiggle})`}>
        <circle
          cx={0}
          cy={0}
          r={34}
          fill={darkFur}
          stroke={outline}
          strokeWidth={8}
        />
        <circle cx={2} cy={4} r={14} fill="#4A4458" />
      </g>
      <g transform={`translate(84, -278) rotate(${14 - earWiggle})`}>
        <circle
          cx={0}
          cy={0}
          r={34}
          fill={darkFur}
          stroke={outline}
          strokeWidth={8}
        />
        <circle cx={-2} cy={4} r={14} fill="#4A4458" />
      </g>

      {/* Big round kawaii head */}
      <g transform={`scale(${munchScale}, ${1 / munchScale})`}>
        <ellipse
          cx={0}
          cy={-212}
          rx={108}
          ry={92}
          fill={whiteFur}
          stroke={outline}
          strokeWidth={9}
        />

        {/* Rosy cheeks */}
        <ellipse cx={-68} cy={-186} rx={20} ry={12} fill={blush} opacity={0.65} />
        <ellipse cx={68} cy={-186} rx={20} ry={12} fill={blush} opacity={0.65} />

        {/* Eye patches */}
        <ellipse
          cx={-44}
          cy={-214}
          rx={28}
          ry={34}
          transform="rotate(14 -44 -214)"
          fill={darkFur}
        />
        <ellipse
          cx={44}
          cy={-214}
          rx={28}
          ry={34}
          transform="rotate(-14 44 -214)"
          fill={darkFur}
        />

        {/* Eyes */}
        {renderEye(-42, -214, false)}
        {renderEye(42, -214, true)}

        {/* Cute button nose */}
        <ellipse cx={0} cy={-186} rx={12} ry={8.5} fill={outline} />
        <ellipse cx={-3} cy={-189} rx={4} ry={2.2} fill="#6E657A" />

        {/* Mouth */}
        {renderMouth()}

        {/* Optional sweat drop */}
        {sweatDrop && (
          <path
            d="M 88 -254 Q 100 -232 96 -222 A 10 10 0 1 1 80 -222 Q 76 -232 88 -254 Z"
            fill="#66D9FF"
            stroke={outline}
            strokeWidth={4}
          />
        )}
      </g>

      {/* Optional cookie held in paws */}
      {holdingCookie && (
        <g transform="translate(0, -138)">
          <circle
            cx={0}
            cy={0}
            r={34}
            fill="#E5A25D"
            stroke={outline}
            strokeWidth={7}
          />
          <circle cx={-12} cy={-10} r={6} fill="#5C3419" />
          <circle cx={12} cy={-6} r={5.5} fill="#5C3419" />
          <circle cx={-4} cy={12} r={6} fill="#5C3419" />
          <circle cx={14} cy={13} r={4.5} fill="#5C3419" />
          {/* Cute bite mark when munching */}
          {expression === "munching" && (
            <circle cx={26} cy={-18} r={16} fill={whiteFur} />
          )}
        </g>
      )}
    </g>
  );
};
