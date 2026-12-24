#!/usr/bin/env python3
"""
Swap one spoken phrase for a platform version (e.g. "ഫോളോ ചെയ്തുവെച്ചോളൂ" → "സബ്സ്ക്രൈബ് ചെയ്തുവെച്ചോളൂ").

  python3 -I scripts/voice/swap_line.py <id> youtube recordings/<clip> [--line=mascotLogo] [--part=1]

The clip is polished with the same chain as the main take, then replaces part <part> of the
narration in shot <line> (parts = the line's phrases, split at its widest pause). If the new
phrase is longer, the rest of the line moves later (shrinking the pause if needed) so nothing
overlaps. The Instagram/main audio is never modified.

Writes public/audio/narration-<id>.<variant>.synced.wav and narration-<id>.<variant>.env.json,
which scripts/render-platforms.mjs uses automatically for that platform.
"""
import json
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
import sync_voice as sv  # noqa: E402


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    opts = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    vid, variant, clip = args[0], args[1], args[2]
    line = opts.get("line", "mascotLogo")
    part = int(opts.get("part", "1"))

    # 1) polish the new phrase with the same chain
    cid = f"{vid}-{variant}-line"
    subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts", "voice", "process_voice.py"), cid, clip], check=True, stdout=subprocess.DEVNULL)
    new, sr = sf.read(os.path.join(ROOT, "public", "audio", f"narration-{cid}.wav"), dtype="float32")
    nsegs = sv.segments(new, sr)
    if not nsegs:
        sys.exit("no speech found in the new clip")
    na, nb = max(0, nsegs[0][0] - 0.05), min(len(new) / sr, nsegs[-1][1] + 0.12)

    # 2) find the phrase in the synced narration
    timed = json.load(open(os.path.join(ROOT, "src", "data", "stories", f"{vid}.timed.json")))
    tr = timed["transitionSec"]
    starts, t = [], 0.0
    for i, sh in enumerate(timed["shots"]):
        starts.append(t)
        t += sh["durationSec"] - (0 if i == len(timed["shots"]) - 1 else tr)
    total = t
    idx = next(i for i, sh in enumerate(timed["shots"]) if sh["scene"] == line)
    w0 = starts[idx]
    w1 = starts[idx + 1] + tr if idx + 1 < len(starts) else total
    syn, _ = sf.read(os.path.join(ROOT, "public", "audio", f"narration-{vid}.synced.wav"), dtype="float32")
    region = syn[int(w0 * sr) : int(w1 * sr)]
    segs = [[a + w0, b + w0] for a, b in sv.segments(region, sr)]
    if not segs:
        sys.exit(f"no speech found in shot {line}")
    # phrases = split at the widest pauses (one phrase per sentence of the shot's narration)
    text = timed["shots"][idx]["narration"].strip().rstrip(".!?")
    n_phr = 1 + sum(text.count(c) for c in ".!?")
    n_phr = min(n_phr, len(segs))
    gaps = sorted(range(len(segs) - 1), key=lambda g: segs[g + 1][0] - segs[g][1], reverse=True)[: n_phr - 1]
    bounds, a = [], 0
    for c in sorted(gaps) + [len(segs) - 1]:
        bounds.append([segs[a][0], segs[c][1]])
        a = c + 1
    if part > len(bounds):
        sys.exit(f"shot {line} has only {len(bounds)} phrases")
    pa, pb = bounds[part - 1]
    lo = pa - 0.05
    hi = (pb + bounds[part][0]) / 2 if part < len(bounds) else min(total, pb + 0.15)

    out = syn.copy()
    # 3) cut the old phrase out (short fades at the edges)
    out[int(lo * sr) : int(hi * sr)] = 0
    delta = (nb - na) - (hi - lo)
    rest_moved = ""
    if part < len(bounds) and delta > 0:
        ra, rb = hi, min(len(out) / sr, bounds[-1][1] + 0.15)
        rest = syn[int(ra * sr) : int(rb * sr)].copy()
        gap_before = bounds[part][0] - pb
        shift = delta  # the new phrase must never overlap the rest of the line
        if rb + shift > total - 0.3:
            print(f"⚠️ the new phrase is {delta:.2f}s longer; the line now ends only {total - rb - shift:.2f}s before the video ends")
        out[int(ra * sr) : int(rb * sr)] = 0
        s0 = int((ra + shift) * sr)
        out[s0 : s0 + len(rest)] += rest[: len(out) - s0]
        rest_moved = f"rest of the line moved {shift:.2f}s later (pause before it was {gap_before:.2f}s)"
    piece = new[int(na * sr) : int(nb * sr)].copy()
    f = int(0.012 * sr)
    piece[:f] *= np.linspace(0, 1, f)
    piece[-f:] *= np.linspace(1, 0, f)
    s0 = int(lo * sr)
    out[s0 : s0 + len(piece)] += piece[: len(out) - s0]
    out = np.clip(out, -0.99, 0.99)

    dst = os.path.join(ROOT, "public", "audio", f"narration-{vid}.{variant}.synced.wav")
    sf.write(dst, out, sr, subtype="PCM_24")
    with open(os.path.join(ROOT, "public", "audio", f"narration-{vid}.{variant}.env.json"), "w") as fh:
        json.dump(sv.envelope(out, sr, total), fh)
    msg = f"{variant}: replaced phrase {part} of '{line}' ({pa:.2f}–{pb:.2f}s, {pb - pa:.2f}s) with the new take ({nb - na:.2f}s). {rest_moved}"
    with open(os.path.join(ROOT, "docs", f"voice-report-{vid}.md"), "a") as fh:
        fh.write(f"\n## {variant} line swap\n\n{msg}\n")
    print(msg)
    print(f"→ {os.path.relpath(dst, ROOT)}")


if __name__ == "__main__":
    main()
