#!/usr/bin/env python3
"""Music beds for the narrated Multiverse of Madness chibi recap (ChibiMoMNarrated, TOTAL s, output time).

Sections follow the story (keep in step with src/series/chibi/momTimes.ts), crossfaded 0.8 s at shot cuts:
    0         -> GARG       the girl, title, dream, monster, ex's wedding
    GARG      -> WHO        Gargantos in New York, rescue, America's power
    WHO       -> ESCAPE     Wanda reveal (swell on WANDA), Darkhold, villain mode
    ESCAPE    -> WANDA838   escape, Earth-838, the Illuminati
    WANDA838  -> DREAMWALK  Wanda takes the Illuminati out, the bad variant, Vishanti
    DREAMWALK -> KIDS       dream walking, Zombie Strange, Wundagore
    KIDS      -> HOME       her kids, the mistake, Darkholds destroyed, the mountain falls: soft
    HOME      -> END        Kamar-Taj, the third eye, Clea
    END       -> TOTAL      end card
Instagram: Danny Elfman's Multiverse of Madness score (music/doomsday/mom/src.txt): Main Titles -> Gargantos ->
           A Cup of Tea (Scarlet Witch theme) -> Battle Time -> A Cup of Tea (loud) -> Gargantos -> Wanda at Home
           (soft) -> Main Titles -> Main Titles (ending).
YouTube:   Scott Buckley (CC BY 4.0): Eyes in the Void -> Juggernaut -> Katabasis -> Balefire -> Emergent ->
           March of Midnight -> Katabasis (quiet) -> The Endurance -> The Summoning.

    python3 -I scripts/chibi/build-bgm-mom-vo.py
"""

import os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
TOTAL = 153.47
GARG, WHO, ESCAPE, WANDA838, DREAMWALK, KIDS, HOME, END = 29.28, 40.12, 59.88, 79.15, 95.28, 105.92, 122.1, 142.05
WANDA = 43.2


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


M = lambda f: os.path.join(R, "music", "doomsday", "mom", f + ".mp3")
B = lambda f: os.path.join(R, "music", "doomsday", f)
MAIN, GAR, TEA, BATTLE, HOMEW = M("odZTmtqL8Z8"), M("6tmdcKURChg"), M("yPfyFvzwx1E"), M("5-uz6w_lVpM"), M("DwJOjk_GE4w")

bed("bgm-mom-vo-ig.wav", [
    part(MAIN, 0.0, 0.0, GARG),                                   # Main Titles
    part(GAR, 48.0, GARG, WHO),                                   # Gargantos: the street fight
    part(TEA, 38.0 - (WANDA - WHO), WHO, ESCAPE, db=-20.0),       # A Cup of Tea: rises into the Wanda reveal
    part(BATTLE, 84.0, ESCAPE, WANDA838),                         # Battle Time: escape, 838, the Illuminati
    part(TEA, 132.0, WANDA838, DREAMWALK, db=-18.5),              # A Cup of Tea at full force: Wanda wipes the team
    part(GAR, 128.0, DREAMWALK, KIDS),                            # Gargantos: zombie, Wundagore
    part(HOMEW, 0.0, KIDS, HOME, db=-22.0, fi=1.2, fo=1.2),       # Wanda at Home: the kids, soft
    part(MAIN, 60.0, HOME, END),                                  # Main Titles: home, third eye, Clea
    part(MAIN, 140.0, END, TOTAL),                                # its ending under the end card
])
bed("bgm-mom-vo-yt.wav", [
    part(B("EyesInTheVoid.mp3"), 46.0, 0.0, GARG),
    part(B("Juggernaut.mp3"), 100.0, GARG, WHO),
    part(B("Katabasis_I.mp3"), 200.0, WHO, ESCAPE, db=-20.0),
    part(B("Balefire.mp3"), 174.0, ESCAPE, WANDA838),
    part(B("sb_emergent.mp3"), 60.0, WANDA838, DREAMWALK),
    part(B("sb_marchofmidnight.mp3"), 60.0, DREAMWALK, KIDS),
    part(B("Katabasis_I.mp3"), 230.0, KIDS, HOME, db=-23.0, fi=1.2, fo=1.2),
    part(B("sb_monomyth_8_theendurance.mp3"), 100.0, HOME, END),
    part(B("sb_thesummoning.mp3"), 136.0, END, TOTAL, db=-19.5),
])
