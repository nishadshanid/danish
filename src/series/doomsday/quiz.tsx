import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import "../../fonts";
import { SteelTitle } from "./kit";
import { DD, ddFonts, RGB, STEEL_TEXT } from "./tokens";

/* MCU trivia — Instagram Story stills (4 Dec 2026). Options are NOT printed: the user adds Instagram's Quiz sticker,
   so each question card leaves an empty bracketed zone for it. Story UI keeps out of y < 250 and y > 1570.
   Render: npx remotion still DdQuizStory out/stories/mcu-quiz/<name>.png --props='{"kind":"question","n":1,...}' */

const AT = -10; // kit parts animate in from `at`; a still is frame 0

export type QuizIcon = "axe" | "scepter" | "reactor" | "cube" | "mask";
export type QuizAnswer = { q: string; a: string };
export type DdQuizProps = { kind: "intro" | "question" | "thanks" | "answers" | "ask"; n?: number; total?: number; question?: string; icon?: QuizIcon; bg?: string; bgY?: number; tag?: string; answers?: QuizAnswer[]; title?: string; footer?: string };
type Bg = { bg?: string; bgY?: number };

const G = DD.glow;
const glow = (r = 16, a = 0.8) => `drop-shadow(0 0 ${r}px rgba(${RGB.glow},${a}))`;

/** green L-brackets round a box */
const Brackets: React.FC<{ x: number; y: number; w: number; h: number; len?: number }> = ({ x, y, w, h, len = 60 }) => {
  const st: React.CSSProperties = { position: "absolute", width: len, height: len, borderColor: G, borderStyle: "solid", filter: glow(10, 0.7) };
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: `linear-gradient(180deg, rgba(${RGB.green},0.10), rgba(${RGB.moss},0.22))`, border: `2px dashed rgba(${RGB.glow},0.3)` }} />
      <div style={{ ...st, left: -8, top: -8, borderWidth: "6px 0 0 6px", borderTopLeftRadius: 14 }} />
      <div style={{ ...st, right: -8, top: -8, borderWidth: "6px 6px 0 0", borderTopRightRadius: 14 }} />
      <div style={{ ...st, left: -8, bottom: -8, borderWidth: "0 0 6px 6px", borderBottomLeftRadius: 14 }} />
      <div style={{ ...st, right: -8, bottom: -8, borderWidth: "0 6px 6px 0", borderBottomRightRadius: 14 }} />
    </div>
  );
};

const steelBlock: React.CSSProperties = { fontFamily: ddFonts.display, backgroundImage: STEEL_TEXT, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", textAlign: "center" };
const Under: React.FC<{ y: number; size?: number; children: React.ReactNode; color?: string; spacing?: string }> = ({ y, size = 40, children, color = DD.white, spacing = "0.04em" }) => (
  <div style={{ position: "absolute", top: y, left: 0, width: 1080, textAlign: "center", fontFamily: ddFonts.latin, fontSize: size, color, letterSpacing: spacing, textShadow: "0 2px 12px rgba(0,0,0,0.85)" }}>{children}</div>
);

const Pips: React.FC<{ n: number; total: number; y: number }> = ({ n, total, y }) => (
  <div style={{ position: "absolute", top: y, left: 0, width: 1080, display: "flex", justifyContent: "center", gap: 18 }}>
    {new Array(total).fill(0).map((_, i) => (
      <div key={i} style={{ width: i + 1 === n ? 92 : 46, height: 12, borderRadius: 6, background: i + 1 <= n ? G : `rgba(${RGB.steel},0.25)`, boxShadow: i + 1 === n ? `0 0 18px rgba(${RGB.glow},0.9)` : undefined, opacity: i + 1 < n ? 0.55 : 1 }} />
    ))}
  </div>
);

/** the official Doom still behind everything, graded green and faded to black where text and the sticker sit */
const DoomPhoto: React.FC<{ src: string; dark: [number, number]; k?: number; y?: number }> = ({ src, dark, k = 1, y = 0 }) => (
  <>
    <Img src={staticFile(src)} style={{ position: "absolute", left: 0, top: y, width: 1080, height: 1920, objectFit: "cover", filter: `saturate(0.9) brightness(${0.85 * k})` }} />
    <AbsoluteFill style={{ background: `rgba(${RGB.green},0.12)`, mixBlendMode: "color" }} />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(2,4,3,0.55) 0px, rgba(2,4,3,0) 330px, rgba(2,4,3,0) ${dark[0]}px, rgba(2,4,3,0.93) ${dark[1]}px, rgba(2,4,3,0.97) 1920px)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 30%, transparent 40%, rgba(0,0,0,0.6) 100%)" }} />
  </>
);

/** the channel logo (cream type on black): screen-blended so the black drops out */
export const Logo: React.FC<{ y: number; w: number; plate?: boolean }> = ({ y, w, plate = true }) => (
  <>
    {plate && <div style={{ position: "absolute", left: 540 - w / 2 - 18, top: y - 14, width: w + 36, height: w * 0.4975 + 28, borderRadius: 22, background: "rgba(3,4,3,0.88)", border: `2px solid rgba(${RGB.glow},0.55)`, boxShadow: `0 0 34px rgba(${RGB.glow},0.35), 0 10px 30px rgba(0,0,0,0.7)` }} />}
    <Img src={staticFile("doomsday/quiz/logo-new.png")} style={{ position: "absolute", left: 540 - w / 2, top: y, width: w, mixBlendMode: "screen" }} />
  </>
);

const Intro: React.FC<{ total: number; tag?: string } & Bg> = ({ total, tag, bg, bgY }) => (
  <>
    <DoomPhoto src={bg ?? "doomsday/quiz/doom-mask.jpg"} dark={[700, 1150]} k={0.95} y={bgY ?? -60} />
    <Embers />
    <Logo y={250} w={300} />
    <SteelTitle text="MCU" y={1010} size={250} at={AT} slam={false} tone="green" tracking={0.08} />
    <SteelTitle text="TRIVIA TIME" y={1240} size={150} at={AT} slam={false} />
    <div style={{ position: "absolute", top: 1415, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "14px 44px 8px", border: `3px solid ${G}`, background: `rgba(${RGB.green},0.25)`, boxShadow: `0 0 34px rgba(${RGB.glow},0.5)`, fontFamily: ddFonts.display, fontSize: 60, letterSpacing: "0.14em", color: "#EFFFF5" }}>
        {tag ?? `${total} QUESTIONS · DOOMSDAY EDITION`}
      </div>
    </div>
    <Under y={1525} size={40}>How many can you get right?</Under>
  </>
);

/** rising green embers over the photo */
const Embers: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {new Array(40).fill(0).map((_, i) => {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 12345.678) % 1;
      const r = 1.5 + ((i * 7) % 5) * 0.6;
      return (
        <g key={i}>
          <circle cx={Math.abs(x) * 1080} cy={Math.abs(y) * 1920} r={r * 4} fill={`rgba(${RGB.glow},0.08)`} />
          <circle cx={Math.abs(x) * 1080} cy={Math.abs(y) * 1920} r={r} fill={`rgba(${RGB.glow},${0.35 + (i % 4) * 0.15})`} />
        </g>
      );
    })}
  </svg>
);

const Question: React.FC<{ n: number; total: number; question: string } & Bg> = ({ n, total, question, bg, bgY }) => {
  const long = question.length > 44;
  return (
    <>
      <DoomPhoto src={bg ?? "doomsday/quiz/doom-hall.jpg"} dark={[580, 800]} y={bgY ?? 10} />
      <Embers />
      <Logo y={250} w={250} />
      <div style={{ position: "absolute", top: 640, left: 0, width: 1080, textAlign: "center", fontFamily: ddFonts.display, fontSize: 54, letterSpacing: "0.22em", color: G, textShadow: `0 0 24px rgba(${RGB.glow},0.8), 0 3px 0 rgba(0,0,0,0.8)` }}>
        QUESTION {n} / {total}
      </div>
      <Pips n={n} total={total} y={712} />
      <div style={{ position: "absolute", top: 745, left: 70, width: 940, height: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ ...steelBlock, fontSize: long ? 76 : 88, lineHeight: 1.02, letterSpacing: "0.02em", filter: `drop-shadow(0 5px 0 rgba(0,0,0,0.7)) drop-shadow(0 0 26px rgba(${RGB.glow},0.35))` }}>{question}</div>
      </div>
      {/* the Quiz sticker (4 tappable options) goes here */}
      <Brackets x={70} y={975} w={940} h={590} len={70} />
      <div style={{ position: "absolute", top: 975 + 270, left: 0, width: 1080, textAlign: "center", fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.3em", color: `rgba(${RGB.glow},0.3)` }}>
        TAP YOUR ANSWER
      </div>
    </>
  );
};

const Thanks: React.FC<Bg> = ({ bg, bgY }) => (
  <>
    <DoomPhoto src={bg ?? "doomsday/quiz/doom-mask.jpg"} dark={[600, 1000]} k={0.9} y={bgY ?? -120} />
    <Embers />
    <Logo y={618} w={500} />
    <SteelTitle text="THANK YOU" y={940} size={210} at={AT} slam={false} />
    <SteelTitle text="FOR PLAYING" y={1130} size={120} at={AT} slam={false} color={G} tracking={0.12} />
    <Under y={1290} size={42}>How many did you get right?</Under>
    <Under y={1350} size={42}>
      Reply with your score <span style={{ color: G, fontWeight: 700 }}>/ 5</span>
    </Under>
    <div style={{ position: "absolute", top: 1450, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "12px 38px 6px", border: `3px solid ${G}`, background: `rgba(${RGB.green},0.22)`, fontFamily: ddFonts.display, fontSize: 46, letterSpacing: "0.14em", color: "#EFFFF5", boxShadow: `0 0 26px rgba(${RGB.glow},0.45)` }}>
        FOLLOW FOR THE DOOMSDAY COUNTDOWN
      </div>
    </div>
  </>
);

/** the day-after answer reveal: every question of a round with its correct answer, on one Story */
const Answers: React.FC<{ answers: QuizAnswer[]; title: string; footer?: string } & Bg> = ({ answers, title, footer, bg, bgY }) => (
  <>
    <DoomPhoto src={bg ?? "doomsday/quiz/doom-mask.jpg"} dark={[380, 620]} k={1} y={bgY ?? 0} />
    <Embers />
    <Logo y={1590} w={190} />
    <SteelTitle text={title} y={490} size={96} at={AT} slam={false} />
    <SteelTitle text="ANSWERS" y={575} size={64} at={AT} slam={false} color={G} tracking={0.3} />
    {answers.map((x, i) => {
      const top = 640 + i * 164;
      return (
        <div key={i} style={{ position: "absolute", left: 70, top, width: 940, height: 148, borderRadius: 22, background: `linear-gradient(90deg, rgba(${RGB.green},0.20), rgba(${RGB.moss},0.10))`, border: `2px solid rgba(${RGB.glow},0.35)`, boxShadow: "0 8px 24px rgba(0,0,0,0.6)", display: "flex", alignItems: "center" }}>
          <div style={{ width: 96, alignSelf: "stretch", display: "flex", alignItems: "center", justifyContent: "center", borderRight: `2px solid rgba(${RGB.glow},0.3)`, fontFamily: ddFonts.display, fontSize: 56, color: G, textShadow: `0 0 18px rgba(${RGB.glow},0.7)` }}>{i + 1}</div>
          <div style={{ flex: 1, padding: "0 26px" }}>
            <div style={{ fontFamily: ddFonts.latin, fontSize: 29, lineHeight: 1.18, color: "rgba(235,245,238,0.88)" }}>{x.q}</div>
            <div style={{ marginTop: 8, fontFamily: ddFonts.display, fontSize: 52, lineHeight: 1, letterSpacing: "0.04em", color: "#EFFFF5", textShadow: `0 0 20px rgba(${RGB.glow},0.6)` }}>
              <span style={{ color: G, marginRight: 14 }}>✔</span>{x.a}
            </div>
          </div>
        </div>
      );
    })}
    {footer && (
      <div style={{ position: "absolute", top: 1470, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "12px 38px 6px", border: `3px solid ${G}`, background: `rgba(${RGB.green},0.22)`, fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.12em", color: "#EFFFF5", boxShadow: `0 0 26px rgba(${RGB.glow},0.45)` }}>{footer}</div>
      </div>
    )}
  </>
);

/** "Ask me a question" call-out (14 Dec 2026): viewers send Doomsday doubts through IG's Questions sticker, which the
    user drops into the bracketed space; the next video answers them. Logo sits low so Doom's face reads up top. */
const Ask: React.FC<{ tag?: string } & Bg> = ({ tag, bg, bgY }) => (
  <>
    <DoomPhoto src={bg ?? "doomsday/quiz/doom-poster.jpg"} dark={[640, 900]} k={1} y={bgY ?? 0} />
    <Embers />
    <SteelTitle text="GOT A" y={640} size={96} at={AT} slam={false} tracking={0.12} />
    <SteelTitle text="DOOMSDAY" y={730} size={200} at={AT} slam={false} color={G} tracking={0.04} />
    <SteelTitle text="DOUBT?" y={915} size={140} at={AT} slam={false} tracking={0.06} />
    <Under y={1065} size={40}>Ask me anything about Avengers: Doomsday</Under>
    {/* the Questions sticker goes here */}
    <Brackets x={110} y={1135} w={860} h={270} len={56} />
    <div style={{ position: "absolute", top: 1135 + 112, left: 0, width: 1080, textAlign: "center", fontFamily: ddFonts.display, fontSize: 42, letterSpacing: "0.3em", color: `rgba(${RGB.glow},0.3)` }}>YOUR QUESTION HERE</div>
    <div style={{ position: "absolute", top: 1440, left: 0, width: 1080, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "12px 34px 6px", border: `3px solid ${G}`, background: `rgba(${RGB.green},0.25)`, boxShadow: `0 0 30px rgba(${RGB.glow},0.5)`, fontFamily: ddFonts.display, fontSize: 44, letterSpacing: "0.1em", color: "#EFFFF5" }}>
        {tag ?? "YOUR QUESTIONS · ANSWERED IN OUR NEXT VIDEO"}
      </div>
    </div>
    <Under y={1525} size={34} color="rgba(235,245,238,0.75)" spacing="0.08em">Avengers: Doomsday · in cinemas 17 Dec</Under>
    <Logo y={1600} w={180} />
  </>
);

export const DdQuizStory: React.FC<DdQuizProps> = ({ kind, n = 1, total = 5, question = "", bg, bgY, tag, answers = [], title = "", footer }) => (
  <AbsoluteFill style={{ background: DD.void, overflow: "hidden" }}>
    {kind === "ask" ? <Ask tag={tag} bg={bg} bgY={bgY} /> : kind === "answers" ? <Answers answers={answers} title={title} footer={footer} bg={bg} bgY={bgY} /> : kind === "intro" ? <Intro total={total} tag={tag} bg={bg} bgY={bgY} /> : kind === "thanks" ? <Thanks bg={bg} bgY={bgY} /> : <Question n={n} total={total} question={question} bg={bg} bgY={bgY} />}
  </AbsoluteFill>
);
