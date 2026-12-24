import React from "react";
import { AbsoluteFill } from "remotion";
import "../../fonts";
import { Toon2Actor, type T2Eyes, type T2Mouth, type T2Hand, type T2Brow, type Toon2Held } from "./Toon2";
import { SUS_CAST2, hammerHeld2, shieldHeld2 } from "./castSus2";
import type { PoseLike } from "../chibi/rig";

/* v2 character sheet: every character in a different pose + expression. */
type Row = { id: keyof typeof SUS_CAST2; name: string; pose: PoseLike; face: number; eyes: T2Eyes; mouth: T2Mouth; brow?: T2Brow; hl?: T2Hand; hr?: T2Hand; hold?: { l?: Toon2Held; r?: Toon2Held } };
const explain: PoseLike = { la: 14, le: 8, ra: 38, re: 96, ht: 3 };
const shrug: PoseLike = { la: 30, le: 102, ra: 30, re: 102, ht: 6, dy: -3 };
const ROWS: Row[][] = [
  [
    { id: "REED", name: "REED", pose: explain, face: 0.6, eyes: "normal", mouth: "open", brow: "up", hr: "open" },
    { id: "SUE", name: "SUE", pose: "hips", face: -0.5, eyes: "bored", mouth: "smirk", hl: "fist", hr: "fist" },
    { id: "JOHNNY", name: "JOHNNY", pose: { la: 12, le: 6, ra: 42, re: 100 }, face: 0.2, eyes: "happy", mouth: "grin", hr: "thumb" },
    { id: "BEN", name: "BEN", pose: "cross", face: -0.4, eyes: "bored", mouth: "frown", hl: "fist", hr: "fist" },
  ],
  [
    { id: "SAM", name: "SAM", pose: { la: 14, le: 20, ra: 86, re: 6, lean: 4 }, face: 0.7, eyes: "squint", mouth: "teeth", hr: "point", hold: { l: shieldHeld2 } },
    { id: "DOOM", name: "DOOM", pose: { la: 14, le: 8, ra: 22, re: -150, ht: -3 }, face: -0.6, eyes: "wide", mouth: "flat", hr: "open" },
    { id: "SIYA", name: "SIYA", pose: shrug, face: -0.3, eyes: "normal", mouth: "smirk", brow: "skeptic", hl: "open", hr: "open" },
    { id: "THOR", name: "THOR", pose: { la: 42, le: -105, ra: 150, re: 14 }, face: 0.3, eyes: "wide", mouth: "grin", hl: "fist", hold: { r: hammerHeld2 } },
  ],
  [
    { id: "YELENA", name: "YELENA", pose: "cross", face: 0.5, eyes: "bored", mouth: "flat", brow: "skeptic", hl: "fist", hr: "fist" },
    { id: "BUCKY", name: "BUCKY", pose: { la: 30, le: 110, ra: 12, re: 6 }, face: -0.5, eyes: "angry", mouth: "flat", hl: "fist" },
    { id: "RED_GUARDIAN", name: "RED GUARDIAN", pose: { la: 150, le: 14, ra: 150, re: 14, dy: -4 }, face: 0, eyes: "happy", mouth: "grin", hl: "open", hr: "open" },
    { id: "WALKER", name: "WALKER", pose: "facepalm", face: 0.3, eyes: "closed", mouth: "frown", hr: "open" },
  ],
];

export const ToonSusSheet2: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(#F6EAD6,#E6D0AE)" }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 44, textAlign: "center", fontFamily: "Bebas Neue", fontSize: 58, letterSpacing: 5, color: "#1B1824" }}>CHARACTER SKETCH · V2</div>
    {ROWS.map((row, r) =>
      row.map((c, i) => {
        const x = 168 + i * 250, y = 640 + r * 590;
        return (
          <React.Fragment key={c.id}>
            <Toon2Actor look={SUS_CAST2[c.id]} x={x} y={y} s={1} pose={c.pose} face={c.face} eyes={c.eyes} mouth={c.mouth} brow={c.brow} handL={c.hl} handR={c.hr} hold={c.hold} t={1.2 + i * 0.5 + r} uid={c.id} />
            <div style={{ position: "absolute", left: x - 132, top: y + 22, width: 264, textAlign: "center", fontFamily: "Bebas Neue", fontSize: 36, letterSpacing: 2, color: "#1B1824" }}>{c.name}</div>
          </React.Fragment>
        );
      }),
    )}
  </AbsoluteFill>
);
