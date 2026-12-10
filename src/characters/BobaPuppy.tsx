import React from "react";
import { PandaExpression } from "./MochiPanda";
import { HeldItem } from "./PipoPenguin";

export interface BobaPuppyProps {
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

export const BobaPuppy: React.FC<BobaPuppyProps> = ({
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
  const breatheY = 1 + Math.sin(frame * 0.15 + 0.5) * 0.018;
  const breatheX = 1 - Math.sin(frame * 0.15 + 0.5) * 0.012;
  const blinkCycle = (frame + 18) % 94;
  const isBlinking =
    blinkCycle >= 86 &&
    blinkCycle <= 90 &&
    expression !== "surprised" &&
    expression !== "dizzy" &&
    expression !== "wink";

  const tailWag = Math.sin(frame * 0.55) * 22;
  const earBounce = Math.sin(frame * 0.24) * 5;
  const leftFootY = Math.sin(walkPhase) * 14;
  const rightFootY = Math.sin(walkPhase + Math.PI) * 14;

  const outline = "#2B2430";
  const furGold = "#F4A261";
  const furCream = "#FFF3E0";
  const earBrown = "#C97A40";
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
      {/* Happy wagging tail */}
      <g transform={`translate(76, -86) rotate(${tailWag})`}>
        <ellipse
          cx={24}
          cy={-10}
          rx={26}
          ry={15}
          transform="rotate(-35 24 -10)"
          fill={furGold}
          stroke={outline}
          strokeWidth={7}
        />
      </g>

      {/* Feet */}
      <g transform={`translate(-44, ${-22 + Math.min(0, leftFootY)})`}>
        <ellipse cx={0} cy={0} rx={28} ry={21} fill={furCream} stroke={outline} strokeWidth={8} />
      </g>
      <g transform={`translate(44, ${-22 + Math.min(0, rightFootY)})`}>
        <ellipse cx={0} cy={0} rx={28} ry={21} fill={furCream} stroke={outline} strokeWidth={8} />
      </g>

      {/* Arms */}
      <g transform={`translate(-76, -118) rotate(${leftArmAngle})`}>
        <ellipse
          cx={-16}
          cy={26}
          rx={22}
          ry={40}
          transform="rotate(22 -16 26)"
          fill={furGold}
          stroke={outline}
          strokeWidth={8}
        />
      </g>
      <g transform={`translate(76, -118) rotate(${rightArmAngle})`}>
        <ellipse
          cx={16}
          cy={26}
          rx={22}
          ry={40}
          transform="rotate(-22 16 26)"
          fill={furGold}
          stroke={outline}
          strokeWidth={8}
        />
      </g>

      {/* Chubby body */}
      <ellipse cx={0} cy={-94} rx={86} ry={76} fill={furGold} stroke={outline} strokeWidth={9} />
      <ellipse cx={0} cy={-86} rx={56} ry={54} fill={furCream} />

      {/* Cute red collar + gold bell */}
      <path
        d="M -68 -144 Q 0 -122 68 -144 Q 72 -128 62 -120 Q 0 -100 -62 -120 Q -72 -128 -68 -144 Z"
        fill="#E63946"
        stroke={outline}
        strokeWidth={6}
      />
      <circle cx={0} cy={-114} r={14} fill="#FFE066" stroke={outline} strokeWidth={5} />

      {/* Floppy puppy ears */}
      <g transform={`translate(-96, -242) rotate(${18 + earBounce})`}>
        <ellipse cx={-10} cy={32} rx={28} ry={52} fill={earBrown} stroke={outline} strokeWidth={8} />
      </g>
      <g transform={`translate(96, -242) rotate(${-18 - earBounce})`}>
        <ellipse cx={10} cy={32} rx={28} ry={52} fill={earBrown} stroke={outline} strokeWidth={8} />
      </g>

      {/* Head */}
      <ellipse cx={0} cy={-212} rx={104} ry={90} fill={furGold} stroke={outline} strokeWidth={9} />
      {/* Cream snout patch */}
      <ellipse cx={0} cy={-184} rx={62} ry={44} fill={furCream} />

      {/* Rosy cheeks */}
      <ellipse cx={-64} cy={-186} rx={18} ry={11} fill={blush} opacity={0.65} />
      <ellipse cx={64} cy={-186} rx={18} ry={11} fill={blush} opacity={0.65} />

      {/* Eyes */}
      {renderEye(-40, -214, false)}
      {renderEye(40, -214, true)}

      {/* Nose */}
      <ellipse cx={0} cy={-190} rx={14} ry={10} fill={outline} />
      <ellipse cx={-4} cy={-193} rx={4.5} ry={2.4} fill="#6E657A" />

      {/* Mouth / tongue */}
      {expression === "excited" || expression === "munching" ? (
        <path
          d="M -18 -174 Q 0 -144 18 -174 Z"
          fill="#FF6B8B"
          stroke={outline}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      ) : expression === "surprised" ? (
        <ellipse cx={0} cy={-168} rx={11} ry={14} fill="#FF6B8B" stroke={outline} strokeWidth={5} />
      ) : (
        <path
          d="M -18 -174 Q -9 -162 0 -172 Q 9 -162 18 -174"
          fill="none"
          stroke={outline}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      )}

      {sweatDrop && (
        <path
          d="M 86 -254 Q 98 -232 94 -222 A 10 10 0 1 1 78 -222 Q 74 -232 86 -254 Z"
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
