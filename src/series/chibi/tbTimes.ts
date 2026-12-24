/* Thunderbolts* narrated recap: output timeline (s) of public/audio/chibi/vo-tb-{ig,yt}.wav (no speed change).
   AT = shot starts (~0.22 s before the line's first word). W = word/phrase onsets: Whisper segments of the raw take mapped
   through recordings/chibi-tb-cuts.json + 0.4 s lead, refined with the pause list of the final track.
   Estimated inside a phrase (no pause to anchor): walker, attack, members (bucky, ghost), newAvengers. */
export const TB_VO_SEC = 131.27;
export const CTA = 127.49; // "follow" / "subscribe"
export const AT = {
  open: 0, title: 8.65, yelena: 11.25, nosat: 15.9, facility: 20.45, lineup: 27.35, twist: 32.4, trap: 38.95,
  bob: 41.0, power: 45.6, escape: 46.85, bucky: 57.0, ny: 60.8, sentry: 65.75, voidIn: 68.95, swallow: 72.95,
  control: 76.55, nightmare: 82.05, oneway: 84.4, mind: 89.65, back: 97.85, exposed: 100.05, announce: 107.6,
  name: 115.7, end: 120.75,
} as const;
export type ShotTB = keyof typeof AT;
export const TB_IDS = Object.keys(AT) as ShotTB[];
export const W = {
  group: 0.42, kill: 6.11,
  title: 8.88, ninety: 10.1,
  yelena: 11.46, valentina: 13.61,
  nosat: 16.11, mission: 18.42,
  facility: 20.7, notNormal: 24.08,
  avide: 27.59, walker: 28.5, ghost: 29.34, red: 30.28, task: 31.19,
  brought: 32.57, twist: 34.91, killEach: 35.96,
  team: 39.17, deathTrap: 40.14,
  bob: 41.17, normal: 43.73,
  power: 45.81,
  escape: 47.04, highway: 52.07, attack: 54.5,
  bucky: 57.19,
  ny: 61.0, realPower: 63.53,
  sentry: 65.96, superman: 67.05,
  problem: 69.19, voidW: 70.37,
  swallow: 73.18, dark: 75.48,
  sentryOn: 76.76, ctrl: 78.53, toVoid: 80.75,
  nightmare: 82.27,
  oneway: 84.61, inside: 87.22,
  mind: 89.87, talk: 93.01, accept: 95.24,
  back: 98.08,
  notOver: 100.24, plans: 102.48, arrest: 104.64,
  announce: 107.81, yel: 110.22, bucky2: 110.85, red2: 111.53, ghost2: 112.15, walker2: 112.69, bob2: 113.53,
  needName: 115.9, gives: 117.68, newAvengers: 119.65,
  recapDone: 120.96, favourite: 122.6, comment: 124.1, nextRecap: 125.16,
} as const;
