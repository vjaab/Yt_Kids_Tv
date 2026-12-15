import { PandaExpression } from "../characters/MochiPanda";
import { HeldItem } from "../characters/PipoPenguin";

export type SceneTheme = "kitchen" | "meadow" | "snow" | "beach" | "night" | "autumn";
export type CharacterId = "mochi" | "pipo" | "boba" | "lulu";
export type BgmTrack = "bgm-loop" | "bgm-happy" | "bgm-playful" | "bgm-lullaby";
export type SfxName =
  | "pop"
  | "gasp"
  | "boing"
  | "slide-up"
  | "slide-down"
  | "bonk"
  | "wobble"
  | "munch"
  | "tada"
  | "giggle"
  | "countdown"
  | "splash";

export type PropType =
  | "counter"
  | "cookie"
  | "ball"
  | "box"
  | "apple"
  | "butterfly"
  | "cookieJar"
  | "jarLid"
  | "cupcake"
  | "donut"
  | "balloon"
  | "giftBox"
  | "star";

export interface ActorKeyframe {
  frame: number;
  x: number;
  y: number;
  scaleX?: number;
  scaleY?: number;
  size?: number;
  rotation?: number;
  expression?: PandaExpression;
  leftArm?: number;
  rightArm?: number;
  lookX?: number;
  lookY?: number;
  /** Optional jump arc height added mid-transition from previous keyframe */
  jumpArc?: number;
  /** Optional sinusoidal wobble amplitude in degrees during this segment */
  wobbleAmp?: number;
  /** Animate feet walking while moving into this keyframe */
  walk?: boolean;
  sweatDrop?: boolean;
  dizzy?: boolean;
  lightbulb?: boolean;
  heldItem?: HeldItem;
}

export interface ActorTrack {
  id: string;
  character: CharacterId;
  keyframes: ActorKeyframe[];
}

export interface PropKeyframe {
  frame: number;
  x: number;
  y: number;
  rotation?: number;
  scale?: number;
  visible?: boolean;
  /** Optional flutter/bobbing amplitude */
  bobAmp?: number;
}

export interface PropTrack {
  id: string;
  type: PropType;
  layer?: "back" | "front";
  keyframes: PropKeyframe[];
}

export interface SfxCue {
  frame: number;
  sound: SfxName;
  volume?: number;
  durationInFrames?: number;
}

export interface FxCue {
  frame: number;
  type: "dust" | "confetti" | "hearts";
  x: number;
  y: number;
  durationInFrames?: number;
}

export interface CameraKeyframe {
  frame: number;
  zoom: number;
  focusX: number;
  focusY: number;
  shakeAmp?: number;
}

export interface EpisodeConfig {
  id: string;
  title: string;
  theme: SceneTheme;
  durationInFrames: number;
  fps?: number;
  bgmTrack?: BgmTrack;
  bgmVolume?: number;
  camera?: CameraKeyframe[];
  actors: ActorTrack[];
  props: PropTrack[];
  sfx: SfxCue[];
  fx: FxCue[];
}
