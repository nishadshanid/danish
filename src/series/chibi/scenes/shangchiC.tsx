import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";

import { Actor } from "../Actor";
import { KATY, katyBow, Ring, RING_BLUE, ringsOn, SHANG_CHI, TALO_RED, WENWU, XIALING, YING_NAN } from "../castShangChi";
import { GOLD } from "../castLoki";
import { Bubble, Burst, Glow } from "../fx";
import { Svg } from "../props";
import { INK } from "../Puppet";
import { outC, poseAt, smooth } from "../rig";
import { Cam } from "../sets";
import { Dragon, Dweller, RingBlast, SoulEater, TaLoLake, Underwater } from "../setsShangChi";
import { BOOM, DRAGON_HIT, W } from "../shangchiTimes";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { big, pop, tag } from "./lokiS2a";
import { useOTsc } from "./shangchiA";

const Target: React.FC<{ x: number; y: number; hit?: boolean }> = ({ x, y, hit }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-6} y={0} width={12} height={200} fill="#6A4220" stroke={INK} strokeWidth={4} />
    {[90, 64, 38, 14].map((r, i) => <circle key={r} cx={0} cy={0} r={r} fill={i % 2 ? "#F2EDE2" : TALO_RED} stroke={INK} strokeWidth={5} />)}
    {hit && <path d="M-110,-6 L0,0" stroke="#6A4A2A" strokeWidth={6} />}
  </g>
);

/* ── 16. Ta Lo: aunt Ying Nan teaches Mom's style; Katy learns archery ── */
export const TaLoTrainSC: React.FC = () => {
  const { t, at } = useOTsc("talotrain");
  const ARCH = W.archery, MISS = ARCH + 0.5, HIT = ARCH + 1.4;
  const katy = t > ARCH - 0.2;
  const flow = (k: number) => ({ la: 60 + 40 * Math.sin(t * 2 + k), le: -30 + 30 * Math.sin(t * 2 + k), ra: 70 + 40 * Math.sin(t * 2 + k + 1), re: -20, ll: 14, lk: 0, rl: 8, rk: 0, lean: 4 * Math.sin(t * 2 + k), dy: 6, ht: 0 });
  const arrow = (from: number, to: [number, number]) => {
    const k = c01((t - from) / 0.3);
    return k > 0 && k < 1 ? <path d={`M${330 + (to[0] - 330) * k},${1090 + (to[1] - 1090) * k} l-60,0`} stroke="#6A4A2A" strokeWidth={6} /> : null;
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <TaLoLake t={t} />
        {!katy ? (
          <>
            <Actor who={YING_NAN} x={330} y={FRONT - 60} s={1.1} pose={flow(0)} eyes="happy" mouth="smile" t={t} seed={4} />
            <Actor who={SHANG_CHI} x={720} y={FRONT - 60} s={1.12} flip pose={flow(0.3)} eyes={t > W.training + 1.6 ? "happy" : "normal"} mouth="smile" t={t} seed={1} />
            <Svg>
              {[0, 1].map((i) => <path key={i} d={`M${330 + i * 390},1100 q${60 * Math.sin(t * 2)},-120 ${-40 + i * 80},-260`} stroke={["#F2EDE2", TALO_RED][i]} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />)}
            </Svg>
          </>
        ) : (
          <>
            <Actor who={KATY} x={260} y={FRONT - 60} s={1.12} pose={{ la: 90, le: 0, ra: 90, re: -100 }} eyes={t > HIT ? "happy" : t > MISS ? "shocked" : "angry"} mouth={t > HIT ? "grin" : t > MISS ? "o" : "flat"} t={t} seed={2} holdL={katyBow} />
            <Svg>
              <Target x={860} y={1080} hit={t > HIT} />
              {arrow(MISS - 0.3, [1200, 700])}
              {arrow(HIT - 0.3, [860, 1080])}
            </Svg>
          </>
        )}
      </Cam>
      {!katy && tag(t, W.training + 0.2, "AUNT YING NAN: MOM'S STYLE 🌊", 540, 400, "#fff", INK, -3, 64)}
      {katy && tag(t, MISS, "MISS 😅", 700, 600, "#fff", INK, 6, 80, HIT - 0.15)}
      {katy && tag(t, HIT + 0.05, "BULLSEYE! 🎯", 600, 560, "#7FE38A", INK, -4, 90)}
      <Sfx at={at(W.training)} src={S("swishsoft")} vol={0.3} />
      <Sfx at={at(W.training + 1.6)} src={S("marimba")} vol={0.25} />
      <Sfx at={at(MISS - 0.3)} src={S("whooshtight")} vol={0.3} />
      <Sfx at={at(MISS)} src={S("boing")} vol={0.3} />
      <Sfx at={at(HIT - 0.3)} src={S("whip")} vol={0.25} />
      <Sfx at={at(HIT)} src={S("knock")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 17. Wenwu attacks Ta Lo with the rings, breaks the gate; the Dweller-in-Darkness and the soul-eaters ── */
export const AttackSC: React.FC = () => {
  const { t, at } = useOTsc("attack");
  const BLAST = W.attack + 0.4, GATE = W.gate, DW = W.dweller + 0.2;
  const open = c01((t - GATE) / 0.5);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15 + 0.1 * smooth(c01((t - DW) / 2))} oy={1300} x={shk(t, GATE, 16) + shk(t, BLAST + 0.3, 8)}>
        <TaLoLake t={t} gate open={open} storm={1} />
        {t > DW && <Svg><Dweller x={540} y={720} t={t} k={smooth(c01((t - DW) / 1.2))} s={0.95} /></Svg>}
        {t > DW + 0.6 && (
          <Svg>
            {Array.from({ length: 9 }, (_, i) => {
              const k = ((t - DW - 0.6) * 0.5 + i / 9) % 1;
              const a = i * 0.7 + k * 4;
              return <SoulEater key={i} x={540 + Math.cos(a) * (120 + 420 * k)} y={760 - 300 * k + Math.sin(a) * 120} t={t} s={0.6 + 0.4 * k} seed={i} />;
            })}
          </Svg>
        )}
        <Actor who={WENWU} x={250} y={FRONT - 40} s={1.15} pose={t > BLAST ? poseAt(t, [[BLAST, "punch"], [BLAST + 0.5, "cheer"], [DW, "surrender"]]) : "hips"} eyes={t > DW ? "shocked" : "angry"} mouth={t > DW ? "o" : "teeth"} gaze={0.6} t={t} seed={1} holdR={ringsOn(1)} holdL={ringsOn(1)} />
        <Svg>
          <RingBlast x1={330} y1={1130} x2={540} y2={800} k={(t - BLAST) / 0.4} />
          <RingBlast x1={330} y1={1110} x2={560} y2={820} k={(t - BLAST - 0.5) / 0.4} />
          <RingBlast x1={330} y1={1120} x2={520} y2={780} k={(t - GATE + 0.3) / 0.4} />
        </Svg>
      </Cam>
      <FlashW t={t} at={GATE} len={0.4} k={0.7} color="255,120,120" />
      {tag(t, GATE + 0.2, "GATE: BROKEN 💥", 540, 330, "#fff", INK, -4, 80, DW - 0.1)}
      {t > DW + 0.5 && (
        <div style={{ position: "absolute", top: 260, width: "100%", textAlign: "center", transform: `scale(${pop(t, DW + 0.5)}) rotate(-3deg)` }}>
          <div style={{ ...big(96, "#FF5A5A", 8) }}>DWELLER-IN-DARKNESS</div>
          <div style={{ ...big(56, "#fff", 5), marginTop: 6 }}>+ SOUL-EATERS 👻</div>
        </div>
      )}
      <Sfx at={at(BLAST)} src={S("zap")} vol={0.35} />
      <Sfx at={at(GATE)} src={S("explode")} vol={0.3} />
      <Sfx at={at(DW)} src={S("roar")} vol={0.3} />
      <Sfx at={at(DW + 0.6)} src={S("whoosh")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 18. the Great Protector rises from the lake ── */
export const DragonSC: React.FC = () => {
  const { t, at } = useOTsc("dragon");
  const k = outC(c01((t - DRAGON_HIT + 0.2) / 0.9));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.15} oy={1300} x={shk(t, DRAGON_HIT, 18)}>
        <TaLoLake t={t} storm={0.5} />
        <Glow x={540} y={700} r={500} color="160,225,255" k={0.5 * k} />
        <Svg><Dragon x={700} y={560} t={t} k={k} s={1.05} /></Svg>
        {t > DRAGON_HIT - 0.1 && (
          <Svg>
            {Array.from({ length: 14 }, (_, i) => {
              const e = c01((t - DRAGON_HIT + 0.1) / 1.1);
              return <circle key={i} cx={540 + (i - 7) * 60 * (0.4 + e)} cy={1040 - Math.sin((i / 13) * Math.PI) * 420 * e + 500 * e * e} r={16} fill="#E8F8FF" stroke={INK} strokeWidth={3} opacity={1 - e} />;
            })}
          </Svg>
        )}
        <Actor who={SHANG_CHI} x={260} y={FRONT - 40} s={1.05} pose={t > DRAGON_HIT ? "surrender" : "block"} eyes={t > DRAGON_HIT ? "shocked" : "normal"} mouth={t > DRAGON_HIT ? "o" : "flat"} gaze={0.6} t={t} seed={1} />
        <Actor who={KATY} x={820} y={FRONT - 40} s={1.05} flip pose={t > DRAGON_HIT ? "cheer" : "stand"} eyes={t > DRAGON_HIT ? "shocked" : "normal"} mouth={t > DRAGON_HIT ? "o" : "flat"} gaze={0.6} t={t} seed={2} holdL={katyBow} />
      </Cam>
      <FlashW t={t} at={DRAGON_HIT} len={0.4} k={0.6} color="200,240,255" />
      {t > DRAGON_HIT + 0.3 && (
        <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", transform: `scale(${pop(t, DRAGON_HIT + 0.3)}) rotate(-3deg)` }}>
          <div style={{ ...big(120, "#F2EDE2", 9) }}>THE GREAT PROTECTOR 🐉</div>
        </div>
      )}
      <Sfx at={at(W.dragon)} src={S("riser")} vol={0.3} />
      <Sfx at={at(DRAGON_HIT)} src={S("cinehit")} vol={0.35} />
      <Sfx at={at(DRAGON_HIT + 0.3)} src={S("sparkle")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 19. underwater: father vs son; Wenwu realises it was the monster calling; gives his son the rings, and dies ── */
export const UnderwaterSC: React.FC = () => {
  const { t, at } = useOTsc("underwater");
  const H1 = W.underwater + 0.4, H2 = H1 + 0.7, REAL = W.realize + 0.2, MON = W.monster, GIVE = W.ringspass, GONE = GIVE + 1.0;
  const give = c01((t - GIVE) / 0.7);
  const fade = c01((t - GONE) / 0.8);
  const bob = (s: number) => Math.sin(t * 1.6 + s) * 14;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.2} oy={1200} x={shk(t, H1, 8) + shk(t, H2, 8)}>
        <Underwater t={t} />
        <Actor who={WENWU} x={380} y={1300 + bob(0)} s={1.15} rot={-8} pose={t > REAL ? (t > GIVE ? "surrender" : "limp") : poseAt(t, [[104.4, "block"], [H1, "punch"], [H1 + 0.3, "block"]], 0.15)} eyes={t > GIVE ? "closed" : t > REAL ? "sad" : "angry"} mouth={t > REAL ? "wavy" : "teeth"} t={t} seed={1} holdR={t < GIVE ? ringsOn(1) : undefined} holdL={t < GIVE ? ringsOn(1) : undefined} opacity={1 - fade} tint={t > GONE ? "brightness(2)" : undefined} shadow={false} />
        <Actor who={SHANG_CHI} x={700} y={1300 + bob(2)} s={1.15} rot={8} flip pose={t > GIVE ? "stand" : poseAt(t, [[104.4, "block"], [H2, "punch"], [H2 + 0.3, "block"]], 0.15)} eyes={t > GONE ? "sad" : t > REAL ? "shocked" : "angry"} mouth={t > REAL ? "o" : "flat"} t={t} seed={2} holdR={give >= 1 ? ringsOn(1) : undefined} holdL={give >= 1 ? ringsOn(1) : undefined} shadow={false} />
        {t > GIVE && give < 1 && (
          <Svg>
            {Array.from({ length: 6 }, (_, i) => {
              const k = c01((t - GIVE - i * 0.05) / 0.6);
              return <Ring key={i} x={420 + 260 * smooth(k)} y={1120 - Math.sin(k * Math.PI) * 120} r={26} t={t + i} />;
            })}
          </Svg>
        )}
        {t > GONE && (
          <Svg>
            {Array.from({ length: 16 }, (_, i) => {
              const k = c01((t - GONE - (i % 5) * 0.1) / 1.6);
              return <circle key={i} cx={380 + Math.sin(i * 2.1) * 90 + Math.sin(t * 3 + i) * 10} cy={1150 - 500 * k - (i % 4) * 40} r={6 + (i % 3) * 3} fill="#E8F8FF" opacity={(1 - k) * c01(k * 6)} />;
            })}
          </Svg>
        )}
      </Cam>
      <Burst t={t} at={H1 + 0.1} x={540} y={1130} r={8} color="#5AC8FF" />
      <Burst t={t} at={H2 + 0.1} x={540} y={1130} r={8} color="#F2EDE2" />
      <Bubble t={t} at={REAL} x={330} y={760} tx={380} ty={940} icon="!" until={MON - 0.1} />
      {tag(t, MON + 0.1, "IT WAS THE MONSTER CALLING 😨", 540, 420, "#fff", INK, -3, 64, GIVE - 0.2)}
      {tag(t, GIVE + 0.3, "THE RINGS → HIS SON", 540, 420, RING_BLUE, INK, 3, 76)}
      <Sfx at={at(H1)} src={S("thud")} vol={0.3} />
      <Sfx at={at(H2)} src={S("punch")} vol={0.25} />
      <Sfx at={at(REAL)} src={S("plop")} vol={0.3} />
      <Sfx at={at(MON)} src={S("sting")} vol={0.3} />
      <Sfx at={at(GIVE)} src={S("magic")} vol={0.3} />
      <Sfx at={at(GONE)} src={S("sparkle")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 20. Shang-Chi rides the dragon with the rings; Katy's arrow into the monster's mouth: BOOM ── */
export const RideSC: React.FC = () => {
  const { t, at } = useOTsc("ride");
  const AIM = W.arrow + 0.2, SHOT = BOOM - 0.45;
  const fly = c01((t - SHOT) / 0.45);
  const katy = t > W.arrow && t < SHOT;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.1} oy={1100} x={shk(t, BOOM, 22)}>
        <TaLoLake t={t} storm={1} cam={t * 40} />
        <Svg><Dweller x={760} y={620} t={t} s={0.75} hit={c01((t - BOOM - 0.3) / 0.8)} /></Svg>
        <Svg><Dragon x={420} y={1000 + Math.sin(t * 2) * 30} t={t} s={0.85} /></Svg>
        <Actor who={SHANG_CHI} x={360} y={950 + Math.sin(t * 2) * 30} s={0.95} pose={t > BOOM ? "cheer" : "punch"} eyes="angry" mouth="teeth" t={t} seed={1} holdR={ringsOn(1)} holdL={ringsOn(1)} shadow={false} />
        <Svg>
          <RingBlast x1={420} y1={820} x2={700} y2={620} k={((t - W.ride - 0.4) % 1.2) / 0.5} />
          {fly > 0 && fly < 1 && (
            <g transform={`translate(${160 + (760 - 160) * fly} ${1500 + (680 - 1500) * fly}) rotate(-54)`}>
              <path d="M-70,0 L50,0" stroke="#6A4A2A" strokeWidth={8} />
              <path d="M50,-12 L80,0 L50,12 Z" fill={RING_BLUE} stroke={INK} strokeWidth={4} />
              <circle cx={64} cy={0} r={30} fill="rgba(90,200,255,0.4)" />
            </g>
          )}
        </Svg>
      </Cam>
      {katy && (
        <div style={{ position: "absolute", left: 40, bottom: 420, width: 420, height: 420, borderRadius: 24, border: `8px solid ${INK}`, overflow: "hidden", background: "#6A6A78", transform: `scale(${pop(t, W.arrow)})`, boxShadow: `8px 8px 0 ${INK}` }}>
          <div style={{ position: "absolute", left: -330, top: -1080, width: 1080, height: 1920, transform: "scale(0.7)", transformOrigin: "540px 1500px" }}>
            <Actor who={KATY} x={540} y={1500} s={1.4} pose={{ la: 120, le: 0, ra: 120, re: -90 }} eyes="angry" mouth="flat" t={t} seed={2} holdL={katyBow} />
          </div>
        </div>
      )}
      {tag(t, W.ride + 0.2, "DRAGON RIDE 🐉 + TEN RINGS", 540, 300, "#fff", INK, -3, 70, AIM)}
      {katy && tag(t, AIM, "KATY: AIM... 🏹", 540, 300, "#F2C040", INK, 3, 80)}
      <Burst t={t} at={BOOM} x={760} y={680} r={18} color="#F2C040" word="BOOM!" />
      <FlashW t={t} at={BOOM} len={0.35} k={0.7} />
      <Sfx at={at(W.ride)} src={S("whoosh")} vol={0.3} />
      <Sfx at={at(W.arrow)} src={S("stick")} vol={0.3} />
      <Sfx at={at(SHOT)} src={S("whooshtight")} vol={0.35} />
      <Sfx at={at(BOOM)} src={S("explode")} vol={0.4} />
    </AbsoluteFill>
  );
};

/* ── 21. valet + karaoke girl = world savers ── */
export const SaversSC: React.FC = () => {
  const { t, at } = useOTsc("savers");
  const A = W.savers + 0.2, B = A + 0.6, EQ = A + 1.3, BADGE = A + 2.0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.25} oy={1450}>
        <TaLoLake t={t} />
        <Glow x={540} y={1000} r={460} color="255,220,120" k={0.35} />
        <Actor who={SHANG_CHI} x={380} y={FRONT - 60} s={1.15} pose="hips" eyes="smug" mouth="grin" t={t} seed={1} holdR={ringsOn(1)} holdL={ringsOn(1)} />
        <Actor who={KATY} x={700} y={FRONT - 60} s={1.12} flip pose="cheer" eyes="happy" mouth="grin" t={t} seed={2} holdL={katyBow} />
      </Cam>
      <div style={{ position: "absolute", top: 320, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 30, ...big(110, "#fff", 8) }}>
        <span style={{ transform: `scale(${pop(t, A)})` }}>🚗🔑</span>
        <span style={{ transform: `scale(${pop(t, A + 0.3)})` }}>+</span>
        <span style={{ transform: `scale(${pop(t, B)})` }}>🎤</span>
        <span style={{ transform: `scale(${pop(t, EQ)})` }}>=</span>
      </div>
      {t > BADGE && (
        <div style={{ position: "absolute", left: 540, top: 520, transform: `translate(-50%,0) scale(${pop(t, BADGE)}) rotate(-4deg)`, background: GOLD, border: `8px solid ${INK}`, borderRadius: 20, padding: "8px 40px 0", ...big(120, "#fff", 8), boxShadow: `10px 10px 0 ${INK}` }}>
          WORLD SAVERS 🌍
        </div>
      )}
      <Sfx at={at(A)} src={S("blip")} vol={0.3} />
      <Sfx at={at(B)} src={S("plop")} vol={0.3} />
      <Sfx at={at(EQ)} src={S("tick")} vol={0.3} />
      <Sfx at={at(BADGE)} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};

/* ── 22. End card: that's the story; next movie; follow / subscribe on the spoken word ── */
export const EndCardSC: React.FC<{ platform: "instagram" | "youtube"; ctaAt: number }> = ({ platform, ctaAt }) => {
  const { t, at } = useOTsc("end");
  const NEXT = W.adutha + 0.1, COMMENT = NEXT + 1.0;
  const local = (x: number) => at(x);
  return (
    <AbsoluteFill style={{ background: "#2A0E12", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => <path key={i} d="M540,820 L1600,780 L1600,860 Z" fill="#3A1418" transform={`rotate(${i * 20 + t * 10} 540 820)`} />)}
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + t * 0.6;
          return <Ring key={i} x={540 + Math.cos(a) * 440} y={820 + Math.sin(a) * 150} r={30} t={t + i} />;
        })}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${pop(t, W.ending)})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", transform: `scale(${pop(t, W.ending + 0.2)}) rotate(-3deg)` }}>
        <div style={{ ...big(130, "#fff", 9), lineHeight: 0.95 }}>
          SHANG-CHI
          <br />
          <span style={{ color: TALO_RED }}>DONE ✓</span>
        </div>
      </div>
      {tag(t, NEXT, "NEXT MOVIE? 🎬", 540, 870, "#fff", INK, 3, 88)}
      <Svg>
        {[SHANG_CHI, KATY, XIALING, WENWU].map((h, i) => {
          const k = pop(t, W.ending + 0.9 + i * 0.15);
          if (k <= 0) return null;
          return (
            <g key={i} transform={`translate(${210 + i * 220} 1110) scale(${k})`}>
              <HeadIcon who={h} s={1.05} t={t} eyes={i === 3 ? "smug" : "happy"} mouth={i === 3 ? "smirk" : "smile"} />
            </g>
          );
        })}
      </Svg>
      <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 72, color: "#fff", opacity: c01((t - COMMENT) / 0.3), letterSpacing: 2 }}>COMMENT BELOW ↓</div>
      <CtaButton at={ctaAt} ml="" y={1320} platform={platform} />
      <Sfx at={local(W.ending)} src={S("plop")} vol={0.35} />
      <Sfx at={local(W.ending + 0.2)} src={S("punch")} vol={0.3} />
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={local(W.ending + 0.9 + i * 0.15)} src={S(["blip", "marimba", "tick", "plop"][i])} vol={0.22} />)}
      <Sfx at={local(NEXT)} src={S("paper")} vol={0.3} />
      <Sfx at={ctaAt} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};
