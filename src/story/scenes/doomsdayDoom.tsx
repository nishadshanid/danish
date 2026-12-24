import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { eo, expo, Flash, seg, Sfx, Shock, useT } from "../../series/doomsday/kit";
import { DD, ddFonts, DSFX, RGB } from "../../series/doomsday/tokens";

/* DOOMSDAY COUNTDOWN: "Doctor Doom's mysterious bandage" (dd-doom-bandage, 2026-11-29).
   Drawn 2D pieces ddFull shows over a dark void through the prop `doom`:
     opener   : a hooded Doom mask silhouette glows in, a big "?" pulses (no video hook, as the user asked)
     theories : fan-theory comment cards fly in one by one (tags)
     family   : hooded Doom silhouette; a warm wife + child silhouette appears (tags[0].at), crumbles to dust (crumbleAt),
                one golden strip of their cloth floats over and wraps around Doom's arm (wrapAt)
     inside   : a Doom mask card splits open (stampAt) to show the family silhouette inside, "A GRIEVING MAN"
     link     : the bandage photo (tags[0]) and the family silhouette, a glowing thread draws between them (stampAt)
   Shapes only, no logo copies. Everything sits inside the safe zone (y 380–1150). */

const CX = 540;
const G = RGB.glow;
const GOLD = "255,196,90";
const WARM = "255,170,110";
const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

type Tg = { text: string; at: number; media?: string; sub?: string; pos?: string };
export type Doom = {
  mode: "opener" | "theories" | "family" | "inside" | "link";
  at: number; until?: number;
  tags?: Tg[];
  title?: string; stampAt?: number; stampText?: string; crumbleAt?: number; wrapAt?: number;
};

const Void: React.FC<{ a: number; t: number; at: number; c?: string }> = ({ a, t, at, c = G }) => (
  <>
    <AbsoluteFill style={{ background: `radial-gradient(80% 55% at 50% 42%, rgba(${c},0.14), rgba(4,6,5,0.97) 70%)`, opacity: a }} />
    {new Array(46).fill(0).map((_, i) => {
      const sp = 10 + 26 * rnd(i, 14), s = 2 + 3 * rnd(i, 13);
      const yy = 300 + ((1100 * rnd(i, 12) - (t - at) * sp) % 1100 + 1100) % 1100;
      return <div key={i} style={{ position: "absolute", left: 1080 * rnd(i, 11), top: yy, width: s, height: s, borderRadius: "50%", background: `rgb(${c})`, boxShadow: `0 0 ${s * 3}px rgba(${c},0.7)`, opacity: a * (0.15 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2 + i))) }} />;
    })}
  </>
);

const Plate: React.FC<{ text: string; y: number; at: number; size?: number; c?: string; color?: string }> = ({ text, y, at, size = 90, c = G, color = DD.white }) => {
  const t = useT();
  if (t < at - 0.02) return null;
  const p = expo(seg(t, at, at + 0.4));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", opacity: Math.min(1, p * 2), transform: `scale(${1.4 - 0.4 * p})` }}>
      <span style={{ fontFamily: ddFonts.display, fontSize: size, lineHeight: 1, letterSpacing: "0.08em", color, textShadow: `0 0 34px rgba(${c},0.9), 0 5px 0 rgba(0,0,0,0.7)` }}>{text}</span>
    </div>
  );
};

const Stamp: React.FC<{ text: string; at: number; y: number; size?: number; c?: string; rot?: number; fill?: boolean }> = ({ text, at, y, size = 80, c = "255,59,92", rot = -5, fill }) => {
  const t = useT();
  if (t < at) return null;
  const p = expo(seg(t, at, at + 0.22));
  return (
    <div style={{ position: "absolute", left: 40, width: 1000, top: y, textAlign: "center", transform: `scale(${1.8 - 0.8 * p}) rotate(${rot}deg)`, opacity: Math.min(1, p * 2), zIndex: 5 }}>
      <span style={{ fontFamily: ddFonts.display, fontSize: size, letterSpacing: "0.08em", lineHeight: 1, color: fill ? DD.void : `rgb(${c})`, background: fill ? `rgb(${c})` : "rgba(4,6,5,0.85)", border: `5px solid rgb(${c})`, padding: "12px 24px 4px", boxShadow: `0 0 36px rgba(${c},0.55)`, display: "inline-block" }}>{text}</span>
    </div>
  );
};

/** hooded Doom: hood, mask plate with eye slits and mouth grille, shoulders + cloak */
const DoomShape: React.FC<{ x: number; y: number; s: number; glow?: number; arm?: boolean }> = ({ x, y, s, glow = 1, arm }) => (
  <svg width={300 * s} height={420 * s} viewBox="0 0 300 420" style={{ position: "absolute", left: x - 150 * s, top: y, overflow: "visible", filter: `drop-shadow(0 0 ${18 * glow}px rgba(${G},${0.55 * glow}))` }}>
    <path d="M150 8 C 92 8 66 60 64 118 C 62 160 70 190 84 206 L 216 206 C 230 190 238 160 236 118 C 234 60 208 8 150 8 Z" fill="#0d1410" stroke={`rgba(${G},0.9)`} strokeWidth={3} />
    <path d="M150 52 C 116 52 102 84 102 120 L 104 176 C 112 196 130 206 150 206 C 170 206 188 196 196 176 L 198 120 C 198 84 184 52 150 52 Z" fill="#9aa4a0" />
    <path d="M116 112 L 140 116 L 138 124 L 114 120 Z M184 112 L 160 116 L 162 124 L 186 120 Z" fill="#050806" />
    <path d="M150 128 L 150 160" stroke="#5c6662" strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${128 + k * 11} 170 L ${128 + k * 11} 190`} stroke="#050806" strokeWidth={4} />)}
    <path d="M40 230 C 70 206 110 200 150 204 C 190 200 230 206 260 230 L 292 420 L 8 420 Z" fill="#0d1410" stroke={`rgba(${G},0.6)`} strokeWidth={3} />
    <circle cx={98} cy={232} r={16} fill="#6c7470" /><circle cx={202} cy={232} r={16} fill="#6c7470" />
    <path d="M98 232 Q 150 262 202 232" stroke="#6c7470" strokeWidth={4} fill="none" />
    {arm && <rect x={226} y={290} width={52} height={120} rx={20} fill="#1a221e" stroke={`rgba(${G},0.5)`} strokeWidth={2} />}
  </svg>
);

/** warm wife + child silhouettes */
const FamilyShape: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <svg width={260 * s} height={420 * s} viewBox="0 0 260 420" style={{ position: "absolute", left: x - 130 * s, top: y, opacity: o, filter: `drop-shadow(0 0 26px rgba(${WARM},0.8))` }}>
    <circle cx={92} cy={70} r={42} fill={`rgb(${WARM})`} />
    <path d="M92 116 C 52 116 34 150 30 200 L 22 410 L 162 410 L 154 200 C 150 150 132 116 92 116 Z" fill={`rgb(${WARM})`} />
    <circle cx={196} cy={222} r={30} fill={`rgb(${WARM})`} />
    <path d="M196 256 C 168 256 156 280 154 316 L 150 410 L 242 410 L 238 316 C 236 280 224 256 196 256 Z" fill={`rgb(${WARM})`} />
  </svg>
);

/* ─── opener ──────────────────────────────────────────────────────────── */
const Opener: React.FC<Doom> = ({ at, title = "DOCTOR DOOM'S COSTUME" }) => {
  const t = useT();
  const p = eo(seg(t, at, at + 0.7));
  const q = expo(seg(t, at + 0.9, at + 1.3));
  return (
    <>
      <Plate text={title} y={390} at={at + 0.1} size={70} />
      <div style={{ position: "absolute", inset: 0, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
        <DoomShape x={CX} y={500} s={1.45} glow={0.8 + 0.4 * Math.sin(t * 3)} />
      </div>
      {t >= at + 0.9 && (
        <div style={{ position: "absolute", left: 700, top: 470, transform: `scale(${(1.8 - 0.8 * q) * (1 + 0.06 * Math.sin(t * 7))}) rotate(12deg)`, opacity: Math.min(1, q * 2), fontFamily: ddFonts.display, fontSize: 260, lineHeight: 1, color: DD.glow, textShadow: `0 0 50px rgba(${G},0.9), 0 8px 0 rgba(0,0,0,0.7)` }}>?</div>
      )}
      <Sfx at={at + 0.05} src={DSFX.swell} vol={0.3} />
      <Sfx at={at + 0.9} src={DSFX.stingB} vol={0.4} />
    </>
  );
};

/* ─── theories: fan comment cards ─────────────────────────────────────── */
const Theories: React.FC<Doom> = ({ at, tags = [], title = "FAN THEORIES" }) => {
  const t = useT();
  return (
    <>
      <Plate text={title} y={390} at={at} size={74} />
      {tags.map((tg, i) => {
        if (t < tg.at - 0.02) return null;
        const p = expo(seg(t, tg.at, tg.at + 0.4));
        const side = i % 2 ? 1 : -1;
        const y = 510 + i * 150;
        return (
          <div key={i} style={{ position: "absolute", left: side < 0 ? 90 : 230, top: y, width: 760, transform: `translateX(${(1 - p) * side * 700}px) rotate(${side * -1.5}deg)`, opacity: Math.min(1, p * 2) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, background: "rgba(14,20,17,0.95)", border: `3px solid rgba(${tg.sub === "hot" ? GOLD : G},0.8)`, borderRadius: 22, padding: "18px 24px", boxShadow: `0 0 ${tg.sub === "hot" ? 40 : 16}px rgba(${tg.sub === "hot" ? GOLD : G},0.45)` }}>
              <div style={{ width: 62, height: 62, borderRadius: "50%", background: `linear-gradient(135deg, rgba(${G},0.9), rgba(${GOLD},0.8))`, flex: "none" }} />
              <div style={{ fontFamily: ddFonts.latin, fontWeight: 700, fontSize: 40, lineHeight: 1.2, color: DD.white }}>{tg.text}</div>
            </div>
            <Sfx at={tg.at} src={[DSFX.tickA, DSFX.tickB, DSFX.tickC, DSFX.tickA][i % 4]} vol={0.4} />
          </div>
        );
      })}
    </>
  );
};

/* ─── family: lost wife and child, the cloth on his arm ───────────────── */
const Family: React.FC<Doom> = ({ at, tags = [], crumbleAt, wrapAt, stampAt, stampText = "IN THEIR MEMORY" }) => {
  const t = useT();
  const fam = tags[0] ? eo(seg(t, tags[0].at, tags[0].at + 0.8)) : 0;
  const cr = crumbleAt !== undefined ? seg(t, crumbleAt, crumbleAt + 1.2) : 0;
  const wa = wrapAt ?? (crumbleAt ?? at + 3) + 1.4;
  const fly = eo(seg(t, (crumbleAt ?? wa - 1.2) + 0.3, wa));
  const wrap = eo(seg(t, wa, wa + 0.7));
  // strip path: from the family (x ~ 790) to Doom's arm (x ~ 395, y ~ 900)
  const sx = 790 + (395 - 790) * fly, sy = 760 + (920 - 760) * fly - 120 * Math.sin(Math.PI * fly);
  return (
    <>
      {tags[0] && <Plate text={tags[0].text} y={390} at={tags[0].at} size={72} c={WARM} />}
      <DoomShape x={300} y={520} s={1.3} arm glow={0.7} />
      <div style={{ position: "absolute", inset: 0, filter: `blur(${cr * 8}px)`, opacity: 1 - cr }}>
        <FamilyShape x={790} y={560} s={1.25} o={fam} />
      </div>
      {cr > 0 && cr < 1 && new Array(60).fill(0).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 660 + 260 * rnd(i, 1) + cr * 320 * rnd(i, 2), top: 580 + 520 * rnd(i, 3) - cr * 380 * rnd(i, 4), width: 7, height: 7, borderRadius: 2, background: `rgb(${WARM})`, opacity: (1 - cr) * 0.9 }} />
      ))}
      {fly > 0 && wrap < 1 && (
        <div style={{ position: "absolute", left: sx - 70, top: sy - 16, width: 140, height: 32, background: `linear-gradient(90deg, rgba(${GOLD},0.2), rgb(${GOLD}), rgba(${GOLD},0.3))`, borderRadius: 6, transform: `rotate(${-20 + 40 * Math.sin(t * 6)}deg) scaleX(${1 - wrap})`, boxShadow: `0 0 24px rgba(${GOLD},0.8)` }} />
      )}
      {wrap > 0 && [0, 1, 2].map((k) => (
        <div key={k} style={{ position: "absolute", left: 300 - 150 * 1.3 + 226 * 1.3 - 6, top: 520 + 300 * 1.3 + k * 22, width: 52 * 1.3 + 12, height: 16, background: `rgb(${GOLD})`, borderRadius: 4, transform: `scaleX(${seg(wrap, k * 0.25, k * 0.25 + 0.5)}) rotate(-8deg)`, transformOrigin: "0 50%", boxShadow: `0 0 ${20 + 18 * Math.sin(t * 5 + k)}px rgba(${GOLD},0.9)` }} />
      ))}
      {stampAt !== undefined && <Stamp text={stampText} at={stampAt} y={1100} size={66} c={GOLD} fill rot={-3} />}
      {tags[0] && <Sfx at={tags[0].at} src={DSFX.shimmer} vol={0.35} />}
      {crumbleAt !== undefined && <Sfx at={crumbleAt} src={DSFX.breath} vol={0.35} />}
      <Sfx at={wa} src={DSFX.whooshC} vol={0.35} />
      {stampAt !== undefined && <Sfx at={stampAt - 0.02} src={DSFX.stingA} vol={0.4} />}
    </>
  );
};

/* ─── inside: the mask opens on a grieving man ────────────────────────── */
const Inside: React.FC<Doom> = ({ at, tags = [], stampAt, stampText = "A GRIEVING MAN?" }) => {
  const t = useT();
  const oa = stampAt ?? at + 2;
  const k = eo(seg(t, oa - 0.5, oa));
  const [card] = tags;
  const half = (side: -1 | 1) => (
    <div style={{ position: "absolute", left: CX - 280, top: 440, width: 560, height: 640, clipPath: side < 0 ? "polygon(0 0, 50% 0, 46% 40%, 53% 70%, 49% 100%, 0 100%)" : "polygon(50% 0, 100% 0, 100% 100%, 49% 100%, 53% 70%, 46% 40%)", transform: `translateX(${side * 300 * k}px) rotate(${side * 8 * k}deg)`, opacity: 1 - 0.5 * k, zIndex: 3, border: `4px solid rgba(${RGB.steel},0.9)`, background: "#000" }}>
      {card?.media && <Img src={staticFile(`doomsday/${card.media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: card.pos ?? "50% 30%" }} />}
    </div>
  );
  return (
    <>
      {card && <Plate text={card.text} y={380} at={at} size={66} c={RGB.steel} />}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, zIndex: 2 }}>
        <FamilyShape x={CX} y={560} s={1.2} o={seg(t, oa - 0.3, oa + 0.4)} />
      </div>
      {half(-1)}{half(1)}
      {stampAt !== undefined && <Stamp text={stampText} at={oa + 0.3} y={1110} size={70} c={WARM} fill rot={-3} />}
      <Sfx at={oa - 0.5} src={DSFX.glitch} vol={0.35} />
      <Sfx at={oa + 0.28} src={DSFX.stingB} vol={0.4} />
      <Flash at={oa} tone="green" k={0.25} />
    </>
  );
};

/* ─── link: bandage ↔ his past ────────────────────────────────────────── */
const Link: React.FC<Doom> = ({ at, tags = [], stampAt, stampText = "HIS PAST" }) => {
  const t = useT();
  const [band] = tags;
  const la = stampAt ?? at + 1.2;
  const th = eo(seg(t, la - 0.9, la));
  const p = expo(seg(t, at, at + 0.4));
  return (
    <>
      <Plate text="THE BANDAGE" y={390} at={at} size={66} c={GOLD} />
      {band?.media && (
        <div style={{ position: "absolute", left: 70, top: 500, width: 420, height: 520, border: `4px solid rgb(${GOLD})`, boxShadow: `0 0 40px rgba(${GOLD},0.5)`, overflow: "hidden", opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
          <Img src={staticFile(`doomsday/${band.media}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: band.pos ?? "50% 50%" }} />
        </div>
      )}
      <FamilyShape x={800} y={540} s={1.1} o={seg(t, at + 0.2, at + 0.7) * 0.9} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <path d="M 490 760 C 580 640, 640 880, 700 760" stroke={`rgb(${GOLD})`} strokeWidth={6} fill="none" strokeDasharray={360} strokeDashoffset={360 * (1 - th)} style={{ filter: `drop-shadow(0 0 10px rgb(${GOLD}))` }} />
      </svg>
      {stampAt !== undefined && <Stamp text={stampText} at={la} y={1080} size={78} c={GOLD} fill rot={-3} />}
      <Sfx at={la - 0.9} src={DSFX.shimmer} vol={0.35} />
      {stampAt !== undefined && <Sfx at={la - 0.02} src={DSFX.hitA} vol={0.4} />}
      <Shock at={la} x={600} y={760} tone="green" r={500} />
    </>
  );
};

/** Drawn Doctor Doom pieces over a dark void inside ddFull. */
export const DoomBoard: React.FC<Doom> = (o) => {
  const t = useT();
  if (t < o.at - 0.05 || (o.until !== undefined && t > o.until + 0.3)) return null;
  const a = eo(seg(t, o.at, o.at + 0.4));
  const M = { opener: Opener, theories: Theories, family: Family, inside: Inside, link: Link }[o.mode] ?? Opener;
  const tint = o.mode === "family" || o.mode === "inside" || o.mode === "link" ? WARM : G;
  return (
    <AbsoluteFill style={{ zIndex: 4, opacity: o.until !== undefined ? 1 - seg(t, o.until, o.until + 0.3) : 1 }}>
      <Void a={a} t={t} at={o.at} c={tint} />
      <AbsoluteFill style={{ transform: `scale(${1 + 0.025 * Math.min(t - o.at, 10)})`, transformOrigin: "50% 42%" }}>
        <M {...o} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
