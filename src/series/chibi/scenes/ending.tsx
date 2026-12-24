import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { CtaButton } from "../../../overlay/Overlays";
import { Actor } from "../Actor";
import { type CastId } from "../cast";
import { Bubble, IconArt } from "../fx";
import { Beam, cubeHeld, PurpleTease, Svg } from "../props";
import { INK, type Mouth } from "../Puppet";
import { smooth, snap } from "../rig";
import { Cam, GY, PaintSky, ShawarmaShop, Space } from "../sets";
import { HeadIcon } from "./opening";
import { c01, FlashW, FRONT, S, Sfx, useT } from "./common";

/* ── 11. Shawarma (5.0 s): silent chewing ── */
export const SHAWARMA_SEC = 5.0;
export const ShawarmaScene: React.FC = () => {
  const t = useT();
  const seats: { who: CastId; x: number; s: number }[] = [
    { who: "thor", x: 120, s: 0.95 },
    { who: "cap", x: 300, s: 0.92 },
    { who: "tony", x: 470, s: 0.92 },
    { who: "banner", x: 640, s: 0.92 },
    { who: "widow", x: 805, s: 0.9 },
    { who: "hawkeye", x: 965, s: 0.9 },
  ];
  const TY = GY - 60; // table top
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam z={1.08 + 0.05 * smooth(t / SHAWARMA_SEC)} oy={1250}>
        <ShawarmaShop t={t} />
        {seats.map((p, i) => {
          const chew = Math.floor(t * 4 + i * 1.3) % 2 === 0;
          const mouth: Mouth = p.who === "thor" && t > 2.0 && t < 2.6 ? "open" : chew ? "flat" : "o";
          return (
            <Actor key={p.who} who={p.who} x={p.x} y={TY + 40} s={p.s} pose={{ la: 36, le: -120, ra: 36, re: -120 }} eyes={p.who === "hawkeye" && t > 3.4 ? "closed" : p.who === "tony" && t > 2.9 ? "happy" : "normal"} mouth={mouth} gaze={(540 - p.x) / 900} t={t} seed={i} shadow={false} />
          );
        })}
        <Svg>
          <rect x={-20} y={TY} width={1120} height={60} rx={10} fill="#8E5A34" stroke={INK} strokeWidth={6} />
          <rect x={-20} y={TY + 60} width={1120} height={800} fill="#6E4428" stroke={INK} strokeWidth={6} />
          {seats.map((p, i) => (
            <g key={i}>
              <ellipse cx={p.x} cy={TY + 10} rx={70} ry={18} fill="#F4F1EA" stroke={INK} strokeWidth={4} />
              <g transform={`translate(${p.x} ${TY - 18}) rotate(80) scale(0.7)`}>
                <IconArt icon="shawarma" />
              </g>
            </g>
          ))}
        </Svg>
        <Bubble t={t} at={1.0} until={2.0} x={300} y={TY - 520} tx={300} ty={TY - 320} icon="dots" r={56} />
        <Bubble t={t} at={2.1} until={3.0} x={170} y={TY - 560} tx={140} ty={TY - 340} icon="!" r={56} />
        <Bubble t={t} at={2.9} x={500} y={TY - 560} tx={470} ty={TY - 330} icon="heart" r={60} />
        <Bubble t={t} at={3.4} x={990} y={TY - 540} tx={965} ty={TY - 330} icon="zzz" r={60} thought />
      </Cam>
      {[0.3, 0.9, 1.5, 2.2, 3.0, 3.7, 4.3].map((a, i) => (
        <Sfx key={i} at={a} src={S("knock")} vol={0.12} />
      ))}
      <Sfx at={2.05} src={S("bloop")} vol={0.3} />
      <Sfx at={2.9} src={S("ding")} vol={0.25} />
    </AbsoluteFill>
  );
};

/* ── 12. Thor takes Loki + the cube home; the purple tease (5.5 s) ── */
export const ASGARD_SEC = 5.5;
export const AsgardScene: React.FC = () => {
  const t = useT();
  const BEAM = 0.8, GONE = 1.9, TEASE = 2.4;
  if (t < TEASE) {
    const up = c01((t - 1.1) / (GONE - 1.1));
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Cam z={1.12} oy={1300}>
          <PaintSky top="#6FB7E8" mid="#BFE3F7" low="#E9F5D9" t={t} seed={9} />
          <Svg>
            <rect x={0} y={GY - 40} width={1080} height={1000} fill="#7FBF6A" />
            <line x1={0} y1={GY - 40} x2={1080} y2={GY - 40} stroke={INK} strokeWidth={5} />
            {[120, 960].map((x, i) => (
              <g key={i}>
                <rect x={x - 14} y={GY - 260} width={28} height={230} fill="#6B4A2A" stroke={INK} strokeWidth={4} />
                <circle cx={x} cy={GY - 300} r={110} fill="#4F9A50" stroke={INK} strokeWidth={5} />
              </g>
            ))}
            <Beam x1={540} y1={-100} x2={540} y2={FRONT} w={180} rgb="160,230,255" k={t > BEAM ? Math.min(1, (t - BEAM) / 0.2) * (1 - c01((t - GONE - 0.1) / 0.3)) : 0} />
          </Svg>
          <Actor who="cap" x={150} y={FRONT + 40} s={1.0} pose={t > GONE ? "wave" : "stand"} eyes="happy" mouth="smile" gaze={0.6} t={t} seed={1} holdR={undefined} />
          <Actor who="tony" x={930} y={FRONT + 40} s={1.0} pose={t > GONE ? "wave" : "hips"} eyes="smug" mouth="smirk" gaze={-0.6} t={t} seed={2} />
          <Actor who="thor" x={450} y={FRONT - up * up * 1500} s={1.2} pose="stand" eyes="happy" mouth="smile" gaze={0.3} t={t} seed={3} holdR={cubeHeld} opacity={1 - up * 0.6} />
          <Actor who="loki" x={650} y={FRONT - up * up * 1500} s={1.15} pose="cross" eyes="sad" mouth="flat" gaze={-0.3} t={t} seed={4} opacity={1 - up * 0.6} />
          <Svg>
            <rect x={650 - 30} y={FRONT - up * up * 1500 - 202} width={60} height={28} rx={8} fill="#6B6F7A" stroke={INK} strokeWidth={4} opacity={1 - up * 0.6} />
          </Svg>
        </Cam>
        <Sfx at={BEAM} src={S("magic")} vol={0.45} />
        <Sfx at={1.1} src={S("zipup")} vol={0.4} />
        <Sfx at={GONE + 0.1} src={S("bloop")} vol={0.25} />
      </AbsoluteFill>
    );
  }
  const lt = t - TEASE;
  const turnP = c01((lt - 0.7) / 0.5);
  const sx = Math.abs(Math.cos(turnP * Math.PI)) * 1 + 0.02;
  const showFace = turnP > 0.5 ? 1 : 0;
  const grin = c01((lt - 1.4) / 0.6);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${1 + lt * 0.03})` }}>
        <Space t={t * 3} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 60%, rgba(140,80,220,${0.3 + 0.1 * Math.sin(lt * 4)}), rgba(0,0,0,0) 60%)` }} />
      <Svg>
        <g transform={`translate(540 0) scale(${sx} 1) translate(-540 0)`}>
          <PurpleTease x={540 + Math.sin(lt * 1.3) * 10} y={1020 + (1 - smooth(c01(lt / 0.8))) * 80 - lt * 14} s={1.5 + lt * 0.06} turn={showFace} grin={grin} />
        </g>
      </Svg>
      <FlashW t={t} at={TEASE} k={0.3} color="140,80,220" len={0.5} />
      <Sfx at={TEASE + 0.1} src={S("rumble")} vol={0.35} />
      <Sfx at={TEASE + 1.4} src={S("sting")} vol={0.45} />
    </AbsoluteFill>
  );
};

/* ── 13. End card: comment prompt + follow / subscribe (5.0 s) ── */
export const END_SEC = 5.0;
export const EndCard: React.FC<{ platform: "instagram" | "youtube"; ctaAt?: number }> = ({ platform, ctaAt = 2.0 }) => {
  const t = useT();
  const heads: CastId[] = ["loki", "thor", "hulk"];
  return (
    <AbsoluteFill style={{ background: "#F7C21B", overflow: "hidden" }}>
      <Svg>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d="M540,820 L1600,780 L1600,860 Z" fill="#FFD84D" transform={`rotate(${i * 20 + t * 10} 540 820)`} />
        ))}
      </Svg>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 540 - 110, top: 250, width: 220, height: 220, borderRadius: "50%", border: `7px solid ${INK}`, transform: `scale(${snap(c01(t / 0.4))})`, objectFit: "cover", background: "#fff" }} />
      <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", transform: `scale(${snap(c01((t - 0.25) / 0.35))}) rotate(-3deg)` }}>
        <div style={{ fontFamily: "Bebas Neue", fontSize: 150, lineHeight: 0.95, color: "#fff", WebkitTextStroke: `9px ${INK}`, paintOrder: "stroke", textShadow: `10px 10px 0 ${INK}` }}>
          WHICH MOVIE
          <br />
          NEXT?
        </div>
      </div>
      <Bubble t={t} at={0.9} x={300} y={1010} tx={260} ty={1110} r={84} icon="?" />
      <Bubble t={t} at={1.1} x={540} y={980} tx={540} ty={1110} r={84}>
        <HeadIcon who="thor" s={0.6} t={t} eyes="happy" mouth="grin" />
      </Bubble>
      <Bubble t={t} at={1.3} x={780} y={1010} tx={820} ty={1110} r={84}>
        <HeadIcon who={heads[0]} s={0.6} t={t} eyes="smug" mouth="smirk" />
      </Bubble>
      <div style={{ position: "absolute", top: 1150, width: "100%", textAlign: "center", fontFamily: "Bebas Neue", fontSize: 72, color: INK, opacity: c01((t - 1.5) / 0.3), letterSpacing: 2 }}>COMMENT BELOW ↓</div>
      <CtaButton at={ctaAt} ml="" y={1290} platform={platform} />
      <Sfx at={0.0} src={S("popin")} vol={0.4} />
      <Sfx at={0.25} src={S("punch")} vol={0.4} />
      <Sfx at={0.9} src={S("pop")} vol={0.3} />
      <Sfx at={1.1} src={S("bloop")} vol={0.3} />
      <Sfx at={1.3} src={S("pop")} vol={0.3} />
      <Sfx at={ctaAt} src={S("ding")} vol={0.35} />
    </AbsoluteFill>
  );
};

