import {
  BgmTrack,
  CharacterId,
  EpisodeConfig,
  PropType,
  SceneTheme,
} from "./types";

export type GagArchetype =
  | "high-reach"
  | "tower-stack"
  | "chase-catch"
  | "stuck-open"
  | "mystery-doors"
  | "color-mix"
  | "balloon-count";

export interface ManifestEntry {
  id: string;
  day: number;
  slot: "AM" | "PM";
  date: string;
  title: string;
  hashtags: string;
  archetype: GagArchetype;
  theme: SceneTheme;
  cast: CharacterId[];
  bgm: BgmTrack;
  targetProp: PropType;
  seed: number;
  status: "pending" | "rendered";
  outputPath?: string;
}

function seededOffset(seed: number, range: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  const frac = x - Math.floor(x);
  return Math.round((frac * 2 - 1) * range);
}

export function compileManifestEntry(entry: ManifestEntry): EpisodeConfig {
  const lead = entry.cast[0] ?? "mochi";
  const buddy = entry.cast[1];
  const jitter = seededOffset(entry.seed, 18);

  if (entry.archetype === "high-reach") {
    const heldSuccess =
      entry.targetProp === "apple" ? "apple" : "cookie";
    return {
      id: entry.id,
      title: entry.title,
      theme: entry.theme,
      durationInFrames: 540,
      fps: 30,
      bgmTrack: entry.bgm,
      bgmVolume: entry.slot === "PM" ? 0.3 : 0.36,
      camera: [
        { frame: 0, zoom: 1.48, focusX: 520, focusY: 1220 },
        { frame: 45, zoom: 1.24, focusX: 560, focusY: 1240 },
        { frame: 136, zoom: 1.38, focusX: 520, focusY: 1360, shakeAmp: 22 },
        { frame: 175, zoom: 1.24, focusX: 540, focusY: 1260 },
        { frame: 346, zoom: 1.38, focusX: 520, focusY: 1360, shakeAmp: 22 },
        { frame: 385, zoom: 1.22, focusX: 550, focusY: 1240 },
        { frame: 465, zoom: 1.44, focusX: 550, focusY: 1180 },
        { frame: 540, zoom: 1.44, focusX: 550, focusY: 1180 },
      ],
      actors: [
        {
          id: "lead",
          character: lead,
          keyframes: [
            { frame: 0, x: 250 + jitter, y: 1580, expression: "curious", lookX: 8, lookY: -10 },
            { frame: 35, x: 460, y: 1580, walk: true, expression: "excited", leftArm: -115, rightArm: 115, lookX: 8, lookY: -10 },
            { frame: 65, x: 520, y: 1580, scaleX: 1.28, scaleY: 0.72, expression: "strain", sweatDrop: true },
            { frame: 105, x: 520, y: 1580, jumpArc: 340 + jitter, expression: "excited", leftArm: -150, rightArm: 150 },
            { frame: 138, x: 520, y: 1580, rotation: -24, scaleX: 1.3, scaleY: 0.72, expression: "dizzy", dizzy: true },
            { frame: 185, x: 520, y: 1580, rotation: 0, expression: "excited", lightbulb: true, leftArm: -120, rightArm: 120 },
            { frame: 240, x: 410, y: 1580, walk: true, expression: "happy", rightArm: 70 },
            { frame: 268, x: 520, y: 1440, jumpArc: 180, expression: "excited", leftArm: -120, rightArm: 120 },
            { frame: 315, x: 520, y: 1440, expression: "surprised", wobbleAmp: 22, sweatDrop: true },
            { frame: 348, x: 520, y: 1580, rotation: 22, scaleX: 1.28, scaleY: 0.74, expression: "dizzy", dizzy: true },
            { frame: 395, x: 400, y: 1580, walk: true, expression: "strain", rightArm: 85 },
            { frame: 430, x: 535, y: 1370, jumpArc: 190, expression: "excited", leftArm: -120, rightArm: 135 },
            { frame: 468, x: 535, y: 1370, jumpArc: 70, expression: "excited", leftArm: -145, rightArm: 145, heldItem: heldSuccess },
            { frame: 508, x: 535, y: 1370, expression: "munching", leftArm: -55, rightArm: 55, heldItem: heldSuccess },
            { frame: 540, x: 535, y: 1370, expression: "wink", leftArm: -145, rightArm: 55, heldItem: heldSuccess },
          ],
        },
        ...(buddy
          ? [
              {
                id: "buddy",
                character: buddy,
                keyframes: [
                  { frame: 0, x: 140, y: 1580, expression: "happy" as const, lookX: 8 },
                  { frame: 140, x: 180, y: 1580, expression: "surprised" as const, leftArm: -120, rightArm: 120 },
                  { frame: 348, x: 180, y: 1580, expression: "surprised" as const, leftArm: -120, rightArm: 120 },
                  { frame: 468, x: 240, y: 1580, jumpArc: 130, expression: "excited" as const, leftArm: -145, rightArm: 145 },
                  { frame: 540, x: 240, y: 1580, expression: "wink" as const, leftArm: -130, rightArm: 130 },
                ],
              },
            ]
          : []),
      ],
      props: [
        {
          id: "counter",
          type: "counter",
          layer: "back",
          keyframes: [
            { frame: 0, x: 650, y: 970 },
            { frame: 540, x: 650, y: 970 },
          ],
        },
        {
          id: "target",
          type: entry.targetProp,
          layer: "front",
          keyframes: [
            { frame: 0, x: 795, y: 926, bobAmp: 4 },
            { frame: 458, x: 795, y: 926, visible: true },
            { frame: 465, x: 795, y: 926, visible: false },
            { frame: 515, x: 795, y: 926, visible: true, scale: 1 },
            { frame: 540, x: 795, y: 926, visible: true, scale: 1 },
          ],
        },
        {
          id: "ball",
          type: "ball",
          layer: "back",
          keyframes: [
            { frame: 0, x: -140, y: 1506, rotation: 0 },
            { frame: 205, x: -140, y: 1506, rotation: 0 },
            { frame: 248, x: 520, y: 1506, rotation: 540 },
            { frame: 318, x: 520, y: 1506, rotation: 540 },
            { frame: 348, x: -180, y: 1420, rotation: 0 },
            { frame: 540, x: -180, y: 1420, rotation: 0 },
          ],
        },
        {
          id: "box",
          type: "box",
          layer: "back",
          keyframes: [
            { frame: 0, x: -200, y: 1580 },
            { frame: 365, x: -200, y: 1580 },
            { frame: 405, x: 535, y: 1580 },
            { frame: 540, x: 535, y: 1580 },
          ],
        },
      ],
      sfx: [
        { frame: 30, sound: "gasp", volume: 0.85 },
        { frame: 68, sound: "boing", volume: 0.85 },
        { frame: 72, sound: "slide-up", volume: 0.65 },
        { frame: 118, sound: "slide-down", volume: 0.72 },
        { frame: 136, sound: "bonk", volume: 0.95 },
        { frame: 185, sound: "pop", volume: 0.9 },
        { frame: 260, sound: "boing", volume: 0.75 },
        { frame: 274, sound: "wobble", volume: 0.8, durationInFrames: 40 },
        { frame: 318, sound: "boing", volume: 0.95 },
        { frame: 346, sound: "bonk", volume: 0.95 },
        { frame: 422, sound: "boing", volume: 0.75 },
        { frame: 462, sound: "tada", volume: 0.95, durationInFrames: 45 },
        { frame: 504, sound: "munch", volume: 0.9, durationInFrames: 32 },
      ],
      fx: [
        { frame: 138, type: "dust", x: 520, y: 1580, durationInFrames: 26 },
        { frame: 348, type: "dust", x: 520, y: 1580, durationInFrames: 26 },
        { frame: 465, type: "confetti", x: 535, y: 1120, durationInFrames: 40 },
        { frame: 490, type: "hearts", x: 535, y: 1180, durationInFrames: 45 },
      ],
    };
  }

  if (entry.archetype === "tower-stack") {
    const partner = buddy ?? (lead === "mochi" ? "pipo" : "mochi");
    const stackProp = entry.targetProp;
    return {
      id: entry.id,
      title: entry.title,
      theme: entry.theme,
      durationInFrames: 540,
      fps: 30,
      bgmTrack: entry.bgm,
      bgmVolume: entry.slot === "PM" ? 0.3 : 0.35,
      camera: [
        { frame: 0, zoom: 1.42, focusX: 540, focusY: 1340 },
        { frame: 45, zoom: 1.22, focusX: 540, focusY: 1320 },
        { frame: 150, zoom: 1.34, focusX: 540, focusY: 1360, shakeAmp: 20 },
        { frame: 195, zoom: 1.22, focusX: 540, focusY: 1320 },
        { frame: 330, zoom: 1.34, focusX: 540, focusY: 1360, shakeAmp: 20 },
        { frame: 375, zoom: 1.22, focusX: 540, focusY: 1300 },
        { frame: 455, zoom: 1.42, focusX: 540, focusY: 1280 },
        { frame: 540, zoom: 1.42, focusX: 540, focusY: 1280 },
      ],
      actors: [
        {
          id: "lead",
          character: lead,
          keyframes: [
            { frame: 0, x: 220 + jitter, y: 1580, expression: "happy", lookX: 8 },
            { frame: 35, x: 340, y: 1580, walk: true, expression: "excited", rightArm: 110, lookX: 8 },
            { frame: 110, x: 340, y: 1580, expression: "happy", rightArm: 80, lookX: 8 },
            { frame: 155, x: 310, y: 1580, rotation: -18, scaleX: 1.2, scaleY: 0.82, expression: "surprised", leftArm: -130, rightArm: 130 },
            { frame: 190, x: 330, y: 1580, rotation: 0, expression: "dizzy", dizzy: true },
            { frame: 235, x: 360, y: 1580, expression: "strain", wobbleAmp: 14, leftArm: -100, rightArm: 100, sweatDrop: true },
            { frame: 295, x: 360, y: 1580, expression: "surprised", wobbleAmp: 22, sweatDrop: true },
            { frame: 330, x: 280, y: 1580, rotation: -25, scaleX: 1.26, scaleY: 0.76, expression: "dizzy", dizzy: true },
            { frame: 370, x: 340, y: 1580, rotation: 0, expression: "excited", lightbulb: true, leftArm: -120, rightArm: 120 },
            { frame: 420, x: 365, y: 1580, walk: true, expression: "happy", rightArm: 120, lookX: 8, lookY: -8 },
            { frame: 465, x: 365, y: 1580, jumpArc: 140, expression: "excited", leftArm: -145, rightArm: 145 },
            { frame: 505, x: 365, y: 1580, expression: "wink", leftArm: -145, rightArm: 40, lookX: 0 },
            { frame: 540, x: 365, y: 1580, expression: "happy", leftArm: -125, rightArm: 40 },
          ],
        },
        {
          id: "buddy",
          character: partner,
          keyframes: [
            { frame: 0, x: 880 - jitter, y: 1580, expression: "excited", lookX: -8 },
            { frame: 40, x: 760, y: 1580, walk: true, expression: "excited", leftArm: -110, lookX: -8 },
            { frame: 115, x: 760, y: 1580, scaleX: 1.25, scaleY: 0.75, expression: "strain", lookX: -8 },
            { frame: 145, x: 570, y: 1580, jumpArc: 300, rotation: -16, expression: "excited", leftArm: -140, rightArm: 140 },
            { frame: 165, x: 730, y: 1580, rotation: 22, scaleX: 1.28, scaleY: 0.75, expression: "dizzy", dizzy: true },
            { frame: 215, x: 740, y: 1580, rotation: 0, expression: "curious", lookX: -8 },
            { frame: 295, x: 740, y: 1580, expression: "surprised", leftArm: -120, rightArm: 120, lookX: -8 },
            { frame: 330, x: 800, y: 1580, rotation: 24, scaleX: 1.24, scaleY: 0.78, expression: "dizzy", dizzy: true },
            { frame: 375, x: 730, y: 1580, rotation: 0, expression: "happy", lookX: -8 },
            { frame: 430, x: 695, y: 1580, jumpArc: 190, expression: "excited", leftArm: -135, rightArm: 120, lookX: -8, lookY: -10 },
            { frame: 470, x: 725, y: 1580, jumpArc: 140, expression: "excited", leftArm: -145, rightArm: 145 },
            { frame: 510, x: 725, y: 1580, expression: "wink", leftArm: -40, rightArm: 145, lookX: 0 },
            { frame: 540, x: 725, y: 1580, expression: "happy", leftArm: -40, rightArm: 130 },
          ],
        },
      ],
      props: [
        {
          id: "item1",
          type: stackProp,
          layer: "front",
          keyframes: [
            { frame: 0, x: 540, y: 1532, rotation: 0 },
            { frame: 145, x: 540, y: 1532, rotation: 0 },
            { frame: 168, x: 450, y: 1532, rotation: -120 },
            { frame: 220, x: 540, y: 1532, rotation: 0 },
            { frame: 315, x: 540, y: 1532, rotation: 0 },
            { frame: 340, x: 480, y: 1532, rotation: -90 },
            { frame: 395, x: 540, y: 1532, rotation: 0 },
            { frame: 540, x: 540, y: 1532, rotation: 0 },
          ],
        },
        {
          id: "item2",
          type: stackProp,
          layer: "front",
          keyframes: [
            { frame: 0, x: 430, y: 1532, rotation: 0 },
            { frame: 75, x: 540, y: 1442, rotation: 0 },
            { frame: 145, x: 540, y: 1442, rotation: 0 },
            { frame: 172, x: 635, y: 1532, rotation: 220 },
            { frame: 245, x: 540, y: 1442, rotation: 0 },
            { frame: 295, x: 556, y: 1444, rotation: 22 },
            { frame: 335, x: 670, y: 1532, rotation: 260 },
            { frame: 415, x: 540, y: 1442, rotation: 0 },
            { frame: 540, x: 540, y: 1442, rotation: 0 },
          ],
        },
        {
          id: "item3",
          type: stackProp,
          layer: "front",
          keyframes: [
            { frame: 0, x: 650, y: 1532, rotation: 0 },
            { frame: 145, x: 650, y: 1532, rotation: 0 },
            { frame: 175, x: 850, y: 1532, rotation: 300 },
            { frame: 270, x: 545, y: 1352, rotation: -14 },
            { frame: 300, x: 578, y: 1362, rotation: 35 },
            { frame: 340, x: 880, y: 1532, rotation: 420 },
            { frame: 425, x: 540, y: 1352, rotation: 0 },
            { frame: 540, x: 540, y: 1352, rotation: 0 },
          ],
        },
      ],
      sfx: [
        { frame: 35, sound: "gasp", volume: 0.8 },
        { frame: 75, sound: "pop", volume: 0.85 },
        { frame: 120, sound: "boing", volume: 0.85 },
        { frame: 150, sound: "bonk", volume: 0.95 },
        { frame: 245, sound: "pop", volume: 0.85 },
        { frame: 265, sound: "wobble", volume: 0.85, durationInFrames: 42 },
        { frame: 318, sound: "slide-down", volume: 0.8 },
        { frame: 330, sound: "bonk", volume: 0.95 },
        { frame: 370, sound: "pop", volume: 0.9 },
        { frame: 418, sound: "boing", volume: 0.8 },
        { frame: 445, sound: "tada", volume: 0.95, durationInFrames: 45 },
      ],
      fx: [
        { frame: 152, type: "dust", x: 540, y: 1580, durationInFrames: 28 },
        { frame: 330, type: "dust", x: 540, y: 1580, durationInFrames: 28 },
        { frame: 448, type: "confetti", x: 540, y: 1220, durationInFrames: 42 },
        { frame: 485, type: "hearts", x: 540, y: 1260, durationInFrames: 48 },
      ],
    };
  }

  if (entry.archetype === "chase-catch") {
    return {
      id: entry.id,
      title: entry.title,
      theme: entry.theme,
      durationInFrames: 540,
      fps: 30,
      bgmTrack: entry.bgm,
      bgmVolume: entry.slot === "PM" ? 0.3 : 0.35,
      camera: [
        { frame: 0, zoom: 1.42, focusX: 520, focusY: 1260 },
        { frame: 45, zoom: 1.22, focusX: 540, focusY: 1260 },
        { frame: 126, zoom: 1.36, focusX: 660, focusY: 1360, shakeAmp: 20 },
        { frame: 175, zoom: 1.22, focusX: 540, focusY: 1260 },
        { frame: 368, zoom: 1.36, focusX: 740, focusY: 1360, shakeAmp: 20 },
        { frame: 415, zoom: 1.28, focusX: 540, focusY: 1300 },
        { frame: 470, zoom: 1.5, focusX: 540, focusY: 1320 },
        { frame: 540, zoom: 1.5, focusX: 540, focusY: 1320 },
      ],
      actors: [
        {
          id: "lead",
          character: lead,
          keyframes: [
            { frame: 0, x: 260 + jitter, y: 1580, expression: "curious", lookX: 8, lookY: -10 },
            { frame: 35, x: 380, y: 1580, walk: true, expression: "excited", leftArm: -115, rightArm: 115, lookX: 8, lookY: -10 },
            { frame: 65, x: 420, y: 1580, scaleX: 1.28, scaleY: 0.72, expression: "strain", sweatDrop: true },
            { frame: 105, x: 660, y: 1580, jumpArc: 340 + jitter, rotation: 20, expression: "excited", leftArm: -145, rightArm: 145 },
            { frame: 128, x: 700, y: 1580, rotation: 34, scaleX: 1.32, scaleY: 0.7, expression: "dizzy", dizzy: true },
            { frame: 180, x: 660, y: 1580, rotation: 0, expression: "curious", lookX: -8, lookY: -10 },
            { frame: 215, x: 660, y: 1580, expression: "excited", lightbulb: true, leftArm: -120, rightArm: 120 },
            { frame: 260, x: 460, y: 1580, walk: true, expression: "happy", lookX: -6, lookY: -8 },
            { frame: 288, x: 460, y: 1440, jumpArc: 180, expression: "excited", leftArm: -130, rightArm: 130 },
            { frame: 325, x: 460, y: 1440, expression: "surprised", wobbleAmp: 24, sweatDrop: true },
            { frame: 355, x: 780, y: 1580, jumpArc: 240, rotation: 360, expression: "surprised" },
            { frame: 375, x: 780, y: 1580, rotation: 360, scaleX: 1.3, scaleY: 0.72, expression: "dizzy", dizzy: true },
            { frame: 420, x: 540, y: 1580, walk: true, rotation: 360, expression: "happy", leftArm: 0, rightArm: 0, lookX: 0, lookY: -4 },
            { frame: 465, x: 540, y: 1580, rotation: 360, expression: "excited", leftArm: -100, rightArm: 100, lookX: 0, lookY: -8 },
            { frame: 505, x: 540, y: 1580, rotation: 360, expression: "wink", leftArm: -130, rightArm: 130 },
            { frame: 540, x: 540, y: 1580, rotation: 360, expression: "happy", leftArm: -110, rightArm: 110 },
          ],
        },
      ],
      props: [
        {
          id: "ball",
          type: "ball",
          layer: "back",
          keyframes: [
            { frame: 0, x: -140, y: 1506, rotation: 0 },
            { frame: 220, x: -140, y: 1506, rotation: 0 },
            { frame: 265, x: 460, y: 1506, rotation: 540 },
            { frame: 325, x: 460, y: 1506, rotation: 540 },
            { frame: 360, x: -180, y: 1440, rotation: 0 },
            { frame: 540, x: -180, y: 1440, rotation: 0 },
          ],
        },
        {
          id: "flyer",
          type: entry.targetProp,
          layer: "front",
          keyframes: [
            { frame: 0, x: 720, y: 1140, bobAmp: 24 },
            { frame: 75, x: 680, y: 1160, bobAmp: 22 },
            { frame: 112, x: 360, y: 980, bobAmp: 28 },
            { frame: 230, x: 440, y: 1020, bobAmp: 24 },
            { frame: 315, x: 460, y: 1020, bobAmp: 24 },
            { frame: 350, x: 760, y: 960, bobAmp: 26 },
            { frame: 420, x: 620, y: 1100, bobAmp: 18 },
            { frame: 468, x: 540, y: 1390, bobAmp: 4 },
            { frame: 540, x: 540, y: 1390, bobAmp: 4 },
          ],
        },
      ],
      sfx: [
        { frame: 30, sound: "gasp", volume: 0.85 },
        { frame: 68, sound: "boing", volume: 0.85 },
        { frame: 72, sound: "slide-up", volume: 0.65 },
        { frame: 112, sound: "slide-down", volume: 0.7 },
        { frame: 126, sound: "bonk", volume: 0.95 },
        { frame: 215, sound: "pop", volume: 0.9 },
        { frame: 280, sound: "boing", volume: 0.8 },
        { frame: 295, sound: "wobble", volume: 0.8, durationInFrames: 36 },
        { frame: 328, sound: "boing", volume: 0.95 },
        { frame: 368, sound: "bonk", volume: 0.95 },
        { frame: 466, sound: "tada", volume: 0.95, durationInFrames: 45 },
      ],
      fx: [
        { frame: 128, type: "dust", x: 700, y: 1580, durationInFrames: 28 },
        { frame: 370, type: "dust", x: 780, y: 1580, durationInFrames: 28 },
        { frame: 468, type: "confetti", x: 540, y: 1340, durationInFrames: 40 },
        { frame: 485, type: "hearts", x: 540, y: 1280, durationInFrames: 50 },
      ],
    };
  }

  // Default: "stuck-open" duo teamwork!
  const partner = buddy ?? (lead === "mochi" ? "pipo" : "mochi");
  return {
    id: entry.id,
    title: entry.title,
    theme: entry.theme,
    durationInFrames: 540,
    fps: 30,
    bgmTrack: entry.bgm,
    bgmVolume: entry.slot === "PM" ? 0.3 : 0.35,
    camera: [
      { frame: 0, zoom: 1.4, focusX: 540, focusY: 1340 },
      { frame: 45, zoom: 1.22, focusX: 540, focusY: 1320 },
      { frame: 130, zoom: 1.36, focusX: 340, focusY: 1360, shakeAmp: 20 },
      { frame: 175, zoom: 1.22, focusX: 540, focusY: 1320 },
      { frame: 326, zoom: 1.36, focusX: 700, focusY: 1360, shakeAmp: 20 },
      { frame: 375, zoom: 1.22, focusX: 540, focusY: 1320 },
      { frame: 444, zoom: 1.44, focusX: 540, focusY: 1260, shakeAmp: 14 },
      { frame: 540, zoom: 1.44, focusX: 540, focusY: 1280 },
    ],
    actors: [
      {
        id: "lead",
        character: lead,
        keyframes: [
          { frame: 0, x: 260 + jitter, y: 1580, expression: "excited", lookX: 8 },
          { frame: 38, x: 410, y: 1580, walk: true, expression: "excited", rightArm: 115, lookX: 8 },
          { frame: 65, x: 430, y: 1580, scaleX: 0.92, scaleY: 1.08, rotation: -14, expression: "strain", wobbleAmp: 8, rightArm: 130, sweatDrop: true },
          { frame: 105, x: 405, y: 1580, rotation: -22, expression: "strain", wobbleAmp: 10, rightArm: 135, sweatDrop: true },
          { frame: 130, x: 210, y: 1580, jumpArc: 150, rotation: -45, scaleX: 1.28, scaleY: 0.74, expression: "dizzy", dizzy: true },
          { frame: 185, x: 280, y: 1580, rotation: 0, expression: "curious", lookX: 8 },
          { frame: 325, x: 280, y: 1580, expression: "surprised", lookX: 8 },
          { frame: 355, x: 300, y: 1580, expression: "excited", lightbulb: true, leftArm: -120, rightArm: 120 },
          { frame: 395, x: 415, y: 1580, walk: true, expression: "strain", rightArm: 132, wobbleAmp: 8, sweatDrop: true },
          { frame: 438, x: 385, y: 1580, rotation: -16, expression: "strain", rightArm: 138, wobbleAmp: 10, sweatDrop: true },
          { frame: 456, x: 340, y: 1580, jumpArc: 120, rotation: 0, expression: "excited", leftArm: -145, rightArm: 145, heldItem: "cookie" },
          { frame: 495, x: 340, y: 1580, expression: "munching", leftArm: -60, rightArm: 60, heldItem: "cookie" },
          { frame: 540, x: 340, y: 1580, expression: "wink", leftArm: -140, rightArm: 60, heldItem: "cookie" },
        ],
      },
      {
        id: "buddy",
        character: partner,
        keyframes: [
          { frame: 0, x: 830 - jitter, y: 1580, expression: "happy", lookX: -8 },
          { frame: 165, x: 800, y: 1580, expression: "surprised", lookX: -8 },
          { frame: 200, x: 740, y: 1580, walk: true, expression: "excited", leftArm: -115, lookX: -8 },
          { frame: 240, x: 540, y: 1350, jumpArc: 260, expression: "excited", leftArm: -140, rightArm: 140 },
          { frame: 270, x: 540, y: 1350, scaleX: 1.26, scaleY: 0.74, expression: "strain", wobbleAmp: 14 },
          { frame: 310, x: 820, y: 1580, jumpArc: 240, rotation: 30, expression: "surprised" },
          { frame: 330, x: 820, y: 1580, rotation: 24, scaleX: 1.28, scaleY: 0.74, expression: "dizzy", dizzy: true },
          { frame: 370, x: 760, y: 1580, rotation: 0, expression: "excited", lookX: -8 },
          { frame: 395, x: 665, y: 1580, walk: true, expression: "strain", leftArm: -132, wobbleAmp: 8, sweatDrop: true },
          { frame: 438, x: 695, y: 1580, rotation: 16, expression: "strain", leftArm: -138, wobbleAmp: 10, sweatDrop: true },
          { frame: 456, x: 740, y: 1580, jumpArc: 120, rotation: 0, expression: "excited", leftArm: -145, rightArm: 145, heldItem: "cookie" },
          { frame: 495, x: 740, y: 1580, expression: "munching", leftArm: -60, rightArm: 60, heldItem: "cookie" },
          { frame: 540, x: 740, y: 1580, expression: "wink", leftArm: -60, rightArm: 140, heldItem: "cookie" },
        ],
      },
    ],
    props: [
      {
        id: "jar",
        type: "cookieJar",
        layer: "back",
        keyframes: [
          { frame: 0, x: 540, y: 1580, scale: 1.15 },
          { frame: 540, x: 540, y: 1580, scale: 1.15 },
        ],
      },
      {
        id: "lid",
        type: "jarLid",
        layer: "front",
        keyframes: [
          { frame: 0, x: 540, y: 1344, rotation: 0, scale: 1.15 },
          { frame: 438, x: 540, y: 1344, rotation: 0, scale: 1.15 },
          { frame: 465, x: 540, y: 820, rotation: 220, scale: 1.15 },
          { frame: 500, x: 540, y: -140, rotation: 540, scale: 1.15 },
          { frame: 540, x: 540, y: -140, rotation: 540, scale: 1.15 },
        ],
      },
    ],
    sfx: [
      { frame: 30, sound: "gasp", volume: 0.85 },
      { frame: 70, sound: "wobble", volume: 0.75, durationInFrames: 36 },
      { frame: 115, sound: "slide-down", volume: 0.75 },
      { frame: 130, sound: "bonk", volume: 0.95 },
      { frame: 215, sound: "boing", volume: 0.85 },
      { frame: 275, sound: "boing", volume: 0.95 },
      { frame: 322, sound: "bonk", volume: 0.95 },
      { frame: 355, sound: "pop", volume: 0.9 },
      { frame: 400, sound: "wobble", volume: 0.8, durationInFrames: 38 },
      { frame: 442, sound: "pop", volume: 1.0 },
      { frame: 448, sound: "tada", volume: 0.95, durationInFrames: 45 },
      { frame: 492, sound: "munch", volume: 0.95, durationInFrames: 35 },
    ],
    fx: [
      { frame: 130, type: "dust", x: 210, y: 1580, durationInFrames: 28 },
      { frame: 326, type: "dust", x: 820, y: 1580, durationInFrames: 28 },
      { frame: 444, type: "confetti", x: 540, y: 1240, durationInFrames: 42 },
      { frame: 488, type: "hearts", x: 540, y: 1260, durationInFrames: 48 },
    ],
  };
}
