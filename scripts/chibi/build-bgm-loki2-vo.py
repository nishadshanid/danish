#!/usr/bin/env python3
"""Music beds for the narrated Loki S2 chibi recap (ChibiLokiS2Narrated, TOTAL s, output time).

Shape (keep in step with src/series/chibi/lokiTimes2.ts):
    0 -> HOOK              song hook: "Karuppane Vaarumayya" chant from its drop (SONG_HIT), then ducks out
    HOOK -> WALK           story bed under the narration
    WALK - 1.5 -> TREE_END the song's pre-drop build crossfades in at "Appol Loki thanne theerumaanikkunnu",
                           its drop (SONG_HIT) lands exactly where the user's mock "Ayya karuppare" ends (MOCK_END),
                           plays exposed through the song gap, stays under the tree lines
    END -> TOTAL           end-card bed
Instagram: Loki score: "TVA" -> "Chicago 1892" -> "Ascension" story, "Loki Green Theme" end card; song.
YouTube:   Scott Buckley (CC BY 4.0) "March of Midnight" story, "The Summoning" end card; song.
YT-safe:   Buckley only: hook = "Emergent" 2:00.76 stab, walk = Emergent's own build -> 2:02.27 drop on MOCK_END (+4 dB).
Revision 1 (user): the first beds (Purpose Is Glorious / Emergent) were inaudible ambient pads; story music must be engaging.

    python3 -I scripts/chibi/build-bgm-loki2-vo.py
"""
import os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
TOTAL = 148.91
HOOK = 3.6
WALK, MOCK_END, END = 116.8, 126.40, 138.55
SONG = os.path.join(R, "music", "karuppu", "8qu8xof6qWY.wav")
SONG_HIT = 63.97  # the chant's drop (beat grid 156 BPM)
PIG = os.path.join(R, "music", "doomsday", "loki", "0KOZ3VbPB0k.wav")
EMER = os.path.join(R, "music", "doomsday", "sb_emergent.mp3")
EMER_DROP = 122.27


def load(p, start, dur):
    pre = max(0.0, -start)
    raw = subprocess.run([FF, "-v", "error", "-ss", str(max(0.0, start)), "-t", str(dur - pre), "-i", p, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    x = np.concatenate([np.zeros((int(round(pre * SR)), 2), np.float32), x])
    n = int(round(dur * SR))
    return np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]


def gain_for(p, a, b, target):
    x = load(p, a, b - a)
    return 10 ** (target / 20) / (np.sqrt(np.mean(x ** 2)) + 1e-9)


def ramp(x, fin, fout):
    x = x.copy()
    a, b = int(fin * SR), int(fout * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)[:, None]
    if b:
        x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x


def bed(name, parts):
    """parts: (src, src_at_out0, out_a, out_b, gain, fin, fout); src time = src_at_out0 + out."""
    x = np.zeros((int(round(TOTAL * SR)), 2), np.float32)
    for src, off, a, b, g, fi, fo in parts:
        seg = ramp(load(src, off + a, b - a) * g, fi, fo)
        i = int(round(a * SR))
        x[i: i + len(seg)] += seg[: len(x) - i]
    peak = np.abs(x).max()
    if peak > 0.89:
        x *= 0.89 / peak
    sf.write(os.path.join(R, "public", "audio", "chibi", name), x, SR, subtype="PCM_24")
    print(name, f"{len(x) / SR:.2f}s peak {peak:.2f}")


song_off = SONG_HIT - MOCK_END                       # song time = out + song_off (walk/tree)
gs = gain_for(SONG, SONG_HIT, SONG_HIT + 6, -16.0)    # the chant at -16 dB RMS; its build comes in quieter by itself
hook = (SONG, SONG_HIT - 0.12, 0.0, HOOK + 1.0, gs, 0.0, 1.0)  # pickup 0.12 s before the drop
song = (SONG, song_off, WALK - 1.5, END + 0.8, gs, 1.5, 1.0)

L = os.path.join(R, "music", "doomsday", "loki")
TVA, CHI, ASC, GREEN = (os.path.join(L, f) for f in ("183tEhupiSQ.wav", "rhAlFPu2qYM.wav", "TYrfrqMVsm0.wav", "yV_76cm2BWU.wav"))
MOM = os.path.join(R, "music", "doomsday", "sb_marchofmidnight.mp3")
SUMM = os.path.join(R, "music", "doomsday", "sb_thesummoning.mp3")
S1, S2, S3 = 38.8, 75.4, WALK - 1.5  # story sections (shot cuts), each crossfaded 0.8 s


def part(src, src_at, a, b, ref, db=-19.0, fi=0.8, fo=0.8):
    """src time src_at plays at output a; RMS-matched on the reference window ref of the source."""
    return (src, src_at - a, a - fi / 2, b + fo / 2, gain_for(src, *ref, db), fi, fo)


# Instagram: official Loki score. TVA theme (build + heroic) -> "Chicago 1892" brass (stab on the Sylvie cut)
# -> "Ascension" epic (1:49.97 stab on the Loom boom) -> song -> "Loki Green Theme" on the end card
bed("bgm-loki2-vo-ig.wav", [
    hook,
    part(TVA, 0.45, HOOK, S1, (16.7, 45.0), fi=0.3),
    part(CHI, 9.45, S1, S2, (21.4, 57.0)),
    part(ASC, 109.97 - (76.25 - S2), S2, S3, (110.0, 150.0)),
    song,
    part(GREEN, 103.0, END, TOTAL, (90.0, 120.0), db=-19.5, fo=1.5),
])

# YouTube (CC BY 4.0): Buckley "March of Midnight" epic (0:18.5 riser ->) then its triumphant 1:31 section
# -> song -> "The Summoning" end. YT-safe: same story, then "Emergent" build -> 2:02.27 drop on MOCK_END.
yt_story = [
    part(MOM, 18.4, HOOK, 60.0, (21.9, 57.8), fi=0.3),
    part(MOM, 91.3, 60.0, S3, (91.3, 138.8)),
]
summ = part(SUMM, 136.0, END, TOTAL, (120.0, 150.0), db=-19.5, fo=1.5)
bed("bgm-loki2-vo-yt.wav", [hook] + yt_story + [song, summ])

emer_off = EMER_DROP - MOCK_END                      # Emergent time = out + emer_off
ge = gain_for(EMER, 25, 110, -19.0)
safe_hook = (EMER, 120.60, 0.0, HOOK + 1.0, ge * 1.4, 0.0, 1.0)
safe_walk = (EMER, emer_off, S3 - 0.75, MOCK_END - 0.02, ge, 1.5, 0.02)
safe_drop = (EMER, emer_off, MOCK_END - 0.02, END + 0.4, ge * 10 ** (4 / 20), 0.02, 0.8)  # the drop +4 dB
bed("bgm-loki2-vo-ytsafe.wav", [safe_hook] + yt_story + [safe_walk, safe_drop, summ])
