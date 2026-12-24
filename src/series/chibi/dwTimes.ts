/* Deadpool & Wolverine narrated recap: output timeline (s) of public/audio/chibi/vo-dw-{ig,yt}.wav (no speed change).
   Both tracks are identical up to 172.67; Instagram then says "Athuvare follow cheythu vecholu, Danish of All Trades",
   YouTube the user's own "Athuvare subscribe cheythu vecholu, Danish of All Trades" (172.79-175.11), then "Thank you".
   AT = shot starts (~0.22 s before the first word). W = sentence onsets: pause ends of the raw take mapped through
   recordings/chibi-dw-cuts.json + 0.4 s lead (they match the Whisper windows of the final track).
   Estimated inside a sentence (no pause to anchor): the four names in `names`, the four in `list`, comment. */
export const DW_VO_SEC = 177.27;
export const CTA = 172.95; // "follow" / "subscribe"
export const AT = {
  open: 0, fight: 5.6, title: 12.9, life: 15.9, party: 21.0, office: 24.05, ripper: 32.7, shop: 39.7, bar: 50.25, void: 56.65,
  johnny: 66.7, cass: 76.75, nice: 91.3, team: 100.6, base: 108.75, corps: 124.35, mask: 130.5, machine: 140.5, home: 155.2,
  post: 164.4, end: 168.45,
} as const;
export type ShotDW = keyof typeof AT;
export const DW_IDS = Object.keys(AT) as ShotDW[];
export const W = {
  dig: 0.48, kallara: 2.29, found: 3.55, tva: 5.83, noRest: 10.99, title: 13.14, vanessa: 16.12, job: 19.2, party: 21.21,
  paradox: 24.28, because: 27.25, who: 29.23, loganAns: 30.38, holds: 31.09, impatient: 32.94, ripper: 34.8, tempad: 37.72,
  plan: 39.95, newW: 41.37, short: 44.1, patch: 45.4, hulk: 46.86, superman: 49.19, atLast: 50.49, bar: 51.87, thisOne: 53.57,
  worst: 55.14, prune: 56.87, where: 59.03, void: 60.96, brawl: 62.46, healing: 64.37, someone: 66.95, cap: 69.05, no: 70.06,
  johnny: 70.68, torch: 73.31, flies: 74.04, caught: 75.15, queen: 76.97, twin: 79.0, bald: 80.8, mind: 83.85, blame: 86.4,
  johnnyThen: 88.95, dead: 90.0, sorry: 90.76, escape: 91.51, nice: 93.28, hair: 95.18, dog: 97.82, prettiest: 98.88,
  woke: 100.81, names: 102.73, laura: 105.68, forgotten: 107.05, attack: 108.97, base: 112.07, helmet: 114.12, powerOff: 116.47,
  shot: 117.13, saves: 118.35, thanks: 120.31, home: 123.63, corps: 124.59, list: 126.86, all: 129.67, mask: 130.71,
  years: 132.62, noEnd: 134.4, heal2: 135.44, whoStops: 136.84, peter: 138.13, love: 138.78, seize: 140.74, destroy: 142.59,
  lines: 144.53, death: 147.37, argue: 148.74, hands: 152.62, saved: 154.35, safe: 155.45, table: 158.48, vanessa2: 160.33,
  wanted: 161.18, notAv: 162.5, thisTable: 163.54, post: 164.65, said: 166.57, cameo: 168.67, comment: 169.95, next: 170.99,
  follow: 172.68, thanks2: 175.22,
} as const;
