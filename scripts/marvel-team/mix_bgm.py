#!/usr/bin/env python3
"""
marvel-team music bed: Scott Buckley "Juggernaut" (CC BY 4.0), placed so the track's own ending lands on the
end card, ducked under the voices (original dialogue, never processed).

  python3 -I scripts/marvel-team/mix_bgm.py   → public/marvel-team/bgm.wav
"""
import json
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from scipy.signal import butter, sosfilt  # noqa: E402

FF = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
SR = 48000
MUSIC = os.path.join(ROOT, "music", "doomsday", "Juggernaut.mp3")
MUSIC_END = 214.0  # the track's final hit; video end card lines up with it
END_CARD = 4.0
GAP_GAIN, SPEECH_GAIN, CARD_GAIN = 0.30, 0.11, 0.55


def main():
    edit = json.load(open(os.path.join(ROOT, "src", "series", "marvel-team", "edit.json")))
    L = edit["total"] + END_CARD
    start = MUSIC_END - L
    tmp = os.path.join(ROOT, "public", "marvel-team", "_music.wav")
    subprocess.run([FF, "-y", "-v", "error", "-ss", f"{start:.3f}", "-t", f"{L + 1.5:.3f}", "-i", MUSIC, "-ac", "2", "-ar", str(SR), "-c:a", "pcm_f32le", tmp], check=True)
    m, _ = sf.read(tmp, dtype="float32")
    os.remove(tmp)
    n = int(L * SR)
    m = m[:n] if len(m) >= n else np.pad(m, ((0, n - len(m)), (0, 0)))

    # speech activity from the cut dialogue (speech band), 10 ms hop
    d, _ = sf.read(os.path.join(ROOT, "public", "marvel-team", "dialogue.wav"), dtype="float32")
    v = sosfilt(butter(4, [150, 3500], "bandpass", fs=SR, output="sos"), d.mean(1))
    hop = SR // 100
    k = len(v) // hop
    e = 20 * np.log10(np.sqrt((v[: k * hop].reshape(k, hop) ** 2).mean(1)) + 1e-9)
    fl, sp = np.percentile(e, 10), np.percentile(e, 95)
    act = (np.convolve(e, np.ones(5) / 5, "same") > fl + 0.35 * (sp - fl)).astype(float)
    act = np.convolve(act, np.ones(40), "same") > 0  # hold 0.2 s each side so short gaps between words stay ducked
    g = np.where(act, SPEECH_GAIN, GAP_GAIN)
    # smooth: attack ~80 ms, release ~350 ms
    out = np.empty_like(g)
    cur = g[0]
    for i, x in enumerate(g):
        cur += (x - cur) * (0.12 if x < cur else 0.03)
        out[i] = cur
    gk = len(out)
    full = np.full(int(np.ceil(L * 100)) + 1, CARD_GAIN)
    full[:gk] = out
    # ramp into the end card
    c0 = int(edit["total"] * 100)
    full[c0 : c0 + 40] = np.linspace(full[c0 - 1], CARD_GAIN, 40)
    gain = np.interp(np.arange(n) / SR, np.arange(len(full)) / 100, full).astype(np.float32)
    # fade in 0.4 s, fade the very end 0.6 s
    gain[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))
    gain[-int(0.6 * SR) :] *= np.linspace(1, 0, int(0.6 * SR))
    sf.write(os.path.join(ROOT, "public", "marvel-team", "bgm.wav"), m * gain[:, None], SR, subtype="PCM_24")
    print(f"bgm {L:.2f} s from Juggernaut {start:.2f}–{MUSIC_END:.2f} s")


if __name__ == "__main__":
    main()
