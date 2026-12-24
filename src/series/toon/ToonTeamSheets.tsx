import React from "react";
import { HIPS_D } from "./ToonActorD";
import { ToonSheet, STD_FACES, type SheetCfg } from "./ToonSheet";
import { SUE_D, JOHNNY_D, BEN_D, YELENA_D, BUCKY_D, RED_GUARDIAN_D, WALKER_D } from "./castTeam";

/* Sheets for the rest of the cast (data only; layout in ToonSheet). */
const CFG: Record<string, SheetCfg> = {
  Sue: { title: "SUE STORM", look: SUE_D, faces: STD_FACES, main: { pose: HIPS_D, mouth: "smile" }, second: { pose: { la: 14, le: -128, ra: 14, re: -128 }, eyes: "bored", brow: "skeptic", mouth: "flat" }, secondLabel: "NOT IMPRESSED" },
  Johnny: { title: "JOHNNY STORM", look: JOHNNY_D, faces: STD_FACES, main: { pose: { la: 12, le: 6, ra: 150, re: 22 }, handR: "open", eyes: "happy", mouth: "grin" }, second: { pose: HIPS_D, mouth: "smirk", brow: "skeptic" }, secondLabel: "COCKY" },
  Ben: { title: "BEN GRIMM", look: BEN_D, faces: STD_FACES, mainS: 1.36, secondS: 0.82, main: { pose: { la: 16, le: 4, ra: 16, re: 4, ll: 10, rl: 10 }, handL: "fist", handR: "fist", eyes: "bored", mouth: "flat" }, second: { pose: { la: 40, le: -125, ra: 40, re: -125 }, handL: "fist", handR: "fist", eyes: "angry", mouth: "teeth" }, secondLabel: "KNUCKLES", bustK: 1.3 },
  Yelena: { title: "YELENA", look: YELENA_D, faces: STD_FACES, main: { pose: { la: 14, le: -128, ra: 14, re: -128 }, eyes: "bored", mouth: "flat" }, second: { pose: HIPS_D, eyes: "squint", brow: "skeptic", mouth: "smirk" }, secondLabel: "SARCASTIC" },
  Bucky: { title: "BUCKY", look: BUCKY_D, faces: STD_FACES, main: { pose: "stand", eyes: "squint", mouth: "flat" }, second: { pose: { la: 14, le: -128, ra: 14, re: -128 }, eyes: "bored", mouth: "frown" }, secondLabel: "ARMS CROSSED" },
  RedGuardian: { title: "RED GUARDIAN", look: RED_GUARDIAN_D, faces: STD_FACES, mainS: 1.48, secondS: 0.86, main: { pose: HIPS_D, eyes: "happy", mouth: "laugh" }, second: { pose: "cheer", handL: "open", handR: "open", eyes: "happy", mouth: "laugh" }, secondLabel: "CHEERING", bustK: 1.35 },
  Walker: { title: "WALKER", look: WALKER_D, faces: STD_FACES, main: { pose: { la: 14, le: -128, ra: 14, re: -128 }, eyes: "angry", mouth: "frown" }, second: { pose: HIPS_D, eyes: "bored", brow: "skeptic", mouth: "flat" }, secondLabel: "UNIMPRESSED" },
};
const mk = (k: string): React.FC => () => <ToonSheet cfg={CFG[k]} />;
export const TEAM_SHEETS: [string, React.FC][] = Object.keys(CFG).map((k) => [`ToonSheet${k}`, mk(k)]);
