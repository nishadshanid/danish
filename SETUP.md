# Setting up on another machine

This repo is the **workshop**: everything needed to make a new video with Claude Code. It is not a backup of the finished videos.

## First time

Works on Linux x86-64 and on macOS (Apple silicon or Intel). Needs `git`, `node` 20+, `python3` 3.10+, `curl`, and Claude Code.

**Mac, once before anything else** (the Python that ships with macOS is too old):

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"   # if Homebrew is missing
brew install git node python@3.12 ffmpeg
python3 -V        # must say 3.10 or newer; if not, open a new terminal
```

Then, on either system:

```bash
git clone git@github.com:nishadshanid/danish.git Videos
cd Videos
bash scripts/setup.sh        # add --lite to skip the two big downloads
npx tsc --noEmit             # should print nothing
claude                       # start a chat, give the script + recording
```

`scripts/setup.sh` does this, and skips whatever is already there:

| Step | Result | Used by |
|---|---|---|
| `npm ci` | `node_modules/` | Remotion renders |
| ffmpeg (Linux: static build; Mac: links to Homebrew's) | `tools/ffmpeg/` | all audio work, mastering |
| Python audio libraries | `tools/pylib/` | `scripts/voice/*.py` (run with `python3 -I`) |
| deep-filter 0.5.6 | `tools/deepfilter/` | `process_voice.py --df`, `clean_take.py` |
| yt-dlp | `tools/ytdlp/` | trailers for movie videos |
| rembg (skipped by `--lite`) | `tools/pylib-cut/` | `scripts/thumbs/cutout.py` |
| torch + transformers (skipped by `--lite`, about 1 GB) | `tools/tts-venv/` | the `clean-take` skill (Malayalam Whisper, downloaded on first use) |
| memory notes | `~/.claude/projects/<this folder>/memory/` | Claude's memory of past feedback |
| `make-audio` | `public/audio/bgm-*.wav`, SFX | default music |

Options: `--upscale` also fetches the RealESRGAN model for `scripts/upscale-photos.py`.

The package versions are pinned in `scripts/setup/requirements-*.txt` (taken from the main machine, Python 3.12). If a pinned install fails on a different Python, the script installs current versions instead.

### Mac notes

- The scripts and docs call `tools/ffmpeg/ffmpeg`; on a Mac that is a link to Homebrew's ffmpeg. The setup prints a warning for any audio filter that build lacks.
- `remotion.config.ts` picks the GPU renderer by system (`angle` on macOS, `angle-egl` on Linux). If a render shows a blank 3D scene, try `--gl=swangle`.
- The setup was written on Linux. The Mac branch (Homebrew ffmpeg, the Mac deep-filter binary, Mac torch wheels) was checked for syntax and working download links, but first run on a real Mac is the real test: if a step fails, tell Claude the error and let it fix `scripts/setup.sh`.
- Checked from Linux: every pinned Python package has an Apple-silicon build for Python 3.12. On an **Intel** Mac, torch stopped at 2.2.2, so the `clean-take` environment falls back to older versions and may not work; everything else is fine there.
- Memory notes go to `~/.claude/projects/<folder path with dashes>/memory/`, worked out from where you cloned.

## Copy by hand (never in git)

- `~/.secrets/instagram.env`: Instagram comments script (`scripts/ig/ig_comments.py`)
- `~/.secrets/doomsday-challenge.env`: Doomsday watch-hub site
- Cloudflare login (`npx wrangler login`) if the site has to be deployed from this machine
- The GitHub SSH key for this account
- Optional: the `earshot` audio-checking CLI and its Claude skill (`~/.claude/skills/earshot`)

## What is in the repo

`CLAUDE.md`, `docs/`, `.claude/skills/`, `claude-memory/`, `src/` (engine, scenes, every story JSON), `scripts/`, `characters/` and `logo/` (Danish and Jack art), `public/fonts`, `public/brand`, `public/characters`, `public/audio/sfx`, `public/movies/platforms`, the PCL fonts, the two reusable voice pieces for the YouTube version (`recordings/dd-incursion-subscribe.m4a`, `recordings/chibi-tb-youtube.wav`), and the source of the two sites in `site/`.

## What is not

These stay on the main machine. Old videos cannot be re-rendered without them.

- `out/`: finished videos and thumbnails
- `recordings/`: all other voice takes
- `media-src/`, `music/`, `Doomsday/`, `reference/`: clips, music, reference files
- `public/` folders of single videos (`doomsday`, `sanju`, `movies/<ep>`, `thumbs`, …) and `public/audio/narration-*`, `bgm-*`
- `Winners List/`, `Doomsday Winner Ticket/`: people's details

To rebuild one old video elsewhere, copy its recording and its `public/<folder>` over by hand; the voice report in `docs/voice-report-<id>.md` has the exact cuts.

## Keeping machines in step

After a video, on the machine you worked on:

```bash
bash scripts/setup.sh --save-memory     # Claude's new notes -> claude-memory/
git add -A && git commit -m "<video id>" && git push
```

On the other machine:

```bash
git pull
bash scripts/setup.sh --load-memory     # overwrites that machine's notes with the pulled ones
```

Finish and push on one machine before starting on another; the memory notes are plain copies and are not merged.
