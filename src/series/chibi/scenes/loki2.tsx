import React from "react";
import { AbsoluteFill } from "remotion";

import { Actor } from "../Actor";
import { dagger, LOKI_TVA, MINUTEMAN, MOBIUS, pruneStick, RENSLAYER, SYLVIE, SYLVIE_HOOD } from "../castLoki";
import { Bubble, Burst, Glow, PlaceTag } from "../fx";
import { Svg } from "../props";
import { INK, type Eyes, type Mouth } from "../Puppet";
import { outC, pick, poseAt, smooth, snap } from "../rig";
import { Cam } from "../sets";
import { Gobi, Lamentis, Timeline, TVAOffice, TVA_AMBER } from "../setsLoki";
import { c01, FlashW, FRONT, Grade, S, Sfx, shk } from "./common";
import { useOT, Words } from "./loki1";

const tag = (t: number, at: number, text: string, x: number, y: number, bg = "#fff", fg = INK, rot = -4, size = 70) =>
  t < at ? null : (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${snap(c01((t - at) / 0.25))}) rotate(${rot}deg)`, background: bg, color: fg, border: `6px solid ${INK}`, borderRadius: 12, padding: "4px 26px 0", fontFamily: "Bebas Neue", fontSize: size, boxShadow: `6px 6px 0 ${INK}`, zIndex: 50, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );

/** a small jet ski drawing (thought bubble) */
const JetSki: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(0 ${Math.sin(t * 6) * 4}) rotate(${Math.sin(t * 3) * 5})`}>
    <path d="M-60,10 Q-40,28 50,24 Q66,20 60,6 L20,4 L6,-14 L-30,-14 L-44,6 Z" fill="#3A8AE0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-10,-14 L6,-34 L18,-32" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M-66,30 q16,-8 32,0 q16,8 32,0 q16,-8 32,0 q16,8 32,0" stroke="#7FC8F0" strokeWidth={5} fill="none" />
  </g>
);

/* ── 6. Mobius: jet-ski fan, believes in Loki; the deal: a Loki to catch a Loki ── */
export const MobiusLK: React.FC = () => {
  const { t, at } = useOT("mobius");
  const NAME = 42.32, JET = 43.4, TRUST = 45.2, DEAL = 47.1, ASK = 48.7, TWO = 50.72;
  const shake = t > DEAL + 0.3 && t < ASK;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.3 + 0.08 * smooth(c01((t - DEAL) / 2))} oy={1450} x={t > TWO ? shk(t, TWO + 0.95, 10) : 0}>
        <TVAOffice t={t} />
        <Actor who={MOBIUS} x={330 + 90 * smooth(c01((t - TRUST) / 0.6))} y={FRONT + 40} s={1.15} pose={poseAt(t, [[0, "point"], [JET, "think"], [TRUST, { la: 10, le: 4, ra: 82, re: -12, ll: 6, lk: 0, rl: 6, rk: 0, lean: 4, dy: 0, ht: 4 }], [DEAL, { la: 10, le: 4, ra: 64, re: -30, ll: 6, lk: 0, rl: 6, rk: 0, lean: 3, dy: 0, ht: 0 }], [ASK, "shrug"], [TWO, "point"]])} eyes={pick<Eyes>(t, [[0, "smug"], [JET, "happy"], [TRUST, "normal"], [ASK, "smug"]])} mouth={pick<Mouth>(t, [[0, "smirk"], [JET, "grin"], [TRUST, "smile"], [ASK, "smirk"]])} gaze={0.5} t={t} seed={1} />
        <Actor who={LOKI_TVA} x={760} y={FRONT + 40} s={1.1} pose={poseAt(t, [[0, "cross"], [DEAL, { la: 10, le: 4, ra: 64, re: -30, ll: 6, lk: 0, rl: 6, rk: 0, lean: -3, dy: 0, ht: 0 }], [ASK, "think"], [TWO + 0.9, "facepalm"]])} eyes={pick<Eyes>(t, [[0, "side"], [JET, "normal"], [DEAL, "smug"], [ASK, "side"], [TWO + 0.9, "closed"]])} mouth={pick<Mouth>(t, [[0, "flat"], [DEAL, "smirk"], [TWO + 0.9, "wavy"]])} gaze={-0.5} t={t} seed={2} flip={false} />
        {shake && <Burst t={t} at={DEAL + 0.3} x={560} y={FRONT - 230} r={70} color={TVA_AMBER} />}
        <Bubble t={t} at={JET} until={TRUST - 0.1} x={260} y={FRONT - 660} tx={330} ty={FRONT - 400} r={96} thought>
          <JetSki t={t} />
          {[[-60, -60], [60, -66], [0, -86]].map(([hx, hy], i) => (
            <text key={i} x={hx} y={hy + Math.sin(t * 5 + i) * 6} textAnchor="middle" fontSize={30}>❤️</text>
          ))}
        </Bubble>
        <Bubble t={t} at={ASK} until={TWO - 0.1} x={360} y={FRONT - 660} tx={400} ty={FRONT - 400} r={84}>
          <text x={0} y={-6} textAnchor="middle" fontFamily="Bebas Neue" fontSize={36} fill={INK}>HELP US</text>
          <text x={0} y={30} textAnchor="middle" fontFamily="Bebas Neue" fontSize={36} fill={INK}>CATCH A LOKI?</text>
        </Bubble>
      </Cam>
      {t < JET + 1.4 && tag(t, NAME, "MOBIUS", 300, 380, TVA_AMBER)}
      <Words t={t} at={TRUST} until={DEAL - 0.1} x={540} y={540} text="TRUSTS LOKI?! 😬" size={72} />
      <Words t={t} at={DEAL + 0.3} until={ASK - 0.1} x={540} y={540} text="DEAL 🤝" size={84} color={TVA_AMBER} />
      {t > TWO + 0.9 && tag(t, TWO + 0.95, "LOKI vs LOKI", 540, 560, "#3FA052", "#fff", 3, 84)}
      <Sfx at={at(NAME)} src={S("popin")} vol={0.3} />
      <Sfx at={at(JET)} src={S("bloop")} vol={0.3} />
      <Sfx at={at(TRUST)} src={S("slideup")} vol={0.25} />
      <Sfx at={at(DEAL + 0.3)} src={S("clang")} vol={0.25} />
      <Sfx at={at(ASK)} src={S("pop")} vol={0.25} />
      <Sfx at={at(TWO + 0.95)} src={S("ding")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 7. The variant: kills Minutemen, bombs the timeline; the hood comes off — Lady Loki, Sylvie ── */
export const VariantLK: React.FC = () => {
  const { t, at } = useOT("variant");
  const K1 = 53.6, K2 = 54.4, BOMB = 55.46, MASK = 57.7, LADY = 58.73, NAME = 59.96;
  const bombs = t > BOMB && t < MASK - 0.3;
  const reveal = t > MASK;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {bombs ? (
        <AbsoluteFill style={{ background: "#0E1A14" }}>
          <Svg>
            <Timeline x0={-40} x1={1120} y={900} t={t} many={outC(c01((t - BOMB - 0.4) / 0.9))} />
            {[200, 470, 760].map((bx, i) => {
              const on = t > BOMB + i * 0.2;
              return on ? (
                <g key={bx} transform={`translate(${bx} ${900 + Math.sin(bx * 0.02 + t * 3) * 6})`}>
                  <circle r={40 + Math.sin(t * 14) * 6} fill="#FF4A4A" opacity={0.35} />
                  <rect x={-24} y={-30} width={48} height={60} rx={8} fill="#C9A26A" stroke={INK} strokeWidth={5} />
                  <circle r={10} fill={Math.sin(t * 16) > 0 ? "#FF4A4A" : "#5A1A1A"} />
                </g>
              ) : null;
            })}
          </Svg>
          <Words t={t} at={BOMB + 0.1} x={540} y={420} text="TIMELINE BOMBS 💣" size={80} color="#FF6A5A" />
        </AbsoluteFill>
      ) : (
        <Grade grey={0}>
          <Cam z={reveal ? 1.6 : 1.25} ox={540} oy={reveal ? 1150 : 1450} x={shk(t, K1, 10) + shk(t, K2, 10)}>
            <AbsoluteFill style={{ filter: "hue-rotate(190deg) brightness(0.55) saturate(0.8)" }}>
              <Gobi t={t} />
            </AbsoluteFill>
            <Actor who={MINUTEMAN} x={200} y={FRONT + 20} s={0.9} rot={t > K1 ? -80 * outC(c01((t - K1) / 0.3)) : 0} pose={t > K1 ? "flail" : "point"} eyes={t > K1 ? "dizzy" : "angry"} mouth="o" gaze={0.5} t={t} seed={1} holdR={t < K1 ? pruneStick(0) : undefined} />
            <Actor who={MINUTEMAN} x={880} y={FRONT + 30} s={0.9} rot={t > K2 ? 80 * outC(c01((t - K2) / 0.3)) : 0} pose={t > K2 ? "flail" : "point"} eyes={t > K2 ? "dizzy" : "angry"} mouth="o" gaze={-0.5} t={t} seed={2} holdR={t < K2 ? pruneStick(0) : undefined} flip />
            <Actor who={reveal ? SYLVIE : SYLVIE_HOOD} x={540 + (t < K2 ? Math.sin((t - 52.6) * 6) * 150 : 0)} y={FRONT} s={1.1} pose={poseAt(t, [[0, "block"], [K1 - 0.15, "punchL"], [K1 + 0.3, "block"], [K2 - 0.15, "punch"], [K2 + 0.3, "stand"], [MASK - 0.1, { la: 40, le: -150, ra: 40, re: -150, ll: 6, lk: 0, rl: 6, rk: 0, lean: 0, dy: 0, ht: 0 }], [MASK + 0.4, "hips"]])} eyes={pick<Eyes>(t, [[0, "angry"], [MASK + 0.2, "smug"]])} mouth={t > MASK + 0.2 ? "smirk" : "flat"} gaze={0} t={t} seed={3} holdR={dagger} />
            {[K1, K2].map((k, i) => <Burst key={i} t={t} at={k} x={i ? 800 : 280} y={FRONT - 200} r={90} color="#FF6A5A" />)}
          </Cam>
          <FlashW t={t} at={MASK + 0.05} len={0.4} k={0.7} color="140,255,160" />
        </Grade>
      )}
      <Words t={t} at={52.8} until={K1 - 0.05} x={540} y={420} text="THE VARIANT" size={96} color="#7FE38A" />
      {reveal && tag(t, LADY, "LADY LOKI", 540, 380, "#3FA052", "#fff", -4, 90)}
      {reveal && t > NAME && tag(t, NAME, "SYLVIE", 760, 520, "#F2C040", INK, 5, 74)}
      <Sfx at={at(K1)} src={S("punch")} vol={0.35} />
      <Sfx at={at(K2)} src={S("punch")} vol={0.35} />
      <Sfx at={at(BOMB)} src={S("stick")} vol={0.3} />
      <Sfx at={at(BOMB + 0.2)} src={S("stick")} vol={0.25} />
      <Sfx at={at(BOMB + 0.4)} src={S("stick")} vol={0.25} />
      <Sfx at={at(MASK)} src={S("scratch")} vol={0.3} />
      <Sfx at={at(LADY)} src={S("sting")} vol={0.3} />
      <Sfx at={at(NAME)} src={S("popin")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 8. Lamentis: stuck on a planet, the moon falling in; Loki sings, Sylvie sleeps; zero hero work ── */
export const LamentisLK: React.FC = () => {
  const { t, at } = useOT("lamentis");
  const MOON = 63.67, SING = 65.65, SLEEP = 67.0, HERO = 68.14;
  const k = c01((t - MOON) / 6);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25 + 0.06 * smooth(c01((t - 60.85) / 9))} oy={1450} x={Math.sin(t * 13) * 3 * k}>
        <Lamentis t={t} k={k} />
        <Actor who={LOKI_TVA} x={360} y={FRONT + 30} s={1.1} pose={t > SING ? { la: 30, le: -40, ra: 140, re: 10, ll: 6, lk: 0, rl: 6, rk: 0, lean: -4 + Math.sin(t * 4) * 4, dy: 0, ht: -8 } : "shrug"} eyes={t > SING ? "happy" : "shocked"} mouth={t > SING ? "open" : "o"} gaze={0.3} t={t} seed={1} />
        <Actor who={SYLVIE} x={760} y={FRONT + 40} s={1.05} pose={t > SLEEP ? "kneel" : "cross"} eyes={t > SLEEP ? "closed" : "angry"} mouth={t > SLEEP ? "o" : "flat"} gaze={-0.4} t={t} seed={2} />
        {t > SING && (
          <Svg>
            {Array.from({ length: 5 }, (_, i) => {
              const p = ((t - SING) * 0.7 + i * 0.2) % 1;
              return <text key={i} x={330 + i * 40 + p * 80} y={FRONT - 420 - p * 260} fontSize={60} opacity={1 - p} fill="#FFE27A" stroke={INK} strokeWidth={2}>{i % 2 ? "♪" : "♫"}</text>;
            })}
          </Svg>
        )}
        <Bubble t={t} at={SLEEP + 0.2} x={880} y={FRONT - 520} tx={790} ty={FRONT - 330} r={60} icon="zzz" thought />
      </Cam>
      <PlaceTag t={t} at={61.1} until={MOON - 0.05} text="LAMENTIS-1" x={540} y={330} color="#E07A5A" />
      <Words t={t} at={MOON} until={SING - 0.05} x={540} y={330} text="MOON INCOMING 🌕" size={80} color="#FFD27A" />
      {t > HERO && tag(t, HERO, "HERO WORK: 0%", 540, 360, "#E5333B", "#fff", -3, 82)}
      <Sfx at={at(MOON)} src={S("rumble")} vol={0.35} />
      <Sfx at={at(SING)} src={S("birdie")} vol={0.25} />
      <Sfx at={at(SLEEP + 0.2)} src={S("bloop")} vol={0.25} />
      <Sfx at={at(HERO)} src={S("crickets")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 9. Love: Loki falls for Sylvie — his own variant. Romance or narcissism? The timeline is confused, so are we ── */
export const LoveLK: React.FC = () => {
  const { t, at } = useOT("love");
  const LOVE = 70.4, SELF = 72.24, POLL = 74.18, CONF = 76.14, WE = 77.31;
  const branchy = t > CONF ? outC(c01((t - CONF) / 0.6)) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={t < POLL ? 1.45 : 1.25} oy={1450} x={shk(t, CONF, 12)}>
        <Lamentis t={t} k={0.75} />
        <Actor who={LOKI_TVA} x={400} y={FRONT + 30} s={1.15} pose={t > CONF ? "shrug" : "hug"} eyes={pick<Eyes>(t, [[0, "normal"], [LOVE, "happy"], [CONF, "dizzy"]])} mouth={pick<Mouth>(t, [[0, "smile"], [LOVE, "grin"], [CONF, "wavy"]])} gaze={0.5} t={t} seed={1} />
        <Actor who={SYLVIE} x={700} y={FRONT + 40} s={1.1} pose={t > CONF ? "shrug" : "stand"} eyes={pick<Eyes>(t, [[0, "normal"], [LOVE + 0.4, "happy"], [CONF, "dizzy"]])} mouth={t > LOVE + 0.4 ? "smile" : "flat"} gaze={-0.5} t={t} seed={2} />
        {t > LOVE && t < CONF && (
          <Svg>
            {Array.from({ length: 6 }, (_, i) => {
              const p = ((t - LOVE) * 0.6 + i / 6) % 1;
              return <text key={i} x={500 + Math.sin(i * 2 + t * 2) * 80} y={FRONT - 380 - p * 360} textAnchor="middle" fontSize={56 + (i % 3) * 14} opacity={1 - p}>❤️</text>;
            })}
          </Svg>
        )}
      </Cam>
      {t > CONF && (
        <Svg style={{ zIndex: 20 }}>
          <Timeline x0={-40} x1={1120} y={300} t={t * 3} branch={branchy} bx={500} red={1} />
        </Svg>
      )}
      {t > SELF && t < POLL && tag(t, SELF, "LOKI ❤️ LOKI", 540, 380, "#F2A0C0", INK, -3, 88)}
      {t > POLL && t < CONF && (
        <div style={{ position: "absolute", left: 540, top: 430, transform: `translate(-50%,-50%) scale(${snap(c01((t - POLL) / 0.25))})`, display: "flex", gap: 30, zIndex: 50 }}>
          {["ROMANCE?", "NARCISSISM?"].map((s, i) => (
            <div key={s} style={{ background: i ? "#F2C040" : "#F2A0C0", border: `6px solid ${INK}`, borderRadius: 14, padding: "6px 24px 0", fontFamily: "Bebas Neue", fontSize: 70, color: INK, boxShadow: `6px 6px 0 ${INK}`, transform: `rotate(${i ? 4 : -4}deg) scale(${t > POLL + 0.95 + i * 0.6 ? 1.08 : 1})` }}>
              {s}
            </div>
          ))}
        </div>
      )}
      {t > CONF && tag(t, CONF + 0.05, "TIMELINE: CONFUSED", 540, 470, "#E5333B", "#fff", -3, 70)}
      {t > WE && tag(t, WE, "US TOO 🤔", 540, 590, "#fff", INK, 4, 70)}
      <Sfx at={at(LOVE)} src={S("birdie")} vol={0.3} />
      <Sfx at={at(SELF)} src={S("popin")} vol={0.3} />
      <Sfx at={at(POLL)} src={S("boing")} vol={0.3} />
      <Sfx at={at(CONF)} src={S("wahwah")} vol={0.3} />
      <Sfx at={at(WE)} src={S("pop")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 10. The twist: every TVA agent is a variant, memories wiped. Mobius finds out — Renslayer prunes him, then Loki ── */
export const TwistLK: React.FC = () => {
  const { t, at } = useOT("twist");
  const TW = 78.44, AG = 80.41, MEM = 82.83, FIND = 84.47, REN = 86.05, PR1 = 87.27, PR2 = 88.5;
  const gone1 = c01((t - PR1 - 0.15) / 0.4), gone2 = c01((t - PR2 - 0.15) / 0.4);
  const glitch = t > AG && t < MEM ? (Math.sin(t * 40) > 0.6 ? 1 : 0) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450} x={shk(t, PR1, 10) + shk(t, PR2, 10) + glitch * 8}>
        <TVAOffice t={t} dim={t > REN ? 0.5 : 0} />
        {gone1 < 1 && <Actor who={MOBIUS} x={330} y={FRONT + 30} s={1.05} pose={poseAt(t, [[0, "stand"], [AG, "shrug"], [FIND, "point"], [PR1, "flail"]])} eyes={pick<Eyes>(t, [[0, "normal"], [AG, "shocked"], [FIND, "angry"], [PR1, "shocked"]])} mouth={t > AG ? "o" : "smile"} gaze={0.4} t={t} seed={1} opacity={1 - gone1} tint={glitch ? "hue-rotate(120deg) saturate(2)" : t > PR1 ? "drop-shadow(0 0 30px rgba(255,178,74,0.9))" : undefined} />}
        <Actor who={MINUTEMAN} x={130} y={FRONT - 60} s={0.8} pose="stand" eyes={t > AG ? "dizzy" : "normal"} mouth="flat" gaze={0.4} t={t} seed={3} tint={glitch ? "hue-rotate(200deg) saturate(2)" : undefined} />
        {gone2 < 1 && <Actor who={LOKI_TVA} x={700} y={FRONT + 40} s={1.05} pose={poseAt(t, [[0, "stand"], [TW, "surrender"], [AG + 0.4, "think"], [PR1, "surrender"], [PR2, "flail"]])} eyes={pick<Eyes>(t, [[0, "normal"], [TW, "shocked"], [AG + 0.4, "side"], [PR1, "shocked"]])} mouth={t > TW ? "o" : "smile"} gaze={-0.3} t={t} seed={2} opacity={1 - gone2} tint={t > PR2 ? "drop-shadow(0 0 30px rgba(255,178,74,0.9))" : undefined} />}
        {t > REN && <Actor who={RENSLAYER} x={950 - 60 * outC(c01((t - REN) / 0.5))} y={FRONT - 30} s={1.0} pose={t > PR1 - 0.2 ? "point" : "cross"} eyes="angry" mouth="flat" gaze={-0.5} t={t} seed={4} holdR={pruneStick(t > PR1 - 0.1 && t < PR2 + 0.4 ? 1 : 0)} />}
        {[PR1, PR2].map((p, i) => (t > p && t < p + 0.5 ? <Glow key={i} x={i ? 700 : 330} y={FRONT - 180} r={200} color="255,178,74" k={1 - (t - p) / 0.5} /> : null))}
        <Bubble t={t} at={FIND} until={REN} x={330} y={FRONT - 620} tx={340} ty={FRONT - 380} r={64} icon="bulb" />
        {t > MEM && t < FIND && (
          <Svg>
            <g transform={`translate(540 ${FRONT - 640})`}>
              <rect x={-150} y={-60} width={300} height={120} rx={14} fill="#fff" stroke={INK} strokeWidth={6} />
              <rect x={-130} y={-40} width={260 * (1 - c01((t - MEM - 0.2) / 0.8))} height={80} rx={8} fill="#7FE38A" />
              <text x={0} y={16} textAnchor="middle" fontFamily="Bebas Neue" fontSize={50} fill={INK}>MEMORY</text>
            </g>
          </Svg>
        )}
      </Cam>
      {t < AG && tag(t, TW, "PLOT TWIST!", 540, 400, "#F2C040", INK, -4, 96)}
      {t > AG && t < MEM && tag(t, AG + 0.05, "EVERY AGENT = VARIANT", 540, 400, "#E5333B", "#fff", 3, 76)}
      {t > MEM && t < FIND && tag(t, MEM + 0.9, "WIPED.", 540, 400, "#fff", INK, -3, 90)}
      {t > REN && t < PR1 && tag(t, REN, "JUDGE RENSLAYER", 540, 400, "#1E1E26", "#E3B23C", -3, 76)}
      {t > PR1 + 0.3 && tag(t, PR1 + 0.35, "FIRED. LITERALLY.", 540, 400, "#E5333B", "#fff", -3, 82)}
      <Sfx at={at(TW)} src={S("scratch")} vol={0.3} />
      <Sfx at={at(AG)} src={S("sting")} vol={0.25} />
      <Sfx at={at(MEM + 0.2)} src={S("zipdown")} vol={0.3} />
      <Sfx at={at(FIND)} src={S("ding")} vol={0.25} />
      <Sfx at={at(REN)} src={S("whoosh")} vol={0.25} />
      <Sfx at={at(PR1)} src={S("zap")} vol={0.4} />
      <Sfx at={at(PR2)} src={S("zap")} vol={0.4} />
    </AbsoluteFill>
  );
};
