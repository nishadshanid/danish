import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { DOC_OCK, ELECTRO, GOBLIN, JAMESON, LIZARD, letter, maskHeld, MJ, NED, PETER, PETER_SUIT, phone, Rune, RUNE, runeHand, SANDMAN, SPIDEY, STRANGE, TOM } from "../castNWH";
import { Bubble, Glow } from "../fx";
import { Svg } from "../props";
import { INK } from "../Puppet";
import { outC, poseAt, smooth, snap } from "../rig";
import { Cam } from "../sets";
import { Apartment, CrackSky, Hallway, NYCStreet, Sanctum } from "../setsNWH";
import { AT, W } from "../nwhTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk, useT as useTn } from "./common";
import { big, pop, tag, walking } from "./lokiS2a";

/** output-time clock for a No Way Home shot: t = output time; at(x) = local time for Sfx */
export const useOTn = (id: keyof typeof AT) => {
  const t = useTn() + AT[id];
  return { t, at: (x: number) => x - AT[id] };
};

/** red rubber stamp that slams in */
export const stamp = (t: number, at: number, text: string, x: number, y: number, col = "#E5333B", rot = -10, size = 96) =>
  t < at ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1 + 1.4 * (1 - outC(c01((t - at) / 0.18)))})`, opacity: c01((t - at) / 0.1), border: `9px solid ${col}`, borderRadius: 16, padding: "6px 26px 0", fontFamily: "Bebas Neue", fontSize: size, color: col, whiteSpace: "nowrap", background: "rgba(255,255,255,0.88)", zIndex: 60 }}>
      {text}
    </div>
  );
/** a TV news banner */
export const News: React.FC<{ t: number; at: number; text: string; y?: number; sub?: string }> = ({ t, at, text, y = 380, sub = "BREAKING NEWS" }) =>
  t < at ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, transform: `translateX(${(1 - outC(c01((t - at) / 0.3))) * -1100}px) rotate(-3deg)` }}>
      <div style={{ marginLeft: 60, display: "inline-block", background: "#E5333B", color: "#fff", fontFamily: "Bebas Neue", fontSize: 50, padding: "4px 22px 0", border: `5px solid ${INK}` }}>{sub}</div>
      <div style={{ margin: "0 40px", background: "#fff", border: `7px solid ${INK}`, fontFamily: "Bebas Neue", fontSize: 92, color: INK, padding: "8px 26px 0", textAlign: "center", boxShadow: `8px 8px 0 ${INK}` }}>{text}</div>
    </div>
  );

/* ── 1. Peter Parker is Spider-Man; in one second the whole world knows ── */
export const OpenN: React.FC = () => {
  const { t, at } = useOTn("open");
  const OFF = W.unmask + 0.6, NEWS = W.second + 0.2;
  const off = t > OFF;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.3 - 0.08 * smooth(c01((t - NEWS) / 1))} oy={1450} x={shk(t, NEWS, 8)}>
        <NYCStreet t={t} cam={t * 10} />
        <Actor who={off ? PETER_SUIT : SPIDEY} x={540} y={FRONT - 60} s={1.2} pose={off ? (t > NEWS + 0.6 ? "surrender" : "hips") : poseAt(t, [[0, "stand"], [OFF - 0.5, { la: 10, le: 4, ra: 160, re: -150, ll: 5, lk: 0, rl: 5, rk: 0, lean: 0, dy: 0, ht: 0 }]])} eyes={t > NEWS + 0.6 ? "shocked" : "smug"} mouth={t > NEWS + 0.6 ? "o" : "smile"} t={t} seed={1} holdR={off && t < NEWS + 0.6 ? maskHeld : undefined} />
        {t > NEWS + 0.4 && (
          <Svg>
            {Array.from({ length: 8 }, (_, i) => {
              const k = c01((t - NEWS - 0.4 - i * 0.12) / 0.25);
              return k > 0 && k < 1 ? <circle key={i} cx={160 + (i * 137) % 760} cy={700 + (i * 91) % 300} r={60 * k} fill="#fff" opacity={1 - k} /> : null;
            })}
          </Svg>
        )}
      </Cam>
      {tag(t, W.unmask + 0.1, "PETER PARKER = SPIDER-MAN", 540, 300, "#fff", INK, -3, 70, NEWS - 0.1)}
      <News t={t} at={NEWS} text="SPIDER-MAN IS PETER PARKER!" />
      {tag(t, W.publicP, "SECRET IDENTITY: 0% 😬", 540, 700, "#F2C040", INK, 4, 74)}
      <Sfx at={at(OFF)} src={S("snatch")} vol={0.3} />
      <Sfx at={at(NEWS)} src={S("sting")} vol={0.3} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={at(NEWS + 0.4 + i * 0.3)} src={S("shutter")} vol={0.25} />)}
      <Sfx at={at(W.publicP)} src={S("plop")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 2. Title: Spider-Man: No Way Home, in 90 seconds (*almost) ── */
export const TitleN: React.FC = () => {
  const { t: T, at } = useOTn("title");
  const t = T - AT.title;
  const ALMOST = W.almost - AT.title;
  const slam = c01((t - 0.2) / 0.22);
  return (
    <AbsoluteFill style={{ background: "#12142E", overflow: "hidden", transform: `translate(${shk(t, 0.42, 16)}px, ${shk(t, 0.42, 12)}px)` }}>
      <Svg>
        {Array.from({ length: 16 }, (_, i) => <line key={i} x1={540} y1={860} x2={540 + Math.cos(i * 0.3927 + t * 0.1) * 1400} y2={860 + Math.sin(i * 0.3927 + t * 0.1) * 1400} stroke="#2A3060" strokeWidth={6} />)}
        {[160, 320, 500, 700].map((r) => <circle key={r} cx={540} cy={860} r={r + (t * 30) % 60} fill="none" stroke="#2A3060" strokeWidth={5} />)}
        <CrackSkyLite t={t} />
      </Svg>
      {slam > 0 && (
        <div style={{ position: "absolute", top: 440, width: "100%", textAlign: "center", transform: `scale(${2.2 - 1.2 * outC(slam)}) rotate(-4deg)`, opacity: slam }}>
          <div style={{ ...big(150, "#E5333B", 11) }}>SPIDER-MAN</div>
          <div style={{ ...big(130, "#fff", 10), marginTop: 10 }}>NO WAY HOME</div>
        </div>
      )}
      {t > 0.9 && (
        <div style={{ position: "absolute", left: 540, top: 820, transform: `translate(-50%,0) scale(${snap(c01((t - 0.9) / 0.3))}) rotate(3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 14, padding: "4px 30px 0", fontFamily: "Bebas Neue", fontSize: 76, color: INK, boxShadow: `8px 8px 0 ${INK}`, whiteSpace: "nowrap" }}>
          FULL MOVIE · IN 90 SECONDS*
        </div>
      )}
      {t > ALMOST && (
        <div style={{ position: "absolute", left: 790, top: 920, transform: `translate(-50%,0) scale(${snap(c01((t - ALMOST) / 0.25))}) rotate(-7deg)`, background: "#E5333B", border: `5px solid ${INK}`, borderRadius: 12, padding: "2px 22px 0", fontFamily: "Bebas Neue", fontSize: 60, color: "#fff", boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap" }}>
          *ALMOST
        </div>
      )}
      <Svg>
        {[TOM, STRANGE, DOC_OCK, GOBLIN, MJ].map((h, i) => {
          const kk = snap(c01((t - 1.3 - i * 0.1) / 0.28));
          if (kk <= 0) return null;
          return (
            <g key={i} transform={`translate(${170 + i * 185} 1330) scale(${kk})`}>
              <HeadIcon who={h} s={0.95} t={t} eyes={i === 3 ? "angry" : "happy"} mouth={i === 3 ? "teeth" : "smile"} />
            </g>
          );
        })}
      </Svg>
      <Sfx at={at(AT.title + 0.1)} src={S("whip")} vol={0.4} />
      <Sfx at={at(AT.title + 0.4)} src={S("punch")} vol={0.4} />
      <Sfx at={at(AT.title + 0.9)} src={S("paper")} vol={0.4} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={at(AT.title + 1.3 + i * 0.1)} src={S(["blip", "plop", "tick", "marimba", "blip"][i])} vol={0.2} />)}
      <Sfx at={at(W.almost)} src={S("slidedown")} vol={0.4} />
    </AbsoluteFill>
  );
};
const CrackSkyLite: React.FC<{ t: number }> = ({ t }) => <circle cx={540} cy={860} r={60 + 6 * Math.sin(t * 4)} fill="rgba(229,51,59,0.25)" />;

/* ── 3. wherever Peter goes: cameras, police, Jameson ── */
export const FamousN: React.FC = () => {
  const { t, at } = useOTn("famous");
  const CAM = W.camera, POL = W.police, JJ = W.jameson;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <NYCStreet t={t} cam={t * 40} />
        <Actor who={PETER} x={460} y={FRONT - 60} s={1.15} pose={t > POL ? "surrender" : walking(t, 1.4)} eyes={t > CAM ? "shocked" : "side"} mouth={t > CAM ? "o" : "flat"} t={t} seed={1} />
        {t > CAM && (
          <Svg>
            {Array.from({ length: 6 }, (_, i) => {
              const ft = (t - CAM - i * 0.17) % 0.9;
              return <g key={i} transform={`translate(${140 + i * 160} ${980 + (i % 2) * 120})`}>
                <rect x={-34} y={-24} width={68} height={48} rx={6} fill="#2A2A30" stroke={INK} strokeWidth={4} />
                <circle r={14} fill="#7AC8F2" stroke={INK} strokeWidth={3} />
                {ft > 0 && ft < 0.12 && <circle r={70} fill="#fff" opacity={0.9} />}
              </g>;
            })}
          </Svg>
        )}
      </Cam>
      {t > POL && (
        <AbsoluteFill style={{ background: `rgba(${Math.floor(t * 6) % 2 ? "229,51,59" : "58,120,229"},0.16)` }} />
      )}
      {t > JJ && (
        <div style={{ position: "absolute", left: 540, top: 330, width: 640, height: 400, transform: `translate(-50%,0) scale(${pop(t, JJ)})`, background: "#1E2230", border: `10px solid ${INK}`, borderRadius: 18, overflow: "hidden", boxShadow: `10px 10px 0 ${INK}` }}>
          <svg width={640} height={400}>
            <g transform="translate(320 190)">
              <HeadIcon who={JAMESON} s={1.7} t={t} eyes="angry" mouth={Math.floor(t * 8) % 2 ? "open" : "teeth"} />
            </g>
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: "#E5333B", fontFamily: "Bebas Neue", fontSize: 46, color: "#fff", textAlign: "center", padding: "4px 0 0" }}>SPIDER-MAN = MENACE!</div>
        </div>
      )}
      {tag(t, CAM + 0.1, "📸📸📸", 820, 820, "#fff", INK, 6, 70, JJ - 0.1)}
      {tag(t, POL + 0.1, "🚨 POLICE", 260, 820, "#fff", INK, -6, 70, JJ - 0.1)}
      {[0, 1, 2].map((i) => <Sfx key={i} at={at(CAM + i * 0.18)} src={S("shutter")} vol={0.28} />)}
      <Sfx at={at(POL)} src={S("zipup")} vol={0.25} />
      <Sfx at={at(JJ)} src={S("glitch")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 4. Peter, MJ and Ned apply to MIT; all three rejected ── */
export const MitN: React.FC = () => {
  const { t, at } = useOTn("mit");
  const OPEN = W.mitApply + 1.2, REJ = W.reject + 0.5;
  const sad = t > REJ + 0.9;
  const who = [MJ, PETER, NED];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <Hallway t={t} />
        {who.map((w, i) => (
          <Actor key={i} who={w} x={230 + i * 310} y={FRONT - 60} s={1.05} pose={sad ? "limp" : t > OPEN ? { la: 60, le: -100, ra: 60, re: -100, ll: 5, lk: 0, rl: 5, rk: 0, lean: 0, dy: 0, ht: 4 } : "stand"} eyes={sad ? "sad" : t > OPEN ? "shocked" : "happy"} mouth={sad ? "wavy" : t > OPEN ? "o" : "grin"} t={t} seed={i + 1} holdR={t > OPEN && !sad ? letter : undefined} />
        ))}
      </Cam>
      {tag(t, W.mitApply + 0.2, "COLLEGE APPLICATIONS ✉️", 540, 330, "#fff", INK, -3, 70, REJ - 0.2)}
      {[0, 1, 2].map((i) => <div key={i}>{stamp(t, REJ + i * 0.3, "REJECTED", 230 + i * 310, 640 - (i % 2) * 40, "#E5333B", -12 + i * 8, 64)}</div>)}
      <Sfx at={at(OPEN)} src={S("paper")} vol={0.4} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={at(REJ + i * 0.3)} src={S("stick")} vol={0.35} />)}
      <Sfx at={at(REJ + 1.0)} src={S("wahwah")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 5. why? the Spider-Man controversy ── */
export const WhyN: React.FC = () => {
  const { t, at } = useOTn("why");
  const CLIP = W.controversy;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.3} oy={1450}>
        <Apartment t={t} />
        <Actor who={PETER} x={380} y={FRONT - 60} s={1.15} pose={t > CLIP + 0.4 ? "facepalm" : "think"} eyes={t > CLIP + 0.4 ? "closed" : "side"} mouth="flat" t={t} seed={1} holdR={t < CLIP ? phone : undefined} />
      </Cam>
      <Bubble t={t} at={W.kaaranam} x={740} y={560} tx={480} ty={880} icon="?" until={CLIP} />
      {t > CLIP && (
        <div style={{ position: "absolute", left: 640, top: 520, transform: `translate(-50%,0) scale(${pop(t, CLIP)}) rotate(5deg)`, width: 520, background: "#F4EFE2", border: `7px solid ${INK}`, padding: "16px 22px 18px", boxShadow: `10px 10px 0 ${INK}`, fontFamily: "Bebas Neue" }}>
          <div style={{ fontSize: 34, color: "#888", borderBottom: `4px solid ${INK}` }}>THE DAILY BUGLE</div>
          <div style={{ fontSize: 76, color: INK, lineHeight: 1, marginTop: 10 }}>SPIDER-MAN CONTROVERSY!</div>
          <div style={{ height: 10, background: "#ccc", marginTop: 12 }} />
          <div style={{ height: 10, background: "#ccc", marginTop: 8, width: "70%" }} />
        </div>
      )}
      <Sfx at={at(W.kaaranam)} src={S("plop")} vol={0.3} />
      <Sfx at={at(CLIP)} src={S("paper")} vol={0.4} />
      <Sfx at={at(CLIP + 0.4)} src={S("knock")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 6. Peter goes to Doctor Strange: "simple, one spell, the world forgets you" ── */
export const StrangeN: React.FC = () => {
  const { t, at } = useOTn("strange");
  const INSIDE = W.strangeSays - 0.2, CAST = W.spell + 0.1;
  const inside = t > INSIDE;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <Sanctum t={t} inside={inside} />
        {!inside && <Actor who={PETER} x={260 + 200 * smooth(c01((t - W.strangeGo) / 1.6))} y={FRONT - 60} s={1.1} pose={walking(t)} eyes="normal" mouth="flat" t={t} seed={1} />}
        {inside && <Actor who={PETER} x={280} y={FRONT - 60} s={1.1} pose={t > W.forgetAll ? "cheer" : "stand"} eyes={t > W.forgetAll ? "happy" : "normal"} mouth={t > W.forgetAll ? "grin" : "flat"} t={t} seed={1} />}
        {inside && <Actor who={STRANGE} x={760} y={FRONT - 60} s={1.15} flip pose={t > CAST ? { la: 90, le: -20, ra: 90, re: -20, ll: 8, lk: 0, rl: 8, rk: 0, lean: 0, dy: 0, ht: 0 } : "hips"} eyes="smug" mouth="smirk" t={t} seed={2} holdR={t > CAST ? runeHand : undefined} holdL={t > CAST ? runeHand : undefined} />}
        {inside && t > CAST && <Svg><Rune x={540} y={900} r={110 * pop(t, CAST)} t={t} /></Svg>}
      </Cam>
      {inside && t > CAST && <Glow x={540} y={900} r={340} color="255,165,58" k={0.4} />}
      {!inside && tag(t, W.strangeGo + 0.3, "→ DOCTOR STRANGE", 540, 330, "#fff", INK, -3, 76)}
      {inside && tag(t, CAST + 0.1, "\"SIMPLE. ONE SPELL ✨\"", 540, 330, RUNE, INK, 3, 74)}
      {inside && tag(t, W.forgetAll + 0.1, "WORLD FORGETS YOU", 540, 470, "#fff", INK, -3, 66)}
      <Sfx at={at(W.strangeGo)} src={S("swishsoft")} vol={0.3} />
      <Sfx at={at(INSIDE)} src={S("whooshtight")} vol={0.25} />
      <Sfx at={at(CAST)} src={S("magic")} vol={0.35} />
      <Sfx at={at(W.forgetAll + 0.1)} src={S("ding")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 7. mid-spell Peter keeps talking: "not MJ... not Ned... not May!" ── */
export const InterruptN: React.FC = () => {
  const { t, at } = useOTn("interrupt");
  const asks = [W.mjNo, W.nedNo, W.mayNo];
  const n = asks.filter((a) => t > a).length;
  const wob = c01(n / 3) + (t > W.interrupt + 0.8 ? 0.3 : 0);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450} x={shk(t, asks[n - 1] ?? -9, 6)}>
        <Sanctum t={t} inside />
        <Actor who={STRANGE} x={760} y={FRONT - 60} s={1.15} flip pose={{ la: 90, le: -20, ra: 90, re: -20, ll: 8, lk: 0, rl: 8, rk: 0, lean: 0, dy: 0, ht: 0 }} eyes={n >= 2 ? "angry" : "normal"} mouth={n >= 2 ? "teeth" : "flat"} t={t} seed={2} holdR={runeHand} holdL={runeHand} />
        <Actor who={PETER} x={300} y={FRONT - 60} s={1.1} pose={poseAt(t, [[25.65, "stand"], [W.interrupt + 0.8, "point"], [W.mjNo, "wave"], [W.nedNo, "point"], [W.mayNo, "surrender"]], 0.15)} eyes="shocked" mouth="open" t={t} seed={1} />
        <Svg><Rune x={540} y={900} r={110} t={t} wobble={wob} /></Svg>
      </Cam>
      <Glow x={540} y={900} r={340} color="255,165,58" k={0.4} />
      {[["NOT MJ!", MJ], ["NOT NED!", NED], ["NOT MAY!", null]].map(([txt, who], i) => (
        <div key={i}>{tag(t, asks[i], txt as string, 300 + i * 40, 330 + i * 120, "#fff", INK, -4 + i * 4, 68)}</div>
      ))}
      <Bubble t={t} at={W.nedNo + 0.2} x={860} y={560} tx={790} ty={880} icon="anger" />
      {asks.map((a, i) => <Sfx key={i} at={at(a)} src={S(["glitch", "boing", "squeak"][i])} vol={0.3} />)}
      <Sfx at={at(W.interrupt + 0.8)} src={S("blip")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 8. the spell breaks; the multiverse opens ── */
export const BrokenN: React.FC = () => {
  const { t, at } = useOTn("broken");
  const BOOM = W.kulam + 0.6;
  const k = c01((t - BOOM) / 1.8);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2 + 0.1 * k} oy={1400} x={shk(t, BOOM, 18)}>
        <Sanctum t={t} inside />
        <Actor who={STRANGE} x={760} y={FRONT - 60} s={1.15} flip pose={t > BOOM ? "surrender" : { la: 90, le: -20, ra: 90, re: -20, ll: 8, lk: 0, rl: 8, rk: 0, lean: 0, dy: 0, ht: 0 }} eyes="shocked" mouth="o" t={t} seed={2} />
        <Actor who={PETER} x={300} y={FRONT - 60} s={1.1} pose={t > BOOM ? "surrender" : "point"} eyes="shocked" mouth="o" t={t} seed={1} />
        {t < BOOM && <Svg><Rune x={540} y={900} r={110} t={t} wobble={1} /></Svg>}
        {t > BOOM && (
          <Svg>
            {Array.from({ length: 10 }, (_, i) => {
              const e = c01((t - BOOM) / 0.7);
              const a = i * 0.628;
              return e < 1 ? <rect key={i} x={540 + Math.cos(a) * 400 * e - 12} y={900 + Math.sin(a) * 400 * e - 12} width={24} height={24} fill={RUNE} opacity={1 - e} transform={`rotate(${e * 300} ${540 + Math.cos(a) * 400 * e} ${900 + Math.sin(a) * 400 * e})`} /> : null;
            })}
          </Svg>
        )}
      </Cam>
      <CrackSky t={t} k={k} />
      <FlashW t={t} at={BOOM} len={0.45} k={0.8} color="255,210,150" />
      {tag(t, W.kulam + 0.1, "SPELL: ERROR 404 ❌", 540, 330, "#E5333B", "#fff", -3, 76, W.potti - 0.1)}
      {tag(t, W.potti + 0.2, "MULTIVERSE: OPEN 🌀", 540, 330, "#fff", INK, 3, 80)}
      <Sfx at={at(W.kulam)} src={S("glitch")} vol={0.3} />
      <Sfx at={at(BOOM)} src={S("explode")} vol={0.3} />
      <Sfx at={at(W.potti + 0.2)} src={S("riser")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 9. people who know Peter is Spider-Man come from every universe... villains, not friends ── */
export const VillainsN: React.FC = () => {
  const { t, at } = useOTn("villains");
  const NOTF = W.friends + 0.3, VIL = W.villainsW;
  const sil = [DOC_OCK, GOBLIN, ELECTRO, SANDMAN, LIZARD];
  return (
    <AbsoluteFill style={{ background: "#0E0C22", overflow: "hidden" }}>
      <CrackSky t={t} k={1} />
      <Svg>
        {sil.map((w, i) => {
          const k = c01((t - W.universes - 0.3 - i * 0.25) / 0.5);
          const x = 140 + i * 200, y = 1280 - (i % 2) * 120;
          return k > 0 ? (
            <g key={i} opacity={k} transform={`translate(${x} ${y})`}>
              <circle cx={0} cy={-300} r={110} fill="rgba(160,120,255,0.18)" />
            </g>
          ) : null;
        })}
      </Svg>
      {sil.map((w, i) => {
        const k = c01((t - W.universes - 0.3 - i * 0.25) / 0.5);
        const lit = t > VIL;
        return k > 0 ? <Actor key={i} who={w} x={140 + i * 200} y={1360 - (i % 2) * 120} s={0.95} pose={lit ? "roar" : "stand"} eyes={lit ? "angry" : "glow"} mouth={lit ? "teeth" : "flat"} t={t} seed={i} opacity={k} tint={lit ? undefined : "brightness(0.08)"} /> : null;
      })}
      {tag(t, W.universes + 0.1, "FROM EVERY UNIVERSE…", 540, 320, "#fff", INK, -3, 76, NOTF - 0.1)}
      {stamp(t, NOTF, "FRIENDS? ❌", 540, 430, "#E5333B", -8, 86)}
      {t > VIL && <div style={{ position: "absolute", top: 560, width: "100%", textAlign: "center", transform: `scale(${pop(t, VIL)}) rotate(3deg)`, ...big(130, "#7FE38A", 10) }}>VILLAINS ✓</div>}
      <Sfx at={at(W.universes + 0.3)} src={S("whoosh")} vol={0.25} />
      <Sfx at={at(NOTF)} src={S("stick")} vol={0.35} />
      <Sfx at={at(VIL)} src={S("cinehit")} vol={0.3} />
    </AbsoluteFill>
  );
};
