# Sources: dd-magneto-profx (Character Journey ep 03: Professor X & Magneto)

## Voice
- Raw take: `recordings/dd-magneto-profx-raw.m4a`. Cleaned with `clean_take.py --tight --split=166.95`:
  - YouTube: `--drop=158.9-162.6,167.0-175.5,183.6-191.15`
  - Instagram: `--drop=158.9-162.6,167.0-187.3`
- Polished: `public/audio/narration-dd-magneto-profx-{yt,ig}.wav` (`process_voice --enhance --df`). Laid in untouched, with no stretching.
- Line starts: `scripts/doomsday/cuts-dd-magneto-profx-youtube.json`. Measured onsets; `w:magneto` 19.66 comes from an energy dip.

## Clips (official trailers / studio uploads, short excerpts)
| file | source |
|---|---|
| yt-kyQKi5-k0UU | X-Men: First Class trailer |
| yt-UrbHykKUfTM | X-Men: First Class trailer 2 |
| yt-pK2zYHWDZKo | X-Men: Days of Future Past trailer 1 |
| yt-6acRHWnfZAE | X-Men: Days of Future Past trailer 2 |
| yt-kH1XlwHQv9o | Marvel: "The X-Men Will Return" |
| yt-irVNGjRFZGk | Avengers: Doomsday official trailer |

- Cut spec: `scripts/doomsday/clips-magneto-profx.json` → `public/doomsday/magneto-profx/`
- Heads: `scripts/doomsday/heads-magneto-profx.json` (young Charles and Erik, from First Class)
- Reused clips: `xmen-2000/`, `xmen-2000-long/`, `x2-2003-long/`

## Music
"The Encounter" by Scott Buckley (www.scottbuckley.com.au), CC BY 4.0. Starts at 143.5 s, with dips under the Holocaust line and the end card.

## Build
`python3 -I scripts/doomsday/build-dd-magneto-profx.py youtube`, then `node scripts/render-platforms.mjs dd-magneto-profx youtube`
