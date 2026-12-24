#!/usr/bin/env python3
"""Cut full-screen "reels" for a DOOMSDAY COUNTDOWN Short straight from a 4K trailer (no freeze frames).

    python3 -I scripts/doomsday/cut-reels.py scripts/doomsday/reels-<ep>.json [name ...]

Spec: {"dir": "public/doomsday/<ep>", "src": "<source video>", "srcSize": [w, h], "reels": {name: {"w": 1080, "h": 1920,
       "need": seconds, "segs": [[start, dur, cx0, cx1, zoom, cy], ...]}}}
A reel may override "src", "srcSize" and "srcFps" (default 24000/1001) to cut from another video, and give "srcBox"
[x, y, w, h] to drop letterbox bars first.
Each segment is cropped to the output aspect around a centre that pans from cx0 to cx1 (fractions of the source width;
cy = vertical centre, default 0.5), scaled to w×h with lanczos and a light unsharp, and joined to the next. If the joined
footage is shorter than "need", the whole reel is slowed (at most "maxSlow", default 1.3) with motion-compensated
interpolation (minterpolate mci), so it reads as real slow motion. There is never a held frame: a reel that is still
short after slowing fails the run. Writes <dir>/<name>.mp4 (30 fps) and <name>.jpg (middle frame); unchanged reels are
skipped (the spec of each reel is kept in <dir>/.reels.json).
"""
import json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FF = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
spec = json.load(open(sys.argv[1]))
only = sys.argv[2:]
D = os.path.join(ROOT, spec["dir"])
os.makedirs(D, exist_ok=True)
SRC = os.path.join(ROOT, spec["src"])
SW, SH = spec.get("srcSize", [3840, 1608])
CACHE = os.path.join(D, ".reels.json")
cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}


def run(a):
    r = subprocess.run(a, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(" ".join(a[-3:]) + "\n" + r.stderr[-1200:])


failed = []
for name, c in spec["reels"].items():
    if only and name not in only:
        continue
    out = os.path.join(D, name + ".mp4")
    if cache.get(name) == c and os.path.exists(out):
        continue
    W, H = c.get("w", 1080), c.get("h", 1920)
    src = os.path.join(ROOT, c["src"]) if "src" in c else SRC  # per-reel source (several trailers in one episode)
    sw, sh = c.get("srcSize", [SW, SH])
    sfps = c.get("srcFps", "24000/1001")
    box = c.get("srcBox")  # [x, y, w, h] picture area inside letterbox bars
    pre = f"crop={box[2]}:{box[3]}:{box[0]}:{box[1]}," if box else ""
    if box:
        sw, sh = box[2], box[3]
    total = sum(s[1] for s in c["segs"])
    need = c.get("need", 0)
    slow = max(1.0, need / total) if total else 1.0
    if slow > c.get("maxSlow", 1.3) + 1e-6:
        failed.append(f"{name}: {total:.2f}s of footage for {need:.2f}s (x{slow:.2f})")
        continue
    parts = []
    for i, seg in enumerate(c["segs"]):
        st, du, cx0, cx1 = seg[:4]
        z = seg[4] if len(seg) > 4 else 1.0
        cy = seg[5] if len(seg) > 5 else 0.5
        ch = min(sh, sh / z)
        cw = ch * W / H
        if cw > sw:
            cw, ch = sw, sw * H / W
        cw, ch = int(cw) // 2 * 2, int(ch) // 2 * 2
        y = max(0, min(sh - ch, cy * sh - ch / 2))
        xa = max(0, min(sw - cw, cx0 * sw - cw / 2))
        xb = max(0, min(sw - cw, cx1 * sw - cw / 2))
        xexp = f"{xa:.1f}+({xb - xa:.1f})*min(t/{du:.3f}\\,1)"
        vf = pre + f"crop={cw}:{ch}:'{xexp}':{y:.1f},scale={W}:{H}:flags=lanczos,unsharp=5:5:0.45:3:3:0,setsar=1,fps={sfps}"
        p = os.path.join(D, f".{name}.{i}.mkv")
        run([FF, "-hide_banner", "-y", "-ss", f"{st:.3f}", "-t", f"{du:.3f}", "-i", src, "-an", "-vf", vf, "-c:v", "ffv1", p])
        parts.append(p)
    ins = sum((["-i", p] for p in parts), [])
    n = len(parts)
    post = f"setpts={slow:.4f}*PTS," + ("minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" if slow > 1.02 else "fps=30")
    fc = "".join(f"[{i}:v]" for i in range(n)) + f"concat=n={n}:v=1[c];[c]{post}[o]"
    run([FF, "-hide_banner", "-y", *ins, "-filter_complex", fc, "-map", "[o]", "-r", "30", "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out])
    run([FF, "-hide_banner", "-y", "-ss", f"{total * slow / 2:.3f}", "-i", out, "-frames:v", "1", "-q:v", "2", os.path.join(D, name + ".jpg")])
    for p in parts:
        os.remove(p)
    cache[name] = c
    json.dump(cache, open(CACHE, "w"))
    print(f"{name}: {total * slow:.2f}s" + (f" (slow x{slow:.2f})" if slow > 1.02 else ""), flush=True)

if failed:
    raise SystemExit("reels short of footage:\n  " + "\n  ".join(failed))
