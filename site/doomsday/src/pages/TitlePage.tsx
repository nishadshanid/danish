import { useEffect, useState } from "react";
import { Icon } from "../components/Icon";
import { WhereToWatch } from "../components/Sheet";
import { FollowBand, FollowButtons, SectionHead } from "../components/ui";
import { LINKS, loadFilm, MUST, mustIndex, poster, runtime, title, type Film, type Game } from "../data";
import { Match } from "../games/Match";
import { Order } from "../games/Order";
import { Pick } from "../games/Pick";
import { Quiz } from "../games/Quiz";
import { GameStage, type GameDef } from "../games/Stage";
import { Link } from "../router";
import { useStore, useWatched } from "../store";

function youtubeId(url: string) {
  return url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)?.[1] ?? null;
}

const TAGS: Record<Game["type"], string> = { guess: "Picture", said: "Quotes", match: "Match", order: "Puzzle" };

function toDef(id: string, name: string, g: Game, i: number): GameDef {
  const base = { key: `${g.type}:${id}`, title: g.title, shareAs: `"${g.title}" (${name})`, path: `/t/${id}` };
  if (g.type === "guess" || g.type === "said") return { ...base, render: (p) => <Pick {...p} items={g.items} pool={g.pool} intro={g.intro} /> };
  if (g.type === "match") return { ...base, render: (p) => <Match {...p} pairs={g.pairs} intro={g.intro} /> };
  return { ...base, key: `order:${id}:${i}`, render: (p) => <Order {...p} items={g.items} intro={g.intro} /> };
}

export function TitlePage({ id }: { id: string }) {
  const t = title(id);
  const [film, setFilm] = useState<Film | null>(null);
  const [playing, setPlaying] = useState<GameDef | null>(null);
  const [best] = useStore<Record<string, number>>("best", {});
  const { has, toggle } = useWatched();
  useEffect(() => {
    setFilm(null);
    loadFilm(id).then(setFilm);
  }, [id]);

  if (!t) return <section className="page-title"><img src="/brand/danish-doom.webp" alt="" style={{ width: 120, marginBottom: 16 }} /><h1>not found</h1><p><Link to="/watch">Back to the watch list</Link></p></section>;
  const n = mustIndex(id);
  const next = n >= 0 ? MUST[n + 1] : undefined;
  const done = has(id);
  const recap = LINKS.recaps[id] ?? {};
  const embed = youtubeId(recap.long ?? "") ?? youtubeId(recap.youtube ?? "");

  const games: { def: GameDef; tag: string; line: string; art?: string }[] = film
    ? [
        { def: { key: `quiz:${id}`, title: `${t.title} quiz`, shareAs: `the ${t.title} quiz`, path: `/t/${id}`, render: (p) => <Quiz {...p} questions={film.quiz} /> }, tag: "Quiz", line: `${film.quiz.length} questions, 15 seconds each. Faster answers score more.` },
        ...film.games.map((g, i) => ({
          def: toDef(id, t.title, g, i),
          tag: TAGS[g.type],
          line: g.intro,
          art: g.type === "guess" ? g.items[2].img : g.type === "order" ? g.items[g.items.length - 1].img : undefined,
        })),
      ]
    : [];

  return (
    <>
      <section className="film-hero">
        <div className={`film-bg ${n >= 0 ? "sharp" : ""}`} style={{ backgroundImage: `url(${n >= 0 ? `/backdrops/${id}.webp` : poster(id)})` }} />
        <Link to="/watch" className="backlink"><Icon name="back" size={16} /> Watch list</Link>
        <div className="film-top">
          <img src={poster(id)} alt={`${t.title} poster`} width="400" height="600" />
          <div>
            {n >= 0 && <span className="tag green">Must watch {n + 1} of {MUST.length}</span>}
            <h1>{t.title}</h1>
            <p className="meta">{t.year} · {t.type === "series" ? "Series" : "Film"} · {runtime(t.minutes)}</p>
            <WhereToWatch t={t} />
          </div>
        </div>
        <div className="film-actions">
          <button className={`btn ghost ${done ? "watched" : ""}`} onClick={() => toggle(id)} aria-pressed={done}>
            <Icon name="check" size={18} /> {done ? "Watched" : "Mark as watched"}
          </button>
          {games[0] && (
            <button className="btn primary" onClick={() => setPlaying(games[0].def)}>
              <Icon name="games" size={18} /> Take the quiz
            </button>
          )}
        </div>
      </section>

      <div className="film-body">
        <section>
          <SectionHead eyebrow="No time to watch?" title="the recap" />
          <div className="recap">
            {embed ? (
              <iframe src={`https://www.youtube-nocookie.com/embed/${embed}`} title={`${t.title} recap`} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            ) : (
              <div className="recap-soon" style={{ backgroundImage: `url(${n >= 0 ? `/backdrops/${id}.webp` : poster(id)})` }}>
                <img className="soon-danish" src="/brand/danish-doom.webp" alt="" loading="lazy" />
                <h3>Recap coming soon</h3>
                <p className="muted" style={{ fontSize: 13 }}>Follow to get it the moment it drops.</p>
              </div>
            )}
          </div>
          <div className="recap-links">
            {recap.long && <a className="btn social small" href={recap.long} target="_blank" rel="noopener"><Icon name="youtube" size={17} /> Long video</a>}
            {recap.youtube && <a className="btn social small" href={recap.youtube} target="_blank" rel="noopener"><Icon name="youtube" size={17} /> Short</a>}
            {recap.instagram && <a className="btn social small" href={recap.instagram} target="_blank" rel="noopener"><Icon name="instagram" size={17} /> Reel</a>}
            {!embed && <FollowButtons compact />}
          </div>
        </section>

        {film && (
          <section>
            <SectionHead eyebrow="Why it matters · no spoilers" title="for doomsday" />
            <ol className="points">
              {(film.points ?? [film.matters]).map((p) => <li key={p}>{p}</li>)}
            </ol>
          </section>
        )}
      </div>

      {games.length > 0 && (
        <section>
          <SectionHead eyebrow="Play" title="games for this one" />
          <p className="spoiler-note">Spoilers inside: the games ask about the story, so play them after watching (or after the recap).</p>
          <div className="tiles">
            {games.map((g) => (
              <button key={g.def.key} className="tile" onClick={() => setPlaying(g.def)}>
                <div className="tile-art">{g.art ? <img src={"/" + g.art} alt="" loading="lazy" /> : <img src={`/backdrops/${id}.webp`} alt="" loading="lazy" />}</div>
                <span className="tag">{g.tag}</span>
                <h3>{g.def.title}</h3>
                {best[g.def.key] != null && <span className="best">Best: {best[g.def.key]} pts</span>}
              </button>
            ))}
          </div>
          {id.startsWith("loki") && (
            <Link to="/games/tva" className="nextfilm tva-link">
              <img src="/backdrops/loki-2.webp" alt="" loading="lazy" style={{ aspectRatio: "1", objectFit: "cover" }} />
              <div>
                <span className="tag green">Share card</span>
                <h3>Make your own TVA card</h3>
                <p className="meta">Five cards to unlock as your XP grows.</p>
              </div>
              <Icon name="arrow" size={22} />
            </Link>
          )}
          {t.barcode && (
            <>
              <div className="film-strip"><img className="strip" src={"/" + t.barcode} alt={`${t.title} trailer as a strip of colours`} /></div>
              <p className="strip-note">This film in colour, made from its official trailers. <Link to="/games/colours" className="more" >Play the colour game</Link></p>
            </>
          )}
        </section>
      )}

      {next && (
        <section>
          <SectionHead eyebrow="Next on the list" title="keep going" />
          <Link to={`/t/${next.id}`} className="nextfilm">
            <img src={poster(next.id)} alt="" width="400" height="600" loading="lazy" />
            <div>
              <span className="tag">Must watch {n + 2} of {MUST.length}</span>
              <h3>{next.title}</h3>
              <p className="meta">{next.year} · {runtime(next.minutes)}</p>
            </div>
            <Icon name="arrow" size={22} />
          </Link>
        </section>
      )}

      <section>
        <FollowBand />
      </section>
      {playing && <GameStage game={playing} onClose={() => setPlaying(null)} />}
    </>
  );
}
