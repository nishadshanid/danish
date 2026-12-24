import { useMemo, useState } from "react";
import { pick as pickN, poster, random, shuffle, TITLES } from "../data";
import { Dots, Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";
import { HEROES, TEAM_NAME } from "./teamData.ts";

const ROUNDS = 8;
const SECONDS = 14;
interface Card { key: string; img: string; label: string }
interface Round { cards: Card[]; odd: string; why: string; faces: boolean }
const UNIVERSE: Record<string, string> = { mcu: "the Marvel Cinematic Universe", xmen: "Fox's X-Men films", spider: "Sony's Spider-Man films" };
const film = (t: (typeof TITLES)[number]): Card => ({ key: t.id, img: poster(t.id), label: t.title });

/** One round: three that belong together and one that does not. Tried again until a clean one comes out. */
function build(): Round {
  for (let tries = 0; tries < 200; tries++) {
    const kind = pickN(4);
    if (kind === 0) {
      // three heroes from one team, one who was never in it
      const teams = Object.keys(TEAM_NAME).filter((t) => HEROES.filter((h) => h.teams.includes(t)).length >= 3);
      const team = teams[pickN(teams.length)];
      const three = shuffle(HEROES.filter((h) => h.teams.includes(team))).slice(0, 3);
      // the outsider shares no team with any of the three, so there is only one right answer
      const outside = shuffle(HEROES.filter((h) => !h.teams.includes(team) && three.every((x) => !x.teams.some((t) => h.teams.includes(t)))))[0];
      if (!outside) continue;
      // and the three must not all share a second team that would make another reading possible
      return { cards: shuffle([...three, outside].map((h) => ({ key: h.id, img: h.img, label: h.name }))), odd: outside.id, why: `${three.map((h) => h.name).join(", ")} are all ${TEAM_NAME[team]}. ${outside.name} is not.`, faces: true };
    }
    if (kind === 1) {
      const [home, away] = random() < 0.6 ? ["mcu", shuffle(["xmen", "spider"])[0]] : [shuffle(["xmen", "spider"])[0], "mcu"];
      // films only, so the universe is the one thing that sets the odd one apart
      const three = shuffle(TITLES.filter((t) => t.universe === home && t.type === "film")).slice(0, 3);
      const odd = shuffle(TITLES.filter((t) => t.universe === away && t.type === "film"))[0];
      if (three.length < 3 || !odd) continue;
      return { cards: shuffle([...three, odd].map(film)), odd: odd.id, why: `${odd.title} belongs to ${UNIVERSE[away]}. The other three are from ${UNIVERSE[home]}.`, faces: false };
    }
    if (kind === 2) {
      const series = random() < 0.5;
      const odd = shuffle(TITLES.filter((t) => (t.type === "series") === series))[0];
      // same universe, so the kind (film or series) is the only difference
      const three = shuffle(TITLES.filter((t) => (t.type === "series") !== series && t.universe === odd.universe)).slice(0, 3);
      if (three.length < 3) continue;
      return { cards: shuffle([...three, odd].map(film)), odd: odd.id, why: series ? `${odd.title} is a series. The other three are films.` : `${odd.title} is a film. The other three are series.`, faces: false };
    }
    // three from the same year, one from at least three years away
    const years = [...new Set(TITLES.map((t) => t.year))].filter((y) => TITLES.filter((t) => t.year === y).length >= 3);
    const year = years[pickN(years.length)];
    const three = shuffle(TITLES.filter((t) => t.year === year)).slice(0, 3);
    const odd = shuffle(TITLES.filter((t) => Math.abs(t.year - year) >= 3 && t.universe === three[0].universe && t.type === three[0].type))[0];
    if (!odd || new Set(three.map((t) => t.universe)).size > 1 || new Set(three.map((t) => t.type)).size > 1) continue;
    return { cards: shuffle([...three, odd].map(film)), odd: odd.id, why: `${three.map((t) => t.title).join(", ")} all came out in ${year}. ${odd.title} is from ${odd.year}.`, faces: false };
  }
  throw new Error("no round");
}

/** Odd one out: four pictures, three belong together. Tap the one that does not. */
export function Odd({ onDone }: GameProps) {
  const rounds = useMemo(() => Array.from({ length: ROUNDS }, build), []);
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [marks, setMarks] = useState<(boolean | null)[]>(() => rounds.map(() => null));
  const score = useScore();
  const left = useTimerLeft();
  const r = rounds[at];

  const choose = (key: string) => {
    if (pick) return;
    setPick(key);
    setMarks((m) => m.map((v, k) => (k === at ? key === r.odd : v)));
    score.answer(key === r.odd, left.current);
  };
  const next = () => {
    if (at + 1 === rounds.length) {
      const s = score.now();
      return onDone({ points: s.points, right: s.right, total: rounds.length });
    }
    left.current = 1;
    setAt(at + 1);
    setPick(null);
  };

  return (
    <>
      <Hud score={score} left={`${at + 1} / ${rounds.length}`} />
      <Timer seconds={SECONDS} id={at} stop={!!pick} onOut={() => choose("none")} leftRef={left} />
      <Dots marks={marks} at={at} />
      <p className="g-q center">Which one does not belong?</p>
      <div className={`odd-grid ${r.faces ? "faces" : ""}`} key={at}>
        {r.cards.map((c) => (
          <button key={c.key} className={`odd-card ${pick ? (c.key === r.odd ? "right" : c.key === pick ? "wrong" : "gone") : ""}`} disabled={!!pick} onClick={() => choose(c.key)}>
            <img src={c.img} alt="" />
            <span>{c.label}</span>
          </button>
        ))}
      </div>
      {pick && <p className="why">{pick === "none" ? "Time's up. " : ""}{r.why}</p>}
      <div className="g-foot">
        {pick && <button className="btn primary block" onClick={next} autoFocus>{at + 1 === rounds.length ? "See my score" : "Next"}</button>}
      </div>
    </>
  );
}
