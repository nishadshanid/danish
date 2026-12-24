#!/usr/bin/env bash
# Slow, safe DM run (after the 2 Dec action block): DMs only, newest first, list refreshed every batch.
# First 60 DMs at ~30/hour, then ~60/hour. No comment replies. Stops for good on any error (incl. "We limit how often").
cd "$(dirname "$0")/../.."
IG="python3 -I scripts/ig/ig_comments.py"
sent=0
while true; do
  n=$($IG doom-run | head -1 | awk '{print $1}')
  echo "== $(date +%H:%M) refresh: $n waiting for a DM"
  [ "${n:-0}" -eq 0 ] && break
  if [ $sent -lt 60 ]; then gap=70,170; size=15; else gap=35,95; size=30; fi
  out=$($IG doom-run --send --dm-only --newest-first --limit=$size --gap=$gap 2>&1 | tee /dev/stderr)
  sent=$((sent + $(echo "$out" | grep -c ": OK$")))
  if echo "$out" | grep -q "stopping on error"; then echo "== $(date +%H:%M) STOPPED on an error"; exit 1; fi
done
echo "== $(date +%H:%M) all DMs done"
