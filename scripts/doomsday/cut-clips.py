#!/usr/bin/env python3
"""Cut muted, letterbox-free clips for a DOOMSDAY COUNTDOWN episode from downloaded source videos.

    python3 -I scripts/doomsday/cut-clips.py scripts/doomsday/clips-xmen-2000.json [name ...]

Spec: {"dir": "public/doomsday/<ep>", "h": 540 (output height, 16:9; 720 for landscape videos), "w": output width (default 16:9 of h), "clips": {name: {"segs": [[source, start, dur], ...], "min": seconds?, "eq": "gamma=1.6"? (lift a dark scene), "crop": "w:h:x:y"?, "stillAt": seconds?}}}
Sources are files in the spec's "src" folder (kept outside public/ so renders do not bundle them). Black bars are detected and cropped. If the joined segments are shorter than
"min", the picture is slowed (at most x1.6) and then the last frame is held to reach it (picture only; there is no sound in these clips). Writes <dir>/<name>.mp4
(spec "h" px high, default 540; 30 fps) and <dir>/<name>.jpg (a frame from the middle; "still": true writes only the jpg).
"""
import collections, json, os, re, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FF = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
spec = json.load(open(sys.argv[1]))
D = os.path.join(ROOT, spec["dir"])
OH = int(spec.get("h", 540))
OW = int(spec.get("w", OH * 16 // 9))  # "w": keep a wider source (e.g. 2.39:1 scope for full-screen pans)
os.makedirs(D, exist_ok=True)
only = sys.argv[2:]


def run(a):
    r = subprocess.run(a, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-800:])
    return r.stderr


def crop_of(src, start, dur):
    err = run([FF, "-hide_banner", "-ss", str(start), "-t", str(min(dur, 4)), "-i", src, "-vf", "cropdetect=limit=28:round=2:reset=0", "-f", "null", "-"])
    c = collections.Counter(re.findall(r"crop=(\d+:\d+:\d+:\d+)", err))
    return c.most_common(1)[0][0] if c else None


for name, c in spec["clips"].items():
    if only and name not in only:
        continue
    parts = []
    total = 0
    for i, (s, start, dur) in enumerate(c["segs"]):
        src = os.path.join(ROOT, spec["src"], s)
        cr = c.get("crop") or crop_of(src, start, dur)
        vf = (f"crop={cr}," if cr else "") + (f"eq={c['eq']}," if c.get("eq") else "") + f"scale=-2:{OH},fps=30,setsar=1"
        p = os.path.join(D, f".{name}.{i}.mp4")
        run([FF, "-hide_banner", "-y", "-ss", str(start), "-t", str(dur), "-i", src, "-an", "-vf", vf, "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", p])
        parts.append(p)
        total += dur
    want = c.get("min", 0)
    slow = 1.0 if c.get("noslow") else min(1.6, max(1.0, want / total))  # "noslow": hold the last frame only (clip plays with its own sound)
    hold = max(0.0, want - total * slow)
    out = os.path.join(D, name + ".mp4")
    ins = sum((["-i", p] for p in parts), [])
    n = len(parts)
    # segments can differ in width after cropping: fit all to the first one
    fc = "".join(f"[{i}:v]scale={OW}:{OH}:force_original_aspect_ratio=increase,crop={OW}:{OH},setsar=1[v{i}];" for i in range(n)) + "".join(f"[v{i}]" for i in range(n)) + f"concat=n={n}:v=1[c];[c]setpts={slow:.4f}*PTS,fps=30,tpad=stop_mode=clone:stop_duration={hold:.3f}[o]"
    run([FF, "-hide_banner", "-y", *ins, "-filter_complex", fc, "-map", "[o]", "-r", "30", "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out])
    run([FF, "-hide_banner", "-y", "-ss", str(c.get("stillAt", total * slow / 2)), "-i", out, "-frames:v", "1", "-q:v", "2", os.path.join(D, name + ".jpg")])
    for p in parts:
        os.remove(p)
    if c.get("still"):
        os.remove(out)
    print(f"{name}: {total * slow + hold:.1f}s" + (f" (slowed x{slow:.2f})" if slow > 1 else "") + (f" (last frame held {hold:.1f}s)" if hold else "") + (" still" if c.get("still") else ""), flush=True)
