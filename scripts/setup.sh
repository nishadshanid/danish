#!/usr/bin/env bash
# Rebuild everything that is not in git, on a new machine (Linux x86-64).
#
#   bash scripts/setup.sh              everything below
#   bash scripts/setup.sh --lite       skip the two heavy parts (tts-venv ~1.7 GB, pylib-cut ~0.6 GB)
#   bash scripts/setup.sh --upscale    also fetch the RealESRGAN model (64 MB, scripts/upscale-photos.py)
#   bash scripts/setup.sh --save-memory   copy Claude's memory notes back into claude-memory/ (run before a commit)
#   bash scripts/setup.sh --load-memory   overwrite Claude's memory notes with claude-memory/ (after a git pull)
#
# Needs: node 20+, npm, python3, curl, tar, xz.
# Safe to run again: finished steps are skipped.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
REQ="$ROOT/scripts/setup"
MEM="$HOME/.claude/projects/$(printf '%s' "$ROOT" | sed 's/[^A-Za-z0-9]/-/g')/memory"

LITE=0; UPSCALE=0
for a in "$@"; do
  case "$a" in
    --lite) LITE=1 ;;
    --upscale) UPSCALE=1 ;;
    --save-memory)
      [ -d "$MEM" ] || { echo "no memory folder at $MEM"; exit 1; }
      mkdir -p claude-memory && cp -a "$MEM/." claude-memory/
      echo "memory notes copied to claude-memory/ (commit them)"; exit 0 ;;
    --load-memory)
      mkdir -p "$MEM" && cp -a claude-memory/. "$MEM/"
      echo "memory notes copied to $MEM"; exit 0 ;;
    *) echo "unknown option: $a"; exit 1 ;;
  esac
done

say() { printf '\n== %s\n' "$*"; }

for c in node npm python3 curl tar xz; do
  command -v "$c" >/dev/null || { echo "missing: $c (install it and run again)"; exit 1; }
done

# Make a virtualenv with pip in it. Debian/Ubuntu ship python3 without ensurepip unless python3-venv is
# installed; in that case build the venv bare and fetch pip with get-pip.py.
mkvenv() {
  python3 -m venv "$1" 2>/dev/null && [ -x "$1/bin/pip" ] && return 0
  rm -rf "$1"
  python3 -m venv --without-pip "$1"
  curl -fsSL https://bootstrap.pypa.io/get-pip.py | "$1/bin/python" - --quiet
}

say "node packages"
[ -d node_modules/remotion ] || npm ci

mkdir -p tools

# A private pip, so nothing is installed into the system Python.
PIPENV="$ROOT/tools/.pipenv"
pip_target() {  # pip_target <folder> <requirements file>
  if [ -d "$1" ] && [ -n "$(ls -A "$1" 2>/dev/null)" ]; then echo "$1 already there"; return; fi
  [ -x "$PIPENV/bin/pip" ] || mkvenv "$PIPENV"
  "$PIPENV/bin/pip" install --quiet --upgrade pip
  # Exact versions first; if this Python is too new or old for them, fall back to the newest ones.
  "$PIPENV/bin/pip" install --quiet --target "$1" -r "$2" || {
    echo "pinned versions failed, installing current versions instead"
    rm -rf "$1"
    "$PIPENV/bin/pip" install --quiet --target "$1" $(sed 's/==.*//' "$2")
  }
}

say "ffmpeg (full static build; Remotion's own ffmpeg lacks filters)"
if [ ! -x tools/ffmpeg/ffmpeg ]; then
  tmp="$(mktemp -d)"
  curl -fL -o "$tmp/ff.tar.xz" https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz \
    || curl -fL -o "$tmp/ff.tar.xz" https://johnvansickle.com/ffmpeg/old-releases/ffmpeg-7.0.2-amd64-static.tar.xz
  mkdir -p tools/ffmpeg && tar -xJf "$tmp/ff.tar.xz" -C tools/ffmpeg --strip-components=1
  rm -rf "$tmp"
fi
tools/ffmpeg/ffmpeg -version | head -1

say "python audio libraries (tools/pylib)"
pip_target tools/pylib "$REQ/requirements-pylib.txt"

say "deep-filter (voice clean-up)"
if [ ! -x tools/deepfilter/deep-filter ]; then
  mkdir -p tools/deepfilter
  curl -fL -o tools/deepfilter/deep-filter \
    https://github.com/Rikorose/DeepFilterNet/releases/download/v0.5.6/deep-filter-0.5.6-x86_64-unknown-linux-musl
  chmod +x tools/deepfilter/deep-filter
fi

say "yt-dlp (trailers)"
pip_target tools/ytdlp "$REQ/requirements-ytdlp.txt"

if [ "$LITE" = 0 ]; then
  say "rembg cut-outs for thumbnails (tools/pylib-cut)"
  pip_target tools/pylib-cut "$REQ/requirements-pylib-cut.txt"

  say "tts-venv: torch + Malayalam Whisper for the clean-take skill (large download)"
  if [ ! -x tools/tts-venv/bin/python ]; then
    mkvenv tools/tts-venv
    tools/tts-venv/bin/pip install --quiet --upgrade pip
    tools/tts-venv/bin/pip install --extra-index-url https://download.pytorch.org/whl/cpu -r "$REQ/requirements-tts-venv.txt" || {
      echo "pinned versions failed, installing current versions of the main packages instead"
      tools/tts-venv/bin/pip install --extra-index-url https://download.pytorch.org/whl/cpu \
        torch torchaudio transformers librosa soundfile noisereduce scipy numpy pillow spandrel
    }
  fi
fi

if [ "$UPSCALE" = 1 ] && [ ! -f tools/models/RealESRGAN_x4plus.pth ]; then
  say "RealESRGAN model"
  mkdir -p tools/models
  curl -fL -o tools/models/RealESRGAN_x4plus.pth \
    https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth
fi

say "Claude memory notes"
if [ -d "$MEM" ] && [ -n "$(ls -A "$MEM" 2>/dev/null)" ]; then
  echo "memory already exists at $MEM, left alone (use --load-memory to overwrite)"
else
  mkdir -p "$MEM" && cp -a claude-memory/. "$MEM/"
  echo "copied to $MEM"
fi

say "generated music and SFX (public/audio)"
node scripts/make-audio.mjs || echo "make-audio failed; run 'npm run make-audio' by hand"

say "done. Check with: npx tsc --noEmit"
