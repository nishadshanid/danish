export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const theme = {
  bg0: "#070908",
  bg1: "#0E1411",
  bg2: "#141D18",
  gold: "#D4A84B",
  goldBright: "#F0CB74",
  goldDim: "rgba(212,168,75,0.35)",
  amber: "#E39B4C",
  cream: "#F2E6CC",
  creamDim: "rgba(242,230,204,0.62)",
  green: "#6E8B6A",
  greenDim: "rgba(110,139,106,0.35)",
  glow: "rgba(212,168,75,0.45)",
} as const;

export const fonts = {
  /** Main Malayalam face (headlines, words, body) */
  ml: "'Anek Malayalam', 'Noto Sans Malayalam', 'Noto Sans', sans-serif",
  /** Same family; use with heavy weights for display sizes */
  mlDisplay: "'Anek Malayalam', 'Noto Sans Malayalam', sans-serif",
  /** Quieter secondary Malayalam text */
  mlQuiet: "'Noto Sans Malayalam', 'Anek Malayalam', sans-serif",
  latinSerif: "'Noto Serif', serif",
  latin: "'Noto Sans', sans-serif",
  /** Source-language scripts (Arabic/Persian, Devanagari) */
  script: "'Noto Naskh Arabic', 'Noto Sans Devanagari', 'Noto Serif', serif",
} as const;

/** Content kept inside this vertical band stays clear of Reels / Shorts UI. */
export const SAFE = { top: 200, bottom: 1600, side: 80 } as const;
