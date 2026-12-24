import type { ReactNode } from "react";
import { Link, navigate, usePath } from "../router";
import { Icon } from "./Icon";
import { useXp, fmt } from "../xp";
import { ChallengeIntro, ChallengeStrip, JoinHost, OffersOver } from "./Challenge";
import { challengeOn } from "../challenge";
import { getStore } from "../store";
import { FollowHost, Giveaway, MiniCountdown, NameHost, ToastHost } from "./ui";

const TABS = [
  { to: "/", label: "Home", icon: "home" },
  { to: "/watch", label: "Watch", icon: "watch" },
  { to: "/recaps", label: "Recaps", icon: "recaps" },
  { to: "/games", label: "Games", icon: "games" },
];

export function Shell({ children }: { children: ReactNode }) {
  const path = usePath();
  const { xp, level } = useXp();
  const active = (to: string) => (to === "/" ? path === "/" : path.startsWith(to) || (to === "/watch" && path.startsWith("/t/")));
  return (
    <>
      <div className="aura" aria-hidden="true">
        <i /><i /><i />
      </div>
      <header className="topbar">
        <div className="topbar-in">
          <Link to="/" className="brand" aria-label="Doomsday Countdown, home">
            <img src="/brand/logo-mark.webp" alt="Danish of all Trades" width="436" height="216" />
          </Link>
          <nav className="topnav" aria-label="Sections">
            {TABS.map((t) => (
              <Link key={t.to} to={t.to} className={active(t.to) ? "on" : ""}>
                {t.label}
              </Link>
            ))}
          </nav>
          <div className="topbar-right">
            <Link to="/games/xp" className="xp-chip" aria-label={`${level.name}, ${xp} XP. Open your XP card`}>
              <b>{level.name}</b> {fmt(xp)} XP
            </Link>
            <span className="topbar-clock">
              <Icon name="clock" size={15} />
              <MiniCountdown />
            </span>
          </div>
        </div>
        <ChallengeStrip />
        <OffersOver />
      </header>
      <main className="page" key={path}>
        {children}
      </main>
      <footer className="footer">
        <img src="/brand/logo-mark.webp" alt="Danish of all Trades" width="436" height="216" loading="lazy" />
        <p><b>Doomsday Countdown</b> · a series by Danish of all Trades</p>
        <p>Fan-made guide. Not connected to Marvel or Disney.</p>
        <p>Posters and film details from TMDB. Streaming links from JustWatch.</p>
      </footer>
      <nav className="tabbar" aria-label="Sections">
        {TABS.map((t) => (
          <Link key={t.to} to={t.to} className={active(t.to) ? "on" : ""}>
            <Icon name={t.icon} size={22} />
            <span>{t.label}</span>
          </Link>
        ))}
      </nav>
      <ToastHost />
      <NameHost />
      <FollowHost />
      <JoinHost />
      <ChallengeIntro hold={path.startsWith("/games/") || path.startsWith("/desk")} />
      {/* the challenge pop-up goes first; the lucky-draw pop-up waits for a later page */}
      <Giveaway hold={path.startsWith("/games/") || path.startsWith("/desk") || (challengeOn() && !getStore<boolean>("chIntro", false))} onPlay={() => navigate("/games")} />
    </>
  );
}
