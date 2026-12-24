import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { eo, expo, Flash, seg, Sfx, Shock, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB } from "../../series/doomsday/tokens";

/* DOOMSDAY COUNTDOWN: Captain America character journey, part 1 (dd-cap-journey-1, 2026-11-28).
   Drawn 2D pieces ddFull shows over a dark void through the prop `cap`:
     rejected : enlistment cards slide in one after another, each slammed with a red 4F · REJECTED stamp
     serum    : BEFORE (skinny Steve) → AFTER (Captain America) with a glowing serum vial between;
                then SERUM is struck out and "IT WAS HIS HEART" lands (stampAt)
     ice      : a frozen card with frost, the year counter 1945 → 2011 and "70 YEARS"
     roster   : hero cards fly in on each spoken name (3 + 2 grid), then the CAP card drops in on top as LEADER
     hydra    : a S.H.I.E.L.D. plate cracks open (stampAt) and HYDRA glows red from inside
     bucky    : BUCKY BARNES card flips into WINTER SOLDIER (flipAt), then "STILL HIS FRIEND" (stampAt)
   Part 2 (dd-cap-journey-2):
     part1    : the part 1 card with a PART 1 badge ("please check it out")
     alone    : OTHERS vs STEVE columns; HOME / FAMILY / LIFE rows tick ✓ for the others and ✗ for Steve
     accords  : the SOKOVIA ACCORDS document slides in, a signature line, then Steve's REFUSED stamp (stampAt)
     split    : TEAM CAP and TEAM IRON MAN cards side by side; the AVENGERS plate tears and the sides pull apart (flipAt)
     snap     : six hero cards; at stampAt three crumble to dust and 50% lands (the one deep hit is in the builder)
     shield   : a drawn round shield crosses from Steve's card to Sam's (flipAt), then THE LEGACY CONTINUES
     knock    : a closed door shakes on KNOCK KNOCK (tags[0..1]), opens at flipAt on the Loki card, question chips follow
   Text plates and simple shapes only (no logo copies). Everything sits inside the safe zone (y 380–1150). */

const CX = 540;
const BLUE = "70,130,220";
const RED = "220,50,60";
const STAR = "235,238,245";
const ICE = "170,220,255";
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

type Tg = { text: string; at: number; media?: string; sub?: string; pos?: string };
export type Cap = {
  mode: "rejected" | "serum" | "ice" | "roster" | "hydra" | "bucky" | "wall" | "part1" | "alone" | "accords" | "split" | "snap" | "shield" | "knock";
  at: number; until?: number;
  tags?: Tg[];
  title?: string; stampAt?: number; stampText?: string; flipAt?: number;
};

const Void: React.FC<{ a: number; t: number; at: number; c?: string }> = ({ a, t, at, c = BLUE }) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(80% 55% at 50% 42%, rgba(${c},0.16), rgba(4,6,8,0.97) 70%)`, opacity: a }} />
    {new Array(40).fill(0).map((_, i) => {
      const sp = 10 + 24 * rnd(i, 14), s = 2 + 3 * rnd(i, 13);
      const yy = 300 + ((1100 * rnd(i, 12) - (t - at) * sp) % 1100 + 1100) % 1100;
      return <div key={i} style={{ position: "absolute", left: 1080 * rnd(i, 11), top: yy, width: s, height: s, borderRadius: "50%", background: `rgb(${c})`, boxShadow: `0 0 ${s * 3}px rgba(${c},0.7)`, opacity: a * (0.15 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2 + i))) }} />;
    })}
  </>
);

const Plate: React.FC<{ text: string; y: number; at: number; size?: number; c?: string; color?: string }> = ({ text, y, at, size = 96, c = BLUE, color = DD.white }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.4));
  if (t < at - 0.02) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: Math.min(1, p * 2), transform: `scale(${1.4 - 0.4 * p})` }}>
      <span style={{ fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: "0.08em", color, textShadow: `0 0 34px rgba(${c},0.9), 0 5px 0 rgba(0,0,0,0.7)` }}>{text}</span>
    </div>
  );
};

/** a rubber stamp that slams in */
const Stamp: React.FC<{ text: string; at: number; x?: number; y: number; size?: number; c?: string; rot?: number; fill?: boolean }> = ({ text, at, x = CX, y, size = 84, c = RED, rot = -6, fill }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.22));
  return (
    <div style={{ position: "absolute", left: x - 500, width: 1000, top: y, textAlign: "center", transform: `scale(${1.8 - 0.8 * p}) rotate(${rot}deg)`, opacity: Math.min(1, p * 2), zIndex: 5 }}>
      <span style={{ fontFamily: ddFonts.display, fontSize: size, letterSpacing: "0.08em", lineHeight: 1, color: fill ? DD.void : `rgb(${c})`, background: fill ? `rgb(${c})` : "rgba(4,6,8,0.8)", border: `5px solid rgb(${c})`, padding: "12px 24px 4px", boxShadow: `0 0 36px rgba(${c},0.55)`, display: "inline-block" }}>{text}</span>
    </div>
  );
};

/** a framed photo card */
const Card: React.FC<{ tg: Tg; x: number; y: number; w: number; h: number; c?: string; gray?: number; lit?: number; label?: boolean; size?: number }> = ({ tg, x, y, w, h, c = STAR, gray = 0, lit = 1, label = true, size = 52 }) => {
  const t = useT();
  const p = expo(seg(t, tg.at, tg.at + 0.4));
  if (t < tg.at - 0.02) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 70}px) scale(${1.1 - 0.1 * p})`, border: `4px solid rgba(${c},${0.35 + 0.65 * lit})`, boxShadow: `0 0 ${10 + 36 * lit}px rgba(${c},${0.2 + 0.4 * lit})`, background: "#000", overflow: "hidden" }}>
      {tg.media && <Img src={staticFile(`doomsday/${tg.media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: tg.pos ?? "50% 30%", filter: `grayscale(${gray}) brightness(${0.55 + 0.45 * lit})`, transform: `scale(${1.04 + 0.05 * seg(t, tg.at, tg.at + 6)})` }} />}
      {label && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "46px 0 8px", textAlign: "center", background: "linear-gradient(transparent, rgba(4,6,8,0.95))" }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: size, letterSpacing: "0.06em", color: DD.white, lineHeight: 1 }}>{tg.text}</div>
          {tg.sub && <div style={{ fontFamily: ddFonts.display, fontSize: size * 0.55, letterSpacing: "0.18em", color: `rgb(${c})`, opacity: 0.9 }}>{tg.sub}</div>}
        </div>
      )}
    </div>
  );
};

/* ─── rejected ────────────────────────────────────────────────────────── */
const Rejected: React.FC<Cap> = ({ at, tags = [] }) => {
  const t = useT();
  return (
    <>
      <Plate text="ARMY ENLISTMENT" y={390} at={at} size={66} c={RGB.steel} />
      {tags.map((tg, i) => {
        if (t < tg.at - 0.02) return null;
        const p = expo(seg(t, tg.at, tg.at + 0.35));
        const x = 150 + i * 34, y = 500 + i * 46, rot = (i % 2 ? 3 : -3) + (1 - p) * 10;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 720, height: 470, transform: `translateX(${(1 - p) * 700}px) rotate(${rot}deg)`, background: "linear-gradient(180deg, #E9E1CC, #D2C7AA)", boxShadow: "0 18px 40px rgba(0,0,0,0.6)", padding: "28px 36px", boxSizing: "border-box", color: "#3A3326" }}>
            <div style={{ fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.1em" }}>ENLISTMENT FORM · {tg.text}</div>
            <div style={{ height: 3, background: "#3A3326", opacity: 0.5, margin: "8px 0 18px" }} />
            {["NAME: STEVEN G. ROGERS", "HEIGHT: 5'4\"   WEIGHT: 95 LBS", "ASTHMA · SCOLIOSIS · HEART"].map((l, k) => (
              <div key={k} style={{ fontFamily: ddFonts.display, fontSize: 40, letterSpacing: "0.06em", opacity: 0.8, marginBottom: 10 }}>{l}</div>
            ))}
            <Stamp text="4F · REJECTED" at={tg.at + 0.32} x={360} y={250} size={78} rot={-8} />
            <Sfx at={tg.at} src={DSFX.whooshB} vol={0.3} />
            <Sfx at={tg.at + 0.3} src={DSFX.slam} vol={0.3} />
          </div>
        );
      })}
    </>
  );
};

/* ─── serum ───────────────────────────────────────────────────────────── */
const Serum: React.FC<Cap> = ({ at, tags = [], stampAt, stampText = "IT WAS HIS HEART" }) => {
  const t = useT();
  const [before, after] = tags;
  const glow = after ? seg(t, after.at - 0.6, after.at) : 0;
  const strike = stampAt !== undefined ? eo(seg(t, stampAt - 0.5, stampAt - 0.1)) : 0;
  return (
    <>
      {before && <Card tg={before} x={60} y={430} w={400} h={540} c={RGB.steel} gray={0.6} lit={after && t >= after.at ? 0.35 : 1} />}
      {after && <Card tg={after} x={620} y={430} w={400} h={540} c={BLUE} />}
      {/* vial */}
      <div style={{ position: "absolute", left: CX - 34, top: 600, width: 68, height: 190, opacity: seg(t, at + 0.2, at + 0.5) }}>
        <div style={{ position: "absolute", left: 14, top: 0, width: 40, height: 22, background: `rgba(${RGB.steel},0.9)`, borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 0, top: 20, width: 68, height: 170, borderRadius: "10px 10px 30px 30px", border: `4px solid rgba(${STAR},0.85)`, overflow: "hidden", boxShadow: `0 0 ${20 + 50 * glow}px rgba(${ICE},${0.4 + 0.5 * glow})` }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${80 - 70 * glow}%`, background: `linear-gradient(180deg, rgba(${ICE},0.9), rgba(${BLUE},0.95))` }} />
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: seg(t, at + 0.3, at + 0.6) }}>
        <path d={`M ${CX - 70} 700 L ${CX - 110} 700`} stroke={`rgba(${STAR},0.6)`} strokeWidth={4} />
        <path d={`M ${CX + 70} 700 L ${CX + 110} 700 M ${CX + 96} 686 L ${CX + 112} 700 L ${CX + 96} 714`} stroke={`rgba(${STAR},0.8)`} strokeWidth={4} fill="none" />
      </svg>
      {/* SERUM ✗ */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", opacity: seg(t, at + 0.4, at + 0.7) * (1 - 0.55 * strike) }}>
        <span style={{ position: "relative", fontFamily: ddFonts.display, fontSize: 80, letterSpacing: "0.12em", color: `rgb(${ICE})`, textShadow: `0 0 30px rgba(${ICE},0.7)` }}>
          THE SERUM?
          <span style={{ position: "absolute", left: -10, right: -10, top: "46%", height: 8, background: `rgb(${RED})`, transform: `scaleX(${strike})`, transformOrigin: "0 50%", boxShadow: `0 0 14px rgba(${RED},0.8)` }} />
        </span>
      </div>
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1112} size={72} c={RED} fill rot={-3} />}
      {after && <Sfx at={after.at - 0.6} src={DSFX.swell} vol={0.35} />}
      {after && <Sfx at={after.at} src={DSFX.hitA} vol={0.4} />}
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingB} vol={0.45} />}
    </>
  );
};

/* ─── ice ─────────────────────────────────────────────────────────────── */
const IceView: React.FC<Cap> = ({ at, tags = [], stampAt, stampText = "70 YEARS" }) => {
  const t = useT();
  const [card] = tags;
  const run = eo(seg(t, at + 0.4, (stampAt ?? at + 2.6) - 0.1));
  const year = Math.round(1945 + (2011 - 1945) * run);
  const frost = seg(t, at, at + 1.2);
  return (
    <>
      {card && (
        <div style={{ position: "absolute", left: CX - 230, top: 400 }}>
          <Card tg={card} x={0} y={0} w={460} h={420} c={ICE} label={false} />
          <div style={{ position: "absolute", left: 0, top: 0, width: 460, height: 420, background: `linear-gradient(160deg, rgba(${ICE},${0.35 * frost}), rgba(255,255,255,${0.12 * frost}) 40%, rgba(${ICE},${0.3 * frost}))`, boxShadow: `inset 0 0 ${60 * frost}px rgba(255,255,255,0.7)` }} />
          <svg width={460} height={420} style={{ position: "absolute", left: 0, top: 0, opacity: frost }}>
            {new Array(9).fill(0).map((_, i) => {
              const x0 = 460 * rnd(i, 1), y0 = i % 2 ? 0 : 420;
              return <path key={i} d={`M${x0} ${y0} L${x0 + 60 * (rnd(i, 2) - 0.5)} ${y0 + (i % 2 ? 1 : -1) * 90} L${x0 + 90 * (rnd(i, 3) - 0.5)} ${y0 + (i % 2 ? 1 : -1) * 150}`} stroke="rgba(255,255,255,0.75)" strokeWidth={2} fill="none" />;
            })}
          </svg>
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", opacity: seg(t, at + 0.3, at + 0.6) }}>
        <span style={{ fontFamily: ddFonts.display, fontSize: 190, lineHeight: 1, letterSpacing: "0.06em", color: DD.white, textShadow: `0 0 40px rgba(${ICE},0.9), 0 6px 0 rgba(0,0,0,0.7)` }}>{year}</span>
      </div>
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1060} size={84} c={ICE} rot={-4} />}
      <Sfx at={at + 0.1} src={DSFX.breath} vol={0.3} />
      <Sfx at={at + 0.4} src={DSFX.riser} vol={0.3} />
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.hitB} vol={0.45} />}
    </>
  );
};

/* ─── roster ──────────────────────────────────────────────────────────── */
const GRID: [number, number][] = [[40, 640], [380, 640], [720, 640], [210, 900], [550, 900]];
const Roster: React.FC<Cap> = ({ at, tags = [], stampAt, stampText = "LEADER" }) => {
  const t = useT();
  const heroes = tags.slice(0, 5), cap = tags[5];
  const lead = stampAt !== undefined ? eo(seg(t, stampAt - 0.3, stampAt + 0.3)) : 0;
  return (
    <>
      <Plate text="THE AVENGERS" y={390} at={at} size={70} c={RED} />
      {heroes.map((tg, i) => (
        <React.Fragment key={i}>
          <Card tg={tg} x={GRID[i][0]} y={GRID[i][1]} w={320} h={240} c={STAR} lit={1 - 0.35 * lead} size={40} />
          <Sfx at={tg.at} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC, DSFX.tickA, DSFX.tickB][i]} vol={0.4} />
        </React.Fragment>
      ))}
      {cap && t >= cap.at - 0.02 && (
        <div style={{ position: "absolute", left: CX - 170, top: 452, transform: `scale(${1 + 0.06 * lead})`, zIndex: 3 }}>
          <Card tg={cap} x={0} y={0} w={340} h={176} c={BLUE} size={38} />
        </div>
      )}
      {cap && <Sfx at={cap.at} src={DSFX.hitA} vol={0.4} />}
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1150} size={62} c={BLUE} fill rot={-3} />}
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingA} vol={0.45} />}
    </>
  );
};

/* ─── hydra ───────────────────────────────────────────────────────────── */
const Hydra: React.FC<Cap> = ({ at, tags = [], stampAt }) => {
  const t = useT();
  const crackAt = stampAt ?? at + 2;
  const k = eo(seg(t, crackAt, crackAt + 0.5));
  const red = seg(t, crackAt + 0.15, crackAt + 0.8);
  const [card] = tags;
  const half = (side: -1 | 1) => (
    <div style={{ position: "absolute", left: CX - 360, top: 500, width: 720, height: 420, clipPath: side < 0 ? "polygon(0 0, 52% 0, 44% 30%, 55% 55%, 46% 100%, 0 100%)" : "polygon(52% 0, 100% 0, 100% 100%, 46% 100%, 55% 55%, 44% 30%)", transform: `translateX(${side * 330 * k}px) rotate(${side * 7 * k}deg)`, opacity: 1 - 0.45 * k, zIndex: 3 }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #2A3038, #151A20)", border: `4px solid rgba(${RGB.steel},0.9)` }} />
      {card?.media && <Img src={staticFile(`doomsday/${card.media}`)} style={{ position: "absolute", inset: 8, width: 704, height: 300, objectFit: "cover", opacity: 0.85 }} />}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.14em", color: DD.white }}>S.H.I.E.L.D.</div>
    </div>
  );
  return (
    <>
      <Plate text="THE AGENCY HE TRUSTED" y={390} at={at} size={56} c={RGB.steel} />
      {/* hydra inside */}
      <div style={{ position: "absolute", left: CX - 340, top: 520, width: 680, height: 380, display: "flex", alignItems: "center", justifyContent: "center", background: `radial-gradient(circle, rgba(${RED},${0.55 * red}), rgba(4,6,8,0.95) 70%)`, zIndex: 2 }}>
        <span style={{ fontFamily: ddFonts.display, fontSize: 200, letterSpacing: "0.1em", color: `rgb(${RED})`, opacity: red, transform: `scale(${1.3 - 0.3 * red})`, textShadow: `0 0 60px rgba(${RED},0.9)` }}>HYDRA</span>
      </div>
      {half(-1)}{half(1)}
      <Plate text="HIDING INSIDE" y={980} at={crackAt + 0.5} size={70} c={RED} />
      <Sfx at={crackAt} src={DSFX.glitch} vol={0.4} />
      <Sfx at={crackAt + 0.1} src={DSFX.braam} vol={0.35} />
      <Flash at={crackAt + 0.05} tone="alert" k={0.35} />
      <Shock at={crackAt + 0.05} x={CX} y={710} tone="alert" r={800} />
    </>
  );
};

/* ─── bucky ───────────────────────────────────────────────────────────── */
const Bucky: React.FC<Cap> = ({ at, tags = [], flipAt, stampAt, stampText = "STILL HIS FRIEND" }) => {
  const t = useT();
  const [friend, ws] = tags;
  const fa = flipAt ?? at + 1.5;
  const f = eo(seg(t, fa, fa + 0.6));
  const ang = 180 * f;
  const showBack = ang > 90;
  const tg = showBack ? ws : friend;
  if (!tg) return null;
  const c = showBack ? RED : STAR;
  const p = expo(seg(t, at, at + 0.4));
  return (
    <>
      <div style={{ position: "absolute", left: CX - 230, top: 410, width: 460, height: 580, perspective: 1400, opacity: Math.min(1, p * 2) }}>
        <div style={{ position: "absolute", inset: 0, transform: `rotateY(${showBack ? ang - 180 : ang}deg)`, border: `5px solid rgb(${c})`, boxShadow: `0 0 50px rgba(${c},0.6)`, background: "#000", overflow: "hidden" }}>
          {tg.media && <Img src={staticFile(`doomsday/${tg.media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: tg.pos ?? "50% 30%" }} />}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "60px 0 12px", textAlign: "center", background: "linear-gradient(transparent, rgba(4,6,8,0.95))" }}>
            <div style={{ fontFamily: ddFonts.display, fontSize: 70, letterSpacing: "0.06em", color: showBack ? `rgb(${RED})` : DD.white, lineHeight: 1 }}>{tg.text}</div>
            {tg.sub && <div style={{ fontFamily: ddFonts.display, fontSize: 36, letterSpacing: "0.18em", color: DD.white, opacity: 0.85 }}>{tg.sub}</div>}
          </div>
        </div>
      </div>
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1050} size={80} c={RGB.glow} rot={-4} />}
      <Sfx at={fa} src={DSFX.whooshC} vol={0.35} />
      <Sfx at={fa + 0.3} src={DSFX.stingA} vol={0.4} />
      <Flash at={fa + 0.3} tone="alert" k={0.25} />
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingB} vol={0.4} />}
    </>
  );
};

/* ─── wall: earlier character journeys (2 × 2) ────────────────────────── */
const Wall: React.FC<Cap> = ({ at, tags = [], title = "ALREADY ON THE CHANNEL", stampAt, stampText = "WATCH NOW" }) => (
  <>
    <Plate text={title} y={390} at={at} size={62} c={RGB.glow} />
    {tags.slice(0, 4).map((tg, i) => (
      <React.Fragment key={i}>
        <Card tg={tg} x={i % 2 ? 560 : 80} y={i < 2 ? 480 : 800} w={440} h={290} c={RGB.glow} size={48} />
        <Sfx at={tg.at} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC, DSFX.tickA][i]} vol={0.4} />
      </React.Fragment>
    ))}
    {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1112} size={60} c={RGB.glow} fill rot={-3} />}
    {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingB} vol={0.4} />}
  </>
);

/* ─── part 1 card ─────────────────────────────────────────────────────── */
const Part1: React.FC<Cap> = ({ at, tags = [], title = "CHARACTER JOURNEY", stampAt, stampText = "WATCH PART 1" }) => {
  const t = useT();
  const [card] = tags;
  const p = expo(seg(t, at + 0.35, at + 0.75));
  return (
    <>
      <Plate text={title} y={390} at={at} size={62} c={BLUE} />
      {card && <Card tg={card} x={CX - 400} y={500} w={800} h={500} c={BLUE} size={64} />}
      {card && t >= at + 0.35 && (
        <div style={{ position: "absolute", left: CX + 250, top: 470, width: 170, height: 170, borderRadius: "50%", background: `rgb(${RED})`, border: `6px solid ${DD.white}`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", transform: `scale(${1.8 - 0.8 * p}) rotate(${(1 - p) * -40 + 8}deg)`, opacity: Math.min(1, p * 2), zIndex: 4, boxShadow: `0 0 40px rgba(${RED},0.7)` }}>
          <div style={{ fontFamily: ddFonts.display, fontSize: 40, color: DD.white, lineHeight: 1, letterSpacing: "0.1em" }}>PART</div>
          <div style={{ fontFamily: ddFonts.display, fontSize: 96, color: DD.white, lineHeight: 0.9 }}>1</div>
        </div>
      )}
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1060} size={70} c={RGB.glow} fill rot={-3} />}
      <Sfx at={at + 0.35} src={DSFX.hitA} vol={0.35} />
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingB} vol={0.4} />}
    </>
  );
};

/* ─── alone: what the others had, what Steve lost ─────────────────────── */
const Alone: React.FC<Cap> = ({ at, tags = [], stampAt, stampText = "ONLY THE FIGHT" }) => {
  const t = useT();
  const [others, steve, ...rows] = tags;
  const mark = (ok: boolean, a: number, x: number, y: number) => {
    if (t < a) return null;
    const q = expo(seg(t, a, a + 0.25));
    const c = ok ? RGB.glow : RED;
    return <div style={{ position: "absolute", left: x - 50, top: y - 50, width: 100, height: 100, transform: `scale(${1.6 - 0.6 * q})`, opacity: q, fontFamily: ddFonts.latin, fontWeight: 900, fontSize: 84, lineHeight: "100px", textAlign: "center", color: `rgb(${c})`, textShadow: `0 0 24px rgba(${c},0.9)` }}>{ok ? "✓" : "✗"}</div>;
  };
  return (
    <>
      {others && <Card tg={others} x={70} y={400} w={420} h={300} c={RGB.glow} size={46} />}
      {steve && <Card tg={steve} x={590} y={400} w={420} h={300} c={BLUE} size={46} gray={0.5} />}
      {rows.map((r, i) => {
        const y = 760 + i * 120;
        const q = expo(seg(t, r.at, r.at + 0.3));
        if (t < r.at - 0.02) return null;
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: 0, right: 0, top: y - 40, textAlign: "center", opacity: q, fontFamily: ddFonts.display, fontSize: 72, letterSpacing: "0.12em", color: DD.white, textShadow: "0 4px 0 rgba(0,0,0,0.7)" }}>{r.text}</div>
            <div style={{ position: "absolute", left: 120, right: 120, top: y + 52, height: 2, background: `rgba(${RGB.steel},0.35)`, opacity: q }} />
            {mark(true, r.at + 0.15, 280, y)}
            {mark(false, r.at + 0.3, 800, y)}
            <Sfx at={r.at + 0.15} src={DSFX.tickA} vol={0.35} />
            <Sfx at={r.at + 0.3} src={DSFX.tickC} vol={0.35} />
          </React.Fragment>
        );
      })}
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1130} size={64} c={RED} fill rot={-3} />}
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingB} vol={0.4} />}
    </>
  );
};

/* ─── accords ─────────────────────────────────────────────────────────── */
const Accords: React.FC<Cap> = ({ at, tags = [], stampAt, stampText = "REFUSED" }) => {
  const t = useT();
  const p = expo(seg(t, at, at + 0.5));
  const sign = tags[0] ? eo(seg(t, tags[0].at, tags[0].at + 0.8)) : 0;
  return (
    <>
      <div style={{ position: "absolute", left: CX - 360, top: 420, width: 720, height: 640, transform: `translateY(${(1 - p) * 900}px) rotate(${-2 + (1 - p) * 8}deg)`, background: "linear-gradient(180deg, #F1EEE6, #DAD5C8)", boxShadow: "0 30px 70px rgba(0,0,0,0.7)", padding: "36px 46px", boxSizing: "border-box", color: "#1E2328" }}>
        <div style={{ fontFamily: ddFonts.display, fontSize: 30, letterSpacing: "0.3em", opacity: 0.6, textAlign: "center" }}>UNITED NATIONS</div>
        <div style={{ fontFamily: ddFonts.display, fontSize: 84, letterSpacing: "0.06em", textAlign: "center", lineHeight: 1 }}>SOKOVIA ACCORDS</div>
        <div style={{ height: 4, background: "#1E2328", margin: "14px 0 22px", opacity: 0.7 }} />
        {[0.92, 0.8, 0.88, 0.7, 0.85, 0.6].map((w, k) => <div key={k} style={{ height: 14, width: `${w * 100}%`, background: "rgba(30,35,40,0.25)", margin: "0 0 18px" }} />)}
        <div style={{ position: "absolute", left: 46, right: 46, bottom: 70, fontFamily: ddFonts.display, fontSize: 32, letterSpacing: "0.12em", opacity: 0.7 }}>THE AVENGERS WILL ANSWER TO A UN PANEL</div>
        <svg width={628} height={60} style={{ position: "absolute", left: 46, bottom: 14 }}>
          <line x1={0} y1={50} x2={628} y2={50} stroke="#1E2328" strokeWidth={2} opacity={0.6} />
          <path d="M20 40 C 60 0, 90 60, 130 20 S 200 50, 240 18 S 300 40, 330 30" stroke="#1B3A8A" strokeWidth={4} fill="none" strokeDasharray={420} strokeDashoffset={420 * (1 - sign)} />
          {tags[0] && <text x={360} y={40} fontFamily="'Bebas Neue'" fontSize={30} fill="#1E2328" opacity={sign}>{tags[0].text}</text>}
        </svg>
      </div>
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={760} size={130} c={RED} rot={-12} />}
      {tags[1] && <Plate text={tags[1].text} y={1090} at={tags[1].at} size={58} c={RGB.steel} />}
      <Sfx at={at} src={DSFX.whooshB} vol={0.35} />
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.hitA} vol={0.5} />}
    </>
  );
};

/* ─── split: the team tears in two ────────────────────────────────────── */
const Split: React.FC<Cap> = ({ at, tags = [], flipAt }) => {
  const t = useT();
  const fa = flipAt ?? at + 1.5;
  const k = eo(seg(t, fa, fa + 0.6));
  const left = tags.filter((g) => g.sub === "cap"), right = tags.filter((g) => g.sub === "iron");
  const col = (items: Tg[], side: -1 | 1) => (
    <div style={{ position: "absolute", left: side < 0 ? 60 : 560, top: 520, width: 460, transform: `translateX(${side * 40 * k}px) rotate(${side * 3 * k}deg)` }}>
      <div style={{ textAlign: "center", fontFamily: ddFonts.display, fontSize: 58, letterSpacing: "0.1em", color: `rgb(${side < 0 ? BLUE : RED})`, textShadow: `0 0 26px rgba(${side < 0 ? BLUE : RED},0.8)`, opacity: k, marginBottom: 12 }}>{side < 0 ? "TEAM CAP" : "TEAM IRON MAN"}</div>
      {items.map((g, i) => (
        <div key={i} style={{ position: "relative", height: 150, marginBottom: 14 }}>
          <Card tg={{ ...g, sub: undefined }} x={0} y={0} w={460} h={150} c={side < 0 ? BLUE : RED} size={44} />
        </div>
      ))}
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, height: 100 }}>
        {[-1, 1].map((sd) => (
          <div key={sd} style={{ position: "absolute", inset: 0, clipPath: sd < 0 ? "polygon(0 0, 50% 0, 47% 50%, 52% 100%, 0 100%)" : "polygon(50% 0, 100% 0, 100% 100%, 52% 100%, 47% 50%)", transform: `translateX(${sd * 90 * k}px) rotate(${sd * 4 * k}deg)`, textAlign: "center", opacity: seg(t, at, at + 0.3) }}>
            <span style={{ fontFamily: ddFonts.display, fontSize: 96, letterSpacing: "0.12em", color: DD.white, textShadow: `0 0 30px rgba(${RGB.glow},0.6)` }}>THE AVENGERS</span>
          </div>
        ))}
      </div>
      {col(left, -1)}{col(right, 1)}
      <div style={{ position: "absolute", left: CX - 3, top: 500, width: 6, height: 640, background: `rgb(${RED})`, boxShadow: `0 0 30px rgb(${RED})`, transform: `scaleY(${k})`, transformOrigin: "50% 0" }} />
      <Sfx at={fa} src={DSFX.glitch} vol={0.4} />
      <Sfx at={fa + 0.05} src={DSFX.slashB} vol={0.4} />
      <Flash at={fa + 0.05} tone="alert" k={0.3} />
    </>
  );
};

/* ─── snap: half of all life ──────────────────────────────────────────── */
const Snap: React.FC<Cap> = ({ at, tags = [], stampAt, stampText = "50%", title = "HALF OF ALL LIFE" }) => {
  const t = useT();
  const sa = stampAt ?? at + 2;
  const gone = [1, 3, 4];
  return (
    <>
      {tags.slice(0, 6).map((g, i) => {
        const x = 70 + (i % 3) * 320, y = 440 + Math.floor(i / 3) * 330;
        const dust = gone.includes(i) ? seg(t, sa + 0.08 * gone.indexOf(i), sa + 0.9 + 0.08 * gone.indexOf(i)) : 0;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: 0 }}>
            <div style={{ opacity: 1 - dust, filter: `blur(${dust * 6}px) sepia(${dust})`, transform: `translate(${dust * 40}px, ${-dust * 30}px)` }}>
              <Card tg={g} x={x} y={y} w={300} h={300} c={STAR} size={38} />
            </div>
            {dust > 0 && dust < 1 && new Array(26).fill(0).map((_, k) => (
              <div key={k} style={{ position: "absolute", left: x + 300 * rnd(i * 31 + k, 1) + dust * 260 * rnd(k, 2), top: y + 300 * rnd(i * 17 + k, 3) - dust * 200 * rnd(k, 4), width: 6, height: 6, background: "rgb(150,110,70)", opacity: (1 - dust) * 0.9 }} />
            ))}
          </div>
        );
      })}
      {t >= sa + 0.5 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", opacity: expo(seg(t, sa + 0.5, sa + 0.8)) }}>
          <span style={{ fontFamily: ddFonts.display, fontSize: 78, letterSpacing: "0.1em", color: DD.white, textShadow: "0 5px 0 rgba(0,0,0,0.7)" }}>{title} · </span>
          <span style={{ fontFamily: ddFonts.display, fontSize: 110, color: `rgb(${RED})`, textShadow: `0 0 40px rgba(${RED},0.9)` }}>{stampText}</span>
        </div>
      )}
      <Sfx at={sa} src={DSFX.glitch} vol={0.3} />
    </>
  );
};

/* ─── shield: Steve → Sam ─────────────────────────────────────────────── */
const ShieldDisc: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.6))" }}>
    <circle cx={50} cy={50} r={49} fill="rgb(190,30,45)" />
    <circle cx={50} cy={50} r={39} fill="rgb(235,238,245)" />
    <circle cx={50} cy={50} r={29} fill="rgb(190,30,45)" />
    <circle cx={50} cy={50} r={20} fill="rgb(30,70,160)" />
    <polygon points="50,32 54.5,45 68,45 57,53 61,66 50,58 39,66 43,53 32,45 45.5,45" fill="rgb(235,238,245)" />
    <circle cx={50} cy={50} r={49} fill="url(#shine)" opacity={0.35} />
    <defs><radialGradient id="shine" cx="35%" cy="30%"><stop offset="0%" stopColor="#fff" /><stop offset="60%" stopColor="#fff" stopOpacity={0} /></radialGradient></defs>
  </svg>
);
const Shield: React.FC<Cap> = ({ at, tags = [], flipAt, stampAt, stampText = "THE LEGACY CONTINUES" }) => {
  const t = useT();
  const [steve, sam] = tags;
  const fa = flipAt ?? at + 1.5;
  const k = eo(seg(t, fa, fa + 0.9));
  const x = 270 + 540 * k, y = 820 - 140 * Math.sin(Math.PI * k);
  return (
    <>
      {steve && <Card tg={steve} x={60} y={440} w={420} h={330} c={STAR} size={44} lit={1 - 0.4 * k} />}
      {sam && <Card tg={sam} x={600} y={440} w={420} h={330} c={BLUE} size={44} lit={0.6 + 0.4 * k} />}
      {t >= at + 0.3 && <div style={{ position: "absolute", left: x - 120, top: y - 120 + 80, transform: `rotate(${k * 720}deg) scale(${expo(seg(t, at + 0.3, at + 0.7))})` }}><ShieldDisc size={240} /></div>}
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1110} size={64} c={BLUE} fill rot={-3} />}
      <Sfx at={fa} src={DSFX.whooshC} vol={0.4} />
      <Sfx at={fa + 0.85} src={DSFX.hitB} vol={0.4} />
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingA} vol={0.4} />}
    </>
  );
};

/* ─── knock: Loki at Peggy's door ─────────────────────────────────────── */
const Knock: React.FC<Cap> = ({ at, tags = [], flipAt, stampAt, stampText = "DOOMSDAY · DEC 18" }) => {
  const t = useT();
  const knocks = tags.filter((g) => g.sub === "knock");
  const loki = tags.find((g) => g.sub === "loki");
  const qs = tags.filter((g) => g.sub === "q");
  const fa = flipAt ?? at + 2;
  const open = eo(seg(t, fa, fa + 0.7));
  const shakeX = knocks.reduce((s, g) => s + (t >= g.at && t < g.at + 0.18 ? Math.sin((t - g.at) * 90) * 8 * (1 - (t - g.at) / 0.18) : 0), 0);
  const L = 290, T = 420, W = 500, H = 720;
  return (
    <>
      {/* doorway light + Loki behind the door */}
      <div style={{ position: "absolute", left: L, top: T, width: W, height: H, background: `radial-gradient(70% 60% at 50% 40%, rgba(120,200,120,${0.5 * open}), rgba(4,6,8,1) 80%)`, overflow: "hidden" }}>
        {loki?.media && <Img src={staticFile(`doomsday/${loki.media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: loki.pos ?? "50% 25%", opacity: open }} />}
      </div>
      {/* door */}
      <div style={{ position: "absolute", left: L, top: T, width: W, height: H, perspective: 1600, transform: `translateX(${shakeX}px)` }}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: "0 50%", transform: `rotateY(${-100 * open}deg)`, background: "linear-gradient(90deg, #5A3A22, #6E4A2C 50%, #553620)", border: "8px solid #3A2414", boxSizing: "border-box", boxShadow: "inset 0 0 40px rgba(0,0,0,0.6)" }}>
          {[[40, 40], [260, 40], [40, 380], [260, 380]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 180, height: 290, border: "6px solid rgba(40,22,10,0.6)", boxShadow: "inset 0 0 18px rgba(0,0,0,0.4)" }} />)}
          <div style={{ position: "absolute", right: 34, top: 360, width: 30, height: 30, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #F5D27A, #9A7426)" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: L - 6, top: T - 6, width: W + 12, height: H + 12, border: "6px solid #2A1A0E", pointerEvents: "none" }} />
      {knocks.map((g, i) => t >= g.at && t < fa ? (
        <div key={i} style={{ position: "absolute", left: i % 2 ? 640 : 90, top: 520 + i * 120, transform: `rotate(${i % 2 ? 8 : -8}deg) scale(${1.5 - 0.5 * expo(seg(t, g.at, g.at + 0.2))})`, fontFamily: ddFonts.display, fontSize: 92, color: DD.white, textShadow: `0 0 30px rgba(${RGB.glow},0.8), 0 5px 0 rgba(0,0,0,0.7)` }}>{g.text}</div>
      ) : null)}
      {loki && t >= fa + 0.4 && <Plate text={loki.text} y={T + H - 120} at={fa + 0.4} size={84} c={"120,200,120"} />}
      {qs.map((g, i) => {
        if (t < g.at) return null;
        const q = expo(seg(t, g.at, g.at + 0.35));
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 440 + i * 108, textAlign: "center", opacity: q, transform: `translateX(${(1 - q) * (i % 2 ? 300 : -300)}px)`, zIndex: 4 }}>
            <span style={{ fontFamily: ddFonts.display, fontSize: 60, letterSpacing: "0.06em", color: DD.white, background: "rgba(4,6,8,0.85)", border: `3px solid rgba(${RGB.glow},0.8)`, padding: "10px 26px 2px", boxShadow: `0 0 26px rgba(${RGB.glow},0.4)` }}>{g.text}</span>
          </div>
        );
      })}
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1100} size={72} c={RED} fill rot={-3} />}
      {knocks.map((g, i) => <React.Fragment key={i}><Sfx at={g.at} src={DSFX.clockTock} vol={0.7} /><Sfx at={g.at + 0.17} src={DSFX.clockTock} vol={0.6} /></React.Fragment>)}
      <Sfx at={fa} src={DSFX.whooshA} vol={0.35} />
      <Sfx at={fa + 0.35} src={DSFX.stingA} vol={0.4} />
      {qs.map((g, i) => <Sfx key={`q${i}`} at={g.at} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC][i % 3]} vol={0.35} />)}
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingB} vol={0.45} />}
    </>
  );
};

/** Drawn Captain America pieces over a dark void inside ddFull. */
export const CapBoard: React.FC<Cap> = (o) => {
  const t = useT();
  if (t < o.at - 0.05 || (o.until !== undefined && t > o.until + 0.3)) return null;
  const a = eo(seg(t, o.at, o.at + 0.4));
  const M = { rejected: Rejected, serum: Serum, ice: IceView, roster: Roster, hydra: Hydra, bucky: Bucky, wall: Wall, part1: Part1, alone: Alone, accords: Accords, split: Split, snap: Snap, shield: Shield, knock: Knock }[o.mode] ?? Rejected;
  const tint = o.mode === "hydra" || o.mode === "snap" || o.mode === "split" ? "120,40,45" : o.mode === "ice" ? ICE : o.mode === "wall" || o.mode === "knock" ? RGB.glow : BLUE;
  return (
    <AbsoluteFill style={{ zIndex: 4, opacity: o.until !== undefined ? 1 - seg(t, o.until, o.until + 0.3) : 1 }}>
      <Void a={a} t={t} at={o.at} c={tint} />
      <AbsoluteFill style={{ transform: `scale(${1 + 0.01 * Math.min(t - o.at, 8)})`, transformOrigin: "50% 42%" }}>
        <M {...o} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
