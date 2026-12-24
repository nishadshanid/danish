/* Black Panther: Wakanda Forever narrated recap: output timeline (s) of public/audio/chibi/vo-wf-{ig,yt}.wav (no speed change).
   Both tracks are identical up to the end card; YouTube then has the inserted "Athuvare subscribe cheythu vecholu, Danish of
   All Trades" (115.55-117.67) before "Thank you". AT = shot starts (~0.22 s before the first word). W = word/phrase onsets:
   Whisper segments mapped through recordings/chibi-wf-cuts.json + 0.4 s lead, snapped to pause ends in the final track.
   Estimated inside a phrase (no pause to anchor): kingdomCome, ninety, namorName, weakness, subscribe. */
export const WF_VO_SEC = 119.99;
export const CTA = 115.95; // "subscribe" on YouTube; the Follow button pops at the same moment on Instagram (visual only)
export const AT = {
  open: 0, kingdom: 5.25, title: 9.65, shuri: 12.75, fail: 17.68, ramonda: 21.3, vib: 23.4, ocean: 29.35, attack: 32.25,
  namor: 35.15, talokan: 37.35, hasVib: 41.5, riri: 46.0, deal: 54.55, war: 59.75, ramondaDies: 64.0, anger: 65.75,
  herb: 68.25, ancestral: 73.1, revenge: 77.8, newBP: 80.25, fight: 82.45, desert: 84.95, peace: 88.7, agree: 94.35,
  twist: 97.0, son: 102.9, end: 107.55,
} as const;
export type ShotWF = keyof typeof AT;
export const WF_IDS = Object.keys(AT) as ShotWF[];
export const W = {
  bp: 0.79, king: 2.47, ippo: 3.72,
  kingdom: 5.48, kingdomCome: 7.6,
  title: 9.87, ninety: 11.2,
  movieStart: 12.97, shuri: 15.18,
  fail: 17.9, kingLeaves: 19.4,
  ramonda: 21.52,
  problems: 23.62, countries: 25.86,
  ocean: 29.57,
  underwater: 32.48,
  meet: 35.39, namorName: 36.3,
  notNormal: 37.59, talokan: 39.2,
  hasVib: 41.71, noLike: 43.57,
  scientist: 46.24, machine: 48.32, riri: 51.38,
  namorComes: 54.79, deal: 56.38, bringRiri: 58.56,
  war: 59.96, fight: 61.52,
  ramondaDies: 64.25,
  anger: 65.99,
  herb: 68.49,
  ancestral: 73.32, who: 75.61, killmonger: 77.12,
  revenge: 78.0,
  newBP: 80.48,
  fight2: 82.93,
  desert: 85.17, weakness: 87.0,
  loses: 88.94, notKill: 90.76, peace: 92.46,
  agree: 94.58,
  twist: 97.22, haiti: 99.35, nakia: 100.57,
  son: 103.14, toussaint: 104.33, realName: 105.0, prince: 106.48,
  recapDone: 107.79, favourite: 110.56, comment: 112.36, nextRecap: 113.19,
} as const;
