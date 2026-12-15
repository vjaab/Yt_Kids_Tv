import fs from "node:fs";
import path from "node:path";

const SAMPLE_RATE = 44100;
const OUT_DIR = path.resolve(process.cwd(), "public/sfx");

fs.mkdirSync(OUT_DIR, { recursive: true });

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write("WAVE", 8);

  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);

  buffer.write("data", 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    // Soft-clip saturation for warm, loud mobile-speaker playback
    const s = Math.tanh(samples[i] * 1.15);
    buffer.writeInt16LE(Math.round(s * 32000), 44 + i * 2);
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

let noiseSeed = 1337;
function rand() {
  noiseSeed = (noiseSeed * 16807) % 2147483647;
  return (noiseSeed / 2147483647) * 2 - 1;
}

// Helper: punchy soft kick + crisp woodblock/shaker percussion for mobile speakers
function percBeat(stepT, stepIdx) {
  let out = 0;
  // Soft bouncy kick on beats 0, 4, 8, 12
  if (stepIdx % 4 === 0 && stepT < 0.14) {
    const f = 135 * Math.exp(-stepT * 24) + 52;
    out += Math.sin(2 * Math.PI * f * stepT) * Math.exp(-stepT * 18) * 0.55;
  }
  // Playful woodblock/clap on offbeats 2, 6, 10, 14
  if (stepIdx % 4 === 2 && stepT < 0.08) {
    const wood = Math.sin(2 * Math.PI * 820 * stepT) * Math.exp(-stepT * 45);
    const snap = rand() * Math.exp(-stepT * 65) * 0.35;
    out += (wood * 0.45 + snap) * 0.5;
  }
  // Light shaker on odd 8th notes
  if (stepIdx % 2 === 1 && stepT < 0.04) {
    out += rand() * Math.exp(-stepT * 95) * 0.14;
  }
  return out;
}

// 1. Bubble pop
writeWav(
  "pop.wav",
  synth(0.18, (t, p) => {
    const freq = 340 + 1050 * Math.pow(p, 0.5);
    const env = Math.sin(Math.PI * p) * Math.exp(-t * 13);
    return (Math.sin(2 * Math.PI * freq * t) * 0.8 + Math.sin(4 * Math.PI * freq * t) * 0.25) * env * 0.95;
  })
);

// 2. Cute squeak / gasp
writeWav(
  "gasp.wav",
  synth(0.28, (t, p) => {
    const freq = 640 + 580 * Math.sin(Math.PI * Math.min(1, p * 1.4));
    const env = Math.sin(Math.PI * p) * Math.exp(-t * 4);
    return (Math.sin(2 * Math.PI * freq * t) * 0.72 + Math.sin(4 * Math.PI * freq * t) * 0.24) * env * 0.85;
  })
);

// 3. Cartoon boing
let boingPhase = 0;
writeWav(
  "boing.wav",
  synth(0.55, (t, p) => {
    const baseFreq = 190 + 290 * Math.exp(-t * 4.2);
    const vibrato = Math.sin(2 * Math.PI * 20 * t) * 60 * Math.exp(-t * 3.5);
    boingPhase += (2 * Math.PI * (baseFreq + vibrato)) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.012) * Math.exp(-t * 4.2) * (1 - p * 0.2);
    return (Math.sin(boingPhase) * 0.75 + Math.sin(boingPhase * 2) * 0.28) * env * 0.9;
  })
);

// 4. Slide whistle UP
let upPhase = 0;
writeWav(
  "slide-up.wav",
  synth(0.45, (t, p) => {
    const freq = 440 + 980 * Math.pow(p, 0.85);
    upPhase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.018) * (1 - Math.pow(p, 3));
    return (Math.sin(upPhase) * 0.8 + Math.sin(upPhase * 2) * 0.15) * env * 0.68;
  })
);

// 5. Slide whistle DOWN
let downPhase = 0;
writeWav(
  "slide-down.wav",
  synth(0.55, (t, p) => {
    const freq = 1220 - 860 * Math.pow(p, 0.8);
    downPhase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.018) * (1 - Math.pow(p, 3.5));
    return (Math.sin(downPhase) * 0.8 + Math.sin(downPhase * 2) * 0.15) * env * 0.68;
  })
);

// 6. Punchy cartoon bonk
let bonkPhase = 0;
writeWav(
  "bonk.wav",
  synth(0.34, (t) => {
    const freq = 260 * Math.exp(-t * 11) + 72;
    bonkPhase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 11);
    const thud = Math.sin(bonkPhase) * 0.85;
    const knock = Math.sin(2 * Math.PI * 560 * t) * Math.exp(-t * 32) * 0.45;
    return (thud + knock) * env * 0.98;
  })
);

// 7. Precarious wobble
let wobPhase = 0;
writeWav(
  "wobble.wav",
  synth(1.2, (t, p) => {
    const freq = 350 + 145 * Math.sin(2 * Math.PI * 6.8 * t);
    wobPhase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.sin(Math.PI * p) * 0.65;
    return (Math.sin(wobPhase) * 0.75 + Math.sin(wobPhase * 2) * 0.2) * env * 0.72;
  })
);

// 8. Cute cookie munch / crunch
writeWav(
  "munch.wav",
  synth(0.9, (t) => {
    const bites = [0.05, 0.32, 0.58];
    let val = 0;
    for (const b of bites) {
      const dt = t - b;
      if (dt >= 0 && dt < 0.16) {
        const env = Math.exp(-dt * 26) * Math.sin(Math.PI * (dt / 0.16));
        const crunch = rand() * 0.6 + Math.sin(2 * Math.PI * 480 * dt) * 0.4;
        val += crunch * env;
      }
    }
    return val * 0.88;
  })
);

// 9. Cheerful marimba/chime victory fanfare
const fanfareNotes = [
  { freq: 523.25, start: 0.0, dur: 0.25 },
  { freq: 659.25, start: 0.1, dur: 0.25 },
  { freq: 783.99, start: 0.2, dur: 0.3 },
  { freq: 1046.5, start: 0.31, dur: 0.9 },
  { freq: 1318.5, start: 0.33, dur: 0.85 },
];
writeWav(
  "tada.wav",
  synth(1.25, (t) => {
    let sum = 0;
    for (const n of fanfareNotes) {
      const dt = t - n.start;
      if (dt >= 0 && dt < n.dur) {
        const env = Math.min(1, dt / 0.007) * Math.exp(-dt * 4.8);
        sum +=
          (Math.sin(2 * Math.PI * n.freq * dt) * 0.75 +
            Math.sin(4 * Math.PI * n.freq * dt) * 0.24 +
            Math.sin(6 * Math.PI * n.freq * dt) * 0.08) *
          env;
      }
    }
    return sum * 0.55;
  })
);

// 10. Cute cartoon giggle (3 bouncy rising chirps!)
writeWav(
  "giggle.wav",
  synth(0.65, (t) => {
    const chirps = [
      { start: 0.02, base: 740 },
      { start: 0.2, base: 860 },
      { start: 0.38, base: 1020 },
    ];
    let val = 0;
    for (const c of chirps) {
      const dt = t - c.start;
      if (dt >= 0 && dt < 0.15) {
        const p = dt / 0.15;
        const f = c.base + 240 * Math.sin(Math.PI * p);
        const env = Math.sin(Math.PI * p) * Math.exp(-dt * 6);
        val += (Math.sin(2 * Math.PI * f * dt) * 0.75 + Math.sin(4 * Math.PI * f * dt) * 0.22) * env;
      }
    }
    return val * 0.82;
  })
);

// 11. Bouncy 3-2-1 countdown ticks (Mystery Doors!)
writeWav(
  "countdown.wav",
  synth(1.8, (t) => {
    const ticks = [
      { start: 0.0, freq: 587.33 },
      { start: 0.55, freq: 659.25 },
      { start: 1.1, freq: 880.0 },
    ];
    let val = 0;
    for (const tk of ticks) {
      const dt = t - tk.start;
      if (dt >= 0 && dt < 0.18) {
        const env = Math.min(1, dt / 0.005) * Math.exp(-dt * 18);
        val += (Math.sin(2 * Math.PI * tk.freq * dt) * 0.8 + Math.sin(4 * Math.PI * tk.freq * dt) * 0.25) * env;
      }
    }
    return val * 0.85;
  })
);

// 12. Juicy color-mix splash!
writeWav(
  "splash.wav",
  synth(0.55, (t, p) => {
    const bubble = Math.sin(2 * Math.PI * (380 + 780 * p) * t) * Math.exp(-t * 7);
    const fizz = rand() * Math.exp(-t * 9) * 0.45;
    const sparkle = Math.sin(2 * Math.PI * 1318.5 * t) * Math.exp(-t * 6) * 0.35;
    return (bubble * 0.65 + fizz + sparkle) * 0.85;
  })
);

// 13. BGM #1: Punchy C-major marimba + bouncy percussion
const cMelody = [
  523.25, 659.25, 783.99, 659.25,
  880.0, 783.99, 659.25, 587.33,
  523.25, 587.33, 659.25, 783.99,
  1046.5, 880.0, 783.99, 659.25,
];
const cBass = [261.63, 196.0, 220.0, 196.0];
writeWav(
  "bgm-loop.wav",
  synth(20.0, (t) => {
    const stepIdx = Math.floor(t / 0.24);
    const stepT = t - stepIdx * 0.24;
    const f = cMelody[stepIdx % cMelody.length];
    const mEnv = Math.min(1, stepT / 0.006) * Math.exp(-stepT * 10);
    const mTone = (Math.sin(2 * Math.PI * f * stepT) * 0.75 + Math.sin(4 * Math.PI * f * stepT) * 0.2) * mEnv;
    const bIdx = Math.floor(stepIdx / 4);
    const bT = t - bIdx * 0.96;
    const bTone = Math.sin(2 * Math.PI * cBass[bIdx % cBass.length] * bT) * Math.exp(-bT * 5.5) * 0.48;
    const perc = percBeat(stepT, stepIdx);
    return (mTone * 0.42 + bTone * 0.38 + perc * 0.42) * 0.58;
  })
);

// 14. BGM #2: Upbeat G-major xylophone + bouncy percussion
const gMelody = [
  392.0, 493.88, 587.33, 783.99,
  659.25, 587.33, 493.88, 587.33,
  392.0, 587.33, 659.25, 783.99,
  880.0, 783.99, 659.25, 587.33,
];
const gBass = [196.0, 246.94, 293.66, 246.94];
writeWav(
  "bgm-happy.wav",
  synth(20.0, (t) => {
    const stepIdx = Math.floor(t / 0.21);
    const stepT = t - stepIdx * 0.21;
    const f = gMelody[stepIdx % gMelody.length];
    const env = Math.min(1, stepT / 0.005) * Math.exp(-stepT * 12);
    const tone = (Math.sin(2 * Math.PI * f * stepT) * 0.76 + Math.sin(6 * Math.PI * f * stepT) * 0.16) * env;
    const bIdx = Math.floor(stepIdx / 4);
    const bT = t - bIdx * 0.84;
    const bTone = Math.sin(2 * Math.PI * gBass[bIdx % gBass.length] * bT) * Math.exp(-bT * 6) * 0.44;
    const perc = percBeat(stepT, stepIdx);
    return (tone * 0.42 + bTone * 0.36 + perc * 0.44) * 0.58;
  })
);

// 15. BGM #3: Playful F-major pizzicato hop + percussion
const fMelody = [
  349.23, 440.0, 523.25, 698.46,
  587.33, 523.25, 440.0, 523.25,
  698.46, 587.33, 523.25, 440.0,
  392.0, 440.0, 523.25, 349.23,
];
const fBass = [174.61, 220.0, 261.63, 220.0];
writeWav(
  "bgm-playful.wav",
  synth(20.0, (t) => {
    const stepIdx = Math.floor(t / 0.25);
    const stepT = t - stepIdx * 0.25;
    const f = fMelody[stepIdx % fMelody.length];
    const env = Math.min(1, stepT / 0.007) * Math.exp(-stepT * 9.5);
    const tone = (Math.sin(2 * Math.PI * f * stepT) * 0.72 + Math.sin(4 * Math.PI * f * stepT) * 0.24) * env;
    const bIdx = Math.floor(stepIdx / 4);
    const bT = t - bIdx * 1.0;
    const bTone = Math.sin(2 * Math.PI * fBass[bIdx % fBass.length] * bT) * Math.exp(-bT * 5.2) * 0.45;
    const perc = percBeat(stepT, stepIdx);
    return (tone * 0.42 + bTone * 0.38 + perc * 0.4) * 0.58;
  })
);

// 16. BGM #4: Warm D-major music-box chimes
const dMelody = [
  587.33, 739.99, 880.0, 739.99,
  659.25, 587.33, 493.88, 587.33,
  739.99, 880.0, 1174.66, 880.0,
  739.99, 659.25, 587.33, 440.0,
];
writeWav(
  "bgm-lullaby.wav",
  synth(20.0, (t) => {
    const stepIdx = Math.floor(t / 0.34);
    const stepT = t - stepIdx * 0.34;
    const f = dMelody[stepIdx % dMelody.length];
    const env = Math.min(1, stepT / 0.008) * Math.exp(-stepT * 6.0);
    const bell = (Math.sin(2 * Math.PI * f * stepT) * 0.78 + Math.sin(4 * Math.PI * f * stepT) * 0.18) * env;
    const pad = Math.sin(2 * Math.PI * 293.66 * t) * 0.08;
    return (bell * 0.48 + pad) * 0.55;
  })
);

console.log(`Generated 16 punchy procedural SFX & BGM WAV files in ${OUT_DIR}`);
