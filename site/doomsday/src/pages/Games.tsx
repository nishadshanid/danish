import type { ReactNode } from "react";
import { Icon } from "../components/Icon";
import { PosterCard } from "../components/Poster";
import { XpBar, XpCard } from "../components/Profile";
import { ChallengeBar, LiveCards, PlaysMark } from "../components/Challenge";
import { challengeOn } from "../challenge";
import { claimsOpen } from "../offers";
import { useLive } from "../challenge";
import { FollowBand, SectionHead } from "../components/ui";
import { MUST, poster } from "../data";
import { Character } from "../games/Character";
import { Colours } from "../games/Colours";
import { First } from "../games/First";
import { Daily } from "../games/Daily";
import { Mega } from "../games/Mega";
import { Memory } from "../games/Memory";
import { Pixel } from "../games/Pixel";
import { dailyState, daysLeft, recordDaily } from "../games/pool";
import { Slide } from "../games/Slide";
import { GameStage, type GameDef } from "../games/Stage";
import { Timeline } from "../games/Timeline";
import { Tva } from "../games/Tva";
import { Word } from "../games/Word";
import { Higher } from "../games/Higher";
import { Odd } from "../games/Odd";
import { Scramble } from "../games/Scramble";
import { Team } from "../games/Team";
import { Zoom } from "../games/Zoom";
import { Link, navigate } from "../router";
import { useStore } from "../store";
import { fmt, GAME_TYPES, useWonToday, VARIETY } from "../xp";

export interface Tile { id: string; group: "cards" | "team" | "quick" | "puzzles"; tag: string; title: string; line: string; art: ReactNode; wide?: boolean; bright?: boolean }

const art = (src: string, fill = false) => <img src={src} alt="" loading="lazy" className={fill ? "strip" : ""} />;
const duo = (a: string, b: string) => (
  <span className="art-duo">
    <img src={poster(a)} alt="" loading="lazy" />
    <img src={poster(b)} alt="" loading="lazy" />
  </span>
);

export const GAME_TILES: Tile[] = [
  { id: "character", group: "cards", tag: "Share card", title: "Which Doomsday character are you?", line: "9 questions, 24 possible heroes and villains. A card for your story.", art: art("/art/doom-stand.webp"), bright: true },
  { id: "tva", group: "cards", tag: "Share card", title: "Make your TVA card", line: "Five cards to unlock as your XP grows. Your photo, your name, your crime.", art: art("/backdrops/loki-2.webp"), bright: true },
  { id: "team", group: "team", tag: "Strategy", title: "Build your team", line: "Pick 5 heroes inside the budget and stop Doom's plan. No questions.", art: art("/art/doom-throne.webp"), wide: true, bright: true },
  { id: "first", group: "quick", tag: "Streak", title: "Which came first?", line: "Two posters. Tap the older one. One mistake ends it.", art: duo("x-men", "endgame"), wide: true, bright: true },
  { id: "colours", group: "quick", tag: "Picture", title: "Guess the film from its colours", line: "A film's trailers squeezed into stripes. 3 lives.", art: art("/barcodes/no-way-home.webp", true), bright: true },
  { id: "pixel", group: "quick", tag: "Picture", title: "Pixel poster", line: "A blocky poster that sharpens. Name it early.", art: <img src={poster("infinity-war")} alt="" loading="lazy" className="pixel-art" /> },
  { id: "mega", group: "quick", tag: "Quiz", title: "The mega quiz", line: "Every film, mixed. Three levels up to Doom mode.", art: art("/backdrops/infinity-war.webp") },
  { id: "zoom", group: "quick", tag: "Picture", title: "Poster zoom", line: "A tiny piece of a poster pulls back. Name it early.", art: <img src={poster("endgame")} alt="" loading="lazy" className="zoom-art" /> },
  { id: "odd", group: "quick", tag: "Think", title: "Odd one out", line: "Four pictures. One does not belong.", art: duo("x2", "avengers") },
  { id: "higher", group: "quick", tag: "Streak", title: "Higher or lower", line: "Two films. Which one is longer?", art: duo("endgame", "thor"), bright: true },
  { id: "boxoffice", group: "quick", tag: "Streak", title: "Box office battle", line: "Two films. Which one made more money?", art: duo("no-way-home", "deadpool-wolverine"), bright: true },
  { id: "timeline", group: "puzzles", tag: "Puzzle", title: "Timeline", line: "Six posters. Put them in release order.", art: art("/backdrops/endgame.webp") },
  { id: "memory", group: "puzzles", tag: "Puzzle", title: "Memory match", line: "Find the poster pairs in 60 seconds.", art: art("/backdrops/avengers.webp") },
  { id: "slide", group: "puzzles", tag: "Puzzle", title: "Sliding poster", line: "A poster in 9 tiles, one missing. Fix it.", art: art("/backdrops/multiverse-of-madness.webp") },
  { id: "word", group: "puzzles", tag: "Word", title: "Codename", line: "A five-letter Marvel name. Six tries.", art: art("/backdrops/x2.webp") },
  { id: "scramble", group: "puzzles", tag: "Word", title: "Scrambled names", line: "A hero's name with the letters mixed up.", art: art("/backdrops/thunderbolts.webp") },
];
export const gamePath = (id: string) => `/games/${id}`;

const def = (id: string, title: string, render: GameDef["render"], extra: Partial<GameDef> = {}): GameDef => ({ key: id, title, shareAs: title, path: gamePath(id), render, ...extra });
const STAGE: Record<string, GameDef> = {
  colours: def("colours", "Guess the film from its colours", (p) => <Colours {...p} />),
  first: def("first", "Which came first?", (p) => <First {...p} />),
  pixel: def("pixel", "Pixel poster", (p) => <Pixel {...p} />),
  mega: def("mega", "The mega quiz", (p) => <Mega {...p} />),
  timeline: def("timeline", "Timeline", (p) => <Timeline {...p} />),
  memory: def("memory", "Memory match", (p) => <Memory {...p} />),
  slide: def("slide", "Sliding poster", (p) => <Slide {...p} />),
  word: def("word", "Codename", (p) => <Word {...p} />),
  zoom: def("zoom", "Poster zoom", (p) => <Zoom {...p} />),
  odd: def("odd", "Odd one out", (p) => <Odd {...p} />),
  higher: def("higher", "Higher or lower", (p) => <Higher {...p} mode="time" />),
  boxoffice: def("boxoffice", "Box office battle", (p) => <Higher {...p} mode="money" />),
  scramble: def("scramble", "Scrambled names", (p) => <Scramble {...p} />),
  team: def("team", "Build your team", (p) => <Team {...p} />),
  daily: def("daily", "Daily challenge", (p) => <Daily {...p} />, { shareAs: `today's Daily challenge (${daysLeft()} days to Doomsday)`, xpBonus: () => (dailyState().doneToday ? 0 : 500), onResult: (r) => recordDaily(r.points) }),
};

/** Today's challenge banner, used on Home and on the Games page. */
export function DailyCard() {
  useStore("daily", {}); // re-render when today's result is saved
  const d = dailyState();
  return (
    <Link to={gamePath("daily")} className="daily">
      <div className="daily-day">
        <b>{daysLeft()}</b>
        <span>days left</span>
      </div>
      <div className="daily-text">
        <p className="eyebrow">Daily challenge</p>
        <h3>{d.doneToday ? `Done today: ${d.today} pts` : "7 mixed rounds. Same for everyone today. +500 XP bonus."}</h3>
        <p className="muted">{d.streak > 0 ? `${d.streak}-day streak. ` : ""}{d.doneToday ? "Come back tomorrow for a new one, or try to beat your score." : "Play every day until the 17th to keep your streak."}</p>
      </div>
      <span className={`daily-go ${d.doneToday ? "done" : ""}`}><Icon name={d.doneToday ? "check" : "arrow"} size={22} /></span>
    </Link>
  );
}

/** Today's variety bonus: how many kinds of game are won, and what the next step pays. */
export function VarietyLine() {
  const won = useWonToday();
  const next = VARIETY.find((v) => won.length < v.need);
  return (
    <p className="variety">
      <b>{won.length} of {GAME_TYPES.length}</b> kinds of game won today.{" "}
      {next ? <>Win {next.need} for the {next.name}: <b>+{fmt(next.bonus)} XP</b>.</> : <>Both variety bonuses earned. Back tomorrow for more.</>}
    </p>
  );
}

function Tiles({ group, best, feature = false }: { group: Tile["group"]; best: Record<string, number>; feature?: boolean }) {
  const won = useWonToday();
  return (
    <div className={`tiles ${feature ? "feature" : ""}`}>
      {GAME_TILES.filter((g) => g.group === group).map((g) => (
        <Link key={g.id} to={gamePath(g.id)} className={`tile ${g.wide ? "wide" : ""}`}>
          <div className={`tile-art ${g.bright ? "bright" : ""}`}>{g.art}</div>
          <span className="tag green">{g.tag}</span>
          <h3>{g.title}</h3>
          {best[g.id] != null && <span className="best">Best: {best[g.id]} pts</span>}
          {won.includes(g.id) && <span className="won-today">Won today</span>}
          <PlaysMark game={g.id} />
        </Link>
      ))}
    </div>
  );
}

/** This hour's round and the Boss round are ordinary games played under their own challenge slot. */
function special(play: string | undefined, live: ReturnType<typeof useLive>): GameDef | undefined {
  if (play === "boss") return { key: "boss", title: live?.boss.name ?? "Boss round", shareAs: "today's Boss round", path: "/games", slot: "boss", render: (p) => <Daily {...p} boss /> };
  if (play === "hour" && live?.hourly && STAGE[live.hourly.game]) return { ...STAGE[live.hourly.game], key: "hour", chGame: live.hourly.game, title: `Surprise round: ${live.hourly.name}`, shareAs: "the surprise round", path: "/games", slot: "hour", xpBonus: undefined, onResult: undefined };
  return undefined;
}

export function Games({ play }: { play?: string }) {
  const [best] = useStore<Record<string, number>>("best", {});
  const live = useLive();
  const game = play ? STAGE[play] ?? special(play, live) : undefined;
  const close = () => navigate("/games", { keepScroll: true });
  return (
    <>
      <section className="page-title art" style={{ backgroundImage: "url(/art/doom-back.webp)" }}>
        <p className="eyebrow">Games, quizzes and puzzles</p>
        <h1>play</h1>
        <p>Every game adds XP. Level up from Variant to Timekeeper and unlock a new TVA card each time.</p>
      </section>
      <section style={{ marginTop: 18 }}>
        <ChallengeBar />
        <LiveCards />
      </section>
      <Link to="/rules" className="rules-link">
        <span><b>Rules</b> · {challengeOn() ? "how the challenge and the giveaway work" : claimsOpen() ? "how the giveaway works" : "the giveaways are over"}</span>
        <Icon name="arrow" size={16} />
      </Link>

      <section style={{ marginTop: 22 }}>
        <SectionHead eyebrow="Make and share" title="your doomsday cards" />
        <Tiles group="cards" best={best} feature />
      </section>
      <section>
        <SectionHead eyebrow="New · no questions" title="build your team" />
        <Tiles group="team" best={best} feature />
      </section>
      <section>
        <XpBar />
      </section>
      <section>
        <DailyCard />
        <VarietyLine />
      </section>
      <section>
        <SectionHead eyebrow="Quick games" title="how well do you know them?" />
        <Tiles group="quick" best={best} />
      </section>
      <section>
        <SectionHead eyebrow="Puzzles" title="take your time" />
        <Tiles group="puzzles" best={best} />
      </section>
      <section>
        <SectionHead eyebrow="By film" title="every must-watch has its own" />
        <div className="grid">
          {MUST.map((t, i) => (
            <PosterCard key={t.id} t={t} rank={i + 1} tick={false} onOpen={() => navigate(`/t/${t.id}`)} />
          ))}
        </div>
      </section>

      <section>
        <FollowBand line="New games drop with every recap. Follow so you don't miss one." />
      </section>
      {game && <GameStage game={game} onClose={close} />}
      {play === "character" && <Character onClose={close} />}
      {play === "tva" && <Tva onClose={close} />}
      {play === "xp" && <XpCard onClose={close} />}
    </>
  );
}
