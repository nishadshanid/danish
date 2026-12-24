#!/usr/bin/env python3
"""Black Panther: Wakanda Forever chibi recap, narrated: the user's take -> one tight voice track per platform.

Take: recordings/chibi-wf.mp3 (133.5 s, one clean take, Whisper-checked against the script: no retakes;
ends "...Nammukku adutha movie-yude recap-umaayi veendum kaanaam. Thank you." -- no follow line).

    python3 -I scripts/chibi/build-vo-wf.py edit      # 1) raw -> recordings/chibi-wf-{instagram,youtube}.wav
    python3 -I scripts/voice/process_voice.py chibi-wf-ig recordings/chibi-wf-instagram.wav --enhance --no-trim
    python3 -I scripts/voice/process_voice.py chibi-wf-yt recordings/chibi-wf-youtube.wav --enhance --no-trim
    python3 -I scripts/chibi/build-vo-wf.py assemble  # 2) -> public/audio/chibi/vo-wf-{ig,yt}.wav + src/series/chibi/vo-wf.json

edit: room tone in every pause down 30 dB; pauses capped at 0.4 s (quietest 5 ms, 10 ms crossfade). No speed change.
YouTube only (user: "add the subscribe part to the youtube"): the user's own recorded sentence
"Athuvare subscribe cheythu vecholu, Danish of All Trades" (recordings/chibi-wf-youtube.wav [126.78:129.10], the
Thunderbolts* take with its follow->subscribe swap) is inserted before "Thank you" (raw INS), RMS-matched, with ~0.3 s
pauses each side. Nothing synthesized. Instagram is the take as recorded.
assemble: 0.4 s lead-in + 1.0 s tail (both padded to the longer YouTube length); speech envelope for ducking.
"""
import json, os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from scipy.signal import butter, sosfilt  # noqa: E402
from scipy.ndimage import median_filter  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
LEAD, TAIL = 0.4, 1.0
CAP_FROM, CAP, CAP_MAX = 0.25, 0.25, 0.40
INS = 131.53  # raw: "kaanaam" ends 131.45, "Thank you" starts 131.62 (band scan)
SUBLINE = ("recordings/chibi-tb-youtube.wav", 126.78, 129.10)  # Whisper: "athuvare subscri.. cheythu vecholu danish of all trades"
PAD = 0.24
I = lambda t: int(round(t * SR))
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
db = lambda x: 20 * np.log10(x + 1e-9)


def load(p):
    raw = subprocess.run([FF, "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def fade(x, ms=6, inn=True, out=True):
    x = x.copy()
    k = int(SR * ms / 1000)
    r = np.linspace(0, 1, k, dtype=np.float32)
    if inn:
        x[:k] *= r
    if out:
        x[-k:] *= r[::-1]
    return x


def quiet(y, t, w=0.015):
    k = I(0.005)
    best = None
    for c in range(I(t - w), I(t + w), I(0.001)):
        e = rms(y[c - k // 2: c + k // 2])
        if best is None or e < best[0]:
            best = (e, c / SR)
    return best[1]


def env(x, hop):
    n = len(x) // hop
    return db(np.sqrt((x[: n * hop].reshape(n, hop) ** 2).mean(1)))


def gaps_of(y):
    """[(a, b, ia, ib)]: gap a-b; ia-ib = its inner part with no sound touching the edges (the part to silence / cut)."""
    hop = I(0.01)
    ev = env(sosfilt(butter(4, [90, 900], "band", fs=SR, output="sos"), y), hop)
    eb = env(y, hop)
    q = ev < -42
    out, i = [], 0
    while i < len(q):
        if not q[i]:
            i += 1
            continue
        j = i
        while j < len(q) and q[j]:
            j += 1
        if j - i >= 18:
            a, b = i, j
            while a < b and eb[a] > -48:  # decay / hiss attached to the word before
                a += 1
            while b > a and eb[b - 1] > -48:  # hiss / onset of the next word
                b -= 1
            ia, ib = (a + 4) * 0.01, (b - 4) * 0.01  # 40 ms safety each side
            if ib - ia >= 0.04:
                out.append((i * 0.01, j * 0.01, ia, ib))
        i = j
    return out


def clean_take(y, gaps):
    clean = y.copy()
    g = 10 ** (-30 / 20)
    r = I(0.015)
    for _, _, ia, ib in gaps:
        A, B = I(ia), I(ib)
        m = np.full(B - A, g, np.float32)
        rr = min(r, (B - A) // 2)
        m[:rr] = np.linspace(1, g, rr)
        m[-rr:] = np.linspace(g, 1, rr)
        clean[A:B] *= m
    return clean


def plan_cuts(clean, gaps, total):
    cuts = []
    for a, b, ia, ib in gaps:
        d = b - a
        if a < 0.05:  # leading dead air: keep 0.05 s
            if ib - 0.05 > 0.06:
                cuts.append((0.02, round(quiet(clean, ib - 0.03, 0.01), 4)))
            continue
        if b > total - 0.05:  # trailing dead air: keep 0.3 s after the last word
            if ib - (ia + 0.3) > 0.05:
                cuts.append((round(quiet(clean, ia + 0.3, 0.01), 4), round(total - 0.03, 4)))
            continue
        if d <= CAP_FROM:
            continue
        keep = min(CAP_MAX, CAP + 0.05 * (d - CAP))
        drop = min(d - keep, (ib - ia) - 0.04)
        if drop <= 0.03:
            continue
        mid = ia + 0.02 + ((ib - ia) - 0.04 - drop) * 0.45
        c0 = quiet(clean, mid, 0.008)
        c1 = quiet(clean, c0 + drop, 0.008)
        c1 = min(c1, ib - 0.01)
        if c1 - c0 > 0.03:
            cuts.append((round(c0, 4), round(c1, 4)))
    return cuts


def apply_cuts(x, cuts, xf=0.010):
    """remove each [a, b); the join is a 10 ms equal-gain crossfade centred on a (old) / b (new), so exactly b - a goes."""
    h = I(xf / 2)
    r = np.linspace(0, 1, 2 * h, dtype=np.float32)
    out, pos = [], 0
    for a, b in cuts:
        A, B = I(a), I(b)
        out.append(x[pos: A - h])
        out.append(x[A - h: A + h] * r[::-1] + x[B - h: B + h] * r)
        pos = B + h
    out.append(x[pos:])
    return np.concatenate(out)


def to_edit(t, cuts):
    """raw time -> edited time."""
    s = 0.0
    for a, b in cuts:
        if t >= b:
            s += b - a
        elif t > a:
            return a - s
    return t - s


def edit():
    y = load(os.path.join(R, "recordings/chibi-wf.mp3"))
    gaps = gaps_of(y)
    clean = clean_take(y, gaps)
    cuts = plan_cuts(clean, gaps, len(y) / SR)
    ig = apply_cuts(clean, cuts)
    removed = sum(b - a for a, b in cuts)
    print(f"gaps cleaned {len(gaps)}, gaps shortened {len(cuts)} (-{removed:.2f} s): {len(y) / SR:.2f} -> {len(ig) / SR:.2f} s")
    json.dump({"cuts": cuts, "cap_from": CAP_FROM, "cap": CAP, "cap_max": CAP_MAX}, open(os.path.join(R, "recordings/chibi-wf-cuts.json"), "w"), indent=0)
    sf.write(os.path.join(R, "recordings/chibi-wf-instagram.wav"), ig, SR, subtype="PCM_24")
    p0 = quiet(y, INS, 0.04)
    src, a, b = SUBLINE
    sub = load(os.path.join(R, src))
    s = sub[I(a): I(b)]
    vb = lambda x: x[np.abs(x) > 0.02]  # voiced samples only, for level matching
    ref = ig[I(to_edit(126.4, cuts)): I(to_edit(131.45, cuts))]
    s = fade(s * (rms(vb(ref)) / rms(vb(s))), ms=8)
    e = to_edit(p0, cuts)
    z = np.zeros(I(PAD), np.float32)
    yt = np.concatenate([fade(ig[: I(e)], inn=False), z, s, z, fade(ig[I(e):], out=False)])
    sf.write(os.path.join(R, "recordings/chibi-wf-youtube.wav"), yt, SR, subtype="PCM_24")
    json.dump({"ins_raw": round(p0, 4), "ins_edit": round(e, 4), "pad": PAD, "subline": [src, a, b], "sub_edit": [round(e + PAD, 4), round(e + PAD + len(s) / SR, 4)]},
              open(os.path.join(R, "recordings/chibi-wf-ins.json"), "w"), indent=0)
    print(f"subscribe line inserted at raw {p0:.3f} (edit {e:.3f}): {len(s) / SR:.2f} s; yt is {(len(yt) - len(ig)) / SR:+.3f} s")


def assemble():
    out = os.path.join(R, "public", "audio", "chibi")
    tr = {}
    for p, src in (("ig", "chibi-wf-ig"), ("yt", "chibi-wf-yt")):
        x, sr = sf.read(os.path.join(R, "public", "audio", f"narration-{src}.wav"), dtype="float32")
        if x.ndim > 1:
            x = x.mean(1)
        assert sr == SR, sr
        tr[p] = x
    m = max(len(v) for v in tr.values())
    for p in tr:
        tr[p] = np.concatenate([np.zeros(I(LEAD), np.float32), tr[p], np.zeros(m - len(tr[p]) + I(TAIL), np.float32)])
        sf.write(os.path.join(out, f"vo-wf-{p}.wav"), tr[p], SR, subtype="PCM_24")
    ig, yt = tr["ig"], tr["yt"]
    h = SR // 10
    n = len(ig) // h
    r = lambda x: np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    e = np.clip((20 * np.log10(np.maximum(r(ig), r(yt))) + 45) / 15, 0, 1)
    held = np.array([e[max(0, i - 3): i + 4].max() for i in range(n)])
    sm = np.convolve(held, np.ones(5) / 5, mode="same")
    json.dump({"fps": 10, "sec": round(len(ig) / SR, 3), "lead": LEAD, "env": [round(float(v), 2) for v in sm]}, open(os.path.join(R, "src", "series", "chibi", "vo-wf.json"), "w"))
    print(f"vo-wf-ig/yt: {len(ig) / SR:.2f} s")


if __name__ == "__main__":
    {"edit": edit, "assemble": assemble}[sys.argv[1]]()
