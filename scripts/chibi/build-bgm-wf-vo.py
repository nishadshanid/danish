#!/usr/bin/env python3
"""Music beds for the narrated Wakanda Forever chibi recap (ChibiWFNarrated, TOTAL s, output time).

Sections follow the story (keep in step with src/series/chibi/wfTimes.ts), crossfaded 0.8 s at shot cuts:
    0        -> RAMONDA   T'Challa's death, the title, Shuri fails: soft, respectful
    RAMONDA  -> OCEAN     Queen Ramonda, the world wants vibranium
    OCEAN    -> HASVIB    sea mission, Talokan attacks, Namor, Talokan
    HASVIB   -> DEAL      Talokan's vibranium, Riri
    DEAL     -> RDIES     the deal, war
    RDIES    -> ANCESTRAL Ramonda dies, Shuri's anger, the herb: soft
    ANCESTRAL-> NEWBP     the Ancestral Plane, Killmonger
    NEWBP    -> AGREE     new Black Panther, fight, desert, peace
    AGREE    -> END       agreement, Haiti, Prince T'Challa
    END      -> TOTAL     end card
Instagram: Ludwig Göransson's Wakanda Forever score (music/doomsday/wf/src.txt): T'Challa -> Wakanda -> Namor ->
           Yucatán -> Namor's Throne -> T'Challa (soft) -> We Know What You Whisper -> Wakanda Forever -> Wakanda ->
           Wakanda Forever (ending).
YouTube:   Scott Buckley (CC BY 4.0): Katabasis -> Uprising -> Eyes in the Void -> The Encounter -> Juggernaut ->
           Katabasis (quiet) -> March of Midnight -> Balefire -> Emergent -> The Endurance.

    python3 -I scripts/chibi/build-bgm-wf-vo.py
"""

import os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
TOTAL = 119.99
RAMONDA, OCEAN, HASVIB, DEAL, RDIES, ANCESTRAL, NEWBP, AGREE, END = 21.3, 29.35, 41.5, 54.55, 64.0, 73.1, 80.25, 94.35, 107.55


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


M = lambda f: os.path.join(R, "music", "doomsday", "wf", f + ".mp3")
B = lambda f: os.path.join(R, "music", "doomsday", f)
FOREVER, TCH, NAMOR, THRONE, YUC, WHISPER, WAK = (M(k) for k in ("vWeq2Mv-Zds", "PcvKGuc9cCo", "hGE--Hj2hfU", "DRzBkdJhxRs", "OwtUE4Py4UI", "zlCWHebx0oc", "OLtSLZEWK78"))

bed("bgm-wf-vo-ig.wav", [
    part(TCH, 20.0, 0.0, RAMONDA, db=-21.0),                       # T'Challa: the loss, soft
    part(WAK, 45.0, RAMONDA, OCEAN),                               # Wakanda: the queen, the world circles
    part(NAMOR, 5.0, OCEAN, HASVIB),                               # Namor: the sea, the attack, his entrance
    part(YUC, 33.0, HASVIB, DEAL, db=-20.0),                       # Yucatán: Talokan's vibranium, Riri
    part(THRONE, 35.0, DEAL, RDIES),                               # Namor's Throne: the deal, war
    part(TCH, 50.0, RDIES, ANCESTRAL, db=-22.0, fi=1.2, fo=1.2),   # T'Challa: Ramonda, anger, the herb
    part(WHISPER, 0.0, ANCESTRAL, NEWBP, db=-21.0),                # We Know What You Whisper: Ancestral Plane
    part(FOREVER, 65.0, NEWBP, AGREE),                             # Wakanda Forever: new Black Panther, the fight
    part(WAK, 80.0, AGREE, END),                                   # Wakanda: peace, Haiti, Prince T'Challa
    part(FOREVER, 120.0, END, TOTAL, db=-19.5),                    # Wakanda Forever ending: end card
])
bed("bgm-wf-vo-yt.wav", [
    part(B("Katabasis_I.mp3"), 230.0, 0.0, RAMONDA, db=-22.0),
    part(B("Uprising.mp3"), 20.0, RAMONDA, OCEAN),
    part(B("EyesInTheVoid.mp3"), 46.0, OCEAN, HASVIB),
    part(B("sb_monomyth_7_theencounter.mp3"), 90.0, HASVIB, DEAL, db=-20.0),
    part(B("Juggernaut.mp3"), 100.0, DEAL, RDIES),
    part(B("Katabasis_I.mp3"), 260.0, RDIES, ANCESTRAL, db=-23.0, fi=1.2, fo=1.2),
    part(B("sb_marchofmidnight.mp3"), 60.0, ANCESTRAL, NEWBP, db=-21.0),
    part(B("Balefire.mp3"), 174.0, NEWBP, AGREE),
    part(B("sb_emergent.mp3"), 60.0, AGREE, END),
    part(B("sb_monomyth_8_theendurance.mp3"), 100.0, END, TOTAL, db=-19.5),
])
