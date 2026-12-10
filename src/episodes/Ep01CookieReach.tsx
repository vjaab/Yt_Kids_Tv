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

const FLOOR_Y = 1580;

export const Ep01CookieReach: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Default Mochi state
  let mochiX = 420;
  let mochiY = FLOOR_Y;
  let scaleX = 1;
  let scaleY = 1;
  let rotation = 0;
  let expression: PandaExpression = "happy";
  let leftArmAngle = 0;
  let rightArmAngle = 0;
  let lookX = 6;
  let lookY = -8;
  let walkPhase = 0;
  let sweatDrop = false;
  let holdingCookie = false;

  // Props state
  let cookieVisible = true;
  let cookieScale = 1;
  let ballX = -150;
  let ballY = FLOOR_Y - 74;
  let ballRot = 0;
  let ballScaleX = 1;
  let ballScaleY = 1;
  let boxX = -220;
  let boxY = FLOOR_Y;

  // Effects
  let dust1Progress = 0;
  let dust2Progress = 0;
  let showDizzy = false;
  let lightbulbProgress = 0;
  let burstProgress = 0;

  // =========================================================================
  // SCENE 1 (0 - 60f / 0.0s - 2.0s): IMMEDIATE HOOK — Mochi spots the cookie!
  // =========================================================================
  if (frame < 60) {
    mochiX = interpolate(frame, [0, 22], [280, 470], {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
    walkPhase = frame < 22 ? frame * 0.55 : 0;
    lookX = 9;
    lookY = -10;

    if (frame >= 22) {
      const pop = spring({ frame: frame - 22, fps, config: { damping: 9 } });
      scaleY = 1 + (pop - 1) * 0.18 + Math.sin((frame - 22) * 0.4) * 0.04;
      scaleX = 1 / scaleY;
      expression = "excited";
      leftArmAngle = -115;
      rightArmAngle = 115;
    } else {
      expression = "curious";
    }
  }

  // =========================================================================
  // SCENE 2 (60 - 210f / 2.0s - 7.0s): FAIL #1 — The Big Leap & Bonk!
  // =========================================================================
  else if (frame < 210) {
    mochiX = 530;
    lookX = 8;
    lookY = -12;

    if (frame < 80) {
      // Anticipation squash
      const p = (frame - 60) / 20;
      scaleX = interpolate(p, [0, 1], [1, 1.28]);
      scaleY = interpolate(p, [0, 1], [1, 0.72]);
      expression = "strain";
      leftArmAngle = 25;
      rightArmAngle = -25;
      sweatDrop = true;
    } else if (frame < 110) {
      // Big jump up!
      const p = (frame - 80) / 30;
      mochiY = interpolate(p, [0, 1], [FLOOR_Y, 1240], {
        easing: Easing.out(Easing.quad),
      });
      scaleX = interpolate(p, [0, 0.3, 1], [0.8, 0.85, 0.96]);
      scaleY = interpolate(p, [0, 0.3, 1], [1.26, 1.18, 1.05]);
      expression = "excited";
      leftArmAngle = -148;
      rightArmAngle = 152;
    } else if (frame < 126) {
      // Wile E. Coyote hang time — just shy of the cookie!
      mochiY = 1240 + Math.sin((frame - 110) * 0.8) * 6;
      expression = "surprised";
      leftArmAngle = -155 + Math.sin(frame * 1.4) * 14;
      rightArmAngle = 155 - Math.sin(frame * 1.4) * 14;
      sweatDrop = true;
    } else if (frame < 150) {
      // Tumble down
      const p = (frame - 126) / 24;
      mochiY = interpolate(p, [0, 1], [1240, FLOOR_Y], {
        easing: Easing.in(Easing.quad),
      });
      rotation = interpolate(p, [0, 1], [0, -28]);
      expression = "surprised";
      leftArmAngle = -120;
      rightArmAngle = 120;
    } else {
      // BONK! Squashed on floor + dizzy stars
      const t = frame - 150;
      const bounce = Math.exp(-t * 0.14) * Math.cos(t * 0.5);
      scaleX = 1 + bounce * 0.34;
      scaleY = 1 - bounce * 0.28;
      rotation = interpolate(t, [0, 18, 50], [-20, -14, 0], {
        extrapolateRight: "clamp",
      });
      expression = t < 48 ? "dizzy" : "curious";
      showDizzy = t < 48;
      dust1Progress = Math.min(1, t / 24);
      leftArmAngle = 35;
      rightArmAngle = -35;
    }
  }

  // =========================================================================
  // SCENE 3 (210 - 390f / 7.0s - 13.0s): FAIL #2 — Bouncy Ball Balance!
  // =========================================================================
  else if (frame < 390) {
    if (frame < 240) {
      // Lightbulb idea!
      mochiX = 530;
      expression = "excited";
      lookX = 0;
      lookY = -12;
      lightbulbProgress = (frame - 210) / 30;
      leftArmAngle = -120;
      rightArmAngle = 120;
    } else if (frame < 276) {
      // Rolls in red bouncy ball
      const p = (frame - 240) / 36;
      ballX = interpolate(p, [0, 1], [-120, 520], {
        easing: Easing.out(Easing.cubic),
      });
      ballRot = p * 540;
      mochiX = ballX - 115;
      walkPhase = frame * 0.65;
      expression = "happy";
      rightArmAngle = 60;
      lookX = 8;
      lookY = 0;
    } else if (frame < 294) {
      // Hop onto the bouncy ball
      const p = (frame - 276) / 18;
      ballX = 520;
      mochiX = interpolate(p, [0, 1], [405, 520]);
      mochiY =
        FLOOR_Y - Math.sin(p * Math.PI) * 260 - p * 140;
      expression = "excited";
      leftArmAngle = -100;
      rightArmAngle = 100;
    } else if (frame < 342) {
      // Wild precarious wobbling on top of the ball!
      const t = frame - 294;
      const wob = Math.sin(t * 0.42) * (12 + t * 0.35);
      ballX = 520 + Math.sin(t * 0.42) * 18;
      ballRot = Math.sin(t * 0.42) * 24;
      ballScaleX = 1.08 + Math.sin(t * 0.42) * 0.05;
      ballScaleY = 0.92 - Math.sin(t * 0.42) * 0.05;
      mochiX = ballX;
      mochiY = FLOOR_Y - 134;
      rotation = wob;
      expression = t < 26 ? "strain" : "surprised";
      sweatDrop = true;
      leftArmAngle = -95 + Math.sin(t * 0.7) * 45;
      rightArmAngle = 95 - Math.sin(t * 0.7) * 45;
      lookX = 8;
      lookY = -10;
    } else {
      // SPROING! Ball shoots off left, Mochi flops comically!
      const t = frame - 342;
      ballX = interpolate(t, [0, 26], [520, -180], {
        extrapolateRight: "clamp",
        easing: Easing.in(Easing.quad),
      });
      ballY =
        FLOOR_Y -
        74 -
        Math.abs(Math.sin(t * 0.35)) * 180;
      ballRot = -t * 28;

      if (t < 16) {
        const fp = t / 16;
        mochiX = 520;
        mochiY = interpolate(fp, [0, 1], [FLOOR_Y - 134, FLOOR_Y], {
          easing: Easing.in(Easing.quad),
        });
        rotation = interpolate(fp, [0, 1], [24, 16]);
        expression = "surprised";
      } else {
        const bt = t - 16;
        const bounce = Math.exp(-bt * 0.16) * Math.cos(bt * 0.55);
        mochiX = 520;
        mochiY = FLOOR_Y;
        scaleX = 1 + bounce * 0.35;
        scaleY = 1 - bounce * 0.28;
        rotation = interpolate(bt, [0, 26], [14, 0], {
          extrapolateRight: "clamp",
        });
        expression = bt < 24 ? "dizzy" : "curious";
        showDizzy = bt < 24;
        dust2Progress = Math.min(1, bt / 24);
      }
    }
  }

  // =========================================================================
  // SCENE 4 (390 - 525f / 13.0s - 17.5s): SUCCESS #3 — Clever Wooden Box!
  // =========================================================================
  else if (frame < 525) {
    if (frame < 438) {
      // Mochi pushes sturdy wooden step-box next to counter
      const p = (frame - 390) / 48;
      boxX = interpolate(p, [0, 1], [-140, 535], {
        easing: Easing.out(Easing.cubic),
      });
      mochiX = boxX - 135;
      walkPhase = frame * 0.6;
      expression = "strain";
      rightArmAngle = 82;
      leftArmAngle = -20;
      lookX = 8;
      lookY = 0;
    } else if (frame < 462) {
      // Confident hop onto the wooden box!
      const p = (frame - 438) / 24;
      boxX = 535;
      mochiX = interpolate(p, [0, 1], [400, 535]);
      mochiY =
        FLOOR_Y - Math.sin(p * Math.PI) * 260 - p * 210;
      expression = "excited";
      leftArmAngle = -110;
      rightArmAngle = 110;
    } else if (frame < 488) {
      // Reaches right arm effortlessly to grab the cookie!
      const p = (frame - 462) / 26;
      boxX = 535;
      mochiX = 535;
      mochiY = FLOOR_Y - 210;
      expression = "excited";
      lookX = 10;
      lookY = -6;
      rightArmAngle = interpolate(p, [0, 1], [80, 132]);
      leftArmAngle = -40;
    } else {
      // GOT IT!! Victory celebration + confetti burst!
      const t = frame - 488;
      boxX = 535;
      mochiX = 535;
      const hop = Math.abs(Math.sin(t * 0.32)) * 36;
      mochiY = FLOOR_Y - 210 - hop;
      cookieVisible = false;
      holdingCookie = true;
      expression = "excited";
      leftArmAngle = -140;
      rightArmAngle = 140;
      lookX = 0;
      lookY = 0;
      burstProgress = Math.min(1, t / 36);
    }
  }

  // =========================================================================
  // SCENE 5 (525 - 600f / 17.5s - 20.0s): PAYOFF & SEAMLESS LOOP!
  // =========================================================================
  else {
    const t = frame - 525;
    boxX = 535;
    mochiX = 535;
    mochiY = FLOOR_Y - 210;
    holdingCookie = true;
    expression = t < 50 ? "munching" : "wink";
    leftArmAngle = t < 50 ? -52 : -145 + Math.sin(t * 0.7) * 22;
    rightArmAngle = 52;
    lookX = 0;
    lookY = 2;

    // A fresh cookie magically pops onto the plate at the end for a seamless loop!
    if (t >= 48) {
      cookieVisible = true;
      cookieScale = spring({
        frame: t - 48,
        fps,
        config: { damping: 8, stiffness: 180 },
      });
    } else {
      cookieVisible = false;
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#FFF4D6" }}>
      {/* Procedural Background Music Loop */}
      <Audio src={staticFile("sfx/bgm-loop.wav")} volume={0.32} />

      {/* Synced Procedural Cartoon Sound Effects */}
      <Sequence from={22} durationInFrames={20}>
        <Audio src={staticFile("sfx/gasp.wav")} volume={0.85} />
      </Sequence>
      <Sequence from={80} durationInFrames={25}>
        <Audio src={staticFile("sfx/boing.wav")} volume={0.85} />
      </Sequence>
      <Sequence from={84} durationInFrames={25}>
        <Audio src={staticFile("sfx/slide-up.wav")} volume={0.65} />
      </Sequence>
      <Sequence from={126} durationInFrames={24}>
        <Audio src={staticFile("sfx/slide-down.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={150} durationInFrames={20}>
        <Audio src={staticFile("sfx/bonk.wav")} volume={0.95} />
      </Sequence>
      <Sequence from={210} durationInFrames={15}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.9} />
      </Sequence>
      <Sequence from={276} durationInFrames={20}>
        <Audio src={staticFile("sfx/boing.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={296} durationInFrames={42}>
        <Audio src={staticFile("sfx/wobble.wav")} volume={0.8} />
      </Sequence>
      <Sequence from={342} durationInFrames={22}>
        <Audio src={staticFile("sfx/boing.wav")} volume={0.95} />
      </Sequence>
      <Sequence from={358} durationInFrames={20}>
        <Audio src={staticFile("sfx/bonk.wav")} volume={0.95} />
      </Sequence>
      <Sequence from={438} durationInFrames={20}>
        <Audio src={staticFile("sfx/boing.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={488} durationInFrames={45}>
        <Audio src={staticFile("sfx/tada.wav")} volume={0.95} />
      </Sequence>
      <Sequence from={528} durationInFrames={35}>
        <Audio src={staticFile("sfx/munch.wav")} volume={0.95} />
      </Sequence>
      <Sequence from={573} durationInFrames={15}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.8} />
      </Sequence>

      {/* 9:16 Crisp Vector Animation Stage */}
      <svg
        viewBox="0 0 1080 1920"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
      >
        <KitchenBackground frame={frame} />
        <HighCounter />

        {/* Glowing Cookie on High Counter */}
        {cookieVisible && (
          <GlowingCookie
            x={795}
            y={926}
            frame={frame}
            scale={cookieScale}
          />
        )}

        {/* Props */}
        {boxX > -200 && <WoodenStepBox x={boxX} y={boxY} />}
        {ballX > -140 && (
          <BouncyBall
            x={ballX}
            y={ballY}
            rotation={ballRot}
            scaleX={ballScaleX}
            scaleY={ballScaleY}
          />
        )}

        {/* Mochi's Soft Ground Shadow */}
        <ellipse
          cx={mochiX}
          cy={FLOOR_Y + 8}
          rx={Math.max(45, 95 - (FLOOR_Y - mochiY) * 0.14)}
          ry={18}
          fill="#2B2430"
          opacity={Math.max(0.08, 0.2 - (FLOOR_Y - mochiY) * 0.0003)}
        />

        {/* Mochi the Baby Panda */}
        <MochiPanda
          x={mochiX}
          y={mochiY}
          scaleX={scaleX}
          scaleY={scaleY}
          rotation={rotation}
          expression={expression}
          leftArmAngle={leftArmAngle}
          rightArmAngle={rightArmAngle}
          lookX={lookX}
          lookY={lookY}
          frame={frame}
          walkPhase={walkPhase}
          sweatDrop={sweatDrop}
          holdingCookie={holdingCookie}
        />

        {/* Comic FX Layer */}
        <DustPuff x={530} y={FLOOR_Y} progress={dust1Progress} />
        <DustPuff x={520} y={FLOOR_Y} progress={dust2Progress} />
        {showDizzy && (
          <DizzyStars x={mochiX} y={mochiY - 325} frame={frame} />
        )}
        <IdeaLightbulb
          x={mochiX}
          y={mochiY - 365}
          progress={lightbulbProgress}
        />
        <CelebrationBurst x={535} y={1080} progress={burstProgress} />
      </svg>
    </AbsoluteFill>
  );
};
