#!/usr/bin/env python3
"""Music beds for the narrated Deadpool & Wolverine chibi recap (ChibiDWNarrated, TOTAL s, output time).

Instagram: "Like a Prayer (Choir Version)" + Rob Simonsen's score, in music/doomsday/dw/ (src.txt).
Sections follow the story (keep in step with src/series/chibi/dwTimes.ts), crossfaded 0.8 s at shot cuts:
    0      -> LIFE     grave, bone fight, title: playful action
    LIFE   -> OFFICE   sad life, used cars, the party
    OFFICE -> SHOP     Paradox, the dying universe, the machine
    SHOP   -> VOID     Logan shopping, the bar
    VOID   -> CASS     the Void, the brawl, Johnny
    CASS   -> NICE     Cassandra: dark
    NICE   -> BASE     the nice one, the forgotten team
    BASE   -> CORPS    attack on the base, the portal
    CORPS  -> MACHINE  the Wade army, the mask, Peter
    MACHINE-> HOME     the machine, holding the lines together
    HOME   -> TOTAL    home, the dinner table, post-credits, end card
Instagram: Like a Prayer at the open/title and from MACHINE to the end; Simonsen in between.
YouTube: Scott Buckley (CC BY 4.0).

    python3 -I scripts/chibi/build-bgm-dw-vo.py
"""

import os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
TOTAL = 177.27
LIFE, OFFICE, SHOP, VOID, CASS, NICE, BASE, CORPS, MACHINE, HOME = 15.9, 24.05, 39.7, 56.65, 76.75, 91.3, 108.75, 124.35, 140.5, 155.2


def load(p, start, dur):
    pre = max(0.0, -start)
    raw = subprocess.run([FF, "-v", "error", "-ss", str(max(0.0, start)), "-t", str(dur - pre), "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    x = np.concatenate([np.zeros((int(round(pre * SR)), 2), np.float32), x])
    n = int(round(dur * SR))
    return np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]


def ramp(x, fin, fout):
    x = x.copy()
    a, b = int(fin * SR), int(fout * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)[:, None]
    if b:
        x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x


def part(src, src_at, a, b, db=-19.0, fi=0.8, fo=0.8):
    """src time src_at plays at output a, until output b; RMS-matched to db over its own span."""
    a0, b0 = max(0.0, a - fi / 2), min(TOTAL, b + fo / 2)
    off = src_at - a
    x = load(src, off + a0, b0 - a0)
    g = 10 ** (db / 20) / (np.sqrt(np.mean(x ** 2)) + 1e-9)
    return a0, ramp(x * g, fi if a0 > 0 else 0.05, fo if b0 < TOTAL else 1.5)


def bed(name, parts):
    x = np.zeros((int(round(TOTAL * SR)), 2), np.float32)
    for a0, seg in parts:
        i = int(round(a0 * SR))
        x[i: i + len(seg)] += seg[: len(x) - i]
    peak = np.abs(x).max()
    if peak > 0.89:
        x *= 0.89 / peak
    sf.write(os.path.join(R, "public", "audio", "chibi", name), x, SR, subtype="PCM_24")
    print(name, f"{len(x) / SR:.2f}s peak {peak:.2f}")


B = lambda f: os.path.join(R, "music", "doomsday", f)

bed("bgm-dw-vo-yt.wav", [
    part(B("Uprising.mp3"), 20.0, 0.0, LIFE),
    part(B("sb_emergent.mp3"), 60.0, LIFE, OFFICE, db=-21.0),
    part(B("EyesInTheVoid.mp3"), 46.0, OFFICE, SHOP, db=-20.0),
    part(B("sb_marchofmidnight.mp3"), 60.0, SHOP, VOID, db=-20.0),
    part(B("Juggernaut.mp3"), 100.0, VOID, CASS),
    part(B("Katabasis_I.mp3"), 230.0, CASS, NICE, db=-21.0),
    part(B("sb_monomyth_7_theencounter.mp3"), 90.0, NICE, BASE, db=-20.0),
    part(B("Balefire.mp3"), 174.0, BASE, CORPS),
    part(B("Uprising.mp3"), 60.0, CORPS, MACHINE),
    part(B("Juggernaut.mp3"), 140.0, MACHINE, HOME),
    part(B("sb_monomyth_8_theendurance.mp3"), 100.0, HOME, TOTAL, db=-19.5),
])


D = lambda i: os.path.join(R, "music", "doomsday", "dw", i + ".mp3")
PRAYER, LFG, NAME, HIDEOUT, DEATH, LOVE, NOTMAKE = (D(i) for i in (
    "NdzOv1t8Ie4", "Pm5JP3OgMWU", "MiB2wEVs75k", "it9biuW4TaI", "nzElLK6J2ws", "MvZGpbQhmcA", "tZogJDZgWac"))

bed("bgm-dw-vo-ig.wav", [
    part(PRAYER, 2.0, 0.0, LIFE, db=-18.0),
    part(NAME, 15.0, LIFE, OFFICE, db=-21.0),
    part(DEATH, 20.0, OFFICE, SHOP, db=-20.0),
    part(LOVE, 0.0, SHOP, VOID, db=-20.0),
    part(HIDEOUT, 50.0, VOID, CASS, db=-19.0),
    part(NOTMAKE, 25.0, CASS, NICE, db=-21.0),
    part(NAME, 40.0, NICE, BASE, db=-20.0),
    part(LFG, 35.0, BASE, CORPS),
    part(LFG, 75.0, CORPS, MACHINE),
    part(PRAYER, 108.0, MACHINE, TOTAL, db=-18.5),
])
