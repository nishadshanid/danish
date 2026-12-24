#!/usr/bin/env python3
"""Music bed for a Movies & Series Suggestions video (same bed on both platforms; non-copyrighted track).

    python3 -I scripts/movies/make-bgm.py <id> <source file> [start_sec] [lufs]

The source is looped (its trailing silence trimmed) when it is shorter than the video.
Output: public/audio/bgm-<id>.wav. Re-run after any timing change.
"""
import json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FF = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
sid, src = sys.argv[1], sys.argv[2]
start = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
lufs = sys.argv[4] if len(sys.argv) > 4 else "-20"
story = json.load(open(os.path.join(ROOT, "src", "data", "stories", f"{sid}.timed.json")))
tr = story.get("transitionSec", 0.4)
length = sum(s["durationSec"] for s in story["shots"]) - tr * (len(story["shots"]) - 1)
out = os.path.join(ROOT, "public", "audio", f"bgm-{sid}.wav")
af = (f"silenceremove=stop_periods=1:stop_duration=0.4:stop_threshold=-50dB,aloop=loop=3:size=2e9,atrim={start}:{start + length + 0.5},asetpts=PTS-STARTPTS,"
      f"afade=t=in:d=0.6,afade=t=out:st={length - 2.5}:d=2.5,loudnorm=I={lufs}:TP=-3:LRA=14")
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", af, "-ar", "48000", "-ac", "2", out], check=True)
print(f"{out}  ({length:.1f}s from {start:.0f}s of {os.path.basename(src)})")
