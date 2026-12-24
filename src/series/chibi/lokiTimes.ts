/* Loki S1 narrated: shot starts in output seconds (edited take + 0.4 s lead), cut in the pause before each line.
   Scenes are written on output time: inside a shot, t = local + AT[id]. Line map: Malayalam Whisper on
   recordings/chibi-loki-s1-instagram.wav (+0.4), breaks checked with the pause scan. */
export const LOKI_VO_SEC = 143.51;
export const AT = {
  hook: 0,
  title: 11.25,
  tva: 15.1,
  minutes: 26.1,
  future: 34.0,
  mobius: 42.15,
  variant: 52.55,
  lamentis: 60.85,
  love: 69.95,
  twist: 78.3,
  void: 89.55,
  alioth: 99.3,
  citadel: 109.42,
  hwr: 118.3,
  ending: 128.4,
  end: 136.05,
} as const;
export type ShotId = keyof typeof AT;
export const SHOT_IDS = Object.keys(AT) as ShotId[];
