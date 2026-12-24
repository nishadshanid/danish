import { useEffect, useState } from "react";
import { poster, random, seeded, shuffle, TITLES, type Quiz as Q, type Title } from "../data";
import { ZoomFace } from "./Pick";
import { PixelPoster } from "./Pixel";
import { makeQuestions } from "./generate";
import { daySeed, daysLeft, loadFaces, loadQuestions, rng } from "./pool";
import { Dots, Hud, Timer, useScore, useTimerLeft, type GameProps } from "./Stage";

type Opt = { key: string; text: string; right: boolean };
type Round =
  | { kind: "quiz"; label: string; q: Q; opts: Opt[] }
  | { kind: "face"; label: string; img: string; name: string; fx: number; fy: number; opts: Opt[] }
  | { kind: "pixel"; label: string; t: Title; opts: Opt[] }
  | { kind: "colour"; label: string; t: Title; opts: Opt[] }
  | { kind: "first"; label: string; duo: [Title, Title]; opts: Opt[] };
const SECONDS = 12;

/** Builds today's seven rounds. The date is the seed, so everyone gets the same set. */
async function build(boss: boolean): Promise<Round[]> {
  const rand = seeded() || boss ? random : rng(daySeed()); // a challenge play gets its own set from the server
  const [qs, faces] = await Promise.all([loadQuestions(), loadFaces()]);
  const names = (right: string, pool: string[]) => shuffle([right, ...shuffle(pool.filter((p) => p !== right), rand).slice(0, 3)], rand).map((text) => ({ key: text, text, right: text === right }));
  const films = (t: Title, pool: Title[]) => names(t.title, pool.map((x) => x.title));
  const asked = boss ? [...shuffle(qs, rand).slice(0, 3), ...makeQuestions(2, rand)] : shuffle(qs, rand).slice(0, 3);
  const quiz: Round[] = asked.map((q) => ({ kind: "quiz", label: q.film ?? "Quiz", q, opts: shuffle(q.o.map((text, i) => ({ key: text, text, right: i === q.a })), rand) }));
  const face = shuffle(faces, rand)[0];
  const pix = shuffle(TITLES, rand)[0];
  const strips = TITLES.filter((t) => t.barcode);
  const col = shuffle(strips.filter((t) => t.id !== pix.id), rand)[0];
  // two titles a few years apart
  const order = shuffle(TITLES, rand);
  const a = order[0];
  const b = order.find((t) => Math.abs(t.year - a.year) >= 3 && Math.abs(t.year - a.year) <= 12) ?? order[1];
  const older = a.year < b.year ? a : b;
  const others: Round[] = [
    { kind: "face", label: "Who is it?", img: face.img, name: face.a, fx: 38 + rand() * 24, fy: 20 + rand() * 22, opts: names(face.a, face.pool) },
    { kind: "pixel", label: "Name the poster", t: pix, opts: films(pix, TITLES) },
    { kind: "first", label: "Which came out first?", duo: [a, b], opts: [a, b].map((t) => ({ key: t.id, text: t.title, right: t.id === older.id })) },
    { kind: "colour", label: "Which film has these colours?", t: col, opts: films(col, strips) },
  ];
  if (boss) {
    // the Boss round: 15 rounds, with more of every kind and nothing repeated
    const usedT = new Set([pix.id, col.id, a.id, b.id]);
    const moreFaces = shuffle(faces.filter((f) => f.a !== face.a), rand).slice(0, 2);
    const morePix = shuffle(TITLES.filter((t) => !usedT.has(t.id)), rand).slice(0, 2);
    morePix.forEach((t) => usedT.add(t.id));
    const moreCol = shuffle(strips.filter((t) => !usedT.has(t.id)), rand)[0];
    const c = shuffle(TITLES.filter((t) => !usedT.has(t.id)), rand)[0];
    const e = shuffle(TITLES.filter((t) => !usedT.has(t.id) && Math.abs(t.year - c.year) >= 2 && Math.abs(t.year - c.year) <= 8), rand)[0] ?? order.find((t) => t.year !== c.year)!;
    const first2 = c.year < e.year ? c : e;
    others.push(
      ...moreFaces.map((f): Round => ({ kind: "face", label: "Who is it?", img: f.img, name: f.a, fx: 38 + rand() * 24, fy: 20 + rand() * 22, opts: names(f.a, f.pool) })),
      ...morePix.map((t): Round => ({ kind: "pixel", label: "Name the poster", t, opts: films(t, TITLES) })),
      { kind: "colour", label: "Which film has these colours?", t: moreCol, opts: films(moreCol, strips) },
      { kind: "first", label: "Which came out first?", duo: [c, e], opts: [c, e].map((t) => ({ key: t.id, text: t.title, right: t.id === first2.id })) },
    );
  }
  // a quiz question first, then the rest mixed
  return [quiz[0], ...shuffle([...quiz.slice(1), ...others], rand)];
}

/** Today's challenge: seven mixed rounds (quiz, face, poster, colours, which came first), the same for everyone. */
export function Daily({ onDone, boss = false }: GameProps & { boss?: boolean }) {
  const [rounds, setRounds] = useState<Round[] | null>(null);
  const [at, setAt] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [marks, setMarks] = useState<(boolean | null)[]>(Array(boss ? 15 : 7).fill(null));
  const score = useScore();
  const left = useTimerLeft();
  useEffect(() => {
    build(boss).then(setRounds);
  }, [boss]);
  if (!rounds) return <p className="g-intro">{boss ? "Loading the Boss round…" : "Loading today's challenge…"}</p>;
  const r = rounds[at];
  const right = r.opts.find((o) => o.right)!;
  const ok = pick === right.key;

  const choose = (key: string) => {
    if (pick) return;
    setPick(key);
    setMarks((m) => m.map((v, k) => (k === at ? key === right.key : v)));
    score.answer(key === right.key, left.current);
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
  const cls = (o: Opt) => (pick ? (o.right ? "right" : o.key === pick ? "wrong" : "gone") : "");

  return (
    <>
      <Hud score={score} left={`${at + 1} / ${rounds.length}`} />
      <Timer seconds={SECONDS} id={at} stop={!!pick} onOut={() => choose("—")} leftRef={left} />
      <Dots marks={marks} at={at} />
      <p className="q-film" data-kind={r.kind}>{at === 0 ? (boss ? "Boss round · " : `${daysLeft()} days to Doomsday · `) : ""}{r.label}</p>
      {r.kind === "quiz" && <p className="g-q">{r.q.q}</p>}
      {r.kind === "face" && <ZoomFace key={at} img={r.img} fx={r.fx} fy={r.fy} seconds={SECONDS} done={!!pick} ok={ok} name={r.name} />}
      {r.kind === "pixel" && <PixelPoster key={at} id={r.t.id} seconds={SECONDS} done={!!pick} ok={ok} />}
      {r.kind === "colour" && (
        <div className={`g-colour ${pick ? "rev" : ""}`}>
          <img className="strip" src={"/" + r.t.barcode} alt="" />
          <div className="reveal"><img src={poster(r.t.id)} alt="" /></div>
        </div>
      )}
      {r.kind === "first" ? (
        <div className="duo">
          {r.duo.map((t, i) => (
            <button key={t.id} className={`duo-card ${cls(r.opts[i])}`} disabled={!!pick} onClick={() => choose(t.id)}>
              <img src={poster(t.id)} alt="" />
              <span className="duo-title">{t.title}</span>
              <span className="duo-year">{pick ? t.year : "?"}</span>
            </button>
          ))}
          <span className="duo-vs">or</span>
        </div>
      ) : (
        <div className={`opts ${r.kind === "face" ? "two" : ""}`}>
          {r.opts.map((o) => (
            <button key={o.key} className={`opt ${cls(o)}`} disabled={!!pick} onClick={() => choose(o.key)}>{o.text}</button>
          ))}
        </div>
      )}
      {pick && r.kind === "quiz" && r.q.why && <p className="why">{pick === "—" ? "Time's up. " : ""}{r.q.why}</p>}
      <div className="g-foot">
        {pick && (
          <button className="btn primary block" onClick={next} autoFocus>
            {at + 1 === rounds.length ? "See my score" : "Next"}
          </button>
        )}
      </div>
    </>
  );
}
