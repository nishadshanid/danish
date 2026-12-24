#!/usr/bin/env bash
# Night run: DMs to "Doom" commenters (newest first, list refreshed every 50), then comment replies.
# Usage: bash scripts/ig/doom-night.sh >> log 2>&1
cd "$(dirname "$0")/../.."
IG="python3 -I scripts/ig/ig_comments.py"
while true; do
  n=$($IG doom-run | head -1 | awk '{print $1}')
  echo "== $(date +%H:%M) refresh: $n waiting for a DM"
  [ "${n:-0}" -eq 0 ] && break
  out=$($IG doom-run --send --dm-only --newest-first --limit=50 2>&1 | tee /dev/stderr)
  if echo "$out" | grep -q "stopping on error"; then
    echo "== DM run stopped on an error; going to replies"
    break
  fi
done
echo "== $(date +%H:%M) reply pass"
$IG reply-pass --send
echo "== $(date +%H:%M) all done"
