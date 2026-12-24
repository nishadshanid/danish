#!/usr/bin/env python3
"""Music beds for the narrated Shang-Chi chibi recap (ChibiShangChiNarrated, TOTAL s, output time).

Sections follow the story (keep in step with src/series/chibi/shangchiTimes.ts), each crossfaded 0.8 s at a shot cut:
    0     -> TRAIN   the legend / Ta Lo / family / villain
    TRAIN -> MACAU   training, Shaun in San Francisco, the bus fight, the pendant
    MACAU -> DRAGON  Macau fight club + scaffolding, family reunion, the trap, Ta Lo training, the attack
    DRAGON-> RIDE    the Great Protector rises (stab on DRAGON_HIT), underwater fight, Wenwu dies
    RIDE  -> TOTAL   the dragon ride, Katy's arrow ("boom" = BOOM), world savers, end card
Instagram: Joel P. West's Shang-Chi score (music/doomsday/shangchi/src.txt):
           "Xu Shang-Chi" -> "Revenge" -> "Stay in the Pocket" -> "Is This What You Wanted?" (1:09.91 stab on the
           dragon) -> "Xu Shang-Chi" again (its 2:12.55 stab on "boom").
YouTube:   Scott Buckley (CC BY 4.0): "Eyes in the Void" -> "Juggernaut" -> "Balefire" -> "The Endurance" -> "The Summoning".
Every part is RMS-matched to -19 dB on its own window: no ambient-only stretches (Loki S2 lesson).

    python3 -I scripts/chibi/build-bgm-shangchi-vo.py
"""
import os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
TOTAL = 130.88
TRAIN, MACAU, DRAGON, RIDE, END = 35.5, 68.56, 100.9, 113.0, 121.6
DRAGON_HIT, BOOM = 102.2, 117.72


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


S = lambda f: os.path.join(R, "music", "doomsday", "shangchi", f)
B = lambda f: os.path.join(R, "music", "doomsday", f)
THEME = S("C0ArgVsoSsg.wav")

bed("bgm-shangchi-vo-ig.wav", [
    part(THEME, 1.6, 0.0, TRAIN),                                    # the theme's opening riser + stab under the legend
    part(S("H0L-_Y_PROw.wav"), 5.1, TRAIN, MACAU),                     # "Revenge": driving percussion, bus fight
    part(S("JsAjumwff_c.wav"), 16.2, MACAU, DRAGON),                  # "Stay in the Pocket": Macau -> Ta Lo
    part(S("zhKJEmPo0pc.wav"), 69.91 - (DRAGON_HIT - DRAGON), DRAGON, RIDE),  # stab on the dragon, then the sad turn
    part(THEME, 132.55 - (BOOM - RIDE), RIDE, TOTAL, db=-18.0),       # the theme's 2:12.55 stab on "boom"
])
bed("bgm-shangchi-vo-yt.wav", [
    part(B("EyesInTheVoid.mp3"), 46.0, 0.0, TRAIN),
    part(B("Juggernaut.mp3"), 100.0, TRAIN, MACAU),
    part(B("Balefire.mp3"), 174.0, MACAU, DRAGON),
    part(B("sb_monomyth_8_theendurance.mp3"), 100.0, DRAGON, END),
    part(B("sb_thesummoning.mp3"), 136.0, END, TOTAL, db=-19.5),
])
