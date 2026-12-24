#!/usr/bin/env python3
"""Music beds for the narrated Thunderbolts* chibi recap (ChibiTBNarrated, TOTAL s, output time).

Sections follow the story (keep in step with src/series/chibi/tbTimes.ts), crossfaded 0.8 s at shot cuts:
    0        -> FACILITY  hook, title, Yelena, mission after mission
    FACILITY -> BOB       secret facility, line-up, twist, death trap
    BOB      -> BUCKY     Bob, escape, desert highway, military attack
    BUCKY    -> SENTRY    Bucky on the bike, New York
    SENTRY   -> CONTROL   Sentry reveal, the Void, darkness
    CONTROL  -> MIND      Valentina's remote, Void, nightmare NY, jump into the dark
    MIND     -> EXPOSED   inside Bob's mind, Bob comes back: soft
    EXPOSED  -> NAME      Valentina exposed, the press conference
    NAME     -> TOTAL     "The New Avengers" + end card
Instagram: Son Lux's Thunderbolts* score (music/doomsday/tb/src.txt): Thunderbolts* -> No Use Fighting -> Penthouse
           Fight -> It's Bucky! -> Introducing Sentry -> No Use Fighting (dark) -> Not Alone -> Yelena's Choice ->
           Thunderbolts* (The New Avengers Remix).
YouTube:   Scott Buckley (CC BY 4.0): Uprising -> Eyes in the Void -> Juggernaut -> Balefire -> The Encounter ->
           March of Midnight -> Katabasis (quiet) -> Emergent -> The Endurance.

    python3 -I scripts/chibi/build-bgm-tb-vo.py
"""

import os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
TOTAL = 131.27
FACILITY, BOB, BUCKY, SENTRY, CONTROL, MIND, EXPOSED, NAME = 20.45, 41.0, 57.0, 65.75, 76.55, 89.65, 100.05, 115.7
BUCKY_IN = 57.19  # Bucky's bike arrives on the word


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


M = lambda f: os.path.join(R, "music", "doomsday", "tb", f + ".mp3")
B = lambda f: os.path.join(R, "music", "doomsday", f)
THEME, NOUSE, PENT, BUCK, SENT, ALONE, CHOICE, REMIX = (M(k) for k in ("8-Jzgp1jNiQ", "dc-qItmbhmo", "c2Dc-to3nnE", "fouo8HrQZ3c", "iduaKEpsLpU", "tJPQrbkpUgc", "Az6bMiQb9HQ", "1B3BYyeI8-Y"))

bed("bgm-tb-vo-ig.wav", [
    part(THEME, 15.0, 0.0, FACILITY),                              # Thunderbolts*: the theme for the hook
    part(NOUSE, 28.0, FACILITY, BOB, db=-20.0),                    # No Use Fighting: the trap builds
    part(PENT, 0.0, BOB, BUCKY),                                   # Penthouse Fight: escape + attack
    part(BUCK, 20.0 - (BUCKY_IN - BUCKY), BUCKY, SENTRY),          # It's Bucky!: lands on his entrance
    part(SENT, 3.0, SENTRY, CONTROL),                              # Introducing Sentry
    part(NOUSE, 128.0, CONTROL, MIND),                             # No Use Fighting, its heavy end: the Void
    part(ALONE, 25.0, MIND, EXPOSED, db=-22.0, fi=1.2, fo=1.2),    # Not Alone: inside Bob's mind, soft
    part(CHOICE, 0.0, EXPOSED, NAME),                              # Yelena's Choice: press conference
    part(REMIX, 22.0, NAME, TOTAL, db=-19.5),                      # The New Avengers Remix: name + end card
])
bed("bgm-tb-vo-yt.wav", [
    part(B("Uprising.mp3"), 20.0, 0.0, FACILITY),
    part(B("EyesInTheVoid.mp3"), 46.0, FACILITY, BOB, db=-20.0),
    part(B("Juggernaut.mp3"), 100.0, BOB, BUCKY),
    part(B("Balefire.mp3"), 174.0, BUCKY, SENTRY),
    part(B("sb_monomyth_7_theencounter.mp3"), 90.0, SENTRY, CONTROL),
    part(B("sb_marchofmidnight.mp3"), 60.0, CONTROL, MIND),
    part(B("Katabasis_I.mp3"), 230.0, MIND, EXPOSED, db=-23.0, fi=1.2, fo=1.2),
    part(B("sb_emergent.mp3"), 60.0, EXPOSED, NAME),
    part(B("sb_monomyth_8_theendurance.mp3"), 100.0, NAME, TOTAL, db=-19.5),
])
