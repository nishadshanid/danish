import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";

import { C, CASSANDRA, Dog, Fig, GUEST, JOHNNY, LOGAN, Machine, PaperBag, PETER, Planet, Sticker, Table, TEAM, VANESSA, WADE, WADE_BABY, WADE_KID, WADE_LADY } from "../castDW";
import { W } from "../dwTimes";
import { Bubble, Glow } from "../fx";
import { Svg } from "../props";
import { INK, type Look } from "../Puppet";
import { poseAt, smooth, tw } from "../rig";
import { Stage } from "../setsDW";
import { c01, FlashW, FRONT, S, Sfx, shk } from "./common";
import { Brawl, Emo, ol, useOD } from "./dwA";
import { big, pop, SIT, tag, walking } from "./lokiS2a";
import { stamp } from "./nwhA";
import { HeadIcon } from "./opening";

/* ── 16. Back home: a hundred Wades. The lady one, the kid one, the baby one, the just-a-head one ── */
export const CorpsD: React.FC = () => {
  const { t, at } = useOD("corps");
  const L: [number, Look | null, string, number, number][] = [[W.list, WADE_LADY, "LADY WADE", 190, 1], [W.list + 0.7, WADE_KID, "KID WADE", 420, 1], [W.list + 1.4, WADE_BABY, "BABY WADE", 640, 1], [W.list + 2.05, null, "HEAD WADE", 880, 1]];
  const n = Math.round(1 + 99 * smooth(c01((t - W.corps - 0.6) / 1.4)));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="street" t={t} z={1.06}>
        {Array.from({ length: 14 }, (_, i) => {
          const k = pop(t, W.corps + 0.3 + i * 0.07);
          return k <= 0 ? null : <Fig key={i} who={WADE} x={70 + (i % 7) * 158 + (i > 6 ? 70 : 0)} y={FRONT - 250 + (i > 6 ? 90 : 0) + (1 - k) * 60} s={0.58} flip pose={(["hips", "cheer", "cross", "wave"] as const)[i % 4]} eyes="angry" mouth="teeth" t={t} seed={i} shadow={false} />;
        })}
        {L.map(([a, look, name, x], i) => {
          const k = pop(t, a);
          if (k <= 0) return null;
          if (!look)
            return (
              <React.Fragment key={name}>
                <Svg z={6}>
                  <g transform={`translate(${x} ${FRONT + 40 - Math.abs(Math.sin(t * 6)) * 30}) scale(${k})`}>
                    <HeadIcon who={WADE} s={1} t={t} eyes="happy" mouth="grin" />
                  </g>
                </Svg>
                <Sticker x={x} y={FRONT - 120} name={name} col={C.wade} k={k * 0.7} z={7} />
              </React.Fragment>
            );
          return <Fig key={name} who={look} name={name} x={x} y={FRONT + 60 + (1 - k) * 60} s={0.92} flip pose={(["hips", "cheer", "wave"] as const)[i]} eyes="happy" mouth="grin" t={t} tagK={k * 0.9} z={6} />;
        })}
      </Stage>
      {tag(t, W.corps + 0.1, "HOME… AND IN FRONT:", 540, 280, "#fff", INK, -3, 56, W.list)}
      {t > W.corps + 0.6 && t < W.list && (
        <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", ...big(150, "#7AE0D8", 10), transform: `scale(${pop(t, W.corps + 0.6)}) rotate(2deg)` }}>{n} WADES</div>
      )}
      {tag(t, W.list - 0.1, "THE WADE ARMY 🪖", 540, 280, C.wade, "#fff", 2, 62, W.all)}
      {tag(t, W.all + 0.05, "…AND 96 MORE", 540, 280, "#fff", INK, -3, 70)}
      <Sfx at={at(W.corps + 0.3)} src={S("riser")} vol={0.14} />
      {L.map(([a], i) => <Sfx key={i} at={at(a)} src={S(["plop", "pop", "squeak", "boing"][i])} vol={0.26} />)}
    </AbsoluteFill>
  );
};

/* ── 17. Logan finally puts the mask on (24 years!). The fight never ends, until Peter walks in ── */
export const MaskD: React.FC = () => {
  const { t, at } = useOD("mask");
  const bag = c01((t - W.mask - 0.5) / 0.35);
  const yrs = Math.round(24 * smooth(c01((t - W.years) / 1.2)));
  const fight = c01((t - W.noEnd) / 0.3) * (1 - c01((t - W.peter - 0.5) / 0.3));
  const calm = t > W.peter + 0.6;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="street" t={t} z={fight > 0 ? 1.04 : 1.2} x={shk(t, W.noEnd, 10)}>
        {calm && [0, 1, 2, 3, 4].map((i) => <Fig key={i} who={i === 2 ? WADE_LADY : i === 4 ? WADE_KID : WADE} x={90 + i * 150} y={FRONT + (i % 2) * 40} s={0.8} pose="hug" eyes="happy" mouth="smile" t={t} seed={i} gaze={0.8} />)}
        {fight <= 0 && !calm && (
          <>
            <Fig who={WADE} name="WADE" x={260} y={FRONT} s={0.95} pose={bag >= 1 ? "cheer" : "think"} eyes={bag >= 1 ? "happy" : "side"} mouth={bag >= 1 ? "grin" : "flat"} t={t} gaze={0.7} />
            <Fig who={LOGAN} name="LOGAN" x={680} y={FRONT} s={1.05} pose={bag >= 1 ? "hips" : "cross"} eyes="angry" mouth="flat" t={t} tagK={1} tagDy={-70 * bag} />
            <Svg z={10}>{bag > 0 && <PaperBag x={680} y={FRONT - 215 - (1 - bag) * 700} s={1.12} rot={(1 - bag) * 30} />}</Svg>
          </>
        )}
        <Brawl t={t} x={500} y={FRONT - 230} r={330} on={fight} cols={[C.wade, C.logan, C.wade]} />
        {t > W.peter - 0.1 && <Fig who={PETER} name="PETER" x={tw(t, [[W.peter - 0.1, 1280], [W.peter + 0.7, 880]])} y={FRONT} s={1} flip pose={t < W.peter + 0.7 ? walking(t, 1.3) : "wave"} eyes="happy" mouth="smile" t={t} z={22} />}
      </Stage>
      {bag >= 1 && t < W.noEnd && [0, 1, 2].map((i) => <Emo key={i} t={t} at={W.mask + 0.9 + i * 0.15} x={600 + i * 120} y={880 + (i % 2) * 80} e="✨" size={70} until={W.noEnd} />)}
      {tag(t, W.mask + 0.1, "LOGAN + THE MASK. FINALLY!", 540, 280, C.logan, "#fff", -3, 54, W.years)}
      {t > W.years && t < W.noEnd && (
        <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", transform: `scale(${pop(t, W.years)}) rotate(-2deg)` }}>
          <div style={{ ...big(190, "#FFD43B", 10) }}>{yrs} YEARS</div>
          <div style={{ ...big(64, "#fff", 7) }}>OF WAITING FOR THIS SHOT</div>
        </div>
      )}
      {tag(t, W.noEnd + 0.1, "THE FIGHT WON'T END…", 540, 280, "#fff", INK, 2, 58, W.heal2)}
      {tag(t, W.heal2 + 0.05, "EVERYBODY HEALS ♻️", 540, 280, "#4AD86A", INK, -3, 62, W.whoStops)}
      {tag(t, W.whoStops + 0.05, "WHO STOPS IT? 🤔", 540, 280, "#FFD43B", INK, 2, 62, W.peter)}
      {tag(t, W.love + 0.1, "EVERY WADE LOVES PETER 💚", 540, 280, C.peter, INK, -3, 56)}
      {calm && [0, 1, 2, 3, 4].map((i) => <Emo key={i} t={t} at={W.love + i * 0.18} x={130 + i * 170} y={960} e="💚" size={64} rise={110} />)}
      <Sfx at={at(W.mask + 0.5)} src={S("slidedown")} vol={0.2} />
      <Sfx at={at(W.mask + 0.85)} src={S("plop")} vol={0.32} />
      <Sfx at={at(W.years)} src={S("riser")} vol={0.14} />
      <Sfx at={at(W.years + 1.2)} src={S("ding")} vol={0.28} />
      <Sfx at={at(W.noEnd)} src={S("punch")} vol={0.25} />
      <Sfx at={at(W.noEnd + 0.7)} src={S("knock")} vol={0.2} />
      <Sfx at={at(W.heal2 + 0.6)} src={S("boing")} vol={0.2} />
      <Sfx at={at(W.peter + 0.5)} src={S("scratch")} vol={0.25} />
      <Sfx at={at(W.love + 0.1)} src={S("marimba")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 18. Cassandra takes the machine. Someone must hold both power lines (certain death). They hold hands and do it together ── */
export const MachineD: React.FC = () => {
  const { t, at } = useOD("machine");
  const k = t > W.saved ? 0 : c01((t - W.seize) / 2) * 0.6 + c01((t - W.hands) / 1.2) * 0.4;
  const hands = t >= W.hands;
  const turn = Math.floor((t - W.argue) / 0.9) % 2 === 0;
  const push = t >= W.argue && !hands;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Stage place="plant" t={t} z={1.14} x={Math.sin(t * 50) * 6 * k}>
        <Svg>
          <Machine x={540} y={FRONT - 160} t={t} k={k} />
          {[0, 1, 2].map((i) => {
            const gone = c01((t - W.destroy - 0.3 - i * 0.45) / 0.25);
            return t < W.lines && gone < 1 ? (
              <g key={i} transform={`translate(${250 + i * 290} 470) scale(${1 - gone})`}>
                <Planet x={0} y={0} r={64} t={t + i} sick={gone > 0 ? 1 : 0} />
              </g>
            ) : null;
          })}
          {hands && t < W.saved && [-1, 1].map((d) => <path key={d} d={`M${540 + d * 150},${FRONT - 250} Q${540 + d * 240},${FRONT - 420 + Math.sin(t * 40 + d) * 40} ${540 + d * 330},${FRONT - 300}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.6 + 0.4 * Math.sin(t * 60)} />)}
        </Svg>
        {t < W.lines && <Fig who={CASSANDRA} name="CASSANDRA" x={540} y={FRONT + 60} s={0.95} pose={poseAt(t, [[W.seize, "raiseR"], [W.destroy, "cheer"]])} eyes="angry" mouth="grin" t={t} z={5} />}
        {t >= W.lines && (
          <>
            <Fig who={WADE} name="WADE" x={hands ? 250 : push ? (turn ? 400 : 300) : 240} y={FRONT + 40} s={0.95} pose={hands ? { la: 96, le: -4, ra: 96, re: -4 } : push ? (turn ? "pointL" : "block") : "think"} eyes={hands ? "closed" : "angry"} mouth={hands ? "teeth" : push && turn ? "open" : "flat"} t={t} z={6} squash={hands ? Math.sin(t * 50) * 0.04 : 0} />
            <Fig who={LOGAN} name="LOGAN" x={hands ? 830 : push ? (turn ? 780 : 680) : 840} y={FRONT + 40} s={0.95} flip pose={hands ? { la: 96, le: -4, ra: 96, re: -4 } : push ? (turn ? "block" : "pointL") : "cross"} eyes={hands ? "closed" : "angry"} mouth={hands ? "teeth" : push && !turn ? "open" : "flat"} t={t} z={6} squash={hands ? Math.sin(t * 50 + 1) * 0.04 : 0} />
          </>
        )}
        {hands && t < W.saved && <Glow x={540} y={FRONT - 200} r={520} color="255,240,200" k={0.5 + 0.5 * c01((t - W.hands) / 1.4)} />}
      </Stage>
      <FlashW t={t} at={W.saved - 0.15} len={0.7} k={1} />
      {push && (
        <Bubble t={t} at={W.argue} until={W.hands - 0.1} x={turn ? 330 : 760} y={640} tx={turn ? 360 : 730} ty={900} r={120}>
        <g transform="scale(0.943)">
          <text x={0} y={18} textAnchor="middle" fontFamily="Bebas Neue" fontSize={turn ? 64 : 52} fill={INK}>{turn ? "I'LL GO!" : "NO, ME!"}</text>
        </g>
      </Bubble>
      )}
      {tag(t, W.seize + 0.1, "CASSANDRA GRABS THE MACHINE", 540, 270, C.cass, "#fff", -3, 50, W.destroy)}
      {tag(t, W.destroy + 0.05, "TARGET: EVERY UNIVERSE 💥", 540, 270, "#E5333B", "#fff", 2, 54, W.lines)}
      {tag(t, W.lines + 0.1, "TO STOP IT: HOLD BOTH LINES ⚡", 540, 270, "#fff", INK, -2, 50, W.death)}
      {t < W.argue && stamp(t, W.death + 0.1, "= 100% DEAD ☠️", 540, 480, "#E5333B", -7, 100)}
      {tag(t, W.hands + 0.1, "…TOGETHER 🤝", 540, 270, "#FFD43B", INK, -3, 76, W.saved)}
      {tag(t, W.saved + 0.25, "EVERYONE: SAVED ✓", 540, 270, "#4AD86A", INK, 2, 70)}
      <Sfx at={at(W.seize + 0.1)} src={S("glitch")} vol={0.22} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={at(W.destroy + 0.3 + i * 0.45)} src={S("pop")} vol={0.22} />)}
      <Sfx at={at(W.lines + 0.1)} src={S("zap")} vol={0.2} />
      <Sfx at={at(W.death + 0.1)} src={S("tapedown")} vol={0.3} />
      {[0, 1, 2, 3].map((i) => <Sfx key={`a${i}`} at={at(W.argue + i * 0.9)} src={S(i % 2 ? "blip" : "tick")} vol={0.2} />)}
      <Sfx at={at(W.hands)} src={S("riser")} vol={0.22} />
      <Sfx at={at(W.saved - 0.15)} src={S("sparkle")} vol={0.3} />
    </AbsoluteFill>
  );
};

/* ── 19. Universe safe, Logan and Laura stay. Everyone at one dinner table: that's what Wade wanted ── */
export const HomeD: React.FC = () => {
  const { t, at } = useOD("home");
  const dinner = t >= W.table - 0.2;
  const SEATS: [Look, string | undefined, number][] = [[TEAM.LAURA, "LAURA", 190], [LOGAN, "LOGAN", 370], [WADE, "WADE", 560], [PETER, undefined, 740], [GUEST(1), undefined, 900]];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {!dinner ? (
        <Stage place="street" t={t} z={1.08}>
          <Svg>
            <Planet x={540} y={560} r={150} t={t} />
          </Svg>
          <Fig who={LOGAN} name="LOGAN" x={400} y={FRONT} s={1} pose={t > 156.9 ? "hips" : "cross"} eyes="normal" mouth="smile" t={t} tagK={pop(t, 156.9)} opacity={c01((t - 156.8) / 0.2)} />
          <Fig who={TEAM.LAURA} name="LAURA" x={680} y={FRONT} s={1} flip pose="wave" eyes="happy" mouth="smile" t={t} tagK={pop(t, 157.9)} opacity={c01((t - 157.8) / 0.2)} />
        </Stage>
      ) : (
        <Stage place="dining" t={t} z={1.04 + 0.05 * c01((t - W.table) / 5)}>
          {SEATS.map(([who, name, x], i) => <Fig key={i} who={who} name={name} x={x} y={FRONT - 50} s={0.95} pose={i === 2 && t > W.thisTable ? "cheer" : SIT} eyes="happy" mouth={i === 1 ? "smirk" : "grin"} t={t} seed={i} shadow={false} tagK={0.9} />)}
          <Svg z={10}>
            <Table x={540} y={FRONT + 60} w={960} />
            <Dog x={980} y={FRONT + 130} s={0.6} t={t} flip />
          </Svg>
          {t > W.vanessa2 - 0.1 && <Fig who={VANESSA} name="VANESSA" x={tw(t, [[W.vanessa2 - 0.1, -150], [W.vanessa2 + 0.8, 170]])} y={FRONT + 150} s={0.9} pose={t < W.vanessa2 + 0.8 ? walking(t, 1.4) : "wave"} eyes="happy" mouth="smile" t={t} z={12} />}
          {t > W.thisTable && <Glow x={540} y={FRONT - 200} r={620} color="255,220,150" k={0.5 * c01((t - W.thisTable) / 0.5)} />}
        </Stage>
      )}
      {tag(t, W.safe + 0.1, "WADE'S UNIVERSE: SAFE ✓", 540, 270, "#4AD86A", INK, -3, 58, W.table - 0.3)}
      {tag(t, 156.9, "LOGAN STAYS · LAURA TOO", 540, 780, "#fff", INK, 2, 52, W.table - 0.3)}
      {tag(t, W.table + 0.1, "ONE BIG DINNER TABLE 🍽️", 540, 270, "#fff", INK, -3, 58, W.wanted)}
      <Emo t={t} at={W.vanessa2 + 0.6} x={160} y={1100} e="💖" size={70} rise={80} />
      {t > W.wanted && t < W.thisTable && (
        <div style={{ position: "absolute", left: 540, top: 280, transform: `translate(-50%,-50%) scale(${pop(t, W.wanted + 0.1)}) rotate(-3deg)`, background: "#fff", border: `6px solid ${INK}`, borderRadius: 12, padding: "4px 26px 0", fontFamily: "Bebas Neue", fontSize: 60, color: INK, boxShadow: `6px 6px 0 ${INK}`, whiteSpace: "nowrap", zIndex: 50 }}>
          WADE WANTED: <span style={{ textDecoration: t > W.notAv ? "line-through" : "none", textDecorationColor: "#E5333B", textDecorationThickness: 8, color: t > W.notAv ? "#8A929E" : INK }}>THE AVENGERS</span>
        </div>
      )}
      {tag(t, W.thisTable + 0.05, "HE WANTED THIS TABLE ❤️", 540, 280, "#E5333B", "#fff", 2, 60)}
      <Sfx at={at(W.safe + 0.1)} src={S("ding")} vol={0.25} />
      <Sfx at={at(156.9)} src={S("plop")} vol={0.2} />
      <Sfx at={at(157.9)} src={S("pop")} vol={0.2} />
      <Sfx at={at(W.table)} src={S("swishsoft")} vol={0.2} />
      <Sfx at={at(W.notAv)} src={S("scratch")} vol={0.22} />
      <Sfx at={at(W.thisTable + 0.05)} src={S("sparkle")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 20. Post-credits: Johnny really did say all of it ── */
export const PostD: React.FC = () => {
  const { t, at } = useOD("post");
  const on = t >= W.said;
  return (
    <AbsoluteFill style={{ background: "#14121C", overflow: "hidden" }}>
      <Svg>
        <rect x={130} y={520} width={820} height={700} rx={36} fill="#3A3F52" {...ol} />
        <rect x={170} y={560} width={740} height={560} rx={20} fill={on ? "#E0A86A" : "#0B0A12"} {...ol} />
        <rect x={440} y={1220} width={200} height={50} fill="#3A3F52" {...ol} />
        {!on && Array.from({ length: 8 }, (_, i) => <rect key={i} x={170} y={580 + ((i * 70 + t * 240) % 520)} width={740} height={8} fill="#fff" opacity={0.12} />)}
      </Svg>
      {on && <Fig who={JOHNNY} name="JOHNNY" x={400} y={1110} s={1.3} pose={t % 0.5 < 0.25 ? "point" : "shrug"} eyes="angry" mouth={t % 0.3 < 0.15 ? "open" : "teeth"} t={t} shadow={false} />}
      <Bubble t={t} at={W.said + 0.3} x={700} y={760} tx={500} ty={900} r={130}>
        <g transform="scale(0.870)">
        <text x={0} y={18} textAnchor="middle" fontFamily="Bebas Neue" fontSize={62} fill="#E5333B">#$%@&amp;!!</text>
      </g>
      </Bubble>
      {tag(t, W.post + 0.1, "POST-CREDITS 🎬", 540, 340, "#FFD43B", INK, -3, 70)}
      {tag(t, W.said + 0.9, "HE REALLY SAID ALL OF IT 😳", 540, 1340, "#fff", INK, 2, 54)}
      <Sfx at={at(W.post + 0.1)} src={S("shutter")} vol={0.25} />
      <Sfx at={at(W.said)} src={S("glitch")} vol={0.2} />
      <Sfx at={at(W.said + 0.9)} src={S("boing")} vol={0.22} />
    </AbsoluteFill>
  );
};

/* ── 21. End card ── */
export const EndCardD: React.FC<{ platform: "instagram" | "youtube"; ctaAt: number }> = ({ platform, ctaAt }) => {
  const { t, at } = useOD("end");
  const T0 = W.cameo - 0.15;
  return (
    <AbsoluteFill style={{ background: "#181420", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`translate(540 820) rotate(${t * (i % 2 ? -12 : 15) + i * 30})`}>
            <circle r={180 + i * 110} fill="none" stroke={i % 2 ? "#243A44" : "#33285A"} strokeWidth={5} strokeDasharray={`${30 + i * 10} 18`} />
          </g>
        ))}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${pop(t, T0)})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 510, width: "100%", textAlign: "center", transform: `scale(${pop(t, T0 + 0.15)}) rotate(-3deg)` }}>
        <div style={{ ...big(92, "#fff", 8), lineHeight: 0.95 }}>
          DEADPOOL &amp; WOLVERINE
          <br />
          <span style={{ color: "#7AE0D8", fontSize: 120 }}>DONE ✓</span>
        </div>
      </div>
      {tag(t, W.cameo + 0.3, "FAVOURITE CAMEO? 🎟️", 540, 860, "#fff", INK, 3, 78)}
      <Svg>
        {[WADE, LOGAN, TEAM.LAURA, PETER, JOHNNY].map((h, i) => {
          const k = pop(t, W.cameo + 0.7 + i * 0.12);
          if (k <= 0) return null;
          return (
            <g key={i} transform={`translate(${180 + i * 180} 1100) scale(${k})`}>
              <HeadIcon who={h} s={0.9} t={t} eyes={i === 1 ? "angry" : "happy"} mouth={i === 1 ? "flat" : "smile"} />
            </g>
          );
        })}
      </Svg>
      <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 72, color: "#fff", opacity: c01((t - W.comment) / 0.3), letterSpacing: 2 }}>COMMENT BELOW ↓</div>
      <CtaButton at={ctaAt} ml="" y={1320} platform={platform} />
      <Sfx at={at(T0)} src={S("plop")} vol={0.35} />
      <Sfx at={at(W.cameo + 0.3)} src={S("paper")} vol={0.3} />
      {[0, 1, 2, 3, 4].map((i) => <Sfx key={i} at={at(W.cameo + 0.7 + i * 0.12)} src={S(["blip", "marimba", "tick", "plop", "blip"][i])} vol={0.2} />)}
      <Sfx at={ctaAt} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};
