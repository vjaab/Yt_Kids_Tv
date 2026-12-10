import React from "react";
import { PandaExpression } from "./MochiPanda";

export type HeldItem = "none" | "cookie" | "apple" | "berry";

export interface PipoPenguinProps {
  x: number;
  y: number;
  scaleX?: number;
  scaleY?: number;
  size?: number;
  rotation?: number;
  expression?: PandaExpression;
  leftArmAngle?: number;
  rightArmAngle?: number;
  lookX?: number;
  lookY?: number;
  frame: number;
  walkPhase?: number;
  sweatDrop?: boolean;
  heldItem?: HeldItem;
}

export const PipoPenguin: React.FC<PipoPenguinProps> = ({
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
  heldItem = "none",
}) => {
  const breatheY = 1 + Math.sin(frame * 0.16 + 1.2) * 0.02;
  const breatheX = 1 - Math.sin(frame * 0.16 + 1.2) * 0.014;

  const blinkCycle = (frame + 32) % 92;
  const isBlinking =
    blinkCycle >= 84 &&
    blinkCycle <= 88 &&
    expression !== "surprised" &&
    expression !== "dizzy" &&
    expression !== "wink";

  const tuftBounce = Math.sin(frame * 0.25) * 5;
  const leftFootY = Math.sin(walkPhase) * 14;
  const rightFootY = Math.sin(walkPhase + Math.PI) * 14;

  const outline = "#262535";
  const bodyBlue = "#4B86B4";
  const bellyCream = "#FFFDF6";
  const beakOrange = "#FF9F1C";
  const blush = "#FF8FA3";

  const renderEye = (cx: number, cy: number, isRight: boolean) => {
    if (expression === "dizzy") {
      const spin = frame * 14 * (isRight ? 1 : -1);
      return (
        <g transform={`translate(${cx}, ${cy}) rotate(${spin})`}>
          <path
            d="M -13 0 A 13 13 0 1 1 13 0 A 8 8 0 1 1 -8 0 A 3.5 3.5 0 1 1 3.5 0"
            fill="none"
            stroke={outline}
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        </g>
      );
    }

    if (expression === "strain") {
      return isRight ? (
        <path
          d={`M ${cx + 13} ${cy - 9} L ${cx - 9} ${cy} L ${cx + 13} ${cy + 9}`}
          fill="none"
          stroke={outline}
          strokeWidth={5.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d={`M ${cx - 13} ${cy - 9} L ${cx + 9} ${cy} L ${cx - 13} ${cy + 9}`}
          fill="none"
          stroke={outline}
          strokeWidth={5.5}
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
          d={`M ${cx - 15} ${cy + 3} Q ${cx} ${cy - 13} ${cx + 15} ${cy + 3}`}
          fill="none"
          stroke={outline}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      );
    }

    const r = expression === "excited" || expression === "surprised" ? 13 : 10.5;
    return (
      <g>
        <circle cx={cx + lookX} cy={cy + lookY} r={r} fill={outline} />
        <circle cx={cx + lookX - 4} cy={cy + lookY - 4} r={4.4} fill="#FFFFFF" />
        <circle cx={cx + lookX + 4} cy={cy + lookY + 3.5} r={2.3} fill="#FFFFFF" />
        {expression === "excited" && (
          <path
            d={`M ${cx + lookX + 6} ${cy + lookY - 9} L ${cx + lookX + 8} ${cy + lookY - 4} L ${cx + lookX + 13} ${cy + lookY - 2} L ${cx + lookX + 8} ${cy + lookY} L ${cx + lookX + 6} ${cy + lookY + 5} L ${cx + lookX + 4} ${cy + lookY} L ${cx + lookX - 1} ${cy + lookY - 2} L ${cx + lookX + 4} ${cy + lookY - 4} Z`}
            fill="#FFE066"
          />
        )}
      </g>
    );
  };

  const renderBeak = () => {
    const isOpen =
      expression === "excited" ||
      expression === "surprised" ||
      expression === "munching";
    const openGap =
      expression === "munching"
        ? 5 + Math.abs(Math.sin(frame * 0.55)) * 10
        : isOpen
          ? 12
          : 0;
    return (
      <g transform="translate(0, -172)">
        {isOpen && (
          <ellipse
            cx={0}
            cy={8 + openGap * 0.35}
            rx={14}
            ry={8 + openGap * 0.45}
            fill="#FF6B8B"
            stroke={outline}
            strokeWidth={5}
          />
        )}
        <path
          d="M -22 -4 Q 0 -16 22 -4 Q 0 18 -22 -4 Z"
          fill={beakOrange}
          stroke={outline}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      </g>
    );
  };

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${
        scaleX * breatheX * size
      }, ${scaleY * breatheY * size})`}
    >
      {/* Cute webbed orange feet */}
      <g transform={`translate(-38, ${-16 + Math.min(0, leftFootY)})`}>
        <ellipse
          cx={0}
          cy={0}
          rx={30}
          ry={17}
          fill={beakOrange}
          stroke={outline}
          strokeWidth={7}
        />
      </g>
      <g transform={`translate(38, ${-16 + Math.min(0, rightFootY)})`}>
        <ellipse
          cx={0}
          cy={0}
          rx={30}
          ry={17}
          fill={beakOrange}
          stroke={outline}
          strokeWidth={7}
        />
      </g>

      {/* Left Flipper */}
      <g transform={`translate(-84, -138) rotate(${leftArmAngle})`}>
        <ellipse
          cx={-18}
          cy={32}
          rx={22}
          ry={48}
          transform="rotate(20 -18 32)"
          fill={bodyBlue}
          stroke={outline}
          strokeWidth={8}
        />
      </g>

      {/* Right Flipper */}
      <g transform={`translate(84, -138) rotate(${rightArmAngle})`}>
        <ellipse
          cx={18}
          cy={32}
          rx={22}
          ry={48}
          transform="rotate(-20 18 32)"
          fill={bodyBlue}
          stroke={outline}
          strokeWidth={8}
        />
      </g>

      {/* Cute head feather tuft */}
      <g transform={`translate(0, -284) rotate(${tuftBounce})`}>
        <path
          d="M -10 8 Q -18 -20 -2 -26 Q 4 -12 4 4 Q 14 -16 24 -12 Q 20 6 8 10 Z"
          fill={bodyBlue}
          stroke={outline}
          strokeWidth={7}
          strokeLinejoin="round"
        />
      </g>

      {/* Round egg-shaped penguin body */}
      <ellipse
        cx={0}
        cy={-148}
        rx={98}
        ry={132}
        fill={bodyBlue}
        stroke={outline}
        strokeWidth={9}
      />

      {/* Creamy white face & belly mask */}
      <path
        d="M -72 -140 C -72 -232 -28 -244 0 -220 C 28 -244 72 -232 72 -140 C 78 -72 54 -34 0 -34 C -54 -34 -78 -72 -72 -140 Z"
        fill={bellyCream}
      />

      {/* Cozy yellow scarf! */}
      <path
        d="M -78 -134 Q 0 -108 78 -134 Q 82 -112 72 -102 Q 0 -78 -72 -102 Q -82 -112 -78 -134 Z"
        fill="#FFCA3A"
        stroke={outline}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <rect
        x={28}
        y={-114}
        width={24}
        height={46}
        rx={10}
        transform="rotate(-10 28 -114)"
        fill="#FFCA3A"
        stroke={outline}
        strokeWidth={7}
      />

      {/* Rosy cheeks */}
      <ellipse cx={-54} cy={-174} rx={16} ry={10} fill={blush} opacity={0.7} />
      <ellipse cx={54} cy={-174} rx={16} ry={10} fill={blush} opacity={0.7} />

      {/* Eyes */}
      {renderEye(-36, -196, false)}
      {renderEye(36, -196, true)}

      {/* Beak */}
      {renderBeak()}

      {/* Optional sweat drop */}
      {sweatDrop && (
        <path
          d="M 78 -244 Q 90 -222 86 -212 A 10 10 0 1 1 70 -212 Q 66 -222 78 -244 Z"
          fill="#66D9FF"
          stroke={outline}
          strokeWidth={4}
        />
      )}

      {/* Optional held item */}
      {heldItem === "cookie" && (
        <g transform="translate(0, -118)">
          <circle cx={0} cy={0} r={30} fill="#E5A25D" stroke={outline} strokeWidth={7} />
          <circle cx={-10} cy={-8} r={5} fill="#5C3419" />
          <circle cx={10} cy={-4} r={5} fill="#5C3419" />
          <circle cx={0} cy={11} r={5} fill="#5C3419" />
        </g>
      )}
      {heldItem === "apple" && (
        <g transform="translate(0, -118)">
          <circle cx={0} cy={4} r={28} fill="#FF4D6D" stroke={outline} strokeWidth={7} />
          <path d="M 0 -24 Q 4 -36 12 -38" fill="none" stroke="#6B4423" strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={12} cy={-28} rx={10} ry={5} transform="rotate(-24 12 -28)" fill="#8AC926" stroke={outline} strokeWidth={4} />
        </g>
      )}
    </g>
  );
};
