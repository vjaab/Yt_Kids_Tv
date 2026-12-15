import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MochiPanda, PandaExpression } from "../characters/MochiPanda";
import { PipoPenguin } from "../characters/PipoPenguin";
import { BobaPuppy } from "../characters/BobaPuppy";
import { LuluBunny } from "../characters/LuluBunny";
import {
  BouncyBall,
  CelebrationBurst,
  DizzyStars,
  DustPuff,
  GlowingCookie,
  KitchenBackground,
} from "../props/SceneProps";
import {
  FloatingHearts,
  MeadowBackground,
  ShinyApple,
  SnowBackground,
} from "../props/ExtraProps";
import {
  AutumnBackground,
  BeachBackground,
  CupcakeProp,
  DonutProp,
  GiftBoxProp,
  NightBackground,
  StarProp,
} from "../props/WorldProps";
import { CharacterId, PropType, SceneTheme } from "../engine/types";
import { ManifestEntry } from "../engine/generateEpisode";

const OUTLINE = "#2B2430";

const RenderBackground: React.FC<{ theme: SceneTheme; frame: number }> = ({
  theme,
  frame,
}) => {
  switch (theme) {
    case "meadow":
      return <MeadowBackground frame={frame} />;
    case "snow":
      return <SnowBackground frame={frame} />;
    case "beach":
      return <BeachBackground frame={frame} />;
    case "night":
      return <NightBackground frame={frame} />;
    case "autumn":
      return <AutumnBackground frame={frame} />;
    default:
      return <KitchenBackground frame={frame} />;
  }
};

const RenderActor: React.FC<{
  character: CharacterId;
  x: number;
  y: number;
  size?: number;
  rotation?: number;
  scaleX?: number;
  scaleY?: number;
  expression: PandaExpression;
  leftArmAngle?: number;
  rightArmAngle?: number;
  frame: number;
  walkPhase?: number;
}> = ({
  character,
  x,
  y,
  size = 1.15,
  rotation = 0,
  scaleX = 1,
  scaleY = 1,
  expression,
  leftArmAngle = 0,
  rightArmAngle = 0,
  frame,
  walkPhase = 0,
}) => {
  const common = {
    x,
    y,
    size,
    rotation,
    scaleX,
    scaleY,
    expression,
    leftArmAngle,
    rightArmAngle,
    frame,
    walkPhase,
  };
  if (character === "pipo") return <PipoPenguin {...common} />;
  if (character === "boba") return <BobaPuppy {...common} />;
  if (character === "lulu") return <LuluBunny {...common} />;
  return <MochiPanda {...common} />;
};

const RenderPrize: React.FC<{
  type: PropType;
  x: number;
  y: number;
  frame: number;
  scale?: number;
}> = ({ type, x, y, frame, scale = 1.6 }) => {
  switch (type) {
    case "cupcake":
      return <CupcakeProp x={x} y={y} scale={scale} />;
    case "donut":
      return <DonutProp x={x} y={y} scale={scale} />;
    case "giftBox":
      return <GiftBoxProp x={x} y={y} scale={scale} />;
    case "star":
      return <StarProp x={x} y={y} scale={scale} />;
    case "apple":
      return <ShinyApple x={x} y={y} scale={scale} />;
    default:
      return <GlowingCookie x={x} y={y} frame={frame} scale={scale * 0.85} />;
  }
};

// ============================================================================
// FORMAT 1: 3-DOOR MYSTERY SURPRISE (2s Countdown + 2 Silly Fails + Big Prize)
// ============================================================================
export const MysteryDoorsShort: React.FC<{ entry: ManifestEntry }> = ({
  entry,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lead = entry.cast[0] ?? "mochi";

  const doors = [
    { num: "1", x: 220, color: "#FF595E" },
    { num: "2", x: 540, color: "#FFCA3A" },
    { num: "3", x: 860, color: "#1982C4" },
  ];

  // Camera zoom & bonk shake
  const camZoom =
    frame < 65
      ? interpolate(frame, [0, 65], [1.14, 1.04])
      : frame >= 340
        ? interpolate(frame, [340, 410], [1.04, 1.24], {
            extrapolateRight: "clamp",
          })
        : 1.04;
  const shake =
    (frame >= 145 && frame < 165) || (frame >= 265 && frame < 285)
      ? Math.sin(frame * 3.2) * 18
      : 0;

  // Countdown badge (frames 10 - 65)
  const countdownNum =
    frame < 28 ? "3" : frame < 46 ? "2" : frame < 64 ? "1" : "";

  // Door open progress
  const door1Open = frame >= 120 ? Math.min(1, (frame - 120) / 16) : 0;
  const door2Open = frame >= 240 ? Math.min(1, (frame - 240) / 16) : 0;
  const door3Open = frame >= 355 ? Math.min(1, (frame - 355) / 16) : 0;

  // Character position & reaction
  let charX = 540;
  let charY = 1580;
  let expression: PandaExpression = "excited";
  let leftArm = -110;
  let rightArm = 110;
  let rot = 0;

  if (frame < 70) {
    charX = 540;
    expression = "curious";
    leftArm = -30 + Math.sin(frame * 0.3) * 20;
    rightArm = 30 - Math.sin(frame * 0.3) * 20;
  } else if (frame < 190) {
    charX = interpolate(frame, [70, 115], [540, 220], {
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    if (frame >= 145) {
      expression = "dizzy";
      rot = -20;
      charY = 1580;
    } else {
      expression = "excited";
      rightArm = 130;
    }
  } else if (frame < 310) {
    charX = interpolate(frame, [190, 235], [220, 540], {
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    if (frame >= 262) {
      expression = "surprised";
      rot = 16;
    } else {
      expression = "curious";
    }
  } else {
    charX = interpolate(frame, [310, 350], [540, 820], {
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    if (frame >= 370) {
      const hop = Math.abs(Math.sin((frame - 370) * 0.3)) * 55;
      charY = 1580 - hop;
      expression = frame > 435 ? "wink" : "excited";
      leftArm = -145;
      rightArm = 145;
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFF4D6" }}>
      <Audio src={staticFile(`sfx/${entry.bgm}.wav`)} volume={0.34} />
      <Sequence from={10} durationInFrames={60}>
        <Audio src={staticFile("sfx/countdown.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={120} durationInFrames={24}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={142} durationInFrames={28}>
        <Audio src={staticFile("sfx/boing.wav")} volume={0.95} />
      </Sequence>
      <Sequence from={148} durationInFrames={24}>
        <Audio src={staticFile("sfx/bonk.wav")} volume={0.95} />
      </Sequence>
      <Sequence from={240} durationInFrames={24}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={258} durationInFrames={35}>
        <Audio src={staticFile("sfx/giggle.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={355} durationInFrames={24}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={368} durationInFrames={50}>
        <Audio src={staticFile("sfx/tada.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={425} durationInFrames={35}>
        <Audio src={staticFile("sfx/giggle.wav")} volume={0.95} />
      </Sequence>

      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <g
          transform={`translate(${540 + shake}, 960) scale(${camZoom}) translate(-540, -960)`}
        >
          <RenderBackground theme={entry.theme} frame={frame} />

          {/* Giant Question Mark / Countdown Header */}
          <g transform="translate(540, 390)">
            <circle
              cx={0}
              cy={0}
              r={105}
              fill="#FFFFFF"
              stroke={OUTLINE}
              strokeWidth={12}
            />
            <text
              x={0}
              y={42}
              textAnchor="middle"
              fontSize={128}
              fontWeight="900"
              fontFamily="Arial Rounded MT Bold, Helvetica, sans-serif"
              fill={countdownNum ? "#FF595E" : "#FF9F1C"}
            >
              {countdownNum || "?"}
            </text>
          </g>

          {/* 3 Big Bright Doors */}
          {doors.map((d, idx) => {
            const open = idx === 0 ? door1Open : idx === 1 ? door2Open : door3Open;
            return (
              <g key={d.num} transform={`translate(${d.x}, 980)`}>
                {/* Dark interior behind door */}
                <rect
                  x={-130}
                  y={-210}
                  width={260}
                  height={420}
                  rx={120}
                  fill="#2B2430"
                  stroke={OUTLINE}
                  strokeWidth={10}
                />

                {/* Reveal inside Door 1: Silly bouncy ball */}
                {idx === 0 && open > 0.4 && (
                  <BouncyBall
                    x={0}
                    y={40 + (frame > 135 ? Math.min(200, (frame - 135) * 16) : 0)}
                    rotation={frame * 12}
                    scaleX={1.1}
                    scaleY={1.1}
                  />
                )}

                {/* Reveal inside Door 2: Silly floating bubbles */}
                {idx === 1 && open > 0.4 && (
                  <g>
                    {[
                      { dx: -40, dy: -40, r: 34 },
                      { dx: 45, dy: -10, r: 28 },
                      { dx: 0, dy: 55, r: 42 },
                    ].map((b, bi) => (
                      <circle
                        key={bi}
                        cx={b.dx + Math.sin(frame * 0.2 + bi) * 14}
                        cy={b.dy - Math.min(180, (frame - 245) * 4)}
                        r={b.r}
                        fill="#8EE3FF"
                        fillOpacity={0.75}
                        stroke="#FFFFFF"
                        strokeWidth={6}
                      />
                    ))}
                  </g>
                )}

                {/* Reveal inside Door 3: GIANT SPARKLING PRIZE! */}
                {idx === 2 && open > 0.3 && (
                  <g
                    transform={`scale(${spring({
                      frame: Math.max(0, frame - 360),
                      fps,
                      config: { damping: 7 },
                    })})`}
                  >
                    <circle cx={0} cy={20} r={105} fill="#FFE066" opacity={0.45} />
                    <RenderPrize
                      type={entry.targetProp}
                      x={0}
                      y={20}
                      frame={frame}
                      scale={1.85}
                    />
                  </g>
                )}

                {/* Swinging Door Panel */}
                <g transform={`translate(-130, 0) scale(${1 - open * 0.88}, 1) translate(130, 0)`}>
                  <rect
                    x={-130}
                    y={-210}
                    width={260}
                    height={420}
                    rx={120}
                    fill={d.color}
                    stroke={OUTLINE}
                    strokeWidth={10}
                  />
                  <circle
                    cx={86}
                    cy={20}
                    r={18}
                    fill="#FFE066"
                    stroke={OUTLINE}
                    strokeWidth={6}
                  />
                  <text
                    x={0}
                    y={10}
                    textAnchor="middle"
                    fontSize={120}
                    fontWeight="900"
                    fontFamily="Arial Rounded MT Bold, Helvetica, sans-serif"
                    fill="#FFFFFF"
                    stroke={OUTLINE}
                    strokeWidth={5}
                  >
                    {d.num}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Cute Character */}
          <RenderActor
            character={lead}
            x={charX}
            y={charY}
            size={1.25}
            rotation={rot}
            expression={expression}
            leftArmAngle={leftArm}
            rightArmAngle={rightArm}
            frame={frame}
          />
          {expression === "dizzy" && (
            <DizzyStars x={charX} y={charY - 380} frame={frame} />
          )}

          {/* FX */}
          {frame >= 148 && frame < 176 && (
            <DustPuff x={220} y={1580} progress={(frame - 148) / 28} />
          )}
          {frame >= 370 && frame < 415 && (
            <CelebrationBurst x={860} y={960} progress={(frame - 370) / 45} />
          )}
          {frame >= 395 && frame < 450 && (
            <FloatingHearts x={820} y={1180} progress={(frame - 395) / 55} />
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ============================================================================
// FORMAT 2: COLOR-MIXING BLOBS (Visual Science + Slapstick + Rainbow Transform)
// ============================================================================
const COLOR_RECIPES = [
  { c1: "#FF4D6D", c2: "#FFE066", mix: "#FF9F1C", label: "ORANGE!" },
  { c1: "#3A86FF", c2: "#FFE066", mix: "#8AC926", label: "GREEN!" },
  { c1: "#FF4D6D", c2: "#3A86FF", mix: "#9B5DE5", label: "PURPLE!" },
  { c1: "#FF4D6D", c2: "#FFFFFF", mix: "#FF8FAB", label: "PINK!" },
];

const ColorBlob: React.FC<{
  x: number;
  y: number;
  r: number;
  color: string;
  frame: number;
  dizzy?: boolean;
  excited?: boolean;
}> = ({ x, y, r, color, frame, dizzy, excited }) => {
  const sx = 1 + Math.sin(frame * 0.22) * 0.06;
  const sy = 1 - Math.sin(frame * 0.22) * 0.06;
  return (
    <g transform={`translate(${x}, ${y}) scale(${sx}, ${sy})`}>
      <ellipse
        cx={0}
        cy={0}
        rx={r}
        ry={r * 0.92}
        fill={color}
        stroke={OUTLINE}
        strokeWidth={11}
      />
      <ellipse
        cx={-r * 0.35}
        cy={-r * 0.38}
        rx={r * 0.2}
        ry={r * 0.12}
        transform={`rotate(-25 ${-r * 0.35} ${-r * 0.38})`}
        fill="#FFFFFF"
        opacity={0.55}
      />
      {/* Glossy cartoon eyes */}
      <circle cx={-r * 0.28} cy={-r * 0.06} r={r * 0.14} fill={OUTLINE} />
      <circle cx={r * 0.28} cy={-r * 0.06} r={r * 0.14} fill={OUTLINE} />
      <circle cx={-r * 0.32} cy={-r * 0.11} r={r * 0.055} fill="#FFFFFF" />
      <circle cx={r * 0.24} cy={-r * 0.11} r={r * 0.055} fill="#FFFFFF" />
      {/* Rosy cheeks */}
      <ellipse cx={-r * 0.48} cy={r * 0.12} rx={r * 0.13} ry={r * 0.08} fill="#FF758F" opacity={0.6} />
      <ellipse cx={r * 0.48} cy={r * 0.12} rx={r * 0.13} ry={r * 0.08} fill="#FF758F" opacity={0.6} />
      {/* Mouth */}
      {dizzy ? (
        <ellipse cx={0} cy={r * 0.2} rx={r * 0.1} ry={r * 0.12} fill="#FF6B8B" stroke={OUTLINE} strokeWidth={5} />
      ) : excited ? (
        <path
          d={`M ${-r * 0.24} ${r * 0.14} Q 0 ${r * 0.44} ${r * 0.24} ${r * 0.14} Z`}
          fill="#FF6B8B"
          stroke={OUTLINE}
          strokeWidth={6}
          strokeLinejoin="round"
        />
      ) : (
        <path
          d={`M ${-r * 0.18} ${r * 0.16} Q 0 ${r * 0.32} ${r * 0.18} ${r * 0.16}`}
          fill="none"
          stroke={OUTLINE}
          strokeWidth={7}
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

export const ColorMixShort: React.FC<{ entry: ManifestEntry }> = ({
  entry,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const recipe = COLOR_RECIPES[entry.seed % COLOR_RECIPES.length];

  const merged = frame >= 325;
  const shake =
    (frame >= 115 && frame < 135) || (frame >= 325 && frame < 345)
      ? Math.sin(frame * 3.1) * 20
      : 0;

  let b1x = 260;
  let b1y = 1120;
  let b2x = 820;
  let b2y = 1120;
  let dizzy = false;

  if (frame < 75) {
    b1x = interpolate(frame, [0, 45], [-120, 270], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) });
    b2x = interpolate(frame, [0, 45], [1200, 810], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) });
  } else if (frame < 175) {
    // Fail #1: Charge and BONK bounce back!
    if (frame < 115) {
      b1x = interpolate(frame, [75, 115], [270, 445], { easing: Easing.in(Easing.quad) });
      b2x = interpolate(frame, [75, 115], [810, 635], { easing: Easing.in(Easing.quad) });
    } else {
      b1x = interpolate(frame, [115, 155], [445, 220], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
      b2x = interpolate(frame, [115, 155], [635, 860], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
      dizzy = frame < 160;
    }
  } else if (frame < 270) {
    // Fail #2: One jumps right over the other!
    const p = (frame - 175) / 70;
    b1x = interpolate(Math.min(1, p), [0, 1], [220, 820]);
    b1y = 1120 - Math.sin(Math.min(1, p) * Math.PI) * 340;
    b2x = interpolate(Math.min(1, p), [0, 1], [860, 260]);
  } else if (!merged) {
    // Success #3: Hug in the center!
    const p = (frame - 270) / 55;
    b1x = interpolate(p, [0, 1], [820, 540], { easing: Easing.in(Easing.cubic) });
    b2x = interpolate(p, [0, 1], [260, 540], { easing: Easing.in(Easing.cubic) });
  }

  const mixPop = merged
    ? spring({ frame: frame - 325, fps, config: { damping: 7, stiffness: 150 } })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFF9EC" }}>
      <Audio src={staticFile(`sfx/${entry.bgm}.wav`)} volume={0.34} />
      <Sequence from={10} durationInFrames={25}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={114} durationInFrames={28}>
        <Audio src={staticFile("sfx/bonk.wav")} volume={0.95} />
      </Sequence>
      <Sequence from={180} durationInFrames={30}>
        <Audio src={staticFile("sfx/boing.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={215} durationInFrames={35}>
        <Audio src={staticFile("sfx/giggle.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={324} durationInFrames={35}>
        <Audio src={staticFile("sfx/splash.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={336} durationInFrames={50}>
        <Audio src={staticFile("sfx/tada.wav")} volume={1.0} />
      </Sequence>

      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <g transform={`translate(${shake}, 0)`}>
          <RenderBackground theme={entry.theme} frame={frame} />

          {/* Visual Color Equation Header (Zero Reading Required!) */}
          <g transform="translate(540, 420)">
            <rect x={-420} y={-110} width={840} height={220} rx={64} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={12} />
            <circle cx={-280} cy={0} r={66} fill={recipe.c1} stroke={OUTLINE} strokeWidth={9} />
            <text x={-145} y={32} textAnchor="middle" fontSize={96} fontWeight="900" fill={OUTLINE}>+</text>
            <circle cx={-10} cy={0} r={66} fill={recipe.c2} stroke={OUTLINE} strokeWidth={9} />
            <text x={125} y={32} textAnchor="middle" fontSize={96} fontWeight="900" fill={OUTLINE}>=</text>
            <circle
              cx={275}
              cy={0}
              r={68}
              fill={merged ? recipe.mix : "#EDF2F4"}
              stroke={OUTLINE}
              strokeWidth={9}
            />
            {!merged && (
              <text x={275} y={32} textAnchor="middle" fontSize={90} fontWeight="900" fill="#FF595E">?</text>
            )}
          </g>

          {/* Blobs */}
          {!merged ? (
            <>
              <ColorBlob x={b1x} y={b1y} r={135} color={recipe.c1} frame={frame} dizzy={dizzy} />
              <ColorBlob x={b2x} y={b2y} r={135} color={recipe.c2} frame={frame + 12} dizzy={dizzy} />
            </>
          ) : (
            <g transform={`translate(540, 1100) scale(${mixPop})`}>
              <circle cx={0} cy={0} r={240} fill={recipe.mix} opacity={0.28} />
              <ColorBlob x={0} y={0} r={195} color={recipe.mix} frame={frame} excited />
            </g>
          )}

          {/* FX */}
          {frame >= 115 && frame < 145 && (
            <DustPuff x={540} y={1120} progress={(frame - 115) / 30} />
          )}
          {frame >= 325 && frame < 375 && (
            <CelebrationBurst x={540} y={1100} progress={(frame - 325) / 50} />
          )}
          {frame >= 360 && frame < 430 && (
            <FloatingHearts x={540} y={960} progress={(frame - 360) / 70} />
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ============================================================================
// FORMAT 3: BOUNCY BALLOON COUNTING 1-2-3-4-5 (High Toddler Replay Value!)
// ============================================================================
export const BalloonCountShort: React.FC<{ entry: ManifestEntry }> = ({
  entry,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lead = entry.cast[0] ?? "mochi";

  const balloons = [
    { num: 1, x: 200, y: 820, color: "#FF595E", popFrame: 70 },
    { num: 2, x: 370, y: 690, color: "#FFCA3A", popFrame: 140 },
    { num: 3, x: 540, y: 780, color: "#8AC926", popFrame: 210 },
    { num: 4, x: 710, y: 680, color: "#1982C4", popFrame: 280 },
    { num: 5, x: 880, y: 800, color: "#9B5DE5", popFrame: 350 },
  ];

  const poppedCount = balloons.filter((b) => frame >= b.popFrame).length;
  const activeIdx = Math.min(4, poppedCount);
  const targetB = balloons[activeIdx];

  // Character hops from balloon to balloon!
  let charX = 200;
  let charY = 1560;
  let expression: PandaExpression = "excited";

  if (frame < 385) {
    const prevX = activeIdx === 0 ? 120 : balloons[activeIdx - 1].x;
    const startF = activeIdx === 0 ? 0 : balloons[activeIdx - 1].popFrame + 10;
    const endF = targetB.popFrame;
    const p = Math.max(0, Math.min(1, (frame - startF) / Math.max(1, endF - startF)));
    charX = interpolate(p, [0, 1], [prevX, targetB.x]);
    charY = 1560 - Math.sin(p * Math.PI) * 520;
  } else {
    charX = interpolate(frame, [385, 420], [880, 540], { extrapolateRight: "clamp" });
    const hop = Math.abs(Math.sin((frame - 385) * 0.3)) * 55;
    charY = 1560 - hop;
    expression = frame > 435 ? "wink" : "excited";
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#D4F4FF" }}>
      <Audio src={staticFile(`sfx/${entry.bgm}.wav`)} volume={0.34} />
      {balloons.map((b) => (
        <React.Fragment key={b.num}>
          <Sequence from={Math.max(0, b.popFrame - 24)} durationInFrames={24}>
            <Audio src={staticFile("sfx/boing.wav")} volume={0.75} />
          </Sequence>
          <Sequence from={b.popFrame} durationInFrames={20}>
            <Audio src={staticFile("sfx/pop.wav")} volume={0.95} />
          </Sequence>
        </React.Fragment>
      ))}
      <Sequence from={360} durationInFrames={50}>
        <Audio src={staticFile("sfx/tada.wav")} volume={1.0} />
      </Sequence>
      <Sequence from={405} durationInFrames={35}>
        <Audio src={staticFile("sfx/giggle.wav")} volume={0.95} />
      </Sequence>

      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <RenderBackground theme={entry.theme} frame={frame} />

        {/* Big Counter Display at Top */}
        <g transform="translate(540, 360)">
          <circle cx={0} cy={0} r={118} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={12} />
          <text
            x={0}
            y={46}
            textAnchor="middle"
            fontSize={140}
            fontWeight="900"
            fontFamily="Arial Rounded MT Bold, Helvetica, sans-serif"
            fill={poppedCount === 5 ? "#8AC926" : "#FF595E"}
          >
            {poppedCount}
          </text>
        </g>

        {/* 5 Giant Numbered Balloons */}
        {balloons.map((b) => {
          const isPopped = frame >= b.popFrame;
          const bob = Math.sin(frame * 0.12 + b.num) * 18;
          if (isPopped) {
            const p = (frame - b.popFrame) / 28;
            return p < 1 ? (
              <CelebrationBurst key={b.num} x={b.x} y={b.y} progress={p} />
            ) : null;
          }
          const popScale = spring({ frame, fps, config: { damping: 10 } });
          return (
            <g
              key={b.num}
              transform={`translate(${b.x}, ${b.y + bob}) scale(${popScale})`}
            >
              <path
                d="M 0 108 Q -16 165 10 220"
                fill="none"
                stroke={OUTLINE}
                strokeWidth={7}
                strokeLinecap="round"
              />
              <ellipse
                cx={0}
                cy={0}
                rx={82}
                ry={102}
                fill={b.color}
                stroke={OUTLINE}
                strokeWidth={10}
              />
              <ellipse
                cx={-28}
                cy={-34}
                rx={18}
                ry={32}
                transform="rotate(-20 -28 -34)"
                fill="#FFFFFF"
                opacity={0.55}
              />
              <text
                x={0}
                y={28}
                textAnchor="middle"
                fontSize={88}
                fontWeight="900"
                fontFamily="Arial Rounded MT Bold, Helvetica, sans-serif"
                fill="#FFFFFF"
                stroke={OUTLINE}
                strokeWidth={4}
              >
                {b.num}
              </text>
            </g>
          );
        })}

        {/* Cute Jumping Character */}
        <RenderActor
          character={lead}
          x={charX}
          y={charY}
          size={1.25}
          expression={expression}
          leftArmAngle={-135}
          rightArmAngle={135}
          frame={frame}
        />

        {frame >= 360 && frame < 420 && (
          <CelebrationBurst x={540} y={880} progress={(frame - 360) / 60} />
        )}
        {frame >= 390 && frame < 455 && (
          <FloatingHearts x={540} y={1140} progress={(frame - 390) / 65} />
        )}
      </svg>
    </AbsoluteFill>
  );
};
