import { CLOSE_AT, STOP_AT, type Fight, type Hero, type Stat } from "./teamData.ts";

/* The fight of "Build your team", acted out: five fighters on the left, Doom on the right.
   Fighters are plain figures of our own with the hero's portrait as the head (the same pictures the draft uses).
   It only shows what the numbers already say:
     step 0..2  the round that is playing now (Doom attacks, the hero who steps up meets it)
     step 3     team links
     step 4     the decision
   A round counts as held at 0.75 cover, like the text under the bars. */
const WEIGHT = [0.45, 0.33, 0.22];
const HELD = 0.75;

export function TeamArena({ team, fight, step, started }: { team: Hero[]; fight: Fight; step: number; started: boolean }) {
  const n = fight.rounds.length;
  const done = step > n;
  const won = fight.score >= STOP_AT;
  const acting = started && step < n ? fight.rounds[step] : null;
  // health: what each finished round took from either side
  let doomHp = 1, teamHp = 1;
  fight.rounds.slice(0, Math.min(step, n)).forEach((r, i) => { const c = Math.min(1, r.cover); doomHp -= WEIGHT[i] * c * 0.9; teamHp -= WEIGHT[i] * (1 - c) * 1.6; });
  if (done) { if (won) doomHp = 0; else teamHp = 0; }
  const linked = step === n && fight.links.length > 0;
  // each hero's state comes from the last finished round they stepped up in
  const state = (h: Hero) => {
    if (done) return won ? "cheer" : "down";
    if (acting?.best === h.id) return "go";
    let s = "";
    fight.rounds.slice(0, Math.min(step, n)).forEach((r) => { if (r.best === h.id) s = r.cover >= HELD ? "held" : "down"; });
    return s || (linked ? "link" : "");
  };
  const lastHeld = step > 0 && step <= n ? fight.rounds[step - 1].cover >= HELD : null;
  const kind: Stat | "" = acting?.stat ?? "";
  return (
    <div className={`arena ${started ? "on" : "wait"} ${done ? (won ? "won" : "lost") : ""}`}>
      <div className="arena-hp">
        <span className="hp team"><i style={{ width: `${Math.max(0, teamHp) * 100}%` }} /></span>
        <b>{started ? (done ? "" : step < n ? `Round ${step + 1}` : "Team links") : "VS"}</b>
        <span className="hp foe"><i style={{ width: `${Math.max(0, doomHp) * 100}%` }} /></span>
      </div>
      <div className="arena-floor">
        {team.map((h, i) => (
          <div key={h.id} className={`fighter ${state(h)}`} style={{ ["--i" as string]: i }}>
            <span className="f-head"><img src={h.img} alt={h.name} /></span>
            <span className="f-body"><i /><i /></span>
            <span className="f-legs"><i /><i /></span>
          </div>
        ))}
        {/* one blast per round; the key restarts it */}
        {acting && <span key={step} className={`blast ${kind} ${acting.cover >= HELD ? "stop" : "through"}`} />}
        {acting && <span key={`hit${step}`} className={`impact ${acting.cover >= HELD ? "stop" : "through"}`} />}
        <div key={`doom${Math.min(step, n + 1)}`} className={`arena-doom ${done ? (won ? "fall" : "rise") : acting ? `cast ${kind}` : lastHeld ? "hurt" : ""}`}>
          <span className="f-head" role="img" aria-label="Doctor Doom" />
          <span className="f-cloak" />
        </div>
      </div>
      {done && <div className={`arena-stamp ${won ? "won" : "lost"}`}>{won ? "Team wins" : "Doom wins"}{!won && fight.score >= CLOSE_AT && <small>so close</small>}</div>}
    </div>
  );
}
