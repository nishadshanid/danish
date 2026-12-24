/* Shang-Chi narrated: shot starts on the output timeline (s). Voice = public/audio/chibi/vo-shangchi-*.wav
   (scripts/chibi/build-vo-shangchi.py: pauses trimmed, 0.4 s lead). Line starts from Whisper on the take mapped through
   the cut list; key words by band scan. Keep DRAGON_HIT / BOOM in step with scripts/chibi/build-bgm-shangchi-vo.py. */
export const SC_VO_SEC = 130.88;
export const DRAGON_HIT = 102.2; // the Great Protector breaks the surface (music stab)
export const BOOM = 117.72; // the spoken "boom" (Katy's arrow)
export const CTA = 127.15; // "Follow" / "Subscribe"
export const AT = {
  rings: 0,
  years: 4.75,
  wedding: 8.4,
  title: 12.35,
  talo: 16.65,
  family: 23.67,
  kids: 26.63,
  villain: 32.0,
  training: 35.5,
  shaun: 43.2,
  bus: 52.97,
  pendant: 60.73,
  club: 68.56,
  scaff: 73.7,
  reunion: 77.69,
  trap: 80.48,
  talotrain: 87.06,
  attack: 92.67,
  dragon: 100.9,
  underwater: 104.36,
  ride: 113.0,
  savers: 118.36,
  end: 121.6,
} as const;
export type ShotSC = keyof typeof AT;
export const SC_IDS = Object.keys(AT) as ShotSC[];
/** spoken word starts (output time) used for picture events */
export const W = {
  rings: 0.6, years: 5.0, pakshe: 8.64, wedding: 11.41, title: 12.61,
  talo: 16.9, yingli: 19.52, fight: 21.43, family: 23.92, kids: 26.88, enemies: 29.39, villain: 32.27,
  assassin: 35.77, mission: 38.15, america: 42.05, shaun: 43.47, sf: 45.89, pakal: 49.35,
  bus: 53.22, razor: 56.47, idichu: 59.18, pendant: 60.98, target: 63.61, macau: 66.34,
  club: 68.81, deshyam: 72.13, scaff: 73.96, achan: 77.94, parayunnu: 80.73, trap: 86.08,
  training: 87.31, archery: 91.4, attack: 92.92, gate: 95.56, dweller: 96.74, dragon: 101.15,
  underwater: 104.61, realize: 106.98, monster: 108.78, ringspass: 110.94, ride: 113.26, arrow: 115.58,
  savers: 118.61, ending: 121.84, adutha: 124.91,
} as const;
