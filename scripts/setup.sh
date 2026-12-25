#!/usr/bin/env bash
# Rebuild everything that is not in git, on a new machine (Linux x86-64, or macOS on Apple silicon / Intel).
#
#   bash scripts/setup.sh              everything below
#   bash scripts/setup.sh --lite       skip the two heavy parts (tts-venv ~1.7 GB, pylib-cut ~0.6 GB)
#   bash scripts/setup.sh --upscale    also fetch the RealESRGAN model (64 MB, scripts/upscale-photos.py)
#   bash scripts/setup.sh --save-memory   copy Claude's memory notes back into claude-memory/ (run before a commit)
#   bash scripts/setup.sh --load-memory   overwrite Claude's memory notes with claude-memory/ (after a git pull)
#
# Needs: node 20+, npm, python3 3.10+, curl, tar (and xz on Linux).
# macOS: install Homebrew first, then  brew install node python@3.12 ffmpeg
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

OS="$(uname -s)"; ARCH="$(uname -m)"
NEED="node npm python3 curl tar"; [ "$OS" = Linux ] && NEED="$NEED xz"
for c in $NEED; do
  command -v "$c" >/dev/null || { echo "missing: $c (install it and run again)"; exit 1; }
done
# The scripts call plain "python3", and the libraries below are built for whichever python3 that is.
python3 -c 'import sys; sys.exit(sys.version_info < (3, 10))' || {
  echo "python3 is $(python3 -V 2>&1), need 3.10 or newer."
  [ "$OS" = Darwin ] && echo "macOS: brew install python@3.12, open a new terminal, check 'python3 -V', run again."
  exit 1
}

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
  if [ -f "$1/.setup-done" ]; then echo "$1 already there"; return; fi
  rm -rf "$1"
  [ -x "$PIPENV/bin/pip" ] || mkvenv "$PIPENV"
  "$PIPENV/bin/pip" install --quiet --upgrade pip
  # Exact versions first; if this Python is too new or old for them, fall back to the newest ones.
  "$PIPENV/bin/pip" install --quiet --target "$1" -r "$2" || {
    echo "pinned versions failed, installing current versions instead"
    rm -rf "$1"
    "$PIPENV/bin/pip" install --quiet --target "$1" $(grep -v '^#' "$2" | sed 's/==.*//')
  }
  touch "$1/.setup-done"
}

say "ffmpeg (full build; Remotion's own ffmpeg lacks filters)"
if [ ! -x tools/ffmpeg/ffmpeg ]; then
  mkdir -p tools/ffmpeg
  if [ "$OS" = Darwin ]; then
    # No static build with every filter for Apple silicon, so use Homebrew's and link it where the scripts look.
    command -v ffmpeg >/dev/null || { command -v brew >/dev/null && brew install ffmpeg; }
    command -v ffmpeg >/dev/null || { echo "ffmpeg not found: install Homebrew (https://brew.sh), then run again"; exit 1; }
    ln -sf "$(command -v ffmpeg)" tools/ffmpeg/ffmpeg
    ln -sf "$(command -v ffprobe)" tools/ffmpeg/ffprobe
  else
    tmp="$(mktemp -d)"
    curl -fL -o "$tmp/ff.tar.xz" https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz \
      || curl -fL -o "$tmp/ff.tar.xz" https://johnvansickle.com/ffmpeg/old-releases/ffmpeg-7.0.2-amd64-static.tar.xz
    tar -xJf "$tmp/ff.tar.xz" -C tools/ffmpeg --strip-components=1
    rm -rf "$tmp"
  fi
fi
tools/ffmpeg/ffmpeg -version | head -1
# Every filter the voice and music scripts use.
have="$(tools/ffmpeg/ffmpeg -hide_banner -filters 2>/dev/null | awk '{print $2}')"
for f in loudnorm ebur128 alimiter afftdn deesser adeclick agate acompressor equalizer silencedetect silenceremove rubberband aecho; do
  printf '%s\n' "$have" | grep -qx "$f" || echo "WARNING: this ffmpeg has no '$f' filter; scripts that use it will fail"
done

say "python audio libraries (tools/pylib)"
pip_target tools/pylib "$REQ/requirements-pylib.txt"

say "deep-filter (voice clean-up)"
if [ ! -x tools/deepfilter/deep-filter ]; then
  case "$OS-$ARCH" in
    Linux-x86_64)  df=x86_64-unknown-linux-musl ;;
    Linux-aarch64) df=aarch64-unknown-linux-gnu ;;
    Darwin-arm64)  df=aarch64-apple-darwin ;;
    Darwin-x86_64) df=x86_64-apple-darwin ;;
    *) echo "no deep-filter build for $OS $ARCH"; exit 1 ;;
  esac
  mkdir -p tools/deepfilter
  curl -fL -o tools/deepfilter/deep-filter \
    "https://github.com/Rikorose/DeepFilterNet/releases/download/v0.5.6/deep-filter-0.5.6-$df"
  chmod +x tools/deepfilter/deep-filter
  # macOS blocks unsigned downloads: clear the quarantine flag and sign it for this machine.
  if [ "$OS" = Darwin ]; then
    xattr -d com.apple.quarantine tools/deepfilter/deep-filter 2>/dev/null || true
    codesign --force --sign - tools/deepfilter/deep-filter 2>/dev/null || true
  fi
fi
tools/deepfilter/deep-filter --version

say "yt-dlp (trailers)"
pip_target tools/ytdlp "$REQ/requirements-ytdlp.txt"

if [ "$LITE" = 0 ]; then
  say "rembg cut-outs for thumbnails (tools/pylib-cut)"
  pip_target tools/pylib-cut "$REQ/requirements-pylib-cut.txt"

  say "tts-venv: torch + Malayalam Whisper for the clean-take skill (large download)"
  if [ ! -f tools/tts-venv/.setup-done ]; then
    rm -rf tools/tts-venv
    mkvenv tools/tts-venv
    tools/tts-venv/bin/pip install --quiet --upgrade pip
    # Linux: take the CPU-only torch (much smaller than the CUDA one). macOS wheels come from PyPI.
    IDX=""; [ "$OS" = Linux ] && IDX="--extra-index-url https://download.pytorch.org/whl/cpu"
    tools/tts-venv/bin/pip install --quiet $IDX -r "$REQ/requirements-tts-venv.txt" || {
      echo "pinned versions failed, installing current versions instead"
      tools/tts-venv/bin/pip install --quiet $IDX $(grep -v '^#' "$REQ/requirements-tts-venv.txt" | sed 's/==.*//')
    }
    tools/tts-venv/bin/python -c 'import torch, transformers, librosa, soundfile, spandrel; print("torch", torch.__version__, "transformers", transformers.__version__)'
    touch tools/tts-venv/.setup-done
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
