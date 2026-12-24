/* DOOMSDAY COUNTDOWN — series design tokens.
   A 30-day series before Avengers: Doomsday (18 Dec 2026). Dark, steel and deep green; no mascot in this series.
   Safe zones (Shorts/Reels): text y 220–1440, nothing text-bearing within 160 px of the right edge.
   The series chrome (Chrome in kit.tsx) owns y 220–330 on the left, so scene content starts at about y 350. */

export const DD = {
  void: "#040605",
  panel: "#070B09",
  deep: "#0B1A12",
  moss: "#123524",
  green: "#1F7A4D",
  glow: "#49D18B",
  steel: "#AEB7B2",
  steelDim: "rgba(174,183,178,0.4)",
  white: "#E9EEEA",
  alert: "#C8372D",
  alertGlow: "#FF6A5C",
} as const;

/** rgb triplets for rgba() strings */
export const RGB = { green: "31,122,77", glow: "73,209,139", moss: "18,53,36", alert: "200,55,45", alertGlow: "255,106,92", steel: "174,183,178" } as const;

export type Tone = "green" | "alert" | "steel";
export const toneRgb = (tone: Tone = "green") => (tone === "alert" ? RGB.alertGlow : tone === "steel" ? RGB.steel : RGB.glow);
export const toneHex = (tone: Tone = "green") => (tone === "alert" ? DD.alertGlow : tone === "steel" ? DD.steel : DD.glow);

export const ddFonts = {
  /** condensed cinematic caps for English titles, labels and numerals */
  display: "'Bebas Neue', 'Noto Sans', sans-serif",
  ml: "'Anek Malayalam', 'Noto Sans Malayalam', 'Noto Sans', sans-serif",
  latin: "'Noto Sans', sans-serif",
} as const;

/** brushed-steel gradient for big titles and numerals */
export const STEEL_TEXT = "linear-gradient(180deg, #F6F9F7 0%, #C9D1CC 34%, #7C8782 52%, #B9C2BD 60%, #EEF2EF 100%)";

/** series SFX kit (public/audio/sfx/doomsday/) */
const k = (n: string) => `audio/sfx/doomsday/${n}.wav`;
export const DSFX = {
  boom: k("boom"),
  braam: k("braam"),
  slam: k("slam"),
  final: k("final"),
  drop: k("drop"),
  riser: k("riser"),
  riserShort: k("riser-short"),
  swell: k("swell"),
  whooshA: k("whoosh-a"),
  whooshB: k("whoosh-b"),
  whooshC: k("whoosh-c"),
  whooshD: k("whoosh-d"),
  shutter: k("shutter"),
  tickA: k("tick-a"),
  tickB: k("tick-b"),
  tickC: k("tick-c"),
  glitch: k("glitch"),
  click: k("click"),
  lock: k("lock"),
  /** doomsday clock: wood tick / lower tock with a short hall tail */
  clockTick: k("clock-tick"),
  clockTock: k("clock-tock"),
  /** light accents (no sub-bass). The user found the deep slam/boom/braam/final/drop irritating when repeated (2026-11-18):
      use these by default; at most one deep hit per video. */
  slashA: k("slash-a"),
  slashB: k("slash-b"),
  hitA: k("hit-a"),
  hitB: k("hit-b"),
  stingA: k("sting-a"),
  stingB: k("sting-b"),
  spark: k("spark"),
  shimmer: k("shimmer"),
  breath: k("breath"),
  fall: k("fall"),
  /** Jean Grey kit (2026-11-20, sfx/doomsday/jean/): psychic / fire / heartbeat set + three different deep hits
      (deep1 JEAN GREY, deep2 PHOENIX, deep3 DOOM — each used once, layered, never back to back). */
  psyHum: k("jean/psy-hum"),
  psyShine: k("jean/psy-shine"),
  tkLift: k("jean/tk-lift"),
  flame: k("jean/flame"),
  flameB: k("jean/flame-b"),
  fire: k("jean/fire"),
  heartbeat: k("jean/heartbeat"),
  crack: k("jean/crack"),
  glitchB: k("jean/glitch-b"),
  rumble: k("jean/rumble"),
  revDark: k("jean/rev-dark"),
  revRing: k("jean/rev-ring"),
  page: k("jean/page"),
  flip: k("jean/flip"),
  bloom: k("jean/bloom"),
  bloomRev: k("jean/bloom-rev"),
  riserT: k("jean/riser-t"),
  riserS: k("jean/riser-s"),
  riserB: k("jean/riser-b"),
  fallAir: k("jean/fall"),
  deep1: k("jean/deep-1"),
  deep2: k("jean/deep-2"),
  deep3: k("jean/deep-3"),
} as const;
