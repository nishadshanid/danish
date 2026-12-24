#!/usr/bin/env python3
"""Cut the BGM for a "എന്റെ കപ്പിലെ സിനിമ ചായ" episode to its timed length.

    python3 -I scripts/make-bgm-chaya.py chaya-1917 [start_sec]

Source: music/TheGreatSea.mp3, "The Great Sea" by Scott Buckley, CC-BY 4.0
(www.scottbuckley.com.au). Credit it in the description/caption.
From ~98 s the track keeps building to its full-orchestra peak (~205-225 s), so the
synopsis sits on the build and the awards → verdict → outro land on the peak.
Output: public/audio/bgm-<id>.wav at about -21.5 LUFS, true peak <= -3 dBFS.
Re-run after any timing change (e.g. after npm run voice).
"""
import json
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FF = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
sid = sys.argv[1]
start = float(sys.argv[2]) if len(sys.argv) > 2 else 98.0
story = json.load(open(os.path.join(ROOT, "src", "data", "stories", f"{sid}.timed.json")))
tr = story.get("transitionSec", 0.4)
length = sum(s["durationSec"] for s in story["shots"]) - tr * (len(story["shots"]) - 1)
out = os.path.join(ROOT, "public", "audio", f"bgm-{sid}.wav")
af = f"atrim={start}:{start + length + 0.5},asetpts=PTS-STARTPTS,afade=t=in:d=1.2,afade=t=out:st={length - 2.5}:d=2.5,loudnorm=I=-21.5:TP=-3:LRA=11"
subprocess.run([FF, "-v", "error", "-y", "-i", os.path.join(ROOT, "music", "TheGreatSea.mp3"), "-af", af, "-ar", "48000", "-ac", "2", out], check=True)
print(f"{out}  ({length:.1f}s from {start:.0f}s of the track)")
