#!/usr/bin/env python3
"""Music beds for the narrated No Way Home chibi recap (ChibiNWHNarrated, TOTAL s, output time).

Sections follow the story (keep in step with src/series/chibi/nwhTimes.ts), crossfaded 0.8 s at shot cuts:
    0       -> VILL     reveal, title, MIT, Strange's spell, the multiverse cracks
    VILL    -> MIRROR   villains arrive (stab on "Hello Peter" = HELLO), line-up, villain hostel, two plans
    MIRROR  -> GOB      mirror-dimension fight, the cure
    GOB     -> MAY      Goblin returns, the big fight
    MAY     -> PORTAL   May's last words: soft
    PORTAL  -> STATUE   Ned's portal (swell on Peter #2 = PETER2), three Spideys on the roof
    STATUE  -> FORGET   Statue of Liberty: cures, MJ catch, Goblin cured
    FORGET  -> END      no happy ending, "forget me", new flat, new suit
    END     -> TOTAL    end card
Instagram: Michael Giacchino's No Way Home score (music/doomsday/nwh/src.txt):
           Arachnoverture -> Damage Control (its 0:44.65 hit on "Hello Peter") -> Sling vs Bling -> Goblin His
           Inner Demons (loud, then its quiet section for May) -> Forget Me Knots (1:16.85 swell on Peter #2) ->
           Liberty Parlance -> Forget Me Knots (the final-swing climb) -> Arachnoverture (theme).
YouTube:   Scott Buckley (CC BY 4.0): Eyes in the Void -> Juggernaut -> Balefire -> Katabasis (quiet, May) ->
           The Endurance -> Emergent -> The Summoning.
Every part is RMS-matched over its own span (May's part sits lower on purpose).

    python3 -I scripts/chibi/build-bgm-nwh-vo.py
"""
import os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
TOTAL = 149.51
VILL, MIRROR, GOB, MAY, PORTAL, STATUE, FORGET, END = 34.77, 65.67, 75.0, 81.05, 87.12, 104.55, 120.93, 138.55
HELLO, PETER2 = 44.12, 89.76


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


N = lambda f: os.path.join(R, "music", "doomsday", "nwh", f)
B = lambda f: os.path.join(R, "music", "doomsday", f)
ARACH, FMK, GOBD = N("PDmE1thmRFI.wav"), N("yWs7hfY-XzE.wav"), N("8TlrMoHVTnk.wav")

bed("bgm-nwh-vo-ig.wav", [
    part(ARACH, 76.0, 0.0, VILL),                                  # Arachnoverture: the theme in full swing
    part(N("Mj0FxWBL2vs.wav"), 44.65 - (HELLO - VILL), VILL, MIRROR),  # Damage Control: its big hit on "Hello Peter"
    part(N("N3LOAu0IbuU.wav"), 104.0, MIRROR, GOB),                # Sling vs Bling: the mirror-dimension cue
    part(GOBD, 90.0, GOB, MAY, db=-18.0),                          # Goblin His Inner Demons: the fight
    part(GOBD, 110.0, MAY, PORTAL, db=-24.0, fi=1.2, fo=1.2),      # its quiet section: May's last words
    part(FMK, 76.85 - (PETER2 - PORTAL), PORTAL, STATUE),         # Forget Me Knots: swell on Peter #2
    part(N("VXLHGaEUyWc.wav"), 56.0, STATUE, FORGET, db=-18.5),    # Liberty Parlance
    part(FMK, 326.0, FORGET, END),                                 # Forget Me Knots: the final-swing climb
    part(ARACH, 236.0, END, TOTAL),                                # theme under the end card
])
bed("bgm-nwh-vo-yt.wav", [
    part(B("EyesInTheVoid.mp3"), 46.0, 0.0, VILL),
    part(B("Juggernaut.mp3"), 100.0, VILL, MIRROR),
    part(B("Balefire.mp3"), 174.0, MIRROR, MAY),
    part(B("Katabasis_I.mp3"), 200.0, MAY, PORTAL, db=-24.0, fi=1.2, fo=1.2),
    part(B("sb_monomyth_8_theendurance.mp3"), 100.0, PORTAL, FORGET),
    part(B("sb_emergent.mp3"), 60.0, FORGET, END),
    part(B("sb_thesummoning.mp3"), 136.0, END, TOTAL, db=-19.5),
])
