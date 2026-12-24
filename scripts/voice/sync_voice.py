#!/usr/bin/env python3
"""
Line the polished narration up with the story's shots, so the visuals land on the words.

  python3 -I scripts/voice/sync_voice.py <id> [story.json]

Reads  public/audio/narration-<id>.wav        (from process_voice.py)
       src/data/stories/<id>.json              (each shot's `narration` line = one spoken line)
Writes public/audio/narration-<id>.synced.wav  (each line placed at the start of its shot)
       src/data/stories/<id>.timed.json        (shot lengths fitted to the take + voice envelope for ducking)
       appends an alignment table to docs/voice-report-<id>.md

How it lines up: the recording is split into speech segments; the N-1 longest pauses are taken
as line breaks (N = shots with narration). For a montage shot with `props.beats`, the words of
that line are split the same way and dropped one per beat, so each word hits its picture.
If the take does not fit the script (missing line, very uneven lengths), the voice is laid in
unchanged at the original timings and the report says why. Words are never cut.
"""
import copy
import json
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FPS = 30
HOP = 0.01
LEAD = 0.35  # voice starts this long after a shot is fully on screen
TAIL = 0.45  # breathing room after a line before the next cut
BEAT = 0.8  # minimum time each montage word/picture gets


def segments(y, sr):
    n = int(sr * HOP)
    k = len(y) // n
    r = np.sqrt(np.mean(y[: k * n].reshape(k, n) ** 2, axis=1) + 1e-12)
    d = 20 * np.log10(r)
    thr = max(-45.0, float(np.percentile(d, 95)) - 32)
    on = d > thr
    segs = []
    i = 0
    while i < k:
        if on[i]:
            j = i
            while j < k and on[j]:
                j += 1
            segs.append([i * HOP, j * HOP])
            i = j
        else:
            i += 1
    merged = []
    for s in segs:  # bridge tiny dips inside words
        if merged and s[0] - merged[-1][1] < 0.15:
            merged[-1][1] = s[1]
        else:
            merged.append(s)
    return [s for s in merged if s[1] - s[0] >= 0.08]


def syllables(text):
    """Rough syllable count: Malayalam vowels/consonant clusters, English vowel groups."""
    n, prev_c, eng = 0, False, ""
    for ch in text:
        o = ord(ch)
        if 0x0D05 <= o <= 0x0D14:  # independent vowel
            n += 1
            prev_c = False
        elif 0x0D15 <= o <= 0x0D39:  # consonant: starts a syllable unless joined by virama
            if not prev_c:
                n += 1
            prev_c = False
        elif o == 0x0D4D:  # virama joins the next consonant
            prev_c = True
        elif ch.isascii() and ch.isalpha():
            eng += ch.lower()
        else:
            eng += " "
            prev_c = False
    for w in eng.split():
        groups = sum(1 for i, c in enumerate(w) if c in "aeiouy" and (i == 0 or w[i - 1] not in "aeiouy"))
        n += max(1, groups - (1 if w.endswith("e") and groups > 1 else 0))
    return max(1, n)


def align(start, end, cands, weights, bonus=2.0):
    """Split [start, end] into len(weights) pieces at the best of `cands`.

    cands: [(prev_end, next_start, strength)] candidate breaks in time order. A piece's length
    should be proportional to its weight (syllables); strong breaks (wide pauses, deep valleys)
    are preferred. Returns the chosen candidate indices, or None if there are too few."""
    K, m = len(weights), len(cands)
    if m < K - 1:
        return None
    if K == 1:
        return []
    top = sorted(cands, key=lambda c: -(c[1] - c[0]))[: K - 1]
    rate = (end - start - sum(c[1] - c[0] for c in top)) / sum(weights)
    pts = [(None, start, 0.0)] + list(cands) + [(end, None, 0.0)]
    INF = float("inf")
    # dp[k][j]: best cost with piece k ending at point j (j indexes pts)
    dp = [[INF] * len(pts) for _ in range(K)]
    back = [[-1] * len(pts) for _ in range(K)]
    for j in range(1, len(pts)):
        d = pts[j][0] - start
        if d > 0:
            dp[0][j] = np.log(d / (weights[0] * rate)) ** 2 - (bonus * pts[j][2] if j < len(pts) - 1 else 0)
    for k in range(1, K):
        for j in range(k + 1, len(pts)):
            if k == K - 1 and j != len(pts) - 1:
                continue
            for i in range(k, j):
                if dp[k - 1][i] == INF:
                    continue
                d = pts[j][0] - pts[i][1]
                if d <= 0:
                    continue
                c = dp[k - 1][i] + np.log(d / (weights[k] * rate)) ** 2 - (bonus * pts[j][2] if j < len(pts) - 1 else 0)
                if c < dp[k][j]:
                    dp[k][j], back[k][j] = c, i
    j, out = len(pts) - 1, []
    for k in range(K - 1, 0, -1):
        j = back[k][j]
        if j < 0:
            return None
        out.append(j - 1)
    return sorted(out)


def pieces(start, end, cands, chosen):
    bounds, a = [], start
    for c in chosen:
        bounds.append([a, cands[c][0]])
        a = cands[c][1]
    bounds.append([a, end])
    return bounds


def gap_cands(segs):
    return [(segs[g][1], segs[g + 1][0], min(1.0, (segs[g + 1][0] - segs[g][1]) / 0.6)) for g in range(len(segs) - 1)]


def voiced_dips(y, sr, a, b, min_w=0.05):
    """Breaks inside running speech: stretches where the voiced band (90–900 Hz) drops away.
    Hiss of s/sh/ch does not count as voice, so it doesn't hide a boundary; returns
    [(dip_start, dip_end, strength)] with strength growing with the dip's width."""
    from scipy.signal import butter, sosfiltfilt

    seg = y[int(max(0, a) * sr) : int(b * sr)]
    if len(seg) < sr * 0.1:
        return []
    lo = sosfiltfilt(butter(4, [90, 900], btype="band", fs=sr, output="sos"), seg)
    n = int(sr * HOP)
    k = len(lo) // n
    r = 20 * np.log10(np.sqrt(np.mean(lo[: k * n].reshape(k, n) ** 2, axis=1)) + 1e-9)
    low = r < np.percentile(r, 90) - 22
    out, i = [], 0
    while i < k:
        if low[i]:
            j = i
            while j < k and low[j]:
                j += 1
            s0, s1 = a + i * HOP, a + j * HOP
            if (s1 - s0) >= min_w and i > 0 and j < k:
                out.append((s0, s1, min(1.0, (s1 - s0) / 0.2)))
            i = j
        else:
            i += 1
    return out


def overlay_floor(shot):
    t = 1.8
    for p in shot.get("pills", []):
        t = max(t, p.get("at", 0) + 1.2)
    for o in shot.get("overlays", []):
        t = max(t, o.get("at", 0) + (o.get("len", 0) or 0) + 1.0)
    return t


def envelope(y, sr, total):
    n = int(sr / FPS)
    frames = int(round(total * FPS))
    out = np.zeros(frames)
    for f in range(frames):
        w = y[f * n : (f + 1) * n]
        out[f] = 20 * np.log10(np.sqrt(np.mean(w**2)) + 1e-9) if len(w) else -120
    on = (out > -42).astype(float)
    pre = int(0.12 * FPS)  # duck slightly before the first word
    on = np.maximum.reduce([np.concatenate([on[s:], np.zeros(s)]) for s in range(pre + 1)])
    env = np.zeros(frames)
    a_att = 1 - np.exp(-1 / (0.15 * FPS))
    a_rel = 1 - np.exp(-1 / (0.40 * FPS))
    v = 0.0
    for f in range(frames):
        v += (on[f] - v) * (a_att if on[f] > v else a_rel)
        env[f] = v
    return [round(float(x), 2) for x in env]


def place(canvas, y, sr, src_a, src_b, at):
    a, b = max(0, int(src_a * sr)), min(len(y), int(src_b * sr))
    clip = y[a:b].copy()
    f = min(len(clip) // 2, int(0.012 * sr))
    if f > 0:
        clip[:f] *= np.linspace(0, 1, f)
        clip[-f:] *= np.linspace(1, 0, f)
    s = int(at * sr)
    e = min(len(canvas), s + len(clip))
    canvas[s:e] += clip[: e - s]


def main():
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    opts = dict(x[2:].split("=", 1) for x in sys.argv[1:] if x.startswith("--") and "=" in x)
    vid = args[0]
    global LEAD, TAIL
    LEAD = float(opts.get("lead", LEAD))  # tighter pacing per video: --lead=0.2 --tail=0.25
    TAIL = float(opts.get("tail", TAIL))
    story_path = args[1] if len(args) > 1 else os.path.join(ROOT, "src", "data", "stories", f"{vid}.json")
    story = json.load(open(story_path))
    wav = os.path.join(ROOT, "public", "audio", f"narration-{vid}.wav")
    y, sr = sf.read(wav, dtype="float32")
    if y.ndim > 1:
        y = y.mean(axis=1)
    segs = segments(y, sr)

    # separate end-card voice clips per platform (already polished by process_voice.py)
    cta = {}
    for plat in ("instagram", "youtube"):
        path = opts.get(f"cta-{plat}")
        if path:
            cy, csr = sf.read(path, dtype="float32")
            if cy.ndim > 1:
                cy = cy.mean(axis=1)
            cs = segments(cy, csr)
            if cs:
                cta[plat] = (cy, max(0.0, cs[0][0] - 0.05), min(len(cy) / csr, cs[-1][1] + 0.12))
    cta_len = max((b - a for _, a, b in cta.values()), default=0.0)
    cta_at = None

    shots = story["shots"]
    tr = story.get("transitionSec", 0.6)
    spoken = [i for i, s in enumerate(shots) if s.get("narration", "").strip()]
    weights = [syllables(shots[i]["narration"]) for i in spoken]
    problems = []
    lines = None
    if not segs:
        problems.append("no speech found in the recording")
    elif "cuts" in opts:
        cuts = sorted(float(c) for c in opts["cuts"].split(","))
        edges = [-1e9] + cuts + [1e9]
        lines = []
        for k in range(len(edges) - 1):
            parts = [[max(g[0], edges[k]), min(g[1], edges[k + 1])] for g in segs if g[1] > edges[k] and g[0] < edges[k + 1]]
            parts = [q for q in parts if q[1] - q[0] >= 0.05]
            lines.append([parts[0][0], parts[-1][1]] if parts else None)
        if len(lines) != len(spoken) or any(q is None for q in lines):
            problems.append(f"--cuts gives {len(lines)} lines (some may be empty); the script has {len(spoken)}")
            lines = None
    else:
        cands = gap_cands(segs)
        chosen = align(segs[0][0], segs[-1][1], cands, weights)
        if chosen is None:
            problems.append(f"found only {len(segs)} speech segments for {len(spoken)} script lines")
        else:
            lines = pieces(segs[0][0], segs[-1][1], cands, chosen)
    if lines:
        ratio = np.array([(b - a) / w for (a, b), w in zip(lines, weights)])
        med = float(np.median(ratio))
        bad = [shots[i]["scene"] for r, i in zip(ratio, spoken) if r > med * 2.6 or r < med / 2.6]
        if bad:
            problems.append("line lengths don't match the script around: " + ", ".join(bad) + " (fix with --cuts=…)")

    timed = copy.deepcopy(story)
    rows = []
    placements = []  # (src_a, src_b, at)
    orig_total = sum(s["durationSec"] for s in shots) - tr * (len(shots) - 1)
    if problems:
        # fallback: original timings, the whole take laid in from 0.4 s
        total = orig_total
        if segs:
            placements.append((max(0, segs[0][0] - 0.05), segs[-1][1] + 0.15, 0.4))
            need = 0.4 + segs[-1][1] - segs[0][0] + 1.0
            if need > total:
                timed["shots"][-1]["durationSec"] = round(shots[-1]["durationSec"] + need - total, 2)
                total = need
        canvas_len = total
    else:
        line_of = dict(zip(spoken, lines))
        order = sorted(line_of.values())
        t = 0.0
        for i, sh in enumerate(shots):
            last = i == len(shots) - 1
            lead = 0.5 if i == 0 else LEAD
            out_tail = 1.3 if last else TAIL + tr
            if i in line_of:
                a, b = line_of[i]
                # padding never reaches into a neighbouring line (that would repeat a syllable)
                k = order.index([a, b])
                lo = max(a - 0.05, (order[k - 1][1] + a) / 2 if k > 0 else 0.0)
                hi = min(b + 0.12, (b + order[k + 1][0]) / 2 if k + 1 < len(order) else len(y) / sr)
                hold = float(sh.get("props", {}).get("holdSec", 0) or 0) if isinstance(sh.get("props"), dict) else 0.0  # extra hold after the line
                dur = max(overlay_floor(sh), lead + (hi - a) + out_tail + hold)
                note = ""
                beats = sh.get("props", {}).get("beats") if isinstance(sh.get("props"), dict) else None
                chosen = None
                if beats:
                    cands = voiced_dips(y, sr, a, b)
                    chosen = align(a, b, cands, [syllables(x.get("ml", "")) for x in beats], bonus=1.5)
                    if chosen is None:
                        note = "could not split the words: pictures change evenly"
                if beats and chosen is not None:
                    # cut the list at the middle of each pause between words and give every word its own
                    # beat (at least BEAT s), so each picture stays on screen long enough to read
                    mids = [(cands[c][0] + cands[c][1]) / 2 for c in chosen]
                    edges = [lo] + mids + [hi]
                    words = pieces(a, b, cands, chosen)
                    at, bt = t + lead, []
                    for w in range(len(beats)):
                        ca, cb = edges[w], edges[w + 1]
                        placements.append((ca, cb, at))
                        onset = at + (words[w][0] - ca)
                        bt.append(0.0 if w == 0 else round(onset - t - 0.07, 3))
                        at += max(BEAT, (cb - ca) + 0.12)
                    timed["shots"][i]["props"]["beatTimes"] = bt
                    dur = max(overlay_floor(sh), at - t + out_tail - 0.12)
                    note = "words at " + " ".join(f"{x:.2f}" for x in bt)
                else:
                    placements.append((lo, hi, t + lead))
                dur = round(min(20.0, max(dur, tr * 2 + 0.2)), 2)
                rows.append((sh["scene"], sh["narration"], f"{a:.2f}–{b:.2f}s", f"{shots[i]['durationSec']}→{dur}s", note))
            elif sh.get("ctaNarration") and cta:
                # end card voiced by the platform clip; long enough for the longer of the two
                dur = round(min(20.0, max(overlay_floor(sh), lead + cta_len + (1.3 if last else TAIL + tr))), 2)
                cta_at = t + lead
                rows.append((sh["scene"], " / ".join(f"{k}: {v}" for k, v in sh["ctaNarration"].items()), "separate clips", f"{shots[i]['durationSec']}→{dur}s", "platform voice: " + ", ".join(sorted(cta))))
            else:
                dur = sh["durationSec"]
                rows.append((sh["scene"], "—", "—", f"{dur}s (no line)", ""))
            timed["shots"][i]["durationSec"] = dur
            t += dur - (0 if last else tr)
        canvas_len = t
        if not 15 <= canvas_len <= 180:
            problems.append(f"fitted length {canvas_len:.1f}s is outside 15–180s")

    if "--keep-timing" in sys.argv[1:]:
        # re-lay the voice into the existing timed video without touching any shot or beat timing
        prev_path = os.path.join(ROOT, "src", "data", "stories", f"{vid}.timed.json")
        if lines is None or not os.path.exists(prev_path):
            sys.exit("--keep-timing needs a good line split (--cuts) and an existing timed JSON")
        timed = json.load(open(prev_path))
        problems, rows, placements = [], [], []
        starts, t = [], 0.0
        for i, sh in enumerate(timed["shots"]):
            starts.append(t)
            t += sh["durationSec"] - (0 if i == len(timed["shots"]) - 1 else tr)
        canvas_len = t
        line_of = dict(zip(spoken, lines))
        order = sorted(line_of.values())
        prev_end = 0.0
        for i, sh in enumerate(timed["shots"]):
            if i not in line_of:
                if sh.get("ctaNarration") and cta:
                    cta_at = starts[i] + (0.5 if i == 0 else LEAD)  # the platform clip follows the kept shot, not the refit
                continue
            a, b = line_of[i]
            k = order.index([a, b])
            lo = max(a - 0.05, (order[k - 1][1] + a) / 2 if k > 0 else 0.0)
            hi = min(b + 0.12, (b + order[k + 1][0]) / 2 if k + 1 < len(order) else len(y) / sr)
            lead = 0.5 if i == 0 else LEAD
            beats = sh.get("props", {}).get("beats") if isinstance(sh.get("props"), dict) else None
            bt = sh.get("props", {}).get("beatTimes") if beats else None
            if beats and bt and "words" in opts:
                # each word's clip is cut in the quiet between words and dropped on its picture
                cuts = [float(c) for c in opts["words"].split(",")]
                edges = [lo] + cuts + [hi]
                for w in range(len(beats)):
                    ca, cb = edges[w], edges[w + 1]
                    seg = y[int(ca * sr) : int(cb * sr)]
                    nn = int(sr * 0.005)
                    r = 20 * np.log10(np.sqrt(np.mean(seg[: len(seg) // nn * nn].reshape(-1, nn) ** 2, axis=1)) + 1e-9)
                    onset = ca + int(np.argmax(r > -40)) * 0.005
                    at = starts[i] + (lead if w == 0 else bt[w] + 0.07) - (onset - ca)
                    placements.append((ca, cb, at))
                prev_end = at + (cb - ca)
                rows.append((sh["scene"], sh["narration"], f"{a:.2f}–{b:.2f}s", f"{sh['durationSec']}s (kept)", "words cut at " + opts["words"]))
                continue
            # the line as its speech segments; long pauses inside it shrink if the shot is too short
            parts = [[max(g[0], lo), min(g[1], hi)] for g in segs if g[1] > lo and g[0] < hi]
            parts[0][0], parts[-1][1] = lo, hi
            start = max(starts[i] + lead, prev_end + 0.2)
            room = (starts[i + 1] if i + 1 < len(starts) else canvas_len - 0.8) - start
            gaps = [parts[j + 1][0] - parts[j][1] for j in range(len(parts) - 1)]
            cap = 9.0
            if (hi - lo) > room:
                for c in (0.5, 0.4, 0.3, 0.25):
                    cap = c
                    if (hi - lo) - sum(max(0, g - c) for g in gaps) <= room:
                        break
                else:
                    # still too long: start the line as soon as the cut lands instead of after the usual lead
                    start = max(starts[i] + 0.08, prev_end + 0.2)
            at = start
            for j, (pa, pb) in enumerate(parts):
                placements.append((pa, pb, at))
                at += pb - pa + (min(gaps[j], cap) if j < len(gaps) else 0)
            prev_end = at
            spill = prev_end - (starts[i + 1] + tr if i + 1 < len(starts) else canvas_len)
            note = (f"pauses shortened to {cap}s; " if cap < 9 else "") + (f"last {spill:.2f}s carries into the next shot" if spill > 0 else "")
            rows.append((sh["scene"], sh["narration"], f"{a:.2f}–{b:.2f}s", f"{sh['durationSec']}s (kept), voice {start:.2f}–{prev_end:.2f}", note))

    canvas = np.zeros(int((canvas_len + 0.5) * sr), dtype=np.float32)
    for a, b, at in placements:
        place(canvas, y, sr, a, b, at)
    canvas = np.clip(canvas, -0.99, 0.99)
    out_rel = f"audio/narration-{vid}.synced.wav"
    sf.write(os.path.join(ROOT, "public", out_rel), canvas, sr, subtype="PCM_24")

    timed["audio"]["narration"] = out_rel
    timed["audio"]["narrationOffsetSec"] = 0
    timed["audio"]["voiceEnv"] = envelope(canvas, sr, canvas_len)
    # one full narration per platform = main placements + that platform's end-card clip
    for plat in ("instagram", "youtube"):
        for ext in ("synced.wav", "env.json"):
            stale = os.path.join(ROOT, "public", "audio", f"narration-{vid}.{plat}.{ext}")
            if cta_at is not None and os.path.exists(stale):
                os.remove(stale)
    if cta_at is not None:
        for plat, (cy, ca, cb) in cta.items():
            pc = canvas.copy()
            place(pc, cy, sr, ca, cb, cta_at)
            pc = np.clip(pc, -0.99, 0.99)
            sf.write(os.path.join(ROOT, "public", "audio", f"narration-{vid}.{plat}.synced.wav"), pc, sr, subtype="PCM_24")
            with open(os.path.join(ROOT, "public", "audio", f"narration-{vid}.{plat}.env.json"), "w") as fh:
                json.dump(envelope(pc, sr, canvas_len), fh)
            if plat == "instagram":
                timed["audio"]["voiceEnv"] = envelope(pc, sr, canvas_len)
        missing = [p for p in ("instagram", "youtube") if p not in cta]
        if missing:
            print(f"⚠️ no end-card voice for: {', '.join(missing)} (that version's end card is silent)")
    timed_path = os.path.join(ROOT, "src", "data", "stories", f"{vid}.timed.json")
    with open(timed_path, "w") as f:
        json.dump(timed, f, ensure_ascii=False, indent=2)

    rep = ["## Sync", ""]
    if problems:
        rep += ["⚠️ Could not line the take up with the script, so the voice is laid in as recorded at the original timings:", ""] + [f"- {p}" for p in problems] + [""]
    else:
        breaks = [f"{(lines[k][1] + lines[k + 1][0]) / 2:.2f}" for k in range(len(lines) - 1)]
        rep += [
            f"Fitted {len(spoken)} lines to {len(shots)} shots. Total length {canvas_len:.1f}s (script timing was {orig_total:.1f}s).",
            "",
            "| Shot | Line | In the take | Shot length | Note |",
            "|---|---|---|---|---|",
        ]
        rep += [f"| {r[0]} | {r[1]} | {r[2]} | {r[3]} | {r[4]} |" for r in rows]
        rep += ["", f"Line breaks used: `--cuts={','.join(breaks)}` (edit and re-run sync if a line landed on the wrong shot)", ""]
    rep_path = os.path.join(ROOT, "docs", f"voice-report-{vid}.md")
    with open(rep_path, "a") as f:
        f.write("\n".join(rep) + "\n")
    print("\n".join(rep))
    print(f"→ {os.path.relpath(timed_path, ROOT)}")
    print(f"→ public/{out_rel}")


if __name__ == "__main__":
    main()
