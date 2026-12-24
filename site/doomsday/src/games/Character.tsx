import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { askFollow, FollowButtons, withName } from "../components/ui";
import { useStore } from "../store";
import { LINKS } from "../data";
import { BODY, CARD_H, CARD_W, cover, DISPLAY, drawFooter, fit, fontsReady, loadImage, rrect, saveCanvas, shareCanvas, wrap } from "./canvas";
import { buzz, StageShell } from "./Stage";

import { addAnswer, ASKED, pickQuestions, pickResult, QUESTIONS, WHO, type Answer, type Key, type Trait } from "./characterData";

export { pickResult };
export const CHARACTER_QUIZ = QUESTIONS;

async function drawCard(canvas: HTMLCanvasElement, key: Key, who = "") {
  const w = WHO[key];
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  await fontsReady();
  const img = await loadImage(w.img);
  ctx.fillStyle = "#040605";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  let g = ctx.createRadialGradient(540, 500, 80, 540, 700, 1100);
  g.addColorStop(0, "rgba(22,150,84,.55)");
  g.addColorStop(1, "rgba(4,6,5,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  ctx.textAlign = "center";
  ctx.fillStyle = "#2fd67d";
  ctx.font = `600 30px ${BODY}`;
  ctx.fillText("W H I C H   D O O M S D A Y   C H A R A C T E R   A R E   Y O U ?", 540, 130);

  // portrait
  const [px, py, pw, ph] = [110, 190, 860, 1010];
  ctx.save();
  rrect(ctx, px, py, pw, ph, 48);
  ctx.clip();
  cover(ctx, img, px, py, pw, ph, 0.5, w.fy);
  g = ctx.createLinearGradient(0, py + ph * 0.45, 0, py + ph);
  g.addColorStop(0, "rgba(4,6,5,0)");
  g.addColorStop(1, "rgba(4,6,5,.96)");
  ctx.fillStyle = g;
  ctx.fillRect(px, py, pw, ph);
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(47,214,125,.75)";
  rrect(ctx, px, py, pw, ph, 48);
  ctx.stroke();

  ctx.fillStyle = "#f4eee3";
  ctx.font = `600 34px ${BODY}`;
  ctx.fillText(who ? `${who.toUpperCase().split("").join(" ")}   I S` : "I  A M", 540, py + ph - 150);
  fit(ctx, w.name.toLowerCase(), 800, DISPLAY, 124, pw - 80);
  g = ctx.createLinearGradient(0, py + ph - 130, 0, py + ph - 20);
  g.addColorStop(0, "#d9ffe9");
  g.addColorStop(1, "#2fd67d");
  ctx.fillStyle = g;
  ctx.fillText(w.name.toLowerCase(), 540, py + ph - 44);

  ctx.fillStyle = "#f4eee3";
  ctx.font = `500 44px ${BODY}`;
  let y = wrap(ctx, w.line, 540, py + ph + 96, 880, 60, 3);

  // trait pills
  ctx.font = `700 30px ${BODY}`;
  const widths = w.traits.map((t) => ctx.measureText(t).width + 56);
  let x = 540 - (widths.reduce((a, b) => a + b, 0) + 20 * (w.traits.length - 1)) / 2;
  y += 14;
  w.traits.forEach((t, i) => {
    ctx.fillStyle = "rgba(47,214,125,.16)";
    rrect(ctx, x, y, widths[i], 64, 32);
    ctx.fill();
    ctx.strokeStyle = "rgba(47,214,125,.6)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#7dffb4";
    ctx.fillText(t, x + widths[i] / 2, y + 43);
    x += widths[i] + 20;
  });
  ctx.textAlign = "left";
  await drawFooter(ctx, LINKS.handle, 1710);
}

/** Nine questions picked from the pool for this play, then a card to save and share. */
export function Character({ onClose }: { onClose: () => void }) {
  const [at, setAt] = useState(0);
  const [qs, setQs] = useState(() => pickQuestions());
  const [tally, setTally] = useState<Partial<Record<Trait, number>>>({});
  const [who, setWho] = useState<Key | null>(null);
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [name] = useStore<string>("name", "");

  const choose = (answer: Answer) => {
    buzz(true);
    const t = addAnswer(tally, answer);
    setTally(t);
    if (at + 1 < qs.length) return setAt(at + 1);
    setWho(pickResult(t));
  };
  useEffect(() => {
    if (who && canvas.current) drawCard(canvas.current, who, name).then(() => setReady(true));
  }, [who, name]);
  // a new card was made: a moment later, ask for the follow and subscribe (needed for the giveaway)
  useEffect(() => {
    if (!who) return;
    const t = setTimeout(askFollow, 1500);
    return () => clearTimeout(t);
  }, [who]);
  // ask the name once, put it on the card, then share or save
  const out = async (how: "share" | "save") => {
    const n = await withName();
    await drawCard(canvas.current!, who!, n);
    if (how === "save") return saveCanvas(canvas.current!, file);
    shareCanvas(canvas.current!, file, `${n ? `${n} got` : "I got"} ${WHO[who!].name}! Which Doomsday character are you? ${location.origin}/games/character`);
  };
  const again = () => {
    setQs(pickQuestions());
    setAt(0);
    setTally({});
    setWho(null);
    setReady(false);
  };
  const file = who ? `doomsday-${who}.png` : "";

  return (
    <StageShell title="Which Doomsday character are you?" onClose={onClose}>
      {!who ? (
        <>
          <div className="dots">{qs.map((_, i) => <i key={i} className={i < at ? "ok" : i === at ? "now" : ""} />)}</div>
          <p className="eyebrow">Question {at + 1} of {ASKED}</p>
          <p className="g-q" key={at}>{qs[at].q}</p>
          <div className="opts" key={`o${at}`}>
            {qs[at].a.map((answer) => (
              <button key={answer[0]} className="opt rise" onClick={() => choose(answer)}>{answer[0]}</button>
            ))}
          </div>
        </>
      ) : (
        <div className="card-out">
          <p className="eyebrow center">You are</p>
          <h3 className="rank center">{WHO[who].name}</h3>
          <canvas ref={canvas} className={`card-canvas ${ready ? "on" : ""}`} />
          <div className="result-actions">
            <button className="btn primary" disabled={!ready} onClick={() => out("share")}>
              <Icon name="share" size={18} /> Share
            </button>
            <button className="btn ghost" disabled={!ready} onClick={() => out("save")}>Save image</button>
          </div>
          <button className="btn ghost block small" onClick={again}><Icon name="replay" size={16} /> Take it again</button>
          <div className="result-follow" style={{ marginTop: 18 }}>
            <p>Post it to your story and tag {LINKS.handle}.</p>
            <FollowButtons compact />
          </div>
        </div>
      )}
    </StageShell>
  );
}
