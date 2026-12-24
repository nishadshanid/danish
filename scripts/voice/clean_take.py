#!/usr/bin/env python3
"""
Clean a raw take: drop retakes / false starts, fillers and noise bursts, keep the LAST complete
attempt of every script line, and join the kept pieces at quiet points so it sounds continuous.

    tools/tts-venv/bin/python -I scripts/voice/clean_take.py <id> <raw-audio> --script=<file> [options]

  --script=<file>   docs/script-<id>.md (numbered Manglish lines), a .txt (one line per line, Manglish or
                    Malayalam) or a story .json (uses each shot's narration). [..] notes and / // cues are ignored.
  --render          also write the edited audio (otherwise: analysis + report only)
  --split=t,…       split a chunk at a measured quiet dip near t (a restart mid-phrase with almost no pause)
  --keep=a-b,…      force-keep every chunk overlapping a–b seconds (raw-take time)
  --drop=a-b,…      force-drop every chunk overlapping a–b seconds
  --preview         with --render: also make out/<id>-clean-preview.m4a (polished with process_voice --enhance --df)
  --no-verify       skip the second Whisper pass on the edited take
  --tight           cap every pause: 0.5 s after a sentence, 0.35 s after a short line, 0.25 s inside a line
                    (shorter pauses stay as recorded; only silence from the middle of a pause is removed)
  --pause=<s>       target pause at each join (default: the take's own median pause, clamped 0.25–0.7 s)

Writes
  out/clean-take/<id>/              work files (raw.wav, det.wav, asr cache)
  docs/take-edit-<id>.md / .json    every chunk: time, Whisper text, matched line, label, score; kept/dropped ranges
  recordings/<id>-edited.wav        (--render) the edited RAW take (24-bit) → feed to `npm run voice`
  out/<id>-clean-preview.m4a        (--preview) the edited take, polished, for listening

Rules (learned the hard way): nothing is ever time-stretched or pitch-shifted; cuts only go inside real pauses at the
quietest 5 ms point with 10 ms crossfades; speech that matches no script line is KEPT and listed (it may be an ad-lib),
unless it sits inside a retake that was thrown away (then it is dropped and listed so it can be restored with --keep).
"""
import json
import os
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FFMPEG = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
DEEPF = os.path.join(ROOT, "tools", "deepfilter", "deep-filter")
MODEL = "vrclc/Whisper-small-Malayalam"
SR = 48000
HOP = 0.01  # envelope frame (s)
MIN_PAUSE = 0.12  # a gap shorter than this is connected speech: never cut there
EDGE = 0.04  # safety margin kept around every speech edge (soft consonants, hiss)
XF = 0.01  # crossfade at every join
BLIP = 0.25  # chunks shorter than this are not sent to Whisper
TIGHT_END, TIGHT_SHORT, TIGHT_INNER = 0.5, 0.35, 0.25  # --tight pause ceilings: after a sentence / a short line / inside a line


# ───────────────────────────── helpers ─────────────────────────────
def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode:
        sys.exit(f"command failed: {' '.join(cmd)}\n{p.stderr[-2000:]}")
    return p


def env_db(y, sr, hop=HOP, win=0.02):
    """rms envelope in dB, one value per `hop` seconds (window `win`)."""
    h, w = int(hop * sr), int(win * sr)
    pad = np.pad(y, (w // 2, w // 2))
    c = np.concatenate([[0.0], np.cumsum(pad.astype(np.float64) ** 2)])
    idx = np.arange(0, len(y), h)
    e = (c[idx + w] - c[idx]) / w
    return 10 * np.log10(e + 1e-12)


def fine_db(y, sr, a, b, step=0.005):
    """5 ms rms in dB between a and b seconds → (times, dB)."""
    n = int(step * sr)
    s, t = int(a * sr), int(b * sr)
    k = max(0, (t - s) // n)
    if k == 0:
        return np.array([a]), np.array([0.0])
    seg = y[s : s + k * n].reshape(k, n).astype(np.float64)
    return a + (np.arange(k) + 0.5) * step, 10 * np.log10(np.mean(seg**2, axis=1) + 1e-12)


def quietest(y, sr, a, b):
    """time of the quietest 5 ms point inside [a, b] and its level."""
    if b - a < 0.006:
        t = (a + b) / 2
        return t, float(fine_db(y, sr, max(0, t - 0.0025), t + 0.0025)[1][0])
    t, d = fine_db(y, sr, a, b)
    i = int(np.argmin(d))
    return float(t[i]), float(d[i])


# ─────────────────── coarse phonetic key (Malayalam + Manglish) ───────────────────
ML_V = {"അ": "a", "ആ": "a", "ഇ": "i", "ഈ": "i", "ഉ": "u", "ഊ": "u", "ഋ": "r", "എ": "e", "ഏ": "e", "ഐ": "ai", "ഒ": "o", "ഓ": "o", "ഔ": "au"}
ML_SIGN = {"ാ": "a", "ി": "i", "ീ": "i", "ു": "u", "ൂ": "u", "ൃ": "r", "െ": "e", "േ": "e", "ൈ": "ai", "ൊ": "o", "ോ": "o", "ൌ": "au", "ൗ": "au"}
ML_C = {}
for chars, k in [("കഖഗഘ", "k"), ("ങഞണനൻൺ", "n"), ("ചഛശഷസ", "s"), ("ജഝ", "j"), ("ടഠഡഢതഥദധ", "t"), ("പഫബഭ", "p"), ("മ", "m"),
                 ("യ", "y"), ("രറർ", "r"), ("ലളഴൽൾ", "l"), ("വ", "v"), ("ഹ", "h"), ("ൿ", "k")]:
    for ch in chars:
        ML_C[ch] = k
ML_DIGIT = {chr(0x0D66 + i): str(i) for i in range(10)}
NUM_WORDS = {"0": "pujyam", "1": "onn", "2": "rant", "3": "munn", "4": "nal", "5": "ant", "6": "ar", "7": "el", "8": "et", "9": "onpat"}


def skeleton(text):
    """consonant skeleton both scripts agree on: aspirates/voicing folded, vowels dropped, doubles collapsed."""
    t = "".join(ML_DIGIT.get(c, c) for c in text.lower())
    t = re.sub(r"\[[^\]]*\]|\([^)]*\)", " ", t)  # bracketed notes are not spoken
    out = []
    # Malayalam letters
    for c in t:
        if c in ML_C:
            out.append(ML_C[c])
        elif c in ML_V or c in ML_SIGN or c in "്ംഃ‌‍":
            out.append("ം" if c == "ം" else " " if c in ML_V else "")  # vowels: dropped (keep word break for independent vowel)
        else:
            out.append(c)
    t = "".join(out).replace("ം", "m")
    # digits → rough Malayalam number words (rarely matters)
    t = re.sub(r"\d", lambda m: NUM_WORDS[m.group(0)], t)
    # Manglish / English letters
    for a, b in [("zh", "l"), ("sh", "s"), ("ch", "s"), ("th", "t"), ("dh", "t"), ("kh", "k"), ("gh", "k"), ("ph", "p"), ("bh", "p"),
                 ("nj", "n"), ("ng", "n"), ("ny", "n"), ("x", "ks"), ("q", "k"), ("c", "k"), ("z", "s"), ("f", "p"), ("w", "v"),
                 ("g", "k"), ("d", "t"), ("b", "p")]:
        t = t.replace(a, b)
    t = re.sub(r"[aeiou]", "", t)
    t = re.sub(r"[^a-z]", "", t)
    return re.sub(r"(.)\1+", r"\1", t)


FILLER_RE = re.compile(r"^(a+|aa+h*|e+h*|m+|u+m+|hm+|ah+|eh+|o+h*|ആ+|അ+|എ+|ഏ+|ഉം+|ം+|ഹ+ം*|ഓ+|ഒ+)$")


def is_filler(text):
    words = re.sub(r"[^\wഀ-ൿ]+", " ", text.lower()).split()
    return bool(words) and all(FILLER_RE.match(w) for w in words)


# ─────────────────── fuzzy match: chunk key inside the script key ───────────────────
def locate(q, S, lo, hi):
    """semi-global edit distance of q inside S[lo:hi] → (cost, start, end) with start/end absolute in S."""
    T = np.frombuffer(S[lo:hi].encode(), dtype=np.uint8)
    n, m = len(T), len(q)
    if n == 0 or m == 0:
        return m, lo, lo
    prev = np.zeros(n + 1, dtype=np.int32)  # free start anywhere in S
    pstart = np.arange(n + 1, dtype=np.int32)
    ar = np.arange(n + 1, dtype=np.int32)
    for i, ch in enumerate(q.encode(), 1):
        sub = prev[:-1] + (T != ch)
        up = prev[1:] + 1
        cand = np.empty(n + 1, dtype=np.int32)
        cst = np.empty(n + 1, dtype=np.int32)
        cand[0], cst[0] = i, 0
        use_up = up < sub
        cand[1:] = np.where(use_up, up, sub)
        cst[1:] = np.where(use_up, pstart[1:], pstart[:-1])
        # left moves (skip script chars): D[j] = min_k cand[k] + (j-k)
        v = cand - ar
        cm = np.minimum.accumulate(v)
        src = np.maximum.accumulate(np.where(v == cm, ar, 0))
        prev = cm + ar
        pstart = cst[src]
    j = int(np.argmin(prev))
    return int(prev[j]), lo + int(pstart[j]), lo + j


# ───────────────────────────── script ─────────────────────────────
def read_script(path):
    if path.endswith(".json"):
        d = json.load(open(path))
        return [s["narration"].strip() for s in d["shots"] if s.get("narration", "").strip()]
    lines = open(path, encoding="utf-8").read().splitlines()
    numbered = [l for l in lines if re.match(r"^\s*\d+[.)]\s+\S", l)]
    out = []
    if numbered:
        for l in lines:
            if re.match(r"^\s*#+.*(end.?card|instagram|youtube|cta)", l, re.I):
                break
            if re.match(r"^\s*\d+[.)]\s+\S", l):
                out.append(re.sub(r"^\s*\d+[.)]\s+", "", l))
    else:
        for l in lines:
            l = l.strip()
            if not l or l.startswith("#") or l.startswith(">"):
                continue
            out.append(re.sub(r"^[-*•]\s+", "", l))
    return [re.sub(r"\s*/+\s*", " ", re.sub(r"\*\*|\[[^\]]*\]", "", l)).strip() for l in out if l.strip()]


# ───────────────────────────── main ─────────────────────────────
def parse_ranges(opt):
    out = []
    for part in filter(None, opt.split(",")):
        a, b = part.split("-")
        out.append((float(a), float(b)))
    return out


def main():
    argv = sys.argv[1:]
    opts = {a.split("=", 1)[0]: (a.split("=", 1)[1] if "=" in a else True) for a in argv if a.startswith("--")}
    pos = [a for a in argv if not a.startswith("--")]
    if len(pos) < 2 or "--script" not in opts:
        sys.exit(__doc__)
    vid, src = pos[0], pos[1]
    work = os.path.join(ROOT, "out", "clean-take", vid)
    os.makedirs(work, exist_ok=True)
    script = read_script(opts["--script"])
    if not script:
        sys.exit("no script lines found")

    # 1) prep: mono 48 kHz float; denoised detection copy (same timeline: deep-filter is delay-compensated)
    raw = os.path.join(work, "raw.wav")
    det = os.path.join(work, "det.wav")
    st = os.stat(src)
    stamp = f"{os.path.abspath(src)}|{st.st_size}|{int(st.st_mtime)}"
    stamp_p = os.path.join(work, "source.txt")
    if not os.path.exists(stamp_p) or open(stamp_p).read() != stamp:  # new recording → drop cached det + ASR
        for p in (det, os.path.join(work, "asr.json")):
            if os.path.exists(p):
                os.remove(p)
        open(stamp_p, "w").write(stamp)
    run([FFMPEG, "-y", "-hide_banner", "-i", src, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_f32le", raw])
    if not os.path.exists(det):
        dfdir = os.path.join(work, "df")
        os.makedirs(dfdir, exist_ok=True)
        try:
            run([DEEPF, "-D", "-a", "40", "-o", dfdir, raw])
            os.replace(os.path.join(dfdir, "raw.wav"), det)
        except SystemExit:
            print("deep-filter failed; detecting on the raw take")
            det = raw
    y, _ = sf.read(raw, dtype="float32")
    yd, dsr = sf.read(det, dtype="float32")
    yd = yd.mean(1) if yd.ndim > 1 else yd
    assert dsr == SR
    n = min(len(y), len(yd))
    yd = np.concatenate([yd[:n], np.zeros(len(y) - n, np.float32)])
    dur = len(y) / SR

    # 2) segment on pauses
    e = env_db(yd, SR)
    floor, loud = np.percentile(e, 10), np.percentile(e, 95)
    thr = floor + max(8.0, 0.3 * (loud - floor))
    on = e > thr
    # fill gaps shorter than MIN_PAUSE (connected speech), drop blips shorter than 60 ms
    runs = []
    i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]:
                j += 1
            runs.append([i, j])
            i = j
        else:
            i += 1
    merged = []
    for a, b in runs:
        if merged and (a - merged[-1][1]) * HOP < MIN_PAUSE:
            merged[-1][1] = b
        else:
            merged.append([a, b])
    chunks = [(a * HOP, b * HOP) for a, b in merged if (b - a) * HOP >= 0.06]

    # split long chunks (> 7 s) at their deepest dip that is still a real pause (≥ MIN_PAUSE below a softer threshold)
    def split(a, b):
        if b - a <= 7.0:
            return [(a, b)]
        ia, ib = int(a / HOP), int(b / HOP)
        seg = e[ia:ib]
        soft = seg < thr + 6
        best, bi = None, None
        k = 0
        while k < len(seg):
            if soft[k]:
                m = k
                while m < len(seg) and soft[m]:
                    m += 1
                if (m - k) * HOP >= 0.08 and k * HOP > 1.0 and (len(seg) - m) * HOP > 1.0:
                    depth = float(seg[k:m].min())
                    if best is None or depth < best:
                        best, bi = depth, (k, m)
                k = m
            else:
                k += 1
        if bi is None:
            return [(a, b)]
        return split(a, a + bi[0] * HOP) + split(a + bi[1] * HOP, b)

    chunks = [c for a, b in chunks for c in split(a, b)]
    # --split=t,…: cut a chunk at a hand-picked quiet dip (a restart mid-phrase with only a tiny gap); snaps to the
    # quietest 5 ms within ±80 ms of t
    for t in [float(x) for x in filter(None, str(opts.get("--split", "")).split(","))]:
        for k, (a, b) in enumerate(chunks):
            if a + 0.15 < t < b - 0.15:
                c, lvl = quietest(yd, SR, t - 0.08, t + 0.08)
                print(f"split {a:.2f}–{b:.2f} at {c:.3f}s ({lvl:.1f} dB)")
                chunks[k : k + 1] = [(a, round(c - 0.005, 3)), (round(c + 0.005, 3), b)]
                break

    # 3) Whisper per chunk (cached)
    cache_p = os.path.join(work, "asr.json")
    cache = json.load(open(cache_p)) if os.path.exists(cache_p) else {}
    key = lambda a, b: f"{a:.2f}-{b:.2f}"
    # blips under 0.25 s are not words worth transcribing (clicks, breaths, lip noise); Whisper loops on them
    todo = sorted([(a, b) for a, b in chunks if key(a, b) not in cache and b - a >= BLIP], key=lambda c: c[1] - c[0])
    if todo:
        print(f"Whisper on {len(todo)} chunks (~4 s each on this CPU) …", flush=True)
        transcribe = asr_model()
        y16 = resample16(yd)
        for k0 in range(0, len(todo), 4):
            batch = todo[k0 : k0 + 4]
            clips = [y16[int(max(0, a - 0.15) * 16000) : int(min(dur, b + 0.15) * 16000)] for a, b in batch]
            for (a, b), txt in zip(batch, transcribe(clips, max(b - a for a, b in batch) + 0.3)):
                cache[key(a, b)] = txt
            json.dump(cache, open(cache_p, "w"), ensure_ascii=False, indent=0)
            print(f"  {min(k0 + 4, len(todo))}/{len(todo)}", flush=True)
    texts = [cache.get(key(a, b), "") for a, b in chunks]

    # 4) match to the script and label
    keys = [skeleton(l) for l in script]
    S = "".join(keys)
    line_off = np.cumsum([0] + [len(k) for k in keys])
    line_of = lambda p: int(np.searchsorted(line_off, p, side="right") - 1)
    forced_keep, forced_drop = parse_ranges(opts.get("--keep", "")), parse_ranges(opts.get("--drop", ""))
    hits = lambda c, rs: any(c[0] < b and c[1] > a for a, b in rs)

    rows = []
    kept = []  # indices of matched kept chunks (stack)
    covered = 0  # script position reached
    events = []
    for idx, ((a, b), txt) in enumerate(zip(chunks, texts)):
        q = skeleton(txt)
        r = dict(i=idx, start=round(a, 3), end=round(b, 3), text=txt, key=q, line=None, span=None, score=None, label="keep", why="")
        rows.append(r)
        if hits((a, b), forced_drop):
            r.update(label="drop", why="forced --drop")
            continue
        if b - a < BLIP and not txt:
            r.update(label="blip", why="< 0.25 s")
            continue
        if not q:
            if is_filler(txt) or not txt.strip() or b - a < 0.6:
                r.update(label="filler" if txt.strip() else "noise", why="filler sound" if txt.strip() else "no speech")
            else:
                r.update(label="unknown", why="no script letters")
            if hits((a, b), forced_keep):
                r.update(label="keep", why="forced --keep")
            continue
        cur_line = line_of(min(covered, len(S) - 1))
        lo = int(line_off[max(0, cur_line - 2)])
        hi = int(min(len(S), covered + 2 * len(q) + 60))
        cost, s0, s1 = locate(q, S, lo, hi)
        if len(q) < 6:  # short chunks: prefer the direct continuation over an equally good match elsewhere
            c2, t0, t1 = locate(q, S, max(0, covered - 2), min(len(S), covered + 2 * len(q) + 4))
            if c2 <= cost:
                cost, s0, s1 = c2, t0, t1
        score = cost / max(1, len(q))
        r.update(score=round(score, 2), span=[s0, s1], line=line_of(s0) + 1)
        tol = max(2, int(0.25 * len(q)))
        short = len(q) < 6
        # a short chunk can match almost anywhere: accept it only as the direct continuation of the read
        weak = score > 0.4 or (short and (score > 0.25 or abs(s0 - covered) > tol))
        if weak:
            if is_filler(txt) or (len(q) <= 2 and b - a < 0.7):
                r.update(label="filler", why="filler / no match", line=None)
            else:
                r.update(label="unknown", why=f"matches no script line (score {score:.2f})", line=None)
            if hits((a, b), forced_keep):
                r.update(label="keep", why="forced --keep")
            continue
        # restart? the chunk begins clearly before what is already covered → earlier attempt(s) are retakes
        if kept and s0 < covered - tol and score <= 0.3:
            popped = []
            while kept and rows[kept[-1]]["span"][0] >= s0 - tol and not hits((rows[kept[-1]]["start"], rows[kept[-1]]["end"]), forced_keep):
                popped.append(kept.pop())
            if popped:
                first = min(popped)
                # a garbled earlier attempt (weak match to the same spot) directly before it belongs to the retake too
                k = first - 1
                while k >= 0 and rows[k]["label"] in ("unknown", "noise", "filler") and not hits((rows[k]["start"], rows[k]["end"]), forced_keep):
                    rk = rows[k]
                    if rk["label"] == "unknown" and not (rk["span"] and rk["score"] is not None and rk["score"] <= 0.5 and rk["span"][0] >= s0 - tol):
                        break
                    k -= 1
                first = k + 1
                for p in popped:
                    rows[p].update(label="retake", why=f"redone at {a:.2f}s")
                # unmatched speech between the abandoned attempt and the restart belongs to the mistake
                for k in range(first, idx):
                    if rows[k]["label"] == "unknown" and not hits((rows[k]["start"], rows[k]["end"]), forced_keep):
                        rows[k].update(label="retake", why=f"unmatched speech inside a retake (redone at {a:.2f}s) — CHECK")
                events.append(dict(at=a, frm=s0, dropped=[rows[p]["start"] for p in sorted(popped)], reach=max(rows[p]["span"][1] for p in popped)))
            elif kept and rows[kept[-1]]["span"][0] < s0 - tol < rows[kept[-1]]["span"][1]:
                r["why"] = "restart lands inside the previous chunk (no pause to cut at) — CHECK"
            covered = max([rows[k]["span"][1] for k in kept], default=0)
        kept.append(idx)
        covered = max(covered, s1)

    # false start: a chunk that sounds like the opening of the very next phrase ("pakshe X2…" → "pakshe X2-il X-Men-ne…")
    for k, r in enumerate(rows):
        if r["label"] not in ("keep", "unknown") or len(r["key"]) < 4 or hits((r["start"], r["end"]), forced_keep):
            continue
        nxt = next((x for x in rows[k + 1 :] if x["label"] in ("keep", "unknown", "retake") and len(x["key"]) >= 4), None)
        if not nxt or nxt["start"] - r["end"] > 3.0 or len(nxt["key"]) < len(r["key"]) + 3:
            continue
        head = nxt["key"][: len(r["key"]) + 2]
        cost, p0, _ = locate(r["key"], head, 0, len(head))
        if p0 <= 1 and cost / len(r["key"]) <= 0.34:
            r.update(label="retake", why=f"false start: sounds like the start of the next phrase at {nxt['start']:.2f}s — CHECK")

    # a blip stays only where it sits between two kept chunks (inside a kept stretch it costs nothing; cutting it would)
    ok = lambda k: 0 <= k < len(rows) and rows[k]["label"] in ("keep", "unknown")
    for k, r in enumerate(rows):
        if r["label"] == "blip":
            r["label"] = "keep" if ok(k - 1) and ok(k + 1) and not hits((r["start"], r["end"]), forced_drop) else "noise"

    # coverage per line + duplicate check
    cov = np.zeros(len(S), bool)
    dup = np.zeros(len(S), int)
    for r in rows:
        if r["label"] == "keep" and r["span"]:
            cov[r["span"][0] : r["span"][1]] = True
            dup[r["span"][0] : r["span"][1]] += 1
    line_cov = [float(cov[line_off[k] : line_off[k + 1]].mean()) if keys[k] else 1.0 for k in range(len(script))]
    line_dup = [float((dup[line_off[k] : line_off[k + 1]] > 1).mean()) if keys[k] else 0.0 for k in range(len(script))]
    for ev in events:  # the redo must reach at least as far as the abandoned attempt
        ev["complete"] = bool(cov[ev["frm"] : max(ev["frm"] + 1, ev["reach"])].mean() > 0.8)

    keep_rows = [r for r in rows if r["label"] in ("keep", "unknown")]
    report = dict(id=vid, source=os.path.relpath(os.path.abspath(src), ROOT), duration=round(dur, 2), threshold_db=round(float(thr), 1),
                  script=script, line_coverage=[round(c, 2) for c in line_cov], line_duplicate=[round(c, 2) for c in line_dup], events=events,
                  chunks=rows)

    # 5) render
    if opts.get("--render"):
        def cap_of(r):  # pause ceiling after chunk r (--tight)
            if r["label"] == "unknown" or not r["span"]:
                return TIGHT_END if r["label"] == "unknown" else TIGHT_INNER
            e = r["span"][1]
            L = line_of(max(0, e - 1))
            if line_off[L + 1] - e <= max(3, int(0.3 * len(keys[L]))):  # ends at (or very near) the end of its line
                return TIGHT_END if len(keys[L]) >= 12 else TIGHT_SHORT
            return TIGHT_INNER

        pieces, joins = render(y, yd, rows, keep_rows, opts, cap_of)
        out_wav = os.path.join(ROOT, "recordings", f"{vid}-edited.wav")
        sf.write(out_wav, pieces, SR, subtype="PCM_24")
        report.update(edited=os.path.relpath(out_wav, ROOT), edited_duration=round(len(pieces) / SR, 2), joins=joins)
        print(f"wrote {out_wav}  ({dur:.1f}s → {len(pieces)/SR:.1f}s)")
        if not opts.get("--no-verify"):
            report["verify"] = verify(pieces, script, keys, S, line_off, work)
        if opts.get("--preview"):
            report["preview"] = preview(vid, out_wav)

    json.dump(report, open(os.path.join(ROOT, "docs", f"take-edit-{vid}.json"), "w"), ensure_ascii=False, indent=1)
    write_md(report)
    summary(report)


def render(y, yd, rows, keep_rows, opts, cap_of=None):
    """join kept chunks; cuts only in pauses, at the quietest 5 ms point, 10 ms crossfades. Never stretches audio.
    Default: pauses inside kept stretches stay as recorded, joins get the take's median pause.
    --tight: every pause gets a ceiling from cap_of(chunk before it) (sentence end / short line / inside a line);
    pauses already under their ceiling stay exactly as recorded, longer ones lose silence from their middle only."""
    dur = len(y) / SR
    allc = sorted(rows, key=lambda r: r["start"])
    pos_of = {r["i"]: k for k, r in enumerate(allc)}
    gaps = [allc[k + 1]["start"] - allc[k]["end"] for k in range(len(allc) - 1)
            if allc[k]["label"] in ("keep", "unknown") and allc[k + 1]["label"] in ("keep", "unknown")]
    med = float(np.median(gaps)) if gaps else 0.4
    target = float(opts["--pause"]) if "--pause" in opts else float(np.clip(med, 0.25, 0.7))
    tight = bool(opts.get("--tight")) and cap_of is not None
    if tight:  # lip clicks / blips go too: they only make tightened pauses sound uneven
        keep_rows = [r for r in keep_rows if r["key"] or r["text"] or r["end"] - r["start"] >= BLIP]
    keep_rows = sorted(keep_rows, key=lambda r: r["start"])
    if not keep_rows:
        sys.exit("nothing to keep")

    def cut_near(lo, hi, aim):
        """quietest 5 ms in [lo, hi], preferring ±40 ms around aim."""
        if hi - lo <= 0.006:
            return (lo + hi) / 2, None
        a2, b2 = max(lo, aim - 0.04), min(hi, aim + 0.04)
        if b2 - a2 > 0.006:
            lo, hi = a2, b2
        t, lvl = quietest(yd, SR, lo, hi)
        return t, round(lvl, 1)

    segs, joins = [], []
    left = max(0.0, keep_rows[0]["start"] - (0.25 if tight else 0.3))
    for k in range(len(keep_rows) - 1):
        A, B = keep_rows[k], keep_rows[k + 1]
        adjacent = pos_of[B["i"]] == pos_of[A["i"]] + 1
        p = B["start"] - A["end"]
        cap = cap_of(A) if tight else (float("inf") if adjacent else target)
        if adjacent and p <= cap:
            continue  # natural pause, untouched
        nxt_after_a = allc[pos_of[A["i"]] + 1]["start"]  # = B.start when adjacent
        prv_before_b = allc[pos_of[B["i"]] - 1]["end"]  # = A.end when adjacent
        half = cap / 2
        cl, ldb = cut_near(A["end"] + EDGE, min(nxt_after_a - EDGE, A["end"] + half + 0.04), A["end"] + half)
        cr, rdb = cut_near(max(prv_before_b + EDGE, B["start"] - half - 0.04), B["start"] - EDGE, B["start"] - half)
        if adjacent and cr <= cl:  # pause too short to cut twice: leave it
            continue
        segs.append((left, cl))
        left = cr
        joins.append(dict(after=round(A["end"], 3), before=round(B["start"], 3), left_cut=round(cl, 3), right_cut=round(cr, 3),
                          left_db=ldb, right_db=rdb, orig=round(p, 2), cap=round(cap, 2), kind="tighten" if adjacent else "join",
                          pause=round(cl - A["end"] + B["start"] - cr, 2)))
    segs.append((left, min(dur, keep_rows[-1]["end"] + 0.4)))
    # room tone: the quietest 0.5 s of the take (used only to lengthen a join that came out rushed)
    w = int(0.5 * SR)
    e = env_db(yd, SR)
    smooth = np.convolve(e, np.ones(50) / 50, "same")
    t0 = int(np.argmin(smooth[25:-25]) + 25) * HOP - 0.25
    tone = y[int(max(0, t0) * SR) : int(max(0, t0) * SR) + w].copy()
    # assemble with crossfades
    xf = int(XF * SR)
    ramp = np.linspace(0, 1, xf, dtype=np.float32)

    def xjoin(out, s):
        out[-xf:] = out[-xf:] * (1 - ramp) + s[:xf] * ramp
        return np.concatenate([out, s[xf:]])

    out = y[int(segs[0][0] * SR) : int(segs[0][1] * SR)].copy()
    for (a, b), j in zip(segs[1:], joins):
        short = 0.8 * (j["cap"] if tight else target) - j["pause"] if j["kind"] == "join" else 0
        if short > 0.03 and len(tone) > xf * 3:
            pad = np.resize(tone, int(short * SR) + 2 * xf)  # loops the room tone if needed (it is near-silent)
            out = xjoin(out, pad)
            j["padded"] = round(short, 2)
            j["pause"] = round(j["pause"] + short, 2)
        s = y[int(a * SR) : int(b * SR)].copy()
        j["at_output"] = round(len(out) / SR - XF / 2, 3)
        out = xjoin(out, s)
    nj = sum(j["kind"] == "join" for j in joins)
    print(f"joins: {nj}, pauses tightened: {len(joins) - nj}" + ("" if tight else f", target pause {target:.2f}s (take median {med:.2f}s)"))
    return out, joins


def resample16(y):
    import librosa

    return librosa.resample(y, orig_sr=SR, target_sr=16000)


def asr_model():
    import torch
    from transformers import WhisperForConditionalGeneration, WhisperProcessor

    torch.set_num_threads(min(8, os.cpu_count() or 4))  # more threads only fight each other
    proc = WhisperProcessor.from_pretrained(MODEL)
    model = WhisperForConditionalGeneration.from_pretrained(MODEL).eval()
    model.generation_config.forced_decoder_ids = None

    def transcribe(clips, longest):
        feats = proc([c.astype(np.float32) for c in clips], sampling_rate=16000, return_tensors="pt").input_features
        # Malayalam is ~35–45 tokens per second of speech (byte-level BPE); cap by length so a loop can't run away
        cap = int(min(440, 55 * longest + 24))
        with torch.inference_mode():
            ids = model.generate(feats, language="ml", task="transcribe", max_new_tokens=cap, num_beams=1)
        return [t.strip() for t in proc.batch_decode(ids, skip_special_tokens=True)]

    return transcribe


def verify(out, script, keys, S, line_off, work):
    """second Whisper pass on the edited take: every line once, in order."""
    print("verifying the edited take with Whisper …", flush=True)
    e = env_db(out, SR)
    floor, loud = np.percentile(e, 10), np.percentile(e, 95)
    thr = floor + max(8.0, 0.3 * (loud - floor))
    on = np.convolve((e > thr).astype(float), np.ones(int(MIN_PAUSE / HOP)), "same") > 0
    edges = np.flatnonzero(np.diff(np.concatenate([[0], on.astype(int), [0]])))
    segs = [(a * HOP, b * HOP) for a, b in zip(edges[::2], edges[1::2])]
    # glue into ≤ 7 s windows (Whisper's token cap: ~40 tokens per second of Malayalam)
    wins = []
    for a, b in segs:
        if wins and b - wins[-1][0] < 7:
            wins[-1][1] = b
        else:
            wins.append([a, b])
    transcribe = asr_model()
    y16 = resample16(out)
    texts = []
    for k in range(0, len(wins), 4):
        w = wins[k : k + 4]
        texts += transcribe([y16[int(max(0, a - 0.1) * 16000) : int((b + 0.1) * 16000)] for a, b in w], max(b - a for a, b in w) + 0.2)
    # place every window in the script (in order) → per-line coverage, repeats, order
    cov = np.zeros(len(S), int)
    last, order_ok = 0, True
    for t in texts:
        q = skeleton(t)
        if len(q) < 4:
            continue
        cost, s0, s1 = locate(q, S, 0, len(S))
        if cost / len(q) > 0.45:
            continue
        cov[s0:s1] += 1
        order_ok &= s0 >= last - 6
        last = max(last, s1)
    per_line = [round(float((cov[line_off[k] : line_off[k + 1]] > 0).mean()), 2) if keys[k] else 1.0 for k in range(len(script))]
    doubled = [k + 1 for k in range(len(script)) if keys[k] and (cov[line_off[k] : line_off[k + 1]] > 1).mean() > 0.3]
    return dict(text=" ".join(texts), line_coverage=per_line, doubled_lines=doubled, in_order=bool(order_ok),
                length_ratio=round(len(skeleton(" ".join(texts))) / max(1, len(S)), 2))


def preview(vid, wav):
    pid = f"{vid}-cleanpreview"
    run(["python3", "-I", os.path.join(ROOT, "scripts", "voice", "process_voice.py"), pid, wav, "--enhance", "--df"])
    pol = os.path.join(ROOT, "public", "audio", f"narration-{pid}.wav")
    dst = os.path.join(ROOT, "out", f"{vid}-clean-preview.m4a")
    run([FFMPEG, "-y", "-hide_banner", "-i", pol, "-c:a", "aac", "-b:a", "192k", dst])
    for p in (pol, os.path.join(ROOT, "docs", f"voice-report-{pid}.md")):
        if os.path.exists(p):
            os.remove(p)
    print(f"wrote {dst}")
    return os.path.relpath(dst, ROOT)


def write_md(rep):
    L = [f"# Take edit: {rep['id']}", "", f"Source `{rep['source']}` · {rep['duration']} s · speech threshold {rep['threshold_db']} dB"]
    if "edited" in rep:
        L.append(f"Edited: `{rep['edited']}` · {rep['edited_duration']} s ({rep['duration'] - rep['edited_duration']:.1f} s removed)")
    L += ["", "## Script coverage", "", "| # | Line | Covered | Doubled | Verify |", "|---|---|---|---|---|"]
    ver = rep.get("verify", {}).get("line_coverage", [None] * len(rep["script"]))
    for k, (l, c, d) in enumerate(zip(rep["script"], rep["line_coverage"], rep["line_duplicate"])):
        flag = " ⚠️" if c < 0.7 or d > 0.3 or (ver[k] is not None and ver[k] < 0.6) else ""
        L.append(f"| {k+1}{flag} | {l[:70]} | {c:.0%} | {d:.0%} | {'' if ver[k] is None else f'{ver[k]:.0%}'} |")
    L += ["", "## Chunks", "", "| Time (raw) | Label | Line | Score | Whisper | Note |", "|---|---|---|---|---|---|"]
    for r in rep["chunks"]:
        lab = {"keep": "keep", "unknown": "**keep?**", "retake": "~~retake~~", "filler": "~~filler~~", "noise": "~~noise~~", "drop": "~~drop~~"}[r["label"]]
        L.append(f"| {r['start']:.2f}–{r['end']:.2f} | {lab} | {r['line'] or ''} | {'' if r['score'] is None else r['score']} | {r['text'][:60]} | {r['why']} |")
    if rep.get("joins"):
        L += ["", "## Joins", "", "| After (raw) | Cut out | Cut in | Level out / in (dB) | Pause | In output |", "|---|---|---|---|---|---|"]
        for j in rep["joins"]:
            L.append(f"| {j['after']:.2f} | {j['left_cut']:.3f} | {j.get('right_cut', '')} | {j.get('left_db')} / {j.get('right_db')} | {j.get('pause', '')} | {j.get('at_output', '')} |")
    open(os.path.join(ROOT, "docs", f"take-edit-{rep['id']}.md"), "w").write("\n".join(L) + "\n")


def summary(rep):
    c = rep["chunks"]
    cnt = {k: sum(r["label"] == k for r in c) for k in ("keep", "unknown", "retake", "filler", "noise", "drop")}
    print(f"\n{len(c)} chunks: " + ", ".join(f"{v} {k}" for k, v in cnt.items() if v))
    for r in c:
        if r["label"] in ("retake", "unknown", "drop") or "CHECK" in r["why"]:
            print(f"  {r['start']:7.2f}–{r['end']:7.2f}  {r['label']:8s} L{r['line'] or '-':<3} {r['text'][:50]}  {r['why']}")
    bad = [k + 1 for k, (cv, d) in enumerate(zip(rep["line_coverage"], rep["line_duplicate"])) if cv < 0.7 or d > 0.3]
    print("lines to check (low coverage or doubled): " + (", ".join(map(str, bad)) or "none"))
    for ev in rep["events"]:
        if not ev["complete"]:
            print(f"  ⚠️ redo at {ev['at']:.2f}s may be shorter than the attempt it replaced")
    if "verify" in rep:
        v = rep["verify"]["line_coverage"]
        print("verify (2nd Whisper pass) weak lines: " + (", ".join(str(k + 1) for k, x in enumerate(v) if x < 0.6) or "none")
              + f" · length ratio {rep['verify']['length_ratio']}")
    print(f"report: docs/take-edit-{rep['id']}.md")


if __name__ == "__main__":
    main()
