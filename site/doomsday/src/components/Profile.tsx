import { useEffect, useRef, useState } from "react";
import { LINKS } from "../data";
import { claimsOpen, CLAIMS_CLOSE, clock, dayWord, DRAW_AT, DRAW_ON } from "../offers";
import { BODY, CARD_H, CARD_W, DISPLAY, drawFooter, fit, fontsReady, loadImage, rrect, saveCanvas, shareCanvas } from "../games/canvas";
import { dailyState } from "../games/pool";
import { StageShell } from "../games/Stage";
import { Link } from "../router";
import { useStore } from "../store";
import { fmt, LEVELS, levelOf, useXp } from "../xp";
import { Icon } from "./Icon";
import { claimCode, claimOpen, claimUrl, sendClaim } from "../claim";
import { FollowButtons, toast, withName } from "./ui";

/** The visitor's level and XP, with a bar to the next TVA card. Shown on Home and the Games page. */
export function XpBar() {
  const { xp, level } = useXp();
  const [name] = useStore<string>("name", "");
  return (
    <Link to="/games/xp" className="xp-bar">
      <div className="xp-badge"><b>{level.index + 1}</b><span>level</span></div>
      <div className="xp-text">
        <p className="eyebrow">{name ? `${name} · ` : ""}Your TVA rank</p>
        <h3>{level.name} <small>{fmt(xp)} XP</small></h3>
        <div className="bar"><i style={{ width: `${Math.max(2, level.progress * 100)}%` }} /></div>
        <p className="muted">{level.next ? `${fmt(level.toGo)} XP to ${level.next.name}, which unlocks the ${level.next.card}.${claimsOpen() ? ` Reach Timekeeper before ${dayWord(CLAIMS_CLOSE)}, ${clock(CLAIMS_CLOSE)} to enter the lucky draw for a Doomsday ticket.` : ""}` : claimsOpen() ? `Top rank. Every TVA card is unlocked. Tap to enter the lucky draw for a Doomsday ticket. Claims close ${dayWord(CLAIMS_CLOSE)} at ${clock(CLAIMS_CLOSE)}.` : "Top rank. Every TVA card is unlocked."}</p>
      </div>
      <span className="daily-go"><Icon name="share" size={20} /></span>
    </Link>
  );
}

export type Ok = { ig: boolean; yt: boolean };
export const NOT_OK: Ok = { ig: false, yt: false }; // one shared fallback for "claimOk"

/** Only for the top rank: the claim code, and a one-field form that sends the claim. The code itself cannot be edited. */
export function Claim() {
  const { level } = useXp();
  const [name] = useStore<string>("name", "");
  const [sent] = useStore<{ code: string; handle: string } | null>("claimed", null);
  const [handle, setHandle] = useState("");
  const [busy, setBusy] = useState(false);
  if (level.next) return null;
  // once "Send my claim" is tapped, the claim keeps that name: changing the name later does not make a new code
  const [locked, setLocked] = useStore<string>("claimName", "");
  const [lockedCode, setLockedCode] = useStore<string>("claimCode", "");
  // the site cannot see a real follow or subscribe, so it asks the player to confirm both before the claim goes out
  const [ok, setOk] = useStore<Ok>("claimOk", NOT_OK);
  const both = ok.ig && ok.yt;
  const ticks = (
    <div className="claim-ticks">
      <label><input type="checkbox" checked={ok.ig} onChange={(e) => setOk({ ...ok, ig: e.target.checked })} /><span>I follow {LINKS.handle} on Instagram</span></label>
      <label><input type="checkbox" checked={ok.yt} onChange={(e) => setOk({ ...ok, yt: e.target.checked })} /><span>I subscribed on YouTube</span></label>
      {!both && <p className="muted">Tick both to send your claim.</p>}
    </div>
  );
  const who = locked || name;
  const code = (locked && lockedCode) || (who.trim() ? claimCode(who) : "");
  const lock = () => {
    setLocked(who);
    setLockedCode(code);
  };
  const done = !!sent && sent.code === code;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const h = handle.trim().replace(/^@+/, "");
    if (!/^[A-Za-z0-9._]{2,30}$/.test(h)) return toast("Type your Instagram handle, like danishofalltrades");
    setBusy(true);
    try {
      await sendClaim(who, "@" + h);
      lock();
      toast("Claim sent. Good luck!");
    } catch {
      toast("Could not send. Check your internet and try again.");
    }
    setBusy(false);
  };
  if (!claimsOpen())
    return (
      <div className="claim">
        <p className="eyebrow">Timekeeper reached</p>
        <h3>Claims are closed</h3>
        {done ? (
          <p className="claim-done"><Icon name="check" size={16} /> You're in the draw as <b>{who}</b> ({sent!.handle}).</p>
        ) : (
          <p className="muted">The lucky-draw claims closed {dayWord(CLAIMS_CLOSE)} at {clock(CLAIMS_CLOSE)}.</p>
        )}
        <p className="muted">{Date.now() < DRAW_AT ? `The two winners are picked live on ${DRAW_ON}, ${dayWord(DRAW_AT)} at ${clock(DRAW_AT)}.` : `The two winners were picked live on ${DRAW_ON}.`} All the games stay open.</p>
        <a className="btn primary block" href={LINKS.instagram} target="_blank" rel="noopener">Watch on Instagram</a>
      </div>
    );
  return (
    <div className="claim">
      <p className="eyebrow">Timekeeper reached</p>
      <h3>{done ? "Claim sent" : "Claim your win"}</h3>
      {!code ? (
        <button className="btn primary block" onClick={() => withName(true)}>Add your name to get your code</button>
      ) : (
        <>
          <p className="muted"><b>Two Timekeepers, picked by lucky draw, win a ticket to Avengers: Doomsday.</b> Claims close {dayWord(CLAIMS_CLOSE)} at {clock(CLAIMS_CLOSE)}.</p>
          <div className="claim-code" aria-label="Your claim code">{code}</div>
          <p className="muted"><b>To be eligible, follow on Instagram and subscribe on YouTube.</b> We check both before giving the tickets.</p>
          <FollowButtons compact />
          {done ? (
            <p className="claim-done"><Icon name="check" size={16} /> You're in the draw as <b>{who}</b> ({sent!.handle}). Winners are contacted on Instagram.</p>
          ) : claimOpen() ? (
            <form onSubmit={submit} className="claim-form">
              <label className="field">
                <span>Your Instagram handle, so we can reach you</span>
                <input type="text" value={handle} maxLength={31} placeholder="@yourhandle" autoCapitalize="none" autoCorrect="off" onChange={(e) => setHandle(e.target.value)} />
              </label>
              {ticks}
              <button type="submit" className="btn primary block" disabled={busy || !both}>{busy ? "Sending…" : `Send my claim as ${who}`}</button>
            </form>
          ) : claimUrl(name) ? (
            <>
              {ticks}
              <a className={`btn primary block ${both ? "" : "off"}`} aria-disabled={!both} href={both ? claimUrl(who, code) : undefined} target="_blank" rel="noopener" onClick={both ? lock : undefined}>{locked ? "Open my claim form again" : `Send my claim as ${who}`}</a>
              <p className="muted">{locked ? `Your claim is locked to the name ${who}. One entry per person.` : "One entry per person. After you tap this, the name on your claim cannot be changed."}</p>
            </>
          ) : (
            <p className="muted">The claim form opens soon. Keep this code, and post your gold card and tag {LINKS.handle}.</p>
          )}
          {!done && !locked && <button className="btn ghost block small" onClick={() => withName(true)}>Change name (the code changes too)</button>}
        </>
      )}
    </div>
  );
}

async function drawXp(canvas: HTMLCanvasElement, name: string, xp: number, played: number) {
  const level = levelOf(xp);
  const d = dailyState();
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  await fontsReady();
  ctx.fillStyle = "#040605";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  try {
    const art = await loadImage("/art/doom-stand.webp");
    const s = Math.max(CARD_W / art.width, 1200 / art.height);
    ctx.globalAlpha = 0.5;
    ctx.drawImage(art, (CARD_W - art.width * s) / 2, 0, art.width * s, art.height * s);
    ctx.globalAlpha = 1;
  } catch {
    /* plain background */
  }
  let g = ctx.createLinearGradient(0, 300, 0, 1250);
  g.addColorStop(0, "rgba(4,6,5,.25)");
  g.addColorStop(1, "#040605");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CARD_W, 1300);

  ctx.textAlign = "center";
  ctx.fillStyle = "#2fd67d";
  ctx.font = `600 30px ${BODY}`;
  ctx.fillText("D O O M S D A Y   C O U N T D O W N", 540, 150);
  ctx.fillStyle = "#f4eee3";
  fit(ctx, (name || "My rank").toUpperCase(), 800, DISPLAY, 96, 920);
  ctx.fillText((name || "My rank").toUpperCase(), 540, 760);
  ctx.font = `600 34px ${BODY}`;
  ctx.fillText(name ? "I S   A" : "I  A M   A", 540, 830);
  g = ctx.createLinearGradient(0, 860, 0, 1000);
  g.addColorStop(0, "#d9ffe9");
  g.addColorStop(1, "#2fd67d");
  ctx.fillStyle = g;
  fit(ctx, level.name.toLowerCase(), 800, DISPLAY, 150, 940);
  ctx.fillText(level.name.toLowerCase(), 540, 975);

  // level bar
  const [bx, by, bw] = [110, 1050, 860];
  ctx.fillStyle = "rgba(244,238,227,.12)";
  rrect(ctx, bx, by, bw, 26, 13);
  ctx.fill();
  ctx.fillStyle = "#2fd67d";
  rrect(ctx, bx, by, Math.max(26, bw * level.progress), 26, 13);
  ctx.fill();
  ctx.fillStyle = "#9aa69f";
  ctx.font = `600 28px ${BODY}`;
  ctx.fillText(level.next ? `${fmt(level.toGo)} XP to ${level.next.name}` : "Top rank reached", 540, 1124);

  // three numbers
  const cells: [string, string][] = [[fmt(xp), "XP"], [String(played), played === 1 ? "game played" : "games played"], [String(d.streak), "day streak"]];
  cells.forEach(([n, label], i) => {
    const x = 110 + i * 293;
    ctx.fillStyle = "rgba(47,214,125,.1)";
    rrect(ctx, x, 1200, 273, 220, 28);
    ctx.fill();
    ctx.strokeStyle = "rgba(47,214,125,.45)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#f4eee3";
    fit(ctx, n, 800, DISPLAY, 84, 240);
    ctx.fillText(n, x + 136, 1320);
    ctx.fillStyle = "#7dffb4";
    ctx.font = `600 26px ${BODY}`;
    ctx.fillText(label, x + 136, 1376);
  });
  ctx.fillStyle = "#f4eee3";
  ctx.font = `500 36px ${BODY}`;
  ctx.fillText(`Level ${level.index + 1} of ${LEVELS.length}. Can you beat me before Doomsday?`, 540, 1520);
  ctx.textAlign = "left";
  await drawFooter(ctx, LINKS.handle, 1710);
}

/** A story-size card with the visitor's name, rank and XP. */
export function XpCard({ onClose }: { onClose: () => void }) {
  const { xp, played, level } = useXp();
  const [name] = useStore<string>("name", "");
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) drawXp(canvas.current, name, xp, played).then(() => setReady(true));
  }, [name, xp, played]);
  const file = `doomsday-xp-${(name || "me").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
  const out = async (how: "share" | "save") => {
    const n = await withName();
    await drawXp(canvas.current!, n, xp, played);
    if (how === "save") return saveCanvas(canvas.current!, file);
    shareCanvas(canvas.current!, file, `${n ? `${n} is` : "I'm"} a ${level.name} with ${fmt(xp)} XP on Doomsday Countdown. Can you beat it? ${location.origin}/games`);
  };
  return (
    <StageShell title="Your XP card" onClose={onClose}>
      <div className="card-out">
        <p className="eyebrow center">{name ? `${name} · ` : ""}{fmt(xp)} XP</p>
        <h3 className="rank center">{level.name}</h3>
        <canvas ref={canvas} className={`card-canvas ${ready ? "on" : ""}`} />
        <div className="result-actions">
          <button className="btn primary" disabled={!ready} onClick={() => out("share")}><Icon name="share" size={18} /> Share</button>
          <button className="btn ghost" disabled={!ready} onClick={() => out("save")}>Save image</button>
        </div>
        <Claim />
        <button className="btn ghost block small" onClick={() => withName(true)}>{name ? `Change name (${name})` : "Add your name"}</button>
        <div className="levels">
          {LEVELS.map((l, i) => (
            <div key={l.name} className={`level-row ${i <= level.index ? "on" : ""}`}>
              <b>{i + 1}</b>
              <span>{l.name}<small>{l.card}</small></span>
              <em>{i <= level.index ? "Unlocked" : `${fmt(l.min)} XP`}</em>
            </div>
          ))}
        </div>
        <Link to="/games/tva" className="btn ghost block small">Make my TVA card</Link>
        <div className="result-follow" style={{ marginTop: 18 }}>
          <p>Post it to your story and tag {LINKS.handle}.</p>
          <FollowButtons compact />
        </div>
      </div>
    </StageShell>
  );
}
