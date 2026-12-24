/* All the rules in one place (/rules), so the Games page is only games. */
import { ChallengeRules, OffersOver } from "../components/Challenge";
import { GiveawayRules } from "../components/ui";
import { claimsOpen } from "../offers";
import { Link } from "../router";

export function Rules() {
  return (
    <>
      <section className="page-title">
        <p className="eyebrow">{claimsOpen() ? "How to win" : "Giveaways"}</p>
        <h1>rules</h1>
        <p>{claimsOpen() ? "Everything about the giveaways, step by step." : "The ticket giveaways are over. The games are still here."}</p>
      </section>
      <OffersOver page />
      <ChallengeRules />
      <GiveawayRules />
      <section style={{ marginTop: 22 }}>
        <Link to="/games" className="btn primary block">Back to the games</Link>
      </section>
    </>
  );
}
