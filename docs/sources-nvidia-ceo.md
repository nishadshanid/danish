# Sources: nvidia-ceo

## Music (all CC BY 4.0, Kevin MacLeod, incompetech.com)
- "Sneaky Snitch": the scandal, told as comedy (start to "the loss is not small")
- "Inspired": what NVIDIA lost (founder, 33 years, gaming to AI)
- "Hidden Agenda": the resignation, the job ad and the punchline

Originals are in `music/nvidia/`; `scripts/make-bgm-nvidia-ceo.py` arranges them to the shot timings (re-run after any timing change).

### Credit line for the description
Music: "Sneaky Snitch", "Inspired" and "Hidden Agenda" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0, https://creativecommons.org/licenses/by/4.0/

## Photos
Supplied by the user in `public/NVIDIA/` (press and promo images; rights belong to their owners, logos to NVIDIA and AMD). Tidy copies used by the scenes are in `public/NVIDIA/up/`:
- `jensen`, `card`, `hq`, `kress`: upscaled with `scripts/upscale-photos.py` (`--blend=0.7`). `kress` comes from a 235×177 original and stays soft.
- `stage`, `young`, `racks`: plain resize.
- `nvidia-logo`, `nvidia-eye`, `amd-logo`: white background removed, dark lettering turned white for the dark screen.

The two women named in the reports are not shown as photos, only as "?" silhouettes.

## Facts checked (13 Nov 2026)
- Confirmed by NVIDIA's 8-K: Jensen Huang resigned as CEO on 12 Nov 2026; CFO Colette Kress is interim CEO; the board is searching for a successor. No reason was given by the company.
- NVIDIA was founded in 1993 by Jensen Huang, Chris Malachowsky and Curtis Priem; Huang was CEO for 33 years.
- The stock fell more than 13% in early trading on 12 Nov (CNBC); the "−13%" on screen is labelled as early trading.
- Reported, not confirmed: a relationship with Alice Huang, a Chinese business executive US authorities suspected of links to Chinese intelligence (NYT/FT/WSJ reporting, relayed by NBC, ABC and others), and reports of other relationships. Later reports say US intelligence found no proof she was a spy; Huang denies compromising national security. On screen these shots carry a "REPORTED" tag and the stamp says "suspicion only".
- Links: https://www.sec.gov/Archives/edgar/data/0001045810/000104581026000082/nvidiaannouncesceotransiti.htm · https://abcnews.com/Business/nvidia-ceo-jensen-huang-resigns-amid-alleged-affair/story?id=138076256 · https://www.cnbc.com/2026/11/12/nvidia-jensen-huang-ceo-live-updates.html · https://www.nbcnews.com/tech/tech-news/nvidia-ceo-jensen-huang-resigns-reports-extramarital-relationships-rcna608402 · https://en.wikipedia.org/wiki/Jensen_Huang_spying_scandal

## Rebuild
- `python3 -I scripts/voice/process_voice.py nvidia-ceo recordings/nvidia-ceo.m4a --enhance --df`
- `python3 -I scripts/voice/sync_voice.py nvidia-ceo --lead=0.2 --tail=0.25 --cuts=6.152,7.764,10.42,16.058,19.467,24.577,30.488,37.422,43.209,47.34,50.47,54.1,57.914,64.082,70.316,74.72,78.196,83.403,91.205,93.027,96.335,100.608`
- `python3 -I scripts/make-bgm-nvidia-ceo.py`
- `npm run platforms -- nvidia-ceo youtube` → `out/nvidia-ceo-youtube.mp4`
- The event times in each shot's `props` (`at`, `at2`, `stampAt`…) were set by hand from the word timings; sync does not move them, so edit `src/data/stories/nvidia-ceo.json` and re-run sync. `transitionSec` is 0.2667 (exactly 8 frames) so picture and voice do not drift.
