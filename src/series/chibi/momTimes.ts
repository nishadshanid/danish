/* Doctor Strange in the Multiverse of Madness narrated recap: output timeline (s) of public/audio/chibi/vo-mom-{ig,yt}.wav.
   AT = shot starts (~0.22 s before the line's first word). W = word/phrase onsets: Whisper segments of the raw take mapped
   through recordings/chibi-mom-cuts.json, the 1.04x speed-up and the 0.4 s lead, refined with the pause list of the final track.
   Estimated inside a phrase (no pause to anchor): control, wanda, kids, profX..strange838, dead, eye, comment. */
export const MOM_VO_SEC = 153.47;
export const CTA = 150.53; // "follow" / "subscribe"
export const AT = {
  open: 0, title: 6.72, dream: 10.3, monster: 17.55, wedding: 23.85, gargantos: 29.28, save: 32.3, power: 34.55,
  who: 40.12, notold: 44.43, need: 52.4, escape: 59.88, same: 65.55, illum: 69.45, wanda838: 79.15, variant: 84.2,
  vishanti: 90.92, dreamwalk: 95.28, wundagore: 103.2, kids: 105.92, realise: 113.2, trap: 118.05, home: 122.1,
  eye: 127.15, clea: 134.0, end: 142.05,
} as const;
export type ShotMoM = keyof typeof AT;
export const MOM_IDS = Object.keys(AT) as ShotMoM[];
export const W = {
  girl: 0.48, power: 2.57, portals: 4.05,
  title: 6.95, ninety: 9.56,
  dream: 10.52, defender: 12.3, book: 14.62, vishanti: 16.3,
  monster: 17.76, dies: 19.79, portalUs: 21.38,
  wedding: 24.05, ex: 26.3, paavam: 28.51,
  gargantos: 29.49, ny: 30.9,
  save: 32.53, wong: 33.3,
  explain: 34.76, multiverse: 36.3, control: 38.63,
  who: 40.35, wanda: 43.2,
  notOld: 44.65, darkhold: 46.51, kids: 48.6,
  need: 52.63, grab: 54.16, attack: 57.02, villain: 58.58,
  escape: 60.08, e838: 62.97,
  same: 65.78, diff: 67.81,
  illum: 69.7, profX: 72.45, carter: 73.37, marvel: 74.33, bolt: 75.51, fantastic: 76.11, strange838: 77.1,
  wandaIn: 79.39, takeout: 81.09, cameWent: 82.88,
  variant: 84.42, problems: 86.8,
  vishanti2: 91.14, caught: 94.01,
  escapeW: 95.48, dreamWalk: 97.5, dead: 99.52, zombie: 101.76,
  wundagore: 103.43,
  takePower: 106.14, showKids: 108.2, scared: 110.55,
  realise: 113.42, destroy: 115.65,
  trap: 118.28, trapped: 120.0,
  home: 122.32, kamar: 124.85,
  problem: 127.38, sideEffect: 129.81, eye: 131.9,
  postCredit: 134.25, clea: 135.5, incursion: 137.71, comeWith: 140.0,
  recapDone: 142.27, favourite: 145.54, comment: 147.23,
} as const;
