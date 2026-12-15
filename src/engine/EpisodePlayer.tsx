import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { MochiPanda } from "../characters/MochiPanda";
import { PipoPenguin } from "../characters/PipoPenguin";
import { BobaPuppy } from "../characters/BobaPuppy";
import { LuluBunny } from "../characters/LuluBunny";
import {
  BouncyBall,
  CelebrationBurst,
  DizzyStars,
  DustPuff,
  GlowingCookie,
  HighCounter,
  IdeaLightbulb,
  KitchenBackground,
  WoodenStepBox,
} from "../props/SceneProps";
import {
  CookieJarBody,
  CookieJarLid,
  FloatingHearts,
  GlowingButterfly,
  MeadowBackground,
  ShinyApple,
  SnowBackground,
} from "../props/ExtraProps";
import {
  AutumnBackground,
  BalloonProp,
  BeachBackground,
  CupcakeProp,
  DonutProp,
  GiftBoxProp,
  NightBackground,
  StarProp,
} from "../props/WorldProps";
import {
  ActorKeyframe,
  CameraKeyframe,
  EpisodeConfig,
  PropKeyframe,
  PropTrack,
} from "./types";

const FLOOR_Y = 1580;

function sampleActor(keyframes: ActorKeyframe[], frame: number) {
  if (keyframes.length === 0) {
    return {
      x: 540,
      y: FLOOR_Y,
      scaleX: 1,
      scaleY: 1,
      size: 1,
      rotation: 0,
      expression: "happy" as const,
      leftArm: 0,
      rightArm: 0,
      lookX: 0,
      lookY: 0,
      walkPhase: 0,
      sweatDrop: false,
      dizzy: false,
      lightbulbProgress: 0,
      heldItem: "none" as const,
    };
  }

  let prev = keyframes[0];
  let next = keyframes[keyframes.length - 1];

  for (let i = 0; i < keyframes.length; i++) {
    if (keyframes[i].frame <= frame) {
      prev = keyframes[i];
      next = keyframes[Math.min(i + 1, keyframes.length - 1)];
    } else {
      break;
    }
  }

  const span = Math.max(1, next.frame - prev.frame);
  const rawT =
    next.frame === prev.frame
      ? 1
      : Math.max(0, Math.min(1, (frame - prev.frame) / span));
  const t = Easing.inOut(Easing.cubic)(rawT);

  const x = interpolate(t, [0, 1], [prev.x, next.x]);
  const baseY = interpolate(t, [0, 1], [prev.y, next.y]);
  const jumpOffset = next.jumpArc ? Math.sin(rawT * Math.PI) * next.jumpArc : 0;
  const y = baseY - jumpOffset;

  const scaleX = interpolate(t, [0, 1], [prev.scaleX ?? 1, next.scaleX ?? 1]);
  const scaleY = interpolate(t, [0, 1], [prev.scaleY ?? 1, next.scaleY ?? 1]);
  const size = interpolate(t, [0, 1], [prev.size ?? 1, next.size ?? 1]);

  const baseRot = interpolate(
    t,
    [0, 1],
    [prev.rotation ?? 0, next.rotation ?? 0]
  );
  const wobble = next.wobbleAmp
    ? Math.sin(frame * 0.48) * next.wobbleAmp
    : 0;
  const rotation = baseRot + wobble;

  const leftArm = interpolate(
    t,
    [0, 1],
    [prev.leftArm ?? 0, next.leftArm ?? 0]
  );
  const rightArm = interpolate(
    t,
    [0, 1],
    [prev.rightArm ?? 0, next.rightArm ?? 0]
  );
  const lookX = interpolate(t, [0, 1], [prev.lookX ?? 0, next.lookX ?? 0]);
  const lookY = interpolate(t, [0, 1], [prev.lookY ?? 0, next.lookY ?? 0]);

  const active = rawT < 0.85 ? prev : next;
  const walkPhase = next.walk && rawT > 0 && rawT < 1 ? frame * 0.65 : 0;
  const lightbulbProgress = prev.lightbulb ? Math.min(1, rawT) : 0;

  return {
    x,
    y,
    scaleX,
    scaleY,
    size,
    rotation,
    expression: active.expression ?? "happy",
    leftArm,
    rightArm,
    lookX,
    lookY,
    walkPhase,
    sweatDrop: Boolean(active.sweatDrop),
    dizzy: Boolean(active.dizzy),
    lightbulbProgress,
    heldItem: active.heldItem ?? "none",
  };
}

function sampleProp(keyframes: PropKeyframe[], frame: number) {
  let prev = keyframes[0];
  let next = keyframes[keyframes.length - 1];
  for (let i = 0; i < keyframes.length; i++) {
    if (keyframes[i].frame <= frame) {
      prev = keyframes[i];
      next = keyframes[Math.min(i + 1, keyframes.length - 1)];
    } else {
      break;
    }
  }
  const span = Math.max(1, next.frame - prev.frame);
  const rawT =
    next.frame === prev.frame
      ? 1
      : Math.max(0, Math.min(1, (frame - prev.frame) / span));
  const t = Easing.inOut(Easing.quad)(rawT);

  const x = interpolate(t, [0, 1], [prev.x, next.x]);
  const bob = prev.bobAmp ? Math.sin(frame * 0.25) * prev.bobAmp : 0;
  const y = interpolate(t, [0, 1], [prev.y, next.y]) + bob;
  const rotation = interpolate(
    t,
    [0, 1],
    [prev.rotation ?? 0, next.rotation ?? 0]
  );
  const scale = interpolate(t, [0, 1], [prev.scale ?? 1, next.scale ?? 1]);
  const visible = prev.visible !== false;

  return { x, y, rotation, scale, visible };
}

function sampleCamera(keyframes: CameraKeyframe[] | undefined, frame: number) {
  // Default framing zooms slightly into the lower-center action so characters fill the 9:16 mobile screen!
  if (!keyframes || keyframes.length === 0) {
    return { zoom: 1.24, focusX: 540, focusY: 1260, shakeX: 0, shakeY: 0 };
  }
  let prev = keyframes[0];
  let next = keyframes[keyframes.length - 1];
  for (let i = 0; i < keyframes.length; i++) {
    if (keyframes[i].frame <= frame) {
      prev = keyframes[i];
      next = keyframes[Math.min(i + 1, keyframes.length - 1)];
    } else {
      break;
    }
  }
  const span = Math.max(1, next.frame - prev.frame);
  const rawT =
    next.frame === prev.frame
      ? 1
      : Math.max(0, Math.min(1, (frame - prev.frame) / span));
  const t = Easing.inOut(Easing.cubic)(rawT);

  const zoom = interpolate(t, [0, 1], [prev.zoom, next.zoom]);
  const focusX = interpolate(t, [0, 1], [prev.focusX, next.focusX]);
  const focusY = interpolate(t, [0, 1], [prev.focusY, next.focusY]);
  const amp = prev.shakeAmp ? prev.shakeAmp * (1 - rawT) : 0;
  const shakeX = amp ? Math.sin(frame * 2.9) * amp : 0;
  const shakeY = amp ? Math.cos(frame * 3.7) * amp : 0;
  return { zoom, focusX, focusY, shakeX, shakeY };
}

export const EpisodePlayer: React.FC<{ config: EpisodeConfig }> = ({
  config,
}) => {
  const frame = useCurrentFrame();
  const cam = sampleCamera(config.camera, frame);

  const renderProp = (track: PropTrack) => {
    const p = sampleProp(track.keyframes, frame);
    if (!p.visible) return null;

    switch (track.type) {
      case "counter":
        return <HighCounter key={track.id} />;
      case "cookie":
        return (
          <GlowingCookie
            key={track.id}
            x={p.x}
            y={p.y}
            frame={frame}
            scale={p.scale}
          />
        );
      case "ball":
        return (
          <BouncyBall
            key={track.id}
            x={p.x}
            y={p.y}
            rotation={p.rotation}
            scaleX={p.scale}
            scaleY={p.scale}
          />
        );
      case "box":
        return <WoodenStepBox key={track.id} x={p.x} y={p.y} />;
      case "apple":
        return (
          <ShinyApple
            key={track.id}
            x={p.x}
            y={p.y}
            rotation={p.rotation}
            scale={p.scale}
          />
        );
      case "butterfly":
        return (
          <GlowingButterfly
            key={track.id}
            x={p.x}
            y={p.y}
            frame={frame}
            rotation={p.rotation}
            scale={p.scale}
          />
        );
      case "cookieJar":
        return (
          <CookieJarBody
            key={track.id}
            x={p.x}
            y={p.y}
            rotation={p.rotation}
            scale={p.scale}
          />
        );
      case "jarLid":
        return (
          <CookieJarLid
            key={track.id}
            x={p.x}
            y={p.y}
            rotation={p.rotation}
            scale={p.scale}
          />
        );
      case "cupcake":
        return <CupcakeProp key={track.id} x={p.x} y={p.y} scale={p.scale} />;
      case "donut":
        return (
          <DonutProp
            key={track.id}
            x={p.x}
            y={p.y}
            rotation={p.rotation}
            scale={p.scale}
          />
        );
      case "balloon":
        return <BalloonProp key={track.id} x={p.x} y={p.y} scale={p.scale} />;
      case "giftBox":
        return (
          <GiftBoxProp
            key={track.id}
            x={p.x}
            y={p.y}
            rotation={p.rotation}
            scale={p.scale}
          />
        );
      case "star":
        return (
          <StarProp
            key={track.id}
            x={p.x}
            y={p.y}
            rotation={p.rotation}
            scale={p.scale}
          />
        );
    }
  };

  const backProps = config.props.filter((p) => (p.layer ?? "back") === "back");
  const frontProps = config.props.filter((p) => p.layer === "front");

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFF4D6" }}>
      {/* Procedural Background Music */}
      <Audio
        src={staticFile(`sfx/${config.bgmTrack ?? "bgm-loop"}.wav`)}
        volume={config.bgmVolume ?? 0.3}
      />

      {/* Synced Procedural Sound Effects */}
      {config.sfx.map((cue, idx) => (
        <Sequence
          key={`${cue.sound}-${cue.frame}-${idx}`}
          from={cue.frame}
          durationInFrames={cue.durationInFrames ?? 36}
        >
          <Audio
            src={staticFile(`sfx/${cue.sound}.wav`)}
            volume={cue.volume ?? 0.88}
          />
        </Sequence>
      ))}

      {/* 9:16 Vector Stage with Dynamic Virtual Camera (Zoom + Focus + Shake) */}
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g
          transform={`translate(${540 + cam.shakeX}, ${960 + cam.shakeY}) scale(${cam.zoom}) translate(${-cam.focusX}, ${-cam.focusY})`}
        >
        {config.theme === "kitchen" && <KitchenBackground frame={frame} />}
        {config.theme === "meadow" && <MeadowBackground frame={frame} />}
        {config.theme === "snow" && <SnowBackground frame={frame} />}
        {config.theme === "beach" && <BeachBackground frame={frame} />}
        {config.theme === "night" && <NightBackground frame={frame} />}
        {config.theme === "autumn" && <AutumnBackground frame={frame} />}

        {/* Back Props */}
        {backProps.map(renderProp)}

        {/* Actors */}
        {config.actors.map((actor) => {
          const a = sampleActor(actor.keyframes, frame);
          return (
            <g key={actor.id}>
              {/* Ground shadow */}
              <ellipse
                cx={a.x}
                cy={FLOOR_Y + 8}
                rx={Math.max(42, 92 - (FLOOR_Y - a.y) * 0.14)}
                ry={17}
                fill="#2B2430"
                opacity={Math.max(0.08, 0.2 - (FLOOR_Y - a.y) * 0.0003)}
              />
              {actor.character === "mochi" ? (
                <MochiPanda
                  x={a.x}
                  y={a.y}
                  scaleX={a.scaleX}
                  scaleY={a.scaleY}
                  size={a.size}
                  rotation={a.rotation}
                  expression={a.expression}
                  leftArmAngle={a.leftArm}
                  rightArmAngle={a.rightArm}
                  lookX={a.lookX}
                  lookY={a.lookY}
                  frame={frame}
                  walkPhase={a.walkPhase}
                  sweatDrop={a.sweatDrop}
                  holdingCookie={a.heldItem === "cookie"}
                />
              ) : actor.character === "pipo" ? (
                <PipoPenguin
                  x={a.x}
                  y={a.y}
                  scaleX={a.scaleX}
                  scaleY={a.scaleY}
                  size={a.size}
                  rotation={a.rotation}
                  expression={a.expression}
                  leftArmAngle={a.leftArm}
                  rightArmAngle={a.rightArm}
                  lookX={a.lookX}
                  lookY={a.lookY}
                  frame={frame}
                  walkPhase={a.walkPhase}
                  sweatDrop={a.sweatDrop}
                  heldItem={a.heldItem}
                />
              ) : actor.character === "boba" ? (
                <BobaPuppy
                  x={a.x}
                  y={a.y}
                  scaleX={a.scaleX}
                  scaleY={a.scaleY}
                  size={a.size}
                  rotation={a.rotation}
                  expression={a.expression}
                  leftArmAngle={a.leftArm}
                  rightArmAngle={a.rightArm}
                  lookX={a.lookX}
                  lookY={a.lookY}
                  frame={frame}
                  walkPhase={a.walkPhase}
                  sweatDrop={a.sweatDrop}
                  heldItem={a.heldItem}
                />
              ) : (
                <LuluBunny
                  x={a.x}
                  y={a.y}
                  scaleX={a.scaleX}
                  scaleY={a.scaleY}
                  size={a.size}
                  rotation={a.rotation}
                  expression={a.expression}
                  leftArmAngle={a.leftArm}
                  rightArmAngle={a.rightArm}
                  lookX={a.lookX}
                  lookY={a.lookY}
                  frame={frame}
                  walkPhase={a.walkPhase}
                  sweatDrop={a.sweatDrop}
                  heldItem={a.heldItem}
                />
              )}
              {a.dizzy && <DizzyStars x={a.x} y={a.y - 320} frame={frame} />}
              {a.lightbulbProgress > 0 && a.lightbulbProgress < 1 && (
                <IdeaLightbulb
                  x={a.x}
                  y={a.y - 360}
                  progress={a.lightbulbProgress}
                />
              )}
            </g>
          );
        })}

        {/* Front Props */}
        {frontProps.map(renderProp)}

        {/* Comic FX */}
        {config.fx.map((fx, idx) => {
          const dur = fx.durationInFrames ?? 32;
          const progress = (frame - fx.frame) / dur;
          if (progress <= 0 || progress >= 1) return null;
          if (fx.type === "dust") {
            return <DustPuff key={idx} x={fx.x} y={fx.y} progress={progress} />;
          }
          if (fx.type === "confetti") {
            return (
              <CelebrationBurst
                key={idx}
                x={fx.x}
                y={fx.y}
                progress={progress}
              />
            );
          }
          return (
            <FloatingHearts key={idx} x={fx.x} y={fx.y} progress={progress} />
          );
        })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
