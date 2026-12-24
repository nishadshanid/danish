#!/usr/bin/env node
/**
 * Emotional / motivational cinematic score for ronaldo-retirement, synthesised from code
 * (no samples, no licensing): felt piano arpeggios + melody, string pad, taiko-style low drums,
 * cymbal swells, big stereo reverb. The arrangement follows the timed story:
 *
 *   mockery (shots 1–4)          soft, tense piano
 *   legends → debut (5–10)       strings join, arpeggios
 *   the numbers (11–18)          full: drums, strings, melody
 *   "pakshe, nirbhaagyavashaal"  drops to solo piano (19–25)
 *   "…eluppamalla!" → thank you  rises again, climax on the thank-you, held under the end card
 *
 *   node scripts/make-bgm-ronaldo.mjs [story-id]   → public/audio/bgm-ronaldo.wav
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const id = process.argv[2] ?? "ronaldo-retirement";
const SR = 44100;
const TAU = Math.PI * 2;
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

// ─── timeline from the timed story ───────────────────────────────────────
const timedPath = existsSync(`src/data/stories/${id}.timed.json`) ? `src/data/stories/${id}.timed.json` : `src/data/stories/${id}.json`;
const story = JSON.parse(readFileSync(timedPath, "utf8"));
const tr = story.transitionSec ?? 0.4;
const starts = [];
let acc = 0;
story.shots.forEach((s) => {
  starts.push(acc);
  acc += s.durationSec - tr;
});
const total = acc + tr;
const scene = (name, nth = 0) => {
  const idx = story.shots.map((s, i) => (s.scene === name ? i : -1)).filter((i) => i >= 0)[nth];
  return idx === undefined ? null : starts[idx];
};
const T = {
  build: scene("legendsWall") ?? total * 0.12,
  full: scene("statCounter") ?? total * 0.33,
  drop: scene("moodDrop") ?? total * 0.6,
  rise: scene("nameTransform") ?? total * 0.84,
  climax: scene("thankYouHero") ?? total * 0.93,
  end: total,
};
console.log("sections:", Object.fromEntries(Object.entries(T).map(([k, v]) => [k, +v.toFixed(2)])), "total", total.toFixed(2));

// piecewise-linear automation: [[time, value], …]
const auto = (pts) => (t) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i][0]) {
      const [a, va] = pts[i - 1];
      const [b, vb] = pts[i];
      const p = (t - a) / Math.max(1e-6, b - a);
      return va + (vb - va) * (p * p * (3 - 2 * p));
    }
  }
  return pts[pts.length - 1][1];
};
const X = 1.6; // crossfade length
const pianoLvl = auto([[0, 0.55], [T.full - X, 0.7], [T.full, 0.8], [T.drop - 0.3, 0.8], [T.drop + 0.6, 0.75], [T.rise, 0.75], [T.climax, 0.9], [T.end - 2.5, 0.85], [T.end, 0]]);
const stringsLvl = auto([[0, 0.12], [T.build - X, 0.12], [T.build + X, 0.45], [T.full - X, 0.5], [T.full, 0.85], [T.drop - 0.4, 0.85], [T.drop + 1.2, 0.18], [T.rise - X, 0.22], [T.rise + X, 0.7], [T.climax, 1.0], [T.end - 2.5, 0.9], [T.end, 0]]);
const drumsLvl = auto([[0, 0], [T.full - 0.2, 0], [T.full, 0.9], [T.drop - 0.5, 0.9], [T.drop, 0], [T.rise + 1.5, 0], [T.rise + 2.5, 0.6], [T.climax, 1.0], [T.end - 3, 0.6], [T.end - 1.5, 0]]);
const melodyLvl = auto([[0, 0], [T.full - 0.5, 0], [T.full + 1, 0.55], [T.drop - 0.4, 0.55], [T.drop, 0.0], [T.drop + 3, 0.35], [T.rise, 0.35], [T.climax, 0.7], [T.end - 2.5, 0.6], [T.end, 0]]);
const bassLvl = auto([[0, 0.35], [T.full, 0.7], [T.drop - 0.3, 0.7], [T.drop + 0.5, 0.3], [T.rise, 0.4], [T.climax, 0.8], [T.end - 2, 0.6], [T.end, 0]]);

// ─── harmony ─────────────────────────────────────────────────────────────
const BPM = 72;
const beat = 60 / BPM;
const bar = beat * 4;
// Am F C G (tension / sadness)  and  F C G Am (lift) — chord = [bass, voicing…]
const MINOR = [
  [45, 57, 60, 64],
  [41, 57, 60, 65],
  [48, 55, 60, 64],
  [43, 55, 59, 62],
];
const LIFT = [
  [41, 57, 60, 65],
  [48, 55, 60, 64],
  [43, 55, 59, 62],
  [45, 57, 60, 64],
];
const progAt = (t) => (t >= T.full && t < T.drop) || t >= T.rise ? LIFT : MINOR;
const chordAt = (t) => {
  const b = Math.floor(t / bar);
  return progAt(t)[b % 4];
};

const n = Math.floor((total + 0.5) * SR);
const L = new Float32Array(n);
const R = new Float32Array(n);
const add = (i, v, pan = 0.5) => {
  if (i < 0 || i >= n) return;
  L[i] += v * (1 - pan) * 2 * 0.5;
  R[i] += v * pan * 2 * 0.5;
};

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
const rand = rng(7);

// ─── piano note (felt piano: inharmonic partials, soft hammer) ───────────
function piano(t0, note, vel, pan, len = 3.2) {
  const f = midi(note);
  const start = Math.floor(t0 * SR);
  const N = Math.floor(len * SR);
  const B = 0.00035;
  const parts = [];
  for (let h = 1; h <= 9; h++) parts.push({ f: h * f * Math.sqrt(1 + B * h * h), a: 1 / Math.pow(h, 1.6), d: 0.9 + h * 0.55 + f / 900 });
  for (let j = 0; j < N; j++) {
    const t = j / SR;
    let s = 0;
    for (const p of parts) s += Math.sin(TAU * p.f * t) * p.a * Math.exp(-t * p.d);
    const atk = Math.min(1, t * 160);
    const rel = j > N - 2000 ? (N - j) / 2000 : 1;
    add(start + j, s * vel * atk * rel * 0.16, pan);
  }
}

// arpeggios: 8 eighths per bar
const step = beat / 2;
for (let k = 0; k * step < total; k++) {
  const t0 = k * step;
  const lvl = pianoLvl(t0);
  if (lvl <= 0.01) continue;
  const ch = chordAt(t0);
  const i = k % 8;
  const sparse = t0 >= T.drop && t0 < T.rise; // solo-piano section: half the notes
  if (sparse && i % 2 === 1) continue;
  const pattern = [ch[0] + 12, ch[1], ch[2], ch[3], ch[2] + 12, ch[3], ch[2], ch[1]];
  const note = pattern[i];
  const accent = i === 0 ? 1 : 0.7;
  piano(t0 + (rand() - 0.5) * 0.012, note, lvl * accent * (0.8 + rand() * 0.2), 0.35 + (i / 8) * 0.3, i === 0 ? 4 : 2.6);
}
// melody: long tones on chord tones above, 2 per bar
const MEL = [
  [76, 72],
  [77, 76],
  [79, 76],
  [74, 79],
];
for (let b = 0; b * bar < total; b++) {
  for (let h = 0; h < 2; h++) {
    const t0 = b * bar + h * (bar / 2);
    const lvl = melodyLvl(t0);
    if (lvl <= 0.02) continue;
    const prog = progAt(t0) === LIFT ? 1 : 0;
    const m = MEL[(b + prog) % 4][h];
    piano(t0, m, lvl * 0.9, 0.55, 4.5);
    if (t0 >= T.climax) piano(t0, m + 12, lvl * 0.35, 0.6, 3.5);
  }
}

// ─── string pad (detuned saws, slow attack, vibrato) + bass ──────────────
{
  const det = [-0.09, 0, 0.08];
  let lp = [0, 0];
  const a = Math.exp((-TAU * 2600) / SR);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const lv = stringsLvl(t);
    const bl = bassLvl(t);
    const bI = Math.floor(t / bar);
    const local = t - bI * bar;
    const cur = chordAt(t);
    const prev = chordAt(Math.max(0, t - bar));
    const w = Math.min(1, local / 1.2);
    let l = 0;
    let r = 0;
    if (lv > 0.005) {
      const vib = 1 + 0.003 * Math.sin(TAU * 5.2 * t);
      for (const [notes, ww] of [
        [cur, w],
        [prev, 1 - w],
      ]) {
        if (ww <= 0) continue;
        for (let k = 1; k < notes.length; k++) {
          const f = midi(notes[k]) * vib;
          det.forEach((d, v) => {
            const fr = f * Math.pow(2, d / 12);
            let s = 0;
            for (let hh = 1; hh <= 7; hh++) s += Math.sin(TAU * fr * hh * t + v + k) / hh;
            const pan = 0.5 + (v - 1) * 0.4;
            l += s * ww * (1 - pan);
            r += s * ww * pan;
          });
        }
        // high octave shimmer in the full sections
        if (lv > 0.6) {
          const f = midi(notes[3] + 12) * vib;
          const s = Math.sin(TAU * f * t) * 0.6;
          l += s * ww * (lv - 0.6);
          r += s * ww * (lv - 0.6);
        }
      }
    }
    lp[0] = l * (1 - a) + lp[0] * a;
    lp[1] = r * (1 - a) + lp[1] * a;
    // bass: root an octave down, soft sine + 2nd harmonic
    const bf = midi(cur[0] - 12);
    const bs = (Math.sin(TAU * bf * t) + 0.35 * Math.sin(TAU * 2 * bf * t)) * Math.min(1, local * 6) * Math.exp(-local * 0.25) * bl;
    L[i] += lp[0] * 0.03 * lv + bs * 0.11;
    R[i] += lp[1] * 0.03 * lv + bs * 0.11;
  }
}

// ─── drums: taiko-style low hits + cymbal swells ─────────────────────────
function taiko(t0, vel) {
  const start = Math.floor(t0 * SR);
  const N = Math.floor(1.2 * SR);
  let ph = 0;
  for (let j = 0; j < N; j++) {
    const t = j / SR;
    const f = 48 + 70 * Math.exp(-t * 18);
    ph += f / SR;
    const body = Math.sin(TAU * ph) * Math.exp(-t * 4.5);
    const skin = (rand() * 2 - 1) * Math.exp(-t * 40) * 0.35;
    add(start + j, (body + skin) * vel * 0.5, 0.5);
  }
}
for (let b = 0; b * bar < total; b++) {
  for (const [bt, v] of [
    [0, 1],
    [2, 0.7],
    [3.5, 0.45],
  ]) {
    const t0 = b * bar + bt * beat;
    const lvl = drumsLvl(t0);
    if (lvl <= 0.02) continue;
    taiko(t0, lvl * v);
  }
}
function swell(tEnd, len, vel) {
  const start = Math.floor((tEnd - len) * SR);
  const N = Math.floor((len + 1.5) * SR);
  let hp = 0;
  let prev = 0;
  for (let j = 0; j < N; j++) {
    const t = j / SR;
    const x = rand() * 2 - 1;
    hp = 0.97 * (hp + x - prev);
    prev = x;
    const env = t < len ? Math.pow(t / len, 2.5) : Math.exp(-(t - len) * 3);
    add(start + j, hp * env * vel * 0.12, 0.3 + rand() * 0.4);
  }
}
swell(T.full, 2.2, 1);
swell(T.climax, 3.0, 1.2);
swell(T.rise + 0.2, 1.6, 0.6);
// soft boom on the climax downbeat
taiko(T.climax, 1.3);

// ─── reverb + master ─────────────────────────────────────────────────────
function reverb(L, R, { mix = 0.35, size = 0.88, damp = 0.4 } = {}) {
  const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617];
  const aps = [556, 441, 341, 225];
  const proc = (input, spread) => {
    const out = new Float32Array(input.length);
    const cb = combs.map((d) => ({ buf: new Float32Array(d + spread), i: 0, lp: 0 }));
    const ab = aps.map((d) => ({ buf: new Float32Array(d + spread), i: 0 }));
    for (let k = 0; k < input.length; k++) {
      const x = input[k] * 0.015;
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
      out[k] = s;
    }
    return out;
  };
  const wl = proc(L, 0);
  const wr = proc(R, 23);
  for (let k = 0; k < L.length; k++) {
    L[k] = L[k] * (1 - mix) + wl[k] * mix * 3;
    R[k] = R[k] * (1 - mix) + wr[k] * mix * 3;
  }
}
reverb(L, R);
// gentle soft-clip + normalise
let m = 1e-9;
for (let i = 0; i < n; i++) {
  L[i] = Math.tanh(L[i] * 1.2);
  R[i] = Math.tanh(R[i] * 1.2);
  m = Math.max(m, Math.abs(L[i]), Math.abs(R[i]));
}
const g = 0.7 / m;
// fade in / out
for (let i = 0; i < n; i++) {
  const t = i / SR;
  const f = Math.min(1, t / 1.5) * Math.min(1, Math.max(0, (total + 0.5 - t) / 1.5));
  L[i] *= g * f;
  R[i] *= g * f;
}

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
writeFileSync("public/audio/bgm-ronaldo.wav", buf);
console.log(`public/audio/bgm-ronaldo.wav  ${(n / SR).toFixed(1)}s`);
