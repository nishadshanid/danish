# Doomsday challenge ("highest score wins")

Built 2026-12-06. **Not live.** The real site shows nothing of it until `src/data/challenge.json` has `"live": true`
and the server part is deployed. The normal deploy (`npm run bd:deploy` from the repo root) does not include the server part.

## What it is
- Players join with an Instagram handle + 4-digit PIN. Scores are kept on the server, never on the phone.
- Each day (India time) each of the 9 games counts twice; the better score of the day is kept. Opening a game uses a play.
- Highest total at the end wins; level scores: first to get there.
- The ranking is not on the site. The owner page `/desk` shows it and makes the Top 10 image for Instagram Stories.

## Files
- `functions/api/[[path]].ts` server (join, start, finish, me, owner/board, owner/player, owner/mark); `functions/_limits.ts` per-game limits.
- `src/data/challenge.json` live switch, start, end, plays per day (read by both the site and the server).
- `src/challenge.ts`, `src/components/Challenge.tsx` (join sheet, bar, rules), `src/games/Stage.tsx` (tickets), `src/components/Desk.tsx` (owner page).

## Try it on this computer
    cd site/doomsday
    VITE_CHALLENGE=1 npx vite build --outDir dist-challenge
    npx wrangler pages dev dist-challenge --d1 DB --binding SECRET=local-test-secret-123456 --binding OWNER_KEY=local-owner-key-1234 --binding CH_LIVE=1 --port 4731 --persist-to <any empty folder>
Site: http://localhost:4731/games · owner page: http://localhost:4731/desk (key `local-owner-key-1234`).

## Tests
- `node tools/challenge-check.mjs <outDir>`: 31 checks; needs a FRESH local server (empty `--persist-to` folder) and refuses any non-local address.
- `node tools/challenge-off-check.mjs`: the normal build on port 4730 shows no challenge and makes no server calls.

## Part 2: more games, hourly rounds, the Boss round
- **Points:** every game is worth up to 1,000 challenge points (`1000 × score ÷ that game's maximum`, maximums in `functions/_limits.ts`). Two plays a day per game, the better one is kept.
- **Rounds are dealt by the server:** each ticket carries a seed, the game builds its rounds from it (`setRandom` in `src/data.ts`), so no two plays are alike. Opening a game uses one of its plays.
- **New games:** Poster zoom, Odd one out, Higher or lower, Box office battle, Scrambled names, Build your team (`src/games/`). The team score is worked out on the server from the five picks; Doom's plan is secret per ticket.
- **Surprise rounds:** 5 secret hours a day between 9 am and 11 pm India time (`ROUNDS_PER_DAY`; the owner can add more on /desk), one play, same game for everyone in that hour, best 5 of the day count (`HOURLY_COUNT`). The site never shows the times ahead; the owner posts them with the "today's round times" Story image. **Boss round:** once a day, 15 mixed rounds, worth up to 2,000.
- **Owner page `/desk`:** "Schedule" sets the game, a title and double points for any hour or the Boss round (anything not set is automatic). Story images: Top 10, hourly round live, today's Boss round, new game.
- **Questions:** written ones in `src/data/trivia*.json` and the film files; made-fresh ones in `src/games/generate.ts`.
- **Tests (fresh local server each time):**
  - `node tools/question-check.mjs`
  - `node tools/challenge-check.mjs <outDir> http://localhost:4731 local-owner-key-1234 <persistFolder>`
  - `node tools/newgames-check.mjs <outDir>` (plays every new game in a headless phone; takes about 15 minutes)
  - `node tools/team-check.mjs`

## Live since 6 December 2026
- Cloudflare account: Danishofalltrades@gmail.com. Pages project `doomsdaycountdown`, D1 database `doomsday-challenge` (bound as `DB` in `wrangler.toml`).
- Secrets `SECRET` and `OWNER_KEY` are set for production and preview; copies are in `~/.secrets/doomsday-challenge.env` (`OWNER_KEY` is the /desk password).
- Deploy: `npm run bd:deploy` from the repo root (runs from `site/doomsday`, so `functions/` ships). Preview first: `npx wrangler pages deploy dist --project-name doomsdaycountdown --branch challenge-test`. Preview and live share the same database, so delete test players afterwards.
- Dates and the on/off switch: `src/data/challenge.json` (then deploy). To pause the challenge set `"live": false` and deploy.
- Never run the test tools against the live address.

## Limits to know
- The games run on the phone, so a programmer could still script perfect play at human speed. The log marks near-perfect and very quick
  games, and the winner must send a screen recording and DM from the handle.
- Sign-ups: 3 new handles a day per phone, 150 per network address (loose, because phone networks share addresses).
- A PIN can only be reset by the owner releasing the handle on /desk (the player then joins again from zero).
