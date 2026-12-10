import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const OUT_DIR = path.resolve(process.cwd(), "public/sfx");

fs.mkdirSync(OUT_DIR, { recursive: true });

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  // RIFF header
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);

  // fmt chunk
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // Byte rate
  buffer.writeUInt16LE(2, 32); // Block align
  buffer.writeUInt16LE(16, 34); // Bits per sample

  // data chunk
  buffer.write("data", 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  fs.writeFileSync(path.join(OUT_DIR, filename), buffer);
}

function synth(durationSec, fn) {
  const length = Math.floor(durationSec * SAMPLE_RATE);
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    out[i] = fn(i / SAMPLE_RATE, i / length);
  }
  return out;
}

// 1. Bubble pop (appear / lightbulb / sparkle)
const pop = synth(0.16, (t, p) => {
  const freq = 320 + 950 * Math.pow(p, 0.55);
  const env = Math.sin(Math.PI * p) * Math.exp(-t * 14);
  return Math.sin(2 * Math.PI * freq * t) * env * 0.85;
});
writeWav("pop.wav", pop);

// 2. Cute squeak / gasp (excited discovery)
const gasp = synth(0.28, (t, p) => {
  const freq = 620 + 520 * Math.sin(Math.PI * Math.min(1, p * 1.4));
  const env = Math.sin(Math.PI * p) * Math.exp(-t * 4);
  const tone =
    Math.sin(2 * Math.PI * freq * t) * 0.7 +
    Math.sin(4 * Math.PI * freq * t) * 0.2;
  return tone * env * 0.7;
});
writeWav("gasp.wav", gasp);

// 3. Cartoon boing (springy jump / ball bounce)
let boingPhase = 0;
const boing = synth(0.55, (t, p) => {
  const baseFreq = 180 + 260 * Math.exp(-t * 4.5);
  const vibrato = Math.sin(2 * Math.PI * 19 * t) * 55 * Math.exp(-t * 3.5);
  const freq = baseFreq + vibrato;
  boingPhase += (2 * Math.PI * freq) / SAMPLE_RATE;
  const env = Math.min(1, t / 0.015) * Math.exp(-t * 4.5) * (1 - p * 0.2);
  return (Math.sin(boingPhase) * 0.75 + Math.sin(boingPhase * 2) * 0.2) * env * 0.8;
});
writeWav("boing.wav", boing);

// 4. Slide whistle UP (leap / stretch)
let upPhase = 0;
const slideUp = synth(0.45, (t, p) => {
  const freq = 420 + 920 * Math.pow(p, 0.85);
  upPhase += (2 * Math.PI * freq) / SAMPLE_RATE;
  const env = Math.min(1, t / 0.02) * (1 - Math.pow(p, 3));
  return Math.sin(upPhase) * env * 0.55;
});
writeWav("slide-up.wav", slideUp);

// 5. Slide whistle DOWN (comedic slip / tumble)
let downPhase = 0;
const slideDown = synth(0.55, (t, p) => {
  const freq = 1180 - 820 * Math.pow(p, 0.8);
  downPhase += (2 * Math.PI * freq) / SAMPLE_RATE;
  const env = Math.min(1, t / 0.02) * (1 - Math.pow(p, 3.5));
  return Math.sin(downPhase) * env * 0.55;
});
writeWav("slide-down.wav", slideDown);

// 6. Harmless cartoon bonk / plop
let bonkPhase = 0;
const bonk = synth(0.32, (t) => {
  const freq = 240 * Math.exp(-t * 11) + 75;
  bonkPhase += (2 * Math.PI * freq) / SAMPLE_RATE;
  const env = Math.exp(-t * 12);
  const thud = Math.sin(bonkPhase) * 0.8;
  const knock = Math.sin(2 * Math.PI * 520 * t) * Math.exp(-t * 35) * 0.35;
  return (thud + knock) * env * 0.9;
});
writeWav("bonk.wav", bonk);

// 7. Precarious wobble (balancing on bouncy ball)
let wobPhase = 0;
const wobble = synth(1.2, (t, p) => {
  const freq = 340 + 130 * Math.sin(2 * Math.PI * 6.5 * t);
  wobPhase += (2 * Math.PI * freq) / SAMPLE_RATE;
  const env = Math.sin(Math.PI * p) * 0.55;
  return Math.sin(wobPhase) * env * 0.6;
});
writeWav("wobble.wav", wobble);

// 8. Cute cookie munch / crunch (3 quick bites)
let noiseSeed = 1337;
function rand() {
  noiseSeed = (noiseSeed * 16807) % 2147483647;
  return (noiseSeed / 2147483647) * 2 - 1;
}
const munch = synth(0.9, (t) => {
  const bites = [0.05, 0.32, 0.58];
  let val = 0;
  for (const b of bites) {
    const dt = t - b;
    if (dt >= 0 && dt < 0.16) {
      const env = Math.exp(-dt * 28) * Math.sin(Math.PI * (dt / 0.16));
      const crunch = rand() * 0.55 + Math.sin(2 * Math.PI * 460 * dt) * 0.35;
      val += crunch * env;
    }
  }
  return val * 0.75;
});
writeWav("munch.wav", munch);

// 9. Cheerful marimba/chime victory fanfare (C5 -> E5 -> G5 -> C6)
const fanfareNotes = [
  { freq: 523.25, start: 0.0, dur: 0.25 },
  { freq: 659.25, start: 0.11, dur: 0.25 },
  { freq: 783.99, start: 0.22, dur: 0.3 },
  { freq: 1046.5, start: 0.34, dur: 0.85 },
  { freq: 1318.5, start: 0.36, dur: 0.8 },
];
const tada = synth(1.25, (t) => {
  let sum = 0;
  for (const n of fanfareNotes) {
    const dt = t - n.start;
    if (dt >= 0 && dt < n.dur) {
      const env = Math.min(1, dt / 0.008) * Math.exp(-dt * 5.2);
      sum +=
        (Math.sin(2 * Math.PI * n.freq * dt) * 0.75 +
          Math.sin(4 * Math.PI * n.freq * dt) * 0.2 +
          Math.sin(6 * Math.PI * n.freq * dt) * 0.05) *
        env;
    }
  }
  return sum * 0.45;
});
writeWav("tada.wav", tada);

// 10. Light playful marimba/pizzicato BGM loop (20 seconds, 120 BPM, C major pentatonic)
const melody = [
  523.25, 659.25, 783.99, 659.25,
  880.0, 783.99, 659.25, 587.33,
  523.25, 587.33, 659.25, 783.99,
  1046.5, 880.0, 783.99, 659.25,
];
const bass = [261.63, 196.0, 220.0, 196.0];
const stepSec = 0.25; // 8th notes at 120 BPM
const bgm = synth(20.0, (t) => {
  const stepIdx = Math.floor(t / stepSec);
  const stepT = t - stepIdx * stepSec;

  // Marimba melody
  const mFreq = melody[stepIdx % melody.length];
  const mEnv = Math.min(1, stepT / 0.006) * Math.exp(-stepT * 11);
  const mTone =
    (Math.sin(2 * Math.PI * mFreq * stepT) * 0.8 +
      Math.sin(4 * Math.PI * mFreq * stepT) * 0.15) *
    mEnv;

  // Soft pizzicato bass every 4 steps
  const bassIdx = Math.floor(stepIdx / 4);
  const bassT = t - bassIdx * (stepSec * 4);
  const bFreq = bass[bassIdx % bass.length];
  const bEnv = Math.min(1, bassT / 0.01) * Math.exp(-bassT * 6);
  const bTone = Math.sin(2 * Math.PI * bFreq * bassT) * bEnv * 0.45;

  return (mTone * 0.35 + bTone * 0.4) * 0.42;
});
writeWav("bgm-loop.wav", bgm);

// 11. BGM #2: Upbeat G-major xylophone bounce
const gMelody = [
  392.0, 493.88, 587.33, 783.99,
  659.25, 587.33, 493.88, 587.33,
  392.0, 587.33, 659.25, 783.99,
  880.0, 783.99, 659.25, 587.33,
];
const gBass = [196.0, 246.94, 293.66, 246.94];
const bgmHappy = synth(20.0, (t) => {
  const stepIdx = Math.floor(t / 0.22);
  const stepT = t - stepIdx * 0.22;
  const f = gMelody[stepIdx % gMelody.length];
  const env = Math.min(1, stepT / 0.005) * Math.exp(-stepT * 13);
  const tone = (Math.sin(2 * Math.PI * f * stepT) * 0.78 + Math.sin(6 * Math.PI * f * stepT) * 0.12) * env;
  const bIdx = Math.floor(stepIdx / 4);
  const bT = t - bIdx * 0.88;
  const bTone = Math.sin(2 * Math.PI * gBass[bIdx % gBass.length] * bT) * Math.exp(-bT * 6) * 0.4;
  return (tone * 0.36 + bTone * 0.36) * 0.42;
});
writeWav("bgm-happy.wav", bgmHappy);

// 12. BGM #3: Playful F-major pizzicato hop
const fMelody = [
  349.23, 440.0, 523.25, 698.46,
  587.33, 523.25, 440.0, 523.25,
  698.46, 587.33, 523.25, 440.0,
  392.0, 440.0, 523.25, 349.23,
];
const fBass = [174.61, 220.0, 261.63, 220.0];
const bgmPlayful = synth(20.0, (t) => {
  const stepIdx = Math.floor(t / 0.26);
  const stepT = t - stepIdx * 0.26;
  const f = fMelody[stepIdx % fMelody.length];
  const env = Math.min(1, stepT / 0.007) * Math.exp(-stepT * 10);
  const tone = (Math.sin(2 * Math.PI * f * stepT) * 0.7 + Math.sin(4 * Math.PI * f * stepT) * 0.22) * env;
  const bIdx = Math.floor(stepIdx / 4);
  const bT = t - bIdx * 1.04;
  const bTone = Math.sin(2 * Math.PI * fBass[bIdx % fBass.length] * bT) * Math.exp(-bT * 5.5) * 0.42;
  return (tone * 0.35 + bTone * 0.38) * 0.42;
});
writeWav("bgm-playful.wav", bgmPlayful);

// 13. BGM #4: Gentle D-major music-box (Evening / Bedtime slot!)
const dMelody = [
  587.33, 739.99, 880.0, 739.99,
  659.25, 587.33, 493.88, 587.33,
  739.99, 880.0, 1174.66, 880.0,
  739.99, 659.25, 587.33, 440.0,
];
const bgmLullaby = synth(20.0, (t) => {
  const stepIdx = Math.floor(t / 0.36);
  const stepT = t - stepIdx * 0.36;
  const f = dMelody[stepIdx % dMelody.length];
  const env = Math.min(1, stepT / 0.01) * Math.exp(-stepT * 6.5);
  const bell = (Math.sin(2 * Math.PI * f * stepT) * 0.8 + Math.sin(4 * Math.PI * f * stepT) * 0.14) * env;
  return bell * 0.3;
});
writeWav("bgm-lullaby.wav", bgmLullaby);

console.log(`Generated 13 procedural SFX & BGM WAV files in ${OUT_DIR}`);
