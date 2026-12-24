import { PosterCard } from "../components/Poster";
import { Icon } from "../components/Icon";
import { Countdown, FollowBand, SectionHead } from "../components/ui";
import { MUST, poster, runtime, TITLES } from "../data";
import { Link, navigate } from "../router";
import { useWatched } from "../store";
import { DailyCard, GAME_TILES, gamePath } from "./Games";

export function Home() {
  const { has } = useWatched();
  const seen = MUST.filter((t) => has(t.id)).length;
  const next = MUST.find((t) => !has(t.id));
  const left = MUST.filter((t) => !has(t.id)).reduce((a, t) => a + t.minutes, 0);

  return (
    <>
      <section className="hero">
        <div className="hero-art" aria-hidden="true" />
        <p className="eyebrow">In cinemas 17 December 2026</p>
        <h1>
          doomsday <em>countdown</em>
        </h1>
        <p className="hero-lead">What to watch, quick recaps and games before Avengers: Doomsday.</p>
        <Countdown />
        <div className="hero-cta">
          <Link to="/watch" className="btn primary">Start the watch list <Icon name="arrow" size={18} /></Link>
          <Link to="/games" className="btn ghost"><Icon name="games" size={18} /> Play</Link>
        </div>
      </section>

      <section>
        <DailyCard />
      </section>

      <section>
        <SectionHead eyebrow="Your progress" title={next ? "up next" : "all caught up"} />
        {next ? (
          <div className="next-wrap">
          <Link to={`/t/${next.id}`} className="next">
            <img src={poster(next.id)} alt="" width="400" height="600" />
            <div>
              <span className="tag green">Must watch {MUST.indexOf(next) + 1} of {MUST.length}</span>
              <h3>{next.title}</h3>
              <p className="muted">{next.year} · {runtime(next.minutes)} · {next.note}</p>
              <div className="bar"><i style={{ width: `${(seen / MUST.length) * 100}%` }} /></div>
              <div className="next-foot">
                <span><b>{seen}</b> of {MUST.length} watched</span>
                <span>{runtime(left)} left</span>
              </div>
            </div>
          </Link>
          <img className="next-danish" src="/brand/danish-doom.webp" alt="" loading="lazy" />
          </div>
        ) : (
          <div className="final art" style={{ backgroundImage: "url(/art/doom-arms.webp)" }}>
            <p className="eyebrow">16 of 16</p>
            <h2>you're ready for doomsday</h2>
          </div>
        )}
      </section>

      <section>
        <SectionHead eyebrow="Marvel's official list" title="the 16 must-watch" right={<Link to="/watch" className="more">All {TITLES.length} titles <Icon name="arrow" size={15} /></Link>} />
        <div className="rail">
          {MUST.map((t, i) => (
            <PosterCard key={t.id} t={t} rank={i + 1} eager={i < 4} onOpen={() => navigate(`/t/${t.id}`)} />
          ))}
        </div>
      </section>

      <section>
        <SectionHead eyebrow="Play" title="games & quizzes" right={<Link to="/games" className="more">All games <Icon name="arrow" size={15} /></Link>} />
        <div className="tiles">
          {["character", "tva", "first", "colours", "mega", "memory"].map((id) => GAME_TILES.find((g) => g.id === id)!).map((g) => (
            <Link key={g.id} to={gamePath(g.id)} className="tile">
              <div className={`tile-art ${g.bright ? "bright" : ""}`}>{g.art}</div>
              <span className="tag green">{g.tag}</span>
              <h3>{g.title}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <FollowBand />
      </section>
    </>
  );
}
