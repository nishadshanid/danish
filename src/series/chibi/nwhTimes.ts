/* Spider-Man: No Way Home narrated recap: output timeline (s) of public/audio/chibi/vo-nwh-{ig,yt}.wav.
   AT = shot starts (0.25 s before the line's first word). W = word/phrase onsets: from Whisper segments mapped
   through recordings/chibi-nwh-cuts.json + 0.4 s lead, refined with the pause list of the final track.
   Estimated inside a phrase (no pause to anchor): nedNo, mayNo, lizard, hostel, fixed, lastWords, gwen, andrew. */
export const NWH_VO_SEC = 149.51;
export const CTA = 145.2; // "follow" / "subscribe"
export const AT = {
  open: 0, title: 5.85, famous: 8.85, mit: 12.78, why: 17.57, strange: 19.62, interrupt: 25.65, broken: 31.25,
  villains: 34.77, ock: 40.96, wrong: 46.23, lineup: 49.76, hostel: 55.0, plans: 59.48, mirror: 65.67, cure: 71.06,
  goblin: 75.0, may: 81.05, portal: 87.12, roof: 94.28, statue: 104.55, mj: 111.12, nohappy: 120.93, forget: 125.74,
  newlife: 132.58, end: 138.55,
} as const;
export type ShotNWH = keyof typeof AT;
export const NWH_IDS = Object.keys(AT) as ShotNWH[];
export const W = {
  unmask: 0.5, second: 1.99, publicP: 4.75,
  title: 6.09, ninety: 7.9, almost: 8.6,
  camera: 11.07, police: 11.6, jameson: 12.1,
  mitApply: 13.01, reject: 16.48, kaaranam: 17.75, controversy: 18.58,
  strangeGo: 19.86, strangeSays: 22.39, spell: 23.19, forgetAll: 24.3,
  interrupt: 25.88, mjNo: 28.72, nedNo: 29.8, mayNo: 30.5,
  kulam: 31.49, potti: 33.28,
  universes: 35.02, friends: 38.42, villainsW: 39.99,
  ockIn: 41.2, hello: 44.12, ennum: 45.32,
  confused: 46.48, neeAara: 47.93,
  goblin: 50.6, electro: 51.56, sandman: 51.97, lizard: 52.8, nere: 53.69,
  cell: 55.26, hostel: 58.5,
  strangePlan: 59.74, marikkum: 61.95, peterPlan: 62.98, cureW: 64.52,
  mirror: 65.92, jayikkunnu: 67.84, engane: 69.57, geometry: 70.29,
  happy: 71.31, chip: 73.61, fixed: 74.5,
  goblinBack: 75.25, kulam2: 77.43, bigFight: 78.41, mayHit: 80.2, lastWords: 81.3, quote: 82.82, responsibility: 84.42, thakarnnu: 85.77,
  portal: 87.37, peter2: 89.76, peter3: 91.01, pazhaya: 91.96,
  comfort: 94.53, lost: 98.2, ben: 99.83, gwen: 100.5, mayName: 101.2, cures: 101.94,
  statueW: 104.8, cureShots: 107.14, villainsCured: 109.87, andrew: 111.35, gwenLine: 112.45, tomRage: 114.68, tobey: 117.32, goblinCured: 119.57,
  happyEnd: 121.18, alla: 123.72, multiverse: 124.24,
  forgetMe: 125.99, spellCast: 128.88, mjNed: 130.08,
  newFlat: 132.83, newSuit: 133.65, nobody: 134.43, friendly: 135.96,
  recapDone: 138.79, favourite: 140.34, comment: 142.67,
} as const;
