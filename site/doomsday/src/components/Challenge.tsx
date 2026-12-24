import { useEffect, useState, type FormEvent } from "react";
import { CHALLENGE_END, join, leave, PLAYS_PER_DAY, refresh, refreshLive, useChallenge, useLive } from "../challenge";
import { CLAIMS_CLOSE, clock, dayWord, DRAW_AT, DRAW_ON, offersStage } from "../offers";
import { navigate } from "../router";
import { LINKS } from "../data";
import { fmt } from "../xp";
import { Icon } from "./Icon";
import { NOT_OK, type Ok } from "./Profile";
import { getStore, setStore, useStore } from "../store";
import { FollowButtons, toast } from "./ui";

const endText = () => CHALLENGE_END.toLocaleString("en-IN", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const daysLeft = () => Math.max(0, Math.ceil((CHALLENGE_END.getTime() - Date.now()) / 86400000));

/* ---------- join sheet: Instagram handle + a 4-digit PIN ---------- */
let openJoin: () => void = () => {};
export const askJoin = () => openJoin();
export function JoinHost() {
  const [open, setOpen] = useState(false);
  const [handle, setHandle] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useStore<Ok>("claimOk", NOT_OK); // the same two ticks as the lucky-draw claim
  useEffect(() => {
    openJoin = () => {
      setError("");
      setOpen(true);
    };
  }, []);
  if (!open) return null;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const h = handle.trim().replace(/^@+/, "");
    if (!/^[A-Za-z0-9._]{2,30}$/.test(h)) return setError("Type your Instagram handle, like danishofalltrades.");
    if (!/^\d{4}$/.test(pin)) return setError("Pick a PIN of 4 digits.");
    if (!ok.ig || !ok.yt) return setError("Follow on Instagram and subscribe on YouTube first, then tick both boxes.");
    setBusy(true);
    setError("");
    try {
      const r = await join(h, pin);
      toast(r.created ? `You're in, @${r.me.handle}. Good luck!` : `Welcome back, @${r.me.handle}.`);
      setOpen(false);
      setPin("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not join. Try again.");
    }
    setBusy(false);
  };
  return (
    <div className="give-wrap" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="give ask join" role="dialog" aria-modal="true" aria-label="Join the challenge">
        <button className="stage-close give-x" onClick={() => setOpen(false)} aria-label="Close"><Icon name="close" size={18} /></button>
        <p className="eyebrow">Doomsday challenge</p>
        <h2>join the <em>challenge</em></h2>
        <p className="give-line">The <b>highest score</b> wins a ticket to Avengers: Doomsday. No lucky draw.</p>
        <form onSubmit={submit} className="claim-form join-form">
          <label className="field">
            <span>Your Instagram handle</span>
            <input type="text" value={handle} maxLength={31} placeholder="@yourhandle" autoCapitalize="none" autoCorrect="off" autoComplete="username" onChange={(e) => setHandle(e.target.value)} />
          </label>
          <label className="field">
            <span>A 4-digit PIN (remember it)</span>
            <input type="text" inputMode="numeric" pattern="[0-9]*" value={pin} maxLength={4} placeholder="••••" autoComplete="off" onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
          </label>
          <p className="join-need">To play for the ticket you must follow us and subscribe:</p>
          <FollowButtons compact />
          <div className="claim-ticks">
            <label><input type="checkbox" checked={ok.ig} onChange={(e) => { setOk({ ...ok, ig: e.target.checked }); setError(""); }} /><span>I follow {LINKS.handle} on Instagram</span></label>
            <label><input type="checkbox" checked={ok.yt} onChange={(e) => { setOk({ ...ok, yt: e.target.checked }); setError(""); }} /><span>I subscribed on YouTube</span></label>
          </div>
          {error && <p className="join-error" role="alert">{error}</p>}
          <button type="submit" className={`btn primary block ${ok.ig && ok.yt ? "" : "off"}`} disabled={busy}>{busy ? "Joining…" : "Join"}</button>
        </form>
        <p className="give-small join-small">Use your real handle: the winner must DM us from it, and we check that the winner follows and has subscribed. It may be shown on our Instagram leaderboard. Already joined? Type the same handle and PIN.</p>
      </div>
    </div>
  );
}

/* ---------- the bar on the Games page ---------- */
/* ---------- pop-up that announces the challenge, shown once to people who have not joined ---------- */
export function ChallengeIntro({ hold }: { hold: boolean }) {
  const ch = useChallenge();
  const [open, setOpen] = useState(false);
  const due = ch.on && !ch.joined && !hold;
  useEffect(() => {
    if (!due || getStore<boolean>("chIntro", false)) return;
    const t = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(t);
  }, [due]);
  if (!open || !ch.on || ch.joined) return null;
  const close = (then?: "join" | "rules") => {
    setStore("chIntro", true);
    setOpen(false);
    if (then === "join") askJoin();
    if (then === "rules") navigate("/rules");
  };
  return (
    <div className="give-wrap" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="give ch-intro" role="dialog" aria-modal="true" aria-label="New: the Doomsday challenge">
        <button className="stage-close give-x" onClick={() => close()} aria-label="Close"><Icon name="close" size={18} /></button>
        <img src="/art/gold-card.webp?v=2" alt="" width="460" height="712" />
        <p className="eyebrow">New · ticket challenge</p>
        <h2>one more <em>ticket</em> to win</h2>
        <p className="give-line">No lucky draw this time. The <b>highest score</b> wins a ticket to Avengers: Doomsday.</p>
        <p className="give-line give-rule">New games, <b>5 surprise rounds</b> a day (times on our Story) and a daily <b>Boss round</b>.</p>
        <p className="give-small">1 winner · ends {endText()}</p>
        <button className="btn primary block" onClick={() => close("join")}>Join the challenge <Icon name="arrow" size={18} /></button>
        <button className="give-rules-link" onClick={() => close("rules")}>See the rules</button>
      </div>
    </div>
  );
}

/** The strip under the top bar, on every page: an easy way in before joining, and a clear "challenge mode" mark after.
    Joined players also get the gold challenge colours (class "ch-mode" on the page), so they always know which mode they are in. */
export function ChallengeStrip() {
  const ch = useChallenge();
  const mode = ch.on && ch.joined;
  useEffect(() => {
    document.documentElement.classList.toggle("ch-mode", mode);
    return () => document.documentElement.classList.remove("ch-mode");
  }, [mode]);
  useEffect(() => {
    if (mode) refresh();
  }, [mode]);
  if (!ch.on) return null;
  if (!ch.joined)
    return (
      <div className="ch-strip">
        <div className="ch-strip-in">
          <span><b>Challenge</b> · top score wins a ticket</span>
          <button className="btn primary small" onClick={askJoin}>Join / Log in</button>
        </div>
      </div>
    );
  return (
    <div className="ch-strip in">
      <div className="ch-strip-in">
        <span><b className="ch-strip-mode">Challenge mode</b> · @{ch.handle} · <b>{ch.me ? fmt(ch.me.total) : "…"}</b> pts</span>
        <button className="btn ghost small" onClick={() => navigate("/games")}>Play</button>
      </div>
    </div>
  );
}

export function ChallengeBar() {
  const ch = useChallenge();
  useEffect(() => {
    if (ch.on && ch.joined) refresh();
  }, [ch.on, ch.joined]);
  if (!ch.on) return null;
  if (!ch.joined) return null; // the strip under the top bar is the way in
  const me = ch.me;
  const used = me ? me.games.reduce((a, g) => a + Math.min(me.perDay, me.plays[g]?.n ?? 0), 0) : 0;
  const all = me ? me.games.length * me.perDay : 0;
  return (
    <div className="ch-bar in">
      <div>
        <p className="eyebrow">Doomsday challenge · @{ch.handle}</p>
        <h3>{me ? fmt(me.total) : "…"} <small>challenge points</small></h3>
        <p className="muted">
          {me ? <>Today: <b>{fmt(me.today)}</b> (games {fmt(me.parts.games)} · surprise rounds {fmt(me.parts.hourly)} · boss {fmt(me.parts.boss)}) · {used} of {all} plays used · {daysLeft()} days left. </> : "Loading your score… "}
          The Top 10 is posted on our Instagram Story every day.
        </p>
      </div>
      <button className="btn ghost small" onClick={() => confirm("Leave the challenge on this phone? Your score stays safe; log in again with the same handle and PIN.") && leave()}>Log out</button>
    </div>
  );
}

/* ---------- what is on right now: this hour's round and today's Boss round ---------- */
const mmss = (ms: number) => `${Math.floor(Math.max(0, ms) / 60000)}:${String(Math.floor((Math.max(0, ms) % 60000) / 1000)).padStart(2, "0")}`;
export function LiveCards() {
  const ch = useChallenge();
  const live = useLive();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!ch.on) return;
    refreshLive();
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const poll = setInterval(refreshLive, 60000);
    return () => { clearInterval(tick); clearInterval(poll); };
  }, [ch.on, ch.joined]);
  // the hour has turned: ask what the new round is
  const over = !!live?.hourly && now >= live.hourly.ends;
  useEffect(() => {
    if (over || (live && !live.hourly && now >= live.next)) refreshLive();
  }, [over, live, now]);
  if (!ch.on || !live) return null;
  const go = (to: string) => (ch.joined ? navigate(to) : askJoin());
  const h = over ? null : live.hourly;
  return (
    <div className="live-cards">
      <div className={`live-card ${h && !h.played ? "hot" : ""}`}>
        <p className="eyebrow">{h ? <>Surprise round · <b className="live-dot">live</b></> : "Surprise rounds"}</p>
        {h ? (
          <>
            <h3>{h.name}{h.mult > 1 && <em className="x2">Double points</em>}</h3>
            <p className="muted">{h.played ? <>You played this one: <b>{fmt(h.cp)}</b> points. Watch our Instagram Story for the next one.</> : <>One play, up to {fmt(1000 * h.mult)} points. Ends in <b>{mmss(h.ends - now)}</b>.</>}</p>
            {!h.played && <button className="btn primary small" onClick={() => go("/games/hour")}>Play now</button>}
          </>
        ) : (
          <>
            <h3>No round right now</h3>
            <p className="muted">{live.hourlyCount} surprise rounds a day at secret times. Today's times are posted on our <a href={LINKS.instagram} target="_blank" rel="noopener">Instagram Story</a>, so follow {LINKS.handle} to catch them.</p>
          </>
        )}
      </div>
      <div className={`live-card boss ${live.boss.played ? "" : "hot"}`}>
        <p className="eyebrow">Today only</p>
        <h3>{live.boss.name}{live.boss.mult > 1 && <em className="x2">Double points</em>}</h3>
        <p className="muted">{live.boss.played ? <>Done for today: <b>{fmt(live.boss.cp)}</b> points. A new one tomorrow.</> : <>15 mixed rounds, one play, up to {fmt(2000 * live.boss.mult)} points.</>}</p>
        {!live.boss.played && <button className="btn primary small" onClick={() => go("/games/boss")}>Face the Boss round</button>}
      </div>
    </div>
  );
}

/** Plays of one game used today, for the small mark on a game tile. */
export function PlaysMark({ game }: { game: string }) {
  const ch = useChallenge();
  if (!ch.on || !ch.joined || !ch.me || !ch.me.games.includes(game)) return null;
  const p = ch.me.plays[game];
  const n = Math.min(ch.me.perDay, p?.n ?? 0);
  return <span className={`ch-mark ${n >= ch.me.perDay ? "full" : ""}`}>Challenge {n}/{ch.me.perDay}{p?.best ? ` · ${fmt(p.best)}` : ""}</span>;
}

/* ---------- after the challenge: the ticket offers are over, the games are not ---------- */
export function OffersOver({ page = false }: { page?: boolean }) {
  const stage = offersStage();
  if (stage === "none") return null;
  const text =
    stage === "claims" ? (
      <><b>The ticket challenge is over</b>, winner on our Instagram. Lucky-draw claims close {dayWord(CLAIMS_CLOSE)} at {clock(CLAIMS_CLOSE)}. Live draw {dayWord(DRAW_AT) === "today" ? "tonight" : dayWord(DRAW_AT)}, {clock(DRAW_AT)}.</>
    ) : stage === "draw" ? (
      <><b>Ticket offers are over.</b> Lucky draw live on {DRAW_ON} {dayWord(DRAW_AT) === "today" ? "tonight" : dayWord(DRAW_AT)} at {clock(DRAW_AT)}.</>
    ) : (
      <><b>Both ticket giveaways are over.</b> Thank you for playing! All the games stay open.</>
    );
  if (page)
    return (
      <section className="rules offers-over">
        <p className="eyebrow">Giveaways</p>
        <h2>ticket offers are <em>over</em></h2>
        <p className="give-line">{text}</p>
        <a className="btn primary block" href={LINKS.instagram} target="_blank" rel="noopener">{stage === "over" ? "Follow on Instagram" : "Watch on Instagram"}</a>
      </section>
    );
  return (
    <div className="ch-strip offers-strip">
      <div className="ch-strip-in">
        <span>{text}</span>
        <a className="btn primary small" href={LINKS.instagram} target="_blank" rel="noopener">Instagram</a>
      </div>
    </div>
  );
}

/* ---------- the rules, in order ---------- */
export function ChallengeRules() {
  const ch = useChallenge();
  if (!ch.on) return null;
  const steps: [string, string][] = [
    ["Follow and subscribe", `Follow ${LINKS.handle} on Instagram and subscribe on YouTube. Both are needed to win.`],
    ["Join", "Type your Instagram handle and pick a 4-digit PIN. Everyone starts at 0."],
    ["Play the games", `Every game on this page is worth up to 1,000 challenge points. Each game counts ${PLAYS_PER_DAY} times a day, and your better score of the day is kept. Opening a game uses one of its plays, so finish what you start.`],
    ["Catch the surprise rounds", `5 surprise rounds a day at secret times between 9 am and 11 pm, each open for one hour. One play each, up to 1,000 points. The times are posted only on our Instagram Story, so follow ${LINKS.handle}.`],
    ["Face the Boss round", "Once a day: 15 mixed rounds, one play, up to 2,000 points. Watch our Instagram Story for double-points rounds."],
    ["Highest score wins", `A new day starts at midnight, India time. The player with the most challenge points on ${endText()} wins one ticket to Avengers: Doomsday. If two are level, the one who got there first wins.`],
    ["We check the winner", `The top players are reviewed. The winner must DM us from their handle, show that they follow on Instagram and have subscribed on YouTube (a screenshot), and send a short screen recording of a game. Scores made by cheating are removed.`],
  ];

  return (
    <section className="rules ch-rules" id="challenge-rules">
      <p className="eyebrow">Challenge rules</p>
      <h2>highest score <em>wins</em></h2>
      <ol>
        {steps.map(([head, text], i) => (
          <li key={head}>
            <span className="rules-n">{i + 1}</span>
            <div>
              <h3>{head}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="rules-small">This is separate from the lucky-draw giveaway. Your XP and TVA cards are not changed by it.</p>
    </section>
  );
}
