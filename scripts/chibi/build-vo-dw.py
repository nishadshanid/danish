#!/usr/bin/env python3
"""Deadpool & Wolverine chibi recap, narrated: the user's take -> one tight voice track per platform, under 3 minutes.

Take: recordings/chibi-dw.mp3 (242.3 s, "isolated", one clean take; Whisper-checked against the script: no retakes).
Speech alone is ~196 s, so pauses cannot bring it under 3:00; the user asked to "cut the audio" to get there.

    python3 -I scripts/chibi/build-vo-dw.py edit      # 1) raw -> recordings/chibi-dw-{instagram,youtube}.wav
    python3 -I scripts/voice/process_voice.py chibi-dw-ig recordings/chibi-dw-instagram.wav --enhance --no-trim
    python3 -I scripts/voice/process_voice.py chibi-dw-yt recordings/chibi-dw-youtube.wav --enhance --no-trim
    python3 -I scripts/chibi/build-vo-dw.py assemble  # 2) -> public/audio/chibi/vo-dw-{ig,yt}.wav + src/series/chibi/vo-dw.json

edit: room tone in every pause down 30 dB; pauses capped at 0.27 s (quietest 5 ms, 10 ms crossfade). No speed change.
DROPS: six whole sentences / blocks removed (approved cut list), each from inside the pause before to inside the pause
after, leaving one 0.27 s pause.
YouTube: "Athuvare follow cheythu vecholu, Danish of All Trades" (raw 237.17-239.66) is replaced by the user's own
recorded "Athuvare subscribe cheythu vecholu, Danish of All Trades" (recordings/chibi-tb-youtube.wav [126.78:129.10]),
RMS-matched. Nothing synthesized. Instagram is the take as recorded.
assemble: 0.4 s lead-in + 1.0 s tail (both padded to the longer length); speech envelope for ducking.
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
CAP_FROM, CAP, CAP_MAX = 0.27, 0.27, 0.27
SWAP = (237.17, 239.66)  # raw: "...kaanaam" ends 237.14 | "Athuvare follow ... Danish of All Trades" | "Thank you" starts 239.78
# raw (speech start, speech end) of each removed block; the pauses around them are found in gaps_of()
DROPS = [
    (19.87, 28.53, "Katha thudangunnathu ... Happy Hogan ... Aaru varsham kazhinju"),
    (53.91, 60.79, "Wade-nu oru offer ... Ente friends illaathe venda"),
    (69.11, 71.20, "Multiverse-il thanne shopping nadathaan povukayaanu Wade"),
    (93.91, 97.94, "Loki kandavarkku ariyaam ... Alioth ... ellaathineyum thinnum"),
    (141.89, 148.84, "Avante car eduthukondu ... Caro? Total loss"),
    (231.02, 232.87, "Ithaayirunnu Deadpool & Wolverine-inte recap"),
]
SUBLINE = ("recordings/chibi-tb-youtube.wav", 126.78, 129.10)  # Whisper: "athuvare subscri.. cheythu vecholu danish of all trades"
PAD = (0.12, 0.20)  # silence before / after the subscribe sentence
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
    used = set()
    for s0, s1, _ in DROPS:
        g0 = min(gaps, key=lambda g: abs(g[1] - s0))  # the pause that ends where the block starts
        g1 = min(gaps, key=lambda g: abs(g[0] - s1))  # the pause that starts where the block ends
        assert abs(g0[1] - s0) < 0.06 and abs(g1[0] - s1) < 0.06, (s0, s1, g0, g1)
        c0 = quiet(clean, min(g0[0] + CAP * 0.5, (g0[2] + g0[3]) / 2), 0.008)
        c1 = quiet(clean, max(g1[1] - CAP * 0.5, (g1[2] + g1[3]) / 2), 0.008)
        cuts.append((round(c0, 4), round(c1, 4)))
        used.update((g0, g1))
    for g in gaps:
        a, b, ia, ib = g
        if g in used or any(s0 - 0.05 < a and b < s1 + 0.05 for s0, s1, _ in DROPS):
            continue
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
    return sorted(cuts)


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
    y = load(os.path.join(R, "recordings/chibi-dw.mp3"))
    gaps = gaps_of(y)
    clean = clean_take(y, gaps)
    cuts = plan_cuts(clean, gaps, len(y) / SR)
    for (a0, b0), (a1, b1) in zip(cuts, cuts[1:]):
        assert b0 < a1, (a0, b0, a1, b1)
    ig = apply_cuts(clean, cuts)
    removed = sum(b - a for a, b in cuts)
    print(f"gaps cleaned {len(gaps)}, cuts {len(cuts)} (-{removed:.2f} s): {len(y) / SR:.2f} -> {len(ig) / SR:.2f} s")
    json.dump({"cuts": cuts, "cap": CAP, "drops": DROPS}, open(os.path.join(R, "recordings/chibi-dw-cuts.json"), "w"), indent=0)
    sf.write(os.path.join(R, "recordings/chibi-dw-instagram.wav"), ig, SR, subtype="PCM_24")
    p0, p1 = quiet(y, SWAP[0], 0.02), quiet(y, SWAP[1], 0.04)
    src, a, b = SUBLINE
    s = load(os.path.join(R, src))[I(a): I(b)]
    vb = lambda x: x[np.abs(x) > 0.02]  # voiced samples only, for level matching
    e0, e1 = to_edit(p0, cuts), to_edit(p1, cuts)
    ref = ig[I(e0 - 6.0): I(e1)]
    s = fade(s * (rms(vb(ref)) / rms(vb(s))), ms=8)
    z = lambda d: np.zeros(I(d), np.float32)
    yt = np.concatenate([fade(ig[: I(e0)], inn=False), z(PAD[0]), s, z(PAD[1]), fade(ig[I(e1):], out=False)])
    sf.write(os.path.join(R, "recordings/chibi-dw-youtube.wav"), yt, SR, subtype="PCM_24")
    json.dump({"swap_raw": [round(p0, 4), round(p1, 4)], "swap_edit": [round(e0, 4), round(e1, 4)], "pad": PAD, "subline": [src, a, b],
               "sub_edit": [round(e0 + PAD[0], 4), round(e0 + PAD[0] + len(s) / SR, 4)]}, open(os.path.join(R, "recordings/chibi-dw-ins.json"), "w"), indent=0)
    print(f"follow line raw {p0:.3f}-{p1:.3f} (edit {e0:.3f}-{e1:.3f}) -> subscribe line {len(s) / SR:.2f} s; yt is {(len(yt) - len(ig)) / SR:+.3f} s")


def assemble():
    out = os.path.join(R, "public", "audio", "chibi")
    tr = {}
    for p, src in (("ig", "chibi-dw-ig"), ("yt", "chibi-dw-yt")):
        x, sr = sf.read(os.path.join(R, "public", "audio", f"narration-{src}.wav"), dtype="float32")
        if x.ndim > 1:
            x = x.mean(1)
        assert sr == SR, sr
        tr[p] = x
    m = max(len(v) for v in tr.values())
    for p in tr:
        tr[p] = np.concatenate([np.zeros(I(LEAD), np.float32), tr[p], np.zeros(m - len(tr[p]) + I(TAIL), np.float32)])
        sf.write(os.path.join(out, f"vo-dw-{p}.wav"), tr[p], SR, subtype="PCM_24")
    ig, yt = tr["ig"], tr["yt"]
    h = SR // 10
    n = len(ig) // h
    r = lambda x: np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    e = np.clip((20 * np.log10(np.maximum(r(ig), r(yt))) + 45) / 15, 0, 1)
    held = np.array([e[max(0, i - 3): i + 4].max() for i in range(n)])
    sm = np.convolve(held, np.ones(5) / 5, mode="same")
    json.dump({"fps": 10, "sec": round(len(ig) / SR, 3), "lead": LEAD, "env": [round(float(v), 2) for v in sm]}, open(os.path.join(R, "src", "series", "chibi", "vo-dw.json"), "w"))
    print(f"vo-dw-ig/yt: {len(ig) / SR:.2f} s")


if __name__ == "__main__":
    {"edit": edit, "assemble": assemble}[sys.argv[1]]()
