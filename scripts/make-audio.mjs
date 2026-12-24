#!/usr/bin/env node
/**
 * Synthesises the series' background music and sound effects from code
 * (no samples, no licensing). Output: 44.1 kHz 16-bit stereo WAV in public/audio/.
 *
 *   npm run make-audio            # all episodes + sfx
 *
 * Each episode gets its own key / chord progression so the five videos feel
 * related but distinct. The music is a warm pad + low drone + sparse
 * marimba/bell plucks with a small stereo reverb, mixed quietly so the
 * narration you record later sits on top.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const SR = 44100;
const TAU = Math.PI * 2;

// ─── utilities ─────────────────────────────────────────────────────────────
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const SINE = new Float32Array(4096).map((_, i) => Math.sin((i / 4096) * TAU));
const sin = (phase) => SINE[((phase * 4096) | 0) & 4095]; // phase in cycles

function writeWav(path, L, R) {
  const n = L.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * 32767))), 46 + i * 4);
  }
  writeFileSync(path, buf);
}

function normalize(L, R, peak) {
  let m = 1e-9;
  for (let i = 0; i < L.length; i++) m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
  const g = peak / m;
  for (let i = 0; i < L.length; i++) {
    L[i] *= g;
    R[i] *= g;
  }
}

/** Small Schroeder/Freeverb-style stereo reverb. */
function reverb(L, R, { mix = 0.3, size = 0.84, damp = 0.35 } = {}) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
  const aps = [556, 441, 341, 225];
  const proc = (input, spread) => {
    const out = new Float32Array(input.length);
    const cb = combs.map((d) => ({ buf: new Float32Array(d + spread), i: 0, lp: 0 }));
    const ab = aps.map((d) => ({ buf: new Float32Array(d + spread), i: 0 }));
    for (let n = 0; n < input.length; n++) {
      const x = input[n] * 0.015;
      let s = 0;
      for (const c of cb) {
        const y = c.buf[c.i];
        c.lp = y * (1 - damp) + c.lp * damp;
        c.buf[c.i] = x + c.lp * size;
        c.i = (c.i + 1) % c.buf.length;
        s += y;
      }
      for (const a of ab) {
        const b = a.buf[a.i];
        const y = -s + b;
        a.buf[a.i] = s + b * 0.5;
        a.i = (a.i + 1) % a.buf.length;
        s = y;
      }
      out[n] = s;
    }
    return out;
  };
  const wl = proc(L, 0);
  const wr = proc(R, 23);
  for (let i = 0; i < L.length; i++) {
    L[i] = L[i] * (1 - mix) + wl[i] * mix * 3;
    R[i] = R[i] * (1 - mix) + wr[i] * mix * 3;
  }
}

/** One-pole lowpass, in place. */
function lowpass(x, hz) {
  const a = Math.exp((-TAU * hz) / SR);
  let y = 0;
  for (let i = 0; i < x.length; i++) {
    y = x[i] * (1 - a) + y * a;
    x[i] = y;
  }
}

// ─── music ────────────────────────────────────────────────────────────────
/** Chords as MIDI note arrays (mid register). */
const EPISODES = {
  ep01: { bpm: 78, seed: 11, root: 38, chords: [[62, 65, 69], [58, 62, 65, 69], [65, 69, 72], [60, 64, 67, 72]] }, // Dm Bb F C
  ep02: { bpm: 84, seed: 22, root: 43, chords: [[62, 67, 71], [64, 67, 71], [60, 64, 67, 72], [62, 66, 69]] }, // G Em C D
  ep03: { bpm: 72, seed: 33, root: 45, chords: [[60, 64, 69], [60, 65, 69], [60, 64, 67], [59, 62, 67]] }, // Am F C G
  ep04: { bpm: 76, seed: 44, root: 40, chords: [[64, 67, 71], [60, 64, 67, 71], [62, 67, 71], [62, 66, 69]] }, // Em Cmaj7 G D
  ep05: { bpm: 82, seed: 55, root: 36, chords: [[60, 64, 67], [60, 64, 69], [60, 65, 69], [62, 67, 71]] }, // C Am F G
  intro: { bpm: 104, seed: 77, root: 41, chords: [[65, 69, 72], [64, 67, 72], [62, 65, 69], [62, 65, 70]] }, // F C/E Dm Bb — brighter, for the channel intro
  intro2: { bpm: 120, seed: 99, root: 43, chords: [[67, 71, 74], [62, 66, 69, 74], [64, 67, 71], [60, 64, 67, 72]] }, // G D Em C — punchy, for the Jack vs Danish intro
  news: { bpm: 112, seed: 2026, root: 45, seconds: 100, chords: [[60, 64, 69], [60, 65, 69], [60, 64, 67, 72], [62, 67, 71]] }, // Am F C G — newsy explainer (us-midterm-2026), long enough not to loop
};

function makeBgm(cfg, seconds = 65) {
  const n = Math.floor(seconds * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = rng(cfg.seed);
  const beat = 60 / cfg.bpm;
  const chordLen = beat * 8; // two bars per chord

  // Pad: additive "soft saw" (8 harmonics, 1/h² rolloff) × 3 detuned voices.
  const detune = [-0.07, 0, 0.06];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const ci = Math.floor(t / chordLen);
    const local = t - ci * chordLen;
    const chordsNow = [
      { notes: cfg.chords[ci % cfg.chords.length], w: Math.min(1, local / 1.6) },
      { notes: cfg.chords[(ci + cfg.chords.length - 1) % cfg.chords.length], w: ci === 0 ? 0 : Math.max(0, 1 - local / 1.6) },
    ];
    let l = 0;
    let r = 0;
    const breathe = 0.85 + 0.15 * Math.sin(TAU * t * 0.07);
    for (const { notes, w } of chordsNow) {
      if (w <= 0) continue;
      notes.forEach((m, k) => {
        const f = midi(m);
        detune.forEach((d, v) => {
          const fr = f * Math.pow(2, d / 12);
          let s = 0;
          for (let h = 1; h <= 8; h++) s += sin(fr * h * t + v * 0.13 + k * 0.29) / (h * h);
          const pan = 0.5 + (v - 1) * 0.35;
          l += s * w * (1 - pan);
          r += s * w * pan;
        });
      });
    }
    L[i] = l * 0.06 * breathe;
    R[i] = r * 0.06 * breathe;
  }
  lowpass(L, 2400);
  lowpass(R, 2400);

  // Drone: root + fifth an octave down, slow swell.
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = midi(cfg.root);
    const sw = 0.6 + 0.4 * Math.sin(TAU * t * 0.05);
    const s = (sin(f * t) + 0.5 * sin(f * 1.5 * t) + 0.25 * sin(f * 2 * t)) * 0.09 * sw;
    L[i] += s;
    R[i] += s;
  }

  // Plucks: marimba-like (partials 1, 3.93, 9.0) on a sparse 8th-note grid.
  const step = beat / 2;
  for (let k = 0; k * step < seconds - 1; k++) {
    const t0 = k * step;
    const prob = k % 4 === 0 ? 0.75 : 0.28;
    if (rand() > prob) continue;
    const chord = cfg.chords[Math.floor(t0 / chordLen) % cfg.chords.length];
    const note = chord[Math.floor(rand() * chord.length)] + (rand() < 0.4 ? 12 : 0);
    const f = midi(note);
    const vel = 0.08 + rand() * 0.06;
    const pan = 0.25 + rand() * 0.5;
    const len = Math.floor(1.6 * SR);
    const start = Math.floor(t0 * SR);
    for (let j = 0; j < len && start + j < n; j++) {
      const t = j / SR;
      const s =
        (sin(f * t) * Math.exp(-t * 3.2) + 0.35 * sin(f * 3.93 * t) * Math.exp(-t * 9) + 0.12 * sin(f * 9 * t) * Math.exp(-t * 18)) *
        Math.min(1, t * 400) *
        vel;
      L[start + j] += s * (1 - pan);
      R[start + j] += s * pan;
    }
  }

  reverb(L, R, { mix: 0.32, size: 0.86, damp: 0.4 });

  // Fades.
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const g = Math.min(1, t / 2.5) * Math.min(1, (seconds - t) / 3.5);
    L[i] *= g;
    R[i] *= g;
  }
  normalize(L, R, 0.6);
  return [L, R];
}

// ─── sound effects ───────────────────────────────────────────────────────
function makeWhoosh() {
  const sec = 1.4;
  const n = Math.floor(sec * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = rng(7);
  // State-variable bandpass swept 250 Hz → 3.2 kHz → 700 Hz
  let low = 0;
  let band = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sec / SR; // 0..1
    const fc = t < 0.55 ? 250 * Math.pow(3200 / 250, t / 0.55) : 3200 * Math.pow(700 / 3200, (t - 0.55) / 0.45);
    const f = 2 * Math.sin((Math.PI * fc) / SR);
    const q = 0.5;
    const x = rand() * 2 - 1;
    low += f * band;
    const high = x - low - q * band;
    band += f * high;
    const env = Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 2;
    const pan = 0.15 + 0.7 * t;
    L[i] = band * env * (1 - pan);
    R[i] = band * env * pan;
  }
  // soft low "thump" as the new scene lands
  const t0 = Math.floor(0.62 * SR);
  for (let j = 0; t0 + j < n; j++) {
    const t = j / SR;
    const s = Math.sin(TAU * (55 + 40 * Math.exp(-t * 20)) * t) * Math.exp(-t * 7) * 0.5;
    L[t0 + j] += s;
    R[t0 + j] += s;
  }
  reverb(L, R, { mix: 0.25, size: 0.8 });
  normalize(L, R, 0.7);
  return [L, R];
}

function makeChime() {
  const sec = 3;
  const n = Math.floor(sec * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const notes = [midi(81), midi(88)]; // A5 + E6, struck slightly apart
  notes.forEach((f, k) => {
    const start = Math.floor(k * 0.09 * SR);
    const partials = [
      [1, 1, 1.6],
      [2.0, 0.5, 2.6],
      [3.01, 0.28, 4],
      [4.2, 0.16, 6],
      [5.43, 0.08, 9],
    ];
    for (let j = 0; start + j < n; j++) {
      const t = j / SR;
      let s = 0;
      for (const [ratio, amp, dec] of partials) s += sin(f * ratio * t) * amp * Math.exp(-t * dec);
      s *= Math.min(1, t * 800) * (k ? 0.6 : 1);
      L[start + j] += s * (k ? 0.4 : 0.6);
      R[start + j] += s * (k ? 0.6 : 0.4);
    }
  });
  reverb(L, R, { mix: 0.35, size: 0.88 });
  normalize(L, R, 0.6);
  return [L, R];
}

function makeTick() {
  const sec = 0.5;
  const n = Math.floor(sec * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const s = (sin(1320 * t) * 0.8 + sin(2640 * t) * 0.25) * Math.exp(-t * 45) * Math.min(1, t * 2000);
    L[i] = s;
    R[i] = s;
  }
  reverb(L, R, { mix: 0.2, size: 0.7 });
  normalize(L, R, 0.5);
  return [L, R];
}

function makePop() {
  const sec = 0.35;
  const n = Math.floor(sec * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 900 * Math.exp(-t * 18) + 220;
    ph += f / SR;
    const s = Math.sin(ph * TAU) * Math.exp(-t * 16) * Math.min(1, t * 3000);
    L[i] = s;
    R[i] = s;
  }
  reverb(L, R, { mix: 0.15, size: 0.6 });
  normalize(L, R, 0.55);
  return [L, R];
}

/** Short news "sting": two bright stabs over a low hit. */
function makeSting() {
  const sec = 1.6;
  const n = Math.floor(sec * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const stab = (at, notes, amp) => {
    const s0 = Math.floor(at * SR);
    for (let j = 0; s0 + j < n; j++) {
      const t = j / SR;
      let s = 0;
      for (const m of notes) {
        const f = midi(m);
        s += (sin(f * t) + 0.4 * sin(2 * f * t) + 0.2 * sin(3 * f * t)) / notes.length;
      }
      s *= Math.exp(-t * 4) * Math.min(1, t * 900) * amp;
      L[s0 + j] += s;
      R[s0 + j] += s;
    }
  };
  stab(0, [57, 64, 69, 72], 0.8);
  stab(0.16, [57, 64, 69, 76], 0.9);
  for (let j = 0; j < n; j++) {
    const t = j / SR;
    const s = Math.sin(TAU * (48 + 60 * Math.exp(-t * 25)) * t) * Math.exp(-t * 5) * 0.9;
    L[j] += s;
    R[j] += s;
  }
  reverb(L, R, { mix: 0.3, size: 0.85 });
  normalize(L, R, 0.7);
  return [L, R];
}

/** Wooden gavel: two knocks (filtered noise burst + body resonance). */
function makeGavel() {
  const sec = 0.9;
  const n = Math.floor(sec * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = rng(31);
  for (const [at, amp] of [[0, 1], [0.22, 0.8]]) {
    const s0 = Math.floor(at * SR);
    for (let j = 0; s0 + j < n; j++) {
      const t = j / SR;
      const body = (sin(180 * t) * 0.8 + sin(410 * t) * 0.5 + sin(950 * t) * 0.25) * Math.exp(-t * 28);
      const click = (rand() * 2 - 1) * Math.exp(-t * 160) * 0.6;
      const s = (body + click) * amp * Math.min(1, t * 4000);
      L[s0 + j] += s;
      R[s0 + j] += s;
    }
  }
  reverb(L, R, { mix: 0.25, size: 0.75 });
  normalize(L, R, 0.7);
  return [L, R];
}

/** Rubber stamp thud. */
function makeStamp() {
  const sec = 0.6;
  const n = Math.floor(sec * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = rng(41);
  const noise = new Float32Array(n);
  for (let i = 0; i < n; i++) noise[i] = (rand() * 2 - 1) * Math.exp(-(i / SR) * 60);
  lowpass(noise, 1800);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const s = Math.sin(TAU * (70 + 90 * Math.exp(-t * 40)) * t) * Math.exp(-t * 18) + noise[i] * 1.5;
    L[i] = s * Math.min(1, t * 3000);
    R[i] = L[i];
  }
  reverb(L, R, { mix: 0.18, size: 0.6 });
  normalize(L, R, 0.7);
  return [L, R];
}

/** Padlock click: two metallic clicks. */
function makeLock() {
  const sec = 0.5;
  const n = Math.floor(sec * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (const [at, amp] of [[0, 0.7], [0.07, 1]]) {
    const s0 = Math.floor(at * SR);
    for (let j = 0; s0 + j < n; j++) {
      const t = j / SR;
      const s = (sin(2300 * t) * 0.6 + sin(3700 * t) * 0.4 + sin(5200 * t) * 0.25) * Math.exp(-t * 90) * amp;
      L[s0 + j] += s;
      R[s0 + j] += s;
    }
  }
  reverb(L, R, { mix: 0.15, size: 0.5 });
  normalize(L, R, 0.6);
  return [L, R];
}

/** Referee whistle: a trilled ~2.9 kHz tone, short-long. */
function makeWhistle() {
  const sec = 1.1;
  const n = Math.floor(sec * SR);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const gate = (t < 0.18 ? 1 : 0) + (t > 0.28 && t < 0.95 ? 1 : 0);
    const f = 2900 + 120 * Math.sin(TAU * 28 * t);
    ph += f / SR;
    const s = (Math.sin(ph * TAU) + 0.2 * Math.sin(ph * TAU * 2)) * gate * (0.8 + 0.2 * Math.sin(TAU * 28 * t));
    L[i] = s;
    R[i] = s;
  }
  // soften gate edges
  lowpass(L, 6000);
  lowpass(R, 6000);
  reverb(L, R, { mix: 0.2, size: 0.7 });
  normalize(L, R, 0.45);
  return [L, R];
}

// ─── main ────────────────────────────────────────────────────────────────
mkdirSync("public/audio/sfx", { recursive: true });
const only = process.argv[2];
for (const [id, cfg] of Object.entries(EPISODES)) {
  if (only && only !== id) continue;
  const t = Date.now();
  writeWav(`public/audio/bgm-${id}.wav`, ...makeBgm(cfg, cfg.seconds));
  console.log(`public/audio/bgm-${id}.wav  (${((Date.now() - t) / 1000).toFixed(1)}s)`);
}
writeWav("public/audio/sfx/whoosh.wav", ...makeWhoosh());
writeWav("public/audio/sfx/chime.wav", ...makeChime());
writeWav("public/audio/sfx/tick.wav", ...makeTick());
writeWav("public/audio/sfx/pop.wav", ...makePop());
writeWav("public/audio/sfx/sting.wav", ...makeSting());
writeWav("public/audio/sfx/gavel.wav", ...makeGavel());
writeWav("public/audio/sfx/stamp.wav", ...makeStamp());
writeWav("public/audio/sfx/lock.wav", ...makeLock());
writeWav("public/audio/sfx/whistle.wav", ...makeWhistle());
console.log("public/audio/sfx/{whoosh,chime,tick}.wav");
