#!/usr/bin/env python3
"""Cut the two music beds for a "My Cup of Cinema" episode to its timed length.

    python3 -I scripts/make-bgm-cup.py <id> <ig|yt> <source file> <start_sec> [lufs]

Instagram (ig) uses the film's own score; YouTube (yt) a CC-BY track (credit it in the description).
Pick <start_sec> so the track's peak lands on the title reveal (cupReveal).
Output: public/audio/bgm-<id>-<ig|yt>.wav (render-platforms picks the right one for cup-* stories).
Re-run after any timing change.
"""
import json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FF = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
sid, plat, src, start = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
lufs = sys.argv[5] if len(sys.argv) > 5 else "-20"
story = json.load(open(os.path.join(ROOT, "src", "data", "stories", f"{sid}.timed.json")))
tr = story.get("transitionSec", 0.4)
length = sum(s["durationSec"] for s in story["shots"]) - tr * (len(story["shots"]) - 1)
out = os.path.join(ROOT, "public", "audio", f"bgm-{sid}-{plat}.wav")
af = f"atrim={start}:{start + length + 0.5},asetpts=PTS-STARTPTS,afade=t=in:d=1.0,afade=t=out:st={length - 2.5}:d=2.5,loudnorm=I={lufs}:TP=-3:LRA=14"
subprocess.run([FF, "-v", "error", "-y", "-i", src, "-af", af, "-ar", "48000", "-ac", "2", out], check=True)
print(f"{out}  ({length:.1f}s from {start:.0f}s of {os.path.basename(src)})")
