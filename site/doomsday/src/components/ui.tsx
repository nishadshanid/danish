import { useEffect, useState, type ReactNode } from "react";
import { LINKS, RELEASE } from "../data";
import { CLAIMS_CLOSE as CLAIMS_AT, clock, dayWord, DRAW_AT, DRAW_ON } from "../offers";
import { getStore, setStore } from "../store";
import { fmt, LEVELS } from "../xp";
import { navigate } from "../router";
import { Icon } from "./Icon";

/* ---------- toast ---------- */
let pushToast: (msg: string) => void = () => {};
export const toast = (msg: string) => pushToast(msg);
export function ToastHost() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    let timer = 0;
    pushToast = (m) => {
      setMsg(m);
      clearTimeout(timer);
      timer = window.setTimeout(() => setMsg(null), 2200);
    };
    return () => clearTimeout(timer);
  }, []);
  return <div className={`toast ${msg ? "on" : ""}`} role="status">{msg}</div>;
}

/* ---------- the visitor's name (asked once, before the first share) ---------- */
let askName: (done: (name: string) => void) => void = (done) => done("");
/** The saved name, or ask for it now. Resolves with "" if the visitor skips. `ask` forces the box open to change it. */
export function withName(ask = false): Promise<string> {
  const saved = getStore<string>("name", "");
  if (saved && !ask) return Promise.resolve(saved);
  return new Promise((ok) => askName(ok));
}
export function NameHost() {
  const [done, setDone] = useState<((name: string) => void) | null>(null);
  const [value, setValue] = useState("");
  useEffect(() => {
    askName = (d) => {
      setValue(getStore<string>("name", ""));
      setDone(() => d);
    };
  }, []);
  if (!done) return null;
  const close = (name: string | null) => {
    const n = (name ?? "").trim().slice(0, 18);
    if (name != null) setStore("name", n);
    setDone(null);
    done(name == null ? getStore<string>("name", "") : n);
  };
  return (
    <div className="name-wrap" onClick={(e) => e.target === e.currentTarget && close(null)}>
      <form className="name-box" onSubmit={(e) => { e.preventDefault(); close(value); }}>
        <p className="eyebrow">Before you share</p>
        <h3>What's your name?</h3>
        <p className="muted">It goes on your share cards and messages. It stays on this device.</p>
        <input type="text" autoFocus maxLength={18} value={value} placeholder="Type your name" onChange={(e) => setValue(e.target.value)} />
        <div className="result-actions">
          <button type="submit" className="btn primary">Save</button>
          <button type="button" className="btn ghost" onClick={() => close(null)}>Skip</button>
        </div>
      </form>
    </div>
  );
}

/* ---------- giveaway pop-up, shown once on the first visit ---------- */
const CLAIMS_CLOSE = new Date(CLAIMS_AT); // claims close on 16 December, 8 PM (data/challenge.json)
export function Giveaway({ hold, onPlay }: { hold: boolean; onPlay: () => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (hold || getStore<boolean>("giveaway", false) || Date.now() >= CLAIMS_CLOSE.getTime()) return;
    const t = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(t);
  }, [hold]);
  if (!open) return null;
  const close = (play: boolean, rules = false) => {
    setStore("giveaway", true);
    setOpen(false);
    if (rules) navigate("/rules");
    else if (play) onPlay();
  };
  return (
    <div className="give-wrap" onClick={(e) => e.target === e.currentTarget && close(false)}>
      <div className="give" role="dialog" aria-modal="true" aria-label="Giveaway: win a ticket to Avengers: Doomsday">
        <button className="stage-close give-x" onClick={() => close(false)} aria-label="Close"><Icon name="close" size={18} /></button>
        <img src="/art/gold-card.webp?v=2" alt="" width="460" height="712" />
        <p className="eyebrow">Giveaway</p>
        <h2>win a <em>doomsday</em> ticket</h2>
        <p className="give-line">Play games, reach <b>Timekeeper</b>, enter the lucky draw.</p>
        <p className="give-line give-rule">Winners must <b>follow on Instagram</b> and <b>subscribe on YouTube</b>.</p>
        <p className="give-small">2 winners · claims close {dayWord(CLAIMS_AT)} at {clock(CLAIMS_AT)}</p>
        <button className="btn primary block" onClick={() => close(true)}>Start playing <Icon name="arrow" size={18} /></button>
        <button className="give-rules-link" onClick={() => close(true, true)}>See the rules</button>
      </div>
    </div>
  );
}

/* ---------- giveaway rules: the steps in order, on the Rules page ---------- */
export function GiveawayRules() {
  if (Date.now() >= CLAIMS_CLOSE.getTime()) return null;
  const top = LEVELS[LEVELS.length - 1];
  const steps: [string, ReactNode][] = [
    ["Follow and subscribe", <>Follow on Instagram and subscribe on YouTube. <b>Both are needed.</b></>],
    ["Play the games", <>Every game gives XP. The daily bonus and the variety bonuses give more.</>],
    [`Reach ${top.name}`, <>That is <b>{fmt(top.min)} XP</b>. Get there before <b>{dayWord(CLAIMS_AT)}, {clock(CLAIMS_AT)}</b>.</>],
    ["Get your claim code", <>Add your name. Your code appears on your rank page once you are a {top.name}.</>],
    ["Send your claim", <>Send it with your Instagram handle. One entry per person.</>],
    ["Lucky draw", <><b>Two winners</b> are picked live on {DRAW_ON}, {dayWord(DRAW_AT)} at {clock(DRAW_AT)}, and contacted on Instagram. We check the follow and the subscribe before giving the tickets.</>],
  ];
  return (
    <section className="rules" id="rules">
      <p className="eyebrow">Giveaway rules</p>
      <h2>how to win a <em>doomsday</em> ticket</h2>
      <ol>
        {steps.map(([head, text], i) => (
          <li key={head}>
            <span className="rules-n">{i + 1}</span>
            <div>
              <h3>{head}</h3>
              <p>{text}</p>
              {i === 0 && <FollowButtons compact />}
            </div>
          </li>
        ))}
      </ol>
      <p className="rules-small">XP that was edited, or not earned by playing, is rejected.</p>
    </section>
  );
}

/* ---------- sharing ---------- */
export async function share(text: string, path = "/") {
  const url = location.origin + path;
  try {
    if (navigator.share) {
      await navigator.share({ text, url });
      return;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    toast("Copied. Paste it anywhere.");
  } catch {
    /* the visitor closed the share sheet */
  }
}

/* ---------- countdown ---------- */
export function useCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, RELEASE.getTime() - now);
  const s = Math.floor(left / 1000);
  return { out: left === 0, d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}
const two = (n: number) => String(n).padStart(2, "0");

export function Countdown() {
  const c = useCountdown();
  if (c.out) return <div className="count out">Doomsday is here. In cinemas now.</div>;
  const cells: [string, string][] = [[two(c.d), "days"], [two(c.h), "hours"], [two(c.m), "minutes"], [two(c.s), "seconds"]];
  return (
    <div className="count" role="timer" aria-label={`${c.d} days ${c.h} hours ${c.m} minutes until Avengers: Doomsday`}>
      {cells.map(([n, label], i) => (
        <div className="count-cell" key={label}>
          <span className="count-num" key={i === 3 ? n : undefined}>{n}</span>
          <span className="count-label">{label}</span>
        </div>
      ))}
    </div>
  );
}

export function MiniCountdown() {
  const c = useCountdown();
  if (c.out) return <span className="mini-count">Out now</span>;
  return (
    <span className="mini-count" aria-hidden="true">
      <b>{c.d}</b>d <b>{two(c.h)}</b>:<b>{two(c.m)}</b>:<b>{two(c.s)}</b>
    </span>
  );
}

/* ---------- follow / subscribe ---------- */
function social(kind: "instagram" | "youtube") {
  const url = LINKS[kind];
  return {
    href: url || undefined,
    target: url ? "_blank" : undefined,
    rel: url ? "noopener" : undefined,
    onClick: url ? undefined : () => toast("Channel link is coming soon"),
  };
}
export function FollowButtons({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`follow-btns ${compact ? "compact" : ""}`}>
      <a className="btn social" {...social("instagram")} role="button">
        <Icon name="instagram" size={compact ? 18 : 20} />
        <span>Follow{compact ? "" : " on Instagram"}</span>
      </a>
      <a className="btn social" {...social("youtube")} role="button">
        <Icon name="youtube" size={compact ? 18 : 20} />
        <span>Subscribe{compact ? "" : " on YouTube"}</span>
      </a>
    </div>
  );
}

/* ---------- follow + subscribe ask (after a share card is made) ---------- */
type Asked = { ig: boolean; yt: boolean };
const NOT_ASKED: Asked = { ig: false, yt: false };
let openFollow: () => void = () => {};
/** Opens the follow + subscribe sheet. It stays away once both buttons have been tapped on this device, and never covers another pop-up. */
export const askFollow = () => openFollow();
export function FollowHost() {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState<Asked>(NOT_ASKED);
  useEffect(() => {
    openFollow = () => {
      const a = getStore<Asked>("followAsk", NOT_ASKED);
      if ((a.ig && a.yt) || document.querySelector(".name-wrap, .give-wrap")) return;
      setAsked(a);
      setOpen(true);
    };
  }, []);
  if (!open) return null;
  const tap = (k: keyof Asked) => {
    const a = { ...getStore<Asked>("followAsk", NOT_ASKED), [k]: true }; // read the saved state, so two quick taps both count
    setAsked(a);
    setStore("followAsk", a); // the site cannot see a real follow; this only remembers that the button was opened
  };
  const both = asked.ig && asked.yt;
  const row = (k: keyof Asked, kind: "instagram" | "youtube", label: string) => {
    const link = social(kind);
    return (
      <a className={`btn ask-btn ${kind} ${asked[k] ? "done" : ""}`} {...link} role="button" onClick={() => { link.onClick?.(); tap(k); }}>
        <Icon name={kind} size={22} />
        <span>{label}</span>
        <i>{asked[k] ? <><Icon name="check" size={15} /> Opened</> : "Tap"}</i>
      </a>
    );
  };
  return (
    <div className="give-wrap ask-wrap" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="give ask" role="dialog" aria-modal="true" aria-label="Follow and subscribe">
        <button className="stage-close give-x" onClick={() => setOpen(false)} aria-label="Close"><Icon name="close" size={18} /></button>
        <p className="eyebrow">Nice card!</p>
        <h2>one more <em>step</em></h2>
        <p className="give-line">Follow on Instagram and subscribe on YouTube. <b>It's needed to win the Doomsday tickets.</b></p>
        {row("ig", "instagram", "Follow on Instagram")}
        {row("yt", "youtube", "Subscribe on YouTube")}
        <button className={`btn ${both ? "primary" : "ghost"} block`} onClick={() => setOpen(false)}>{both ? "Done" : "Maybe later"}</button>
      </div>
    </div>
  );
}

export function FollowBand({ line = "New recaps, theories and games every day until Doomsday." }: { line?: string }) {
  return (
    <section className="follow-band">
      <img src="/brand/danish-doom.webp" alt="" className="follow-danish" loading="lazy" />
      <div className="follow-text">
        <p className="eyebrow">Danish of all Trades</p>
        <h2>don't miss a day</h2>
        <p className="muted">{line}</p>
        <FollowButtons />
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: ReactNode }) {
  return (
    <header className="section-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
      </div>
      {right}
    </header>
  );
}
