# Doomsday 10-day character countdown (Instagram Story 9:16 + post 3:4)

Schedule (user, 6 Dec): Doomsday opens in India on 17 Dec, so Day 10 = 7 Dec … Day 1 (Doom, "1 DAY TO GO") = 16 Dec.

Design v2 follows the user's reference `out/stories/countdown/reference.png` (6 Dec 2026): clean, plus a glitch that grows each day.
Code `src/series/doomsday/countdown.tsx`, render `node scripts/doomsday/render-countdown.mjs [days] | --preview=5,1`.

## Assets
- Film logo: TMDB movie 1003596, English logo l0 (Marvel Studios red mark) → `public/doomsday/src/doomsday/logo.png`.
- Font: Montserrat variable (OFL, google/fonts) → `public/fonts/Montserrat-Variable.ttf`.
- Channel logo green version: made from `logo/Updated Logo.png` → `public/doomsday/countdown/channel-logo-green.png`.
- Cut-outs: rembg `birefnet-general-lite` via `scripts/thumbs/cutout.py` → `public/thumbs/cut/cd-*.png`.

## Characters (official Doomsday character posters, MCU fandom wiki file pages; sources in media-src/doomsday/countdown/posters/)
| Day | Character | Source |
|---|---|---|
| 10 | Gambit | File:Gambit_Concept_Art.jpg (MCU wiki; official Deadpool & Wolverine costume art by David Masson San Gabriel, ©Marvel) — full body, film logo painted out before cutting |
| 9 | Wanda (Scarlet Witch) | File:Scarlet_Witch_suit_by_Andy_Park.png (official concept art, WandaVision-era suit — not a Doomsday costume) |
| 8 | Mister Fantastic | File:Mister_Fantastic_Doomsday.png (official promo render, white bg) |
| 7 | Cyclops | File:Cyclops_Doomsday.png (official promo render) |
| 6 | Magneto | File:Magneto_Doomsday.png (official promo render) |
| 5 | Professor X | File:Professor_X_Doomsday.png (official promo render) |
| 4 | Captain America (Sam Wilson) | File:Captain_America_Doomsday.png (official promo render) |
| 3 | Thor | File:Thor_Doomsday.png (official promo render) |
| 2 | Steve Rogers | File:Doomsday_-_Thor_and_Steve_Rogers_Poster.jpg (crop 0.38,0.19,0.57,0.70 of the pair poster) |
| 1 | Doctor Doom | File:Doomsday_-_Doctor_Doom_Poster.jpg (crop 0–68% height: head to boots, no rubble) |
Other official pair posters on the wiki: Captain America & Cyclops, Invisible Woman & Namor, M'Baku & Nightcrawler, Magneto & Black Panther,
Mystique & Loki, Professor X & Mister Fantastic, Red Guardian & Ant-Man, Thor & Steve Rogers, Winter Soldier & Shang-Chi.

Renders are cut from `media-src/doomsday/countdown/cand/<Name>-src.png` (scaled to 2400 px tall). `faceY` per day keeps glitch slices off the face.
Canva kit (6 Dec): user swapped Gambit for **Yelena Belova** in the character PNGs → `out/stories/countdown/characters/10-yelena-belova.png`,
from File:Black_Widow_Doomsday.png (official Doomsday promo render, MCU wiki, fetched at 3000 px wide; source `media-src/doomsday/countdown/cand/Black_Widow-src.png`).
