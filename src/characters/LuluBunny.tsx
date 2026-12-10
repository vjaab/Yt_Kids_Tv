import React from "react";
import { PandaExpression } from "./MochiPanda";
import { HeldItem } from "./PipoPenguin";

export interface LuluBunnyProps {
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

export const LuluBunny: React.FC<LuluBunnyProps> = ({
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
  const breatheY = 1 + Math.sin(frame * 0.17 + 2.1) * 0.02;
  const breatheX = 1 - Math.sin(frame * 0.17 + 2.1) * 0.013;
  const blinkCycle = (frame + 50) % 90;
  const isBlinking =
    blinkCycle >= 82 &&
    blinkCycle <= 86 &&
    expression !== "surprised" &&
    expression !== "dizzy" &&
    expression !== "wink";

  const earSwing = Math.sin(frame * 0.22) * 8;
  const leftFootY = Math.sin(walkPhase) * 14;
  const rightFootY = Math.sin(walkPhase + Math.PI) * 14;

  const outline = "#2B2430";
  const furPink = "#FFE5EC";
  const innerEar = "#FFB3C6";
  const blush = "#FF758F";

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
        <circle cx={cx + lookX - 4} cy={cy + lookY - 4} r={4.2} fill="#FFFFFF" />
        <circle cx={cx + lookX + 4} cy={cy + lookY + 3.5} r={2.2} fill="#FFFFFF" />
        {expression === "excited" && (
          <path
            d={`M ${cx + lookX + 6} ${cy + lookY - 9} L ${cx + lookX + 8} ${cy + lookY - 4} L ${cx + lookX + 13} ${cy + lookY - 2} L ${cx + lookX + 8} ${cy + lookY} L ${cx + lookX + 6} ${cy + lookY + 5} L ${cx + lookX + 4} ${cy + lookY} L ${cx + lookX - 1} ${cy + lookY - 2} L ${cx + lookX + 4} ${cy + lookY - 4} Z`}
            fill="#FFE066"
          />
        )}
      </g>
    );
  };

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotation}) scale(${
        scaleX * breatheX * size
      }, ${scaleY * breatheY * size})`}
    >
      {/* Tall cute bunny ears */}
      <g transform={`translate(-44, -278) rotate(${-12 + earSwing})`}>
        <ellipse cx={0} cy={-56} rx={26} ry={72} fill={furPink} stroke={outline} strokeWidth={8} />
        <ellipse cx={0} cy={-52} rx={12} ry={48} fill={innerEar} />
      </g>
      <g transform={`translate(44, -278) rotate(${12 - earSwing})`}>
        <ellipse cx={0} cy={-56} rx={26} ry={72} fill={furPink} stroke={outline} strokeWidth={8} />
        <ellipse cx={0} cy={-52} rx={12} ry={48} fill={innerEar} />
      </g>

      {/* Feet */}
      <g transform={`translate(-42, ${-22 + Math.min(0, leftFootY)})`}>
        <ellipse cx={0} cy={0} rx={30} ry={20} fill={furPink} stroke={outline} strokeWidth={8} />
      </g>
      <g transform={`translate(42, ${-22 + Math.min(0, rightFootY)})`}>
        <ellipse cx={0} cy={0} rx={30} ry={20} fill={furPink} stroke={outline} strokeWidth={8} />
      </g>

      {/* Arms */}
      <g transform={`translate(-72, -118) rotate(${leftArmAngle})`}>
        <ellipse
          cx={-16}
          cy={26}
          rx={21}
          ry={38}
          transform="rotate(22 -16 26)"
          fill={furPink}
          stroke={outline}
          strokeWidth={8}
        />
      </g>
      <g transform={`translate(72, -118) rotate(${rightArmAngle})`}>
        <ellipse
          cx={16}
          cy={26}
          rx={21}
          ry={38}
          transform="rotate(-22 16 26)"
          fill={furPink}
          stroke={outline}
          strokeWidth={8}
        />
      </g>

      {/* Round bunny body + cute pastel overalls */}
      <ellipse cx={0} cy={-94} rx={82} ry={74} fill={furPink} stroke={outline} strokeWidth={9} />
      <path
        d="M -68 -96 Q 0 -86 68 -96 Q 74 -44 0 -24 Q -74 -44 -68 -96 Z"
        fill="#A2D2FF"
        stroke={outline}
        strokeWidth={7}
      />

      {/* Head */}
      <ellipse cx={0} cy={-212} rx={100} ry={88} fill={furPink} stroke={outline} strokeWidth={9} />

      {/* Rosy cheeks */}
      <ellipse cx={-62} cy={-186} rx={19} ry={11} fill={blush} opacity={0.55} />
      <ellipse cx={62} cy={-186} rx={19} ry={11} fill={blush} opacity={0.55} />

      {/* Eyes */}
      {renderEye(-38, -212, false)}
      {renderEye(38, -212, true)}

      {/* Pink triangle bunny nose */}
      <path d="M -10 -192 L 10 -192 L 0 -180 Z" fill="#FF758F" stroke={outline} strokeWidth={4} strokeLinejoin="round" />

      {/* Mouth */}
      {expression === "excited" || expression === "munching" ? (
        <path
          d="M -16 -174 Q 0 -146 16 -174 Z"
          fill="#FF6B8B"
          stroke={outline}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      ) : expression === "surprised" ? (
        <ellipse cx={0} cy={-168} rx={10} ry={13} fill="#FF6B8B" stroke={outline} strokeWidth={5} />
      ) : (
        <path
          d="M -16 -174 Q -8 -164 0 -172 Q 8 -164 16 -174"
          fill="none"
          stroke={outline}
          strokeWidth={5}
          strokeLinecap="round"
        />
      )}

      {sweatDrop && (
        <path
          d="M 84 -254 Q 96 -232 92 -222 A 10 10 0 1 1 76 -222 Q 72 -232 84 -254 Z"
          fill="#66D9FF"
          stroke={outline}
          strokeWidth={4}
        />
      )}

      {heldItem === "cookie" && (
        <g transform="translate(0, -132)">
          <circle cx={0} cy={0} r={30} fill="#E5A25D" stroke={outline} strokeWidth={7} />
          <circle cx={-10} cy={-8} r={5} fill="#5C3419" />
          <circle cx={10} cy={-4} r={5} fill="#5C3419" />
          <circle cx={0} cy={11} r={5} fill="#5C3419" />
        </g>
      )}
      {heldItem === "apple" && (
        <g transform="translate(0, -132)">
          <circle cx={0} cy={4} r={28} fill="#FF4D6D" stroke={outline} strokeWidth={7} />
          <path d="M 0 -24 Q 4 -36 12 -38" fill="none" stroke="#6B4423" strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};
