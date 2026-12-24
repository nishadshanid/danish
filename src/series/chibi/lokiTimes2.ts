/* Loki S2 narrated: shot starts on the output timeline (s). Voice = public/audio/chibi/vo-loki2-*.wav
   (scripts/chibi/build-vo-loki2.py; 3.6 s song hook + 0.4 s lead, so take-edit time + 4.0 = output time).
   Line starts from Whisper on the final track. Keep WALK / MOCK_END / END in step with build-bgm-loki2-vo.py. */
export const LOKI2_VO_SEC = 148.91;
export const MOCK_END = 126.4; // the user's "Ayya karuppare" ends; the real song's drop lands here
export const AT2 = {
  hook: 0,
  back: 3.9,
  slip: 8.75,
  title: 17.35,
  ob: 21.3,
  loom: 29.25,
  sylvie: 38.8,
  rens: 46.5,
  timely: 54.2,
  plan: 63.35,
  spag: 71.25,
  boom: 75.4,
  lives: 82.15,
  control: 94.3,
  loop: 99.2,
  truth: 108.7,
  walk: 116.65,
  tree: MOCK_END,
  end: 138.55,
} as const;
export type Shot2 = keyof typeof AT2;
export const SHOT2_IDS = Object.keys(AT2) as Shot2[];
