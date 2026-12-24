#!/usr/bin/env python3
"""Doomsday Ultimate promo Short (2026-12-15): the user's one take (Instagram wording) -> both platform takes.

Take: ~/Downloads/Youtube_Promo_Final.mp3 -> recordings/dd-ultimate-promo-instagram.mp3 (53.27 s, already tight, -14.5 LUFS).
Instagram: the take as recorded.
YouTube: drop "Ee YouTube channel-inte link bio-yil ... DM-ilottu ayachu tharunna aanu" (41.76-49.495, the cut at
the quietest 5 ms points, 12 ms fades, 0.30 s silence between), then add the user's own earlier recorded
"Athuvare subscribe cheythu vecholu, Danish of All Trades" (recordings/chibi-tb-youtube.wav [126.78:129.10], RMS-matched)
after "prepare aavoo". Nothing synthesized, no speed change.

    python3 -I scripts/doomsday/edit-dd-ultimate-promo.py
    python3 -I scripts/voice/process_voice.py dd-ultimate-promo-ig recordings/dd-ultimate-promo-instagram.wav --enhance --no-trim
    python3 -I scripts/voice/process_voice.py dd-ultimate-promo-yt recordings/dd-ultimate-promo-youtube.wav --enhance --no-trim

Writes scripts/doomsday/edits-dd-ultimate-promo.json: per platform [[raw_t, edited_t], ...] for the builder's E().
"""
import json, os, subprocess, sys

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(R, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FF = os.path.join(R, "tools/ffmpeg/ffmpeg")
SR = 48000
RAW = "recordings/dd-ultimate-promo-instagram.mp3"
DROP = (41.76, 49.495)
GAP = 0.30
SUBLINE = ("recordings/chibi-tb-youtube.wav", 126.78, 129.10)
SUBGAP = 0.45
I = lambda t: int(round(t * SR))
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)


def load(p):
    raw = subprocess.run([FF, "-v", "error", "-i", os.path.join(R, p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def fade(x, ms=12, inn=True, out=True):
    x = x.copy()
    k = int(SR * ms / 1000)
    r = np.linspace(0, 1, k, dtype=np.float32)
    if inn:
        x[:k] *= r
    if out:
        x[-k:] *= r[::-1]
    return x


def speech_rms(x):
    """RMS over the loud 50 % of 20 ms frames (speech only)."""
    h = I(0.02)
    n = len(x) // h
    f = np.sqrt((x[: n * h].reshape(n, h) ** 2).mean(1))
    return float(np.sqrt(np.mean(np.sort(f)[n // 2:] ** 2)))


y = load(RAW)
sf.write(os.path.join(R, "recordings/dd-ultimate-promo-instagram.wav"), y, SR, subtype="PCM_24")

a = fade(y[: I(DROP[0])], inn=False)
b = fade(y[I(DROP[1]):], out=False)
src, s0, s1 = SUBLINE
sub = load(src)[I(s0): I(s1)]
sub = fade(sub * (speech_rms(y) / speech_rms(sub)))
z = lambda t: np.zeros(I(t), np.float32)
yt = np.concatenate([a, z(GAP), b, z(SUBGAP), sub, z(0.3)])
sf.write(os.path.join(R, "recordings/dd-ultimate-promo-youtube.wav"), yt, SR, subtype="PCM_24")

end_b = DROP[0] + GAP + (len(y) / SR - DROP[1])
edits = {
    "instagram": [[0.0, 0.0]],
    # raw time -> edited time; raw times inside the drop map onto the gap
    "youtube": [[0.0, 0.0], [DROP[0], DROP[0]], [DROP[1], DROP[0] + GAP]],
    # where the spliced subscribe line starts in the YouTube take
    "youtubeSub": [round(end_b + SUBGAP, 3), round(end_b + SUBGAP + (s1 - s0), 3)],
}
json.dump(edits, open(os.path.join(R, "scripts/doomsday/edits-dd-ultimate-promo.json"), "w"), indent=1)
print(f"instagram {len(y) / SR:.2f} s, youtube {len(yt) / SR:.2f} s, sub at {edits['youtubeSub']}")
