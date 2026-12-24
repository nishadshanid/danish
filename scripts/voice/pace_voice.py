#!/usr/bin/env python3
"""Tighten the pace of a processed narration without changing its pitch.

    python3 -I scripts/voice/pace_voice.py <id> [--cap=0.3] [--tempo=1.1] [--map=t1,t2,...]

Works on public/audio/narration-<id>.wav (the output of process_voice.py) so the voice is never
denoised twice. The untouched file is kept as narration-<id>.unpaced.wav and is always the source,
so re-running with other settings starts from the original again.

1. every pause longer than --cap seconds is shortened to --cap (half kept on each side, so the
   breath before and after a word is untouched; 10 ms crossfades)
2. rubberband time-stretch by --tempo (pitch and formants preserved: no chipmunk, no pitch shift)

--map converts times measured on the unpaced file (e.g. old --cuts / --words) to the paced file.
--src=<wav>  pace this audio instead of narration-<id>.unpaced.wav (e.g. a re-polished take)
--plan=<wav> find the pauses in this file (default: the source). Give the old unpaced file to re-use its
             exact edit decisions, so a re-polished voice keeps the approved timing to the sample.
"""
import os
import subprocess
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "tools", "pylib"))
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FF = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")


def silences(y, sr, thr_db=-40.0, min_len=0.12):
    hop = int(sr * 0.005)
    n = len(y) // hop
    rms = np.sqrt(np.mean(y[: n * hop].reshape(n, hop) ** 2, axis=1))
    quiet = 20 * np.log10(rms + 1e-9) < thr_db
    out, start = [], None
    for i, q in enumerate(np.append(quiet, False)):
        if q and start is None:
            start = i
        elif not q and start is not None:
            if (i - start) * hop / sr >= min_len:
                out.append((start * hop / sr, i * hop / sr))
            start = None
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    opts = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    vid = args[0]
    cap = float(opts.get("cap", 0.3))
    tempo = float(opts.get("tempo", 1.1))
    path = os.path.join(ROOT, "public", "audio", f"narration-{vid}.wav")
    orig = os.path.join(ROOT, "public", "audio", f"narration-{vid}.unpaced.wav")
    if not os.path.exists(orig):
        os.replace(path, orig)
    y, sr = sf.read(opts.get("src", orig), dtype="float32")
    mono = y.mean(axis=1) if y.ndim > 1 else y
    py, psr = sf.read(opts.get("plan", opts.get("src", orig)), dtype="float32")
    plan = py.mean(axis=1) if py.ndim > 1 else py
    assert psr == sr and abs(len(plan) - len(mono)) <= sr * 0.01, "--plan file must match the source length"

    # keep-list of (src_a, src_b); silences longer than cap lose their middle
    keep, pos, removed = [], 0.0, []
    for a, b in silences(plan, sr):
        lead_in = 0.4 if a <= 0.01 else cap / 2
        tail_out = 0.6 if b >= len(plan) / sr - 0.01 else cap / 2
        if b - a > lead_in + tail_out + 0.02:
            keep.append((pos, a + lead_in))
            removed.append((a + lead_in, b - tail_out))
            pos = b - tail_out
    keep.append((pos, len(mono) / sr))

    fade = int(sr * 0.01)
    parts = []
    for a, b in keep:
        seg = y[int(a * sr) : int(b * sr)].copy()
        if len(seg) > 2 * fade:
            ramp = np.linspace(0, 1, fade, dtype=np.float32)
            if seg.ndim > 1:
                ramp = ramp[:, None]
            seg[:fade] *= ramp
            seg[-fade:] *= ramp[::-1]
        parts.append(seg)
    tight = np.concatenate(parts)
    tmp = path + ".tight.wav"
    sf.write(tmp, tight, sr, subtype="FLOAT")
    if abs(tempo - 1.0) < 1e-6:
        # no stretch at all: the voice is only spliced in its pauses (a time-stretch at any ratio
        # re-synthesises the audio and can sound robotic — the user heard that on ronaldo-retirement)
        os.replace(tmp, path)
    else:
        subprocess.run([FF, "-v", "error", "-y", "-i", tmp, "-af",
                        f"rubberband=tempo={tempo}:pitch=1:pitchq=quality:formant=preserved:transients=mixed:detector=soft",
                        "-ar", str(sr), "-c:a", "pcm_f32le", path], check=True)
        os.remove(tmp)

    def mapt(t):
        cut = sum(max(0.0, min(t, b) - a) for a, b in removed)
        return (t - cut) / tempo

    before, after = len(mono) / sr, sf.info(path).duration
    print(f"paced {vid}: {before:.2f}s -> {after:.2f}s ({len(removed)} pauses capped at {cap}s, tempo x{tempo}, pitch unchanged)")
    if "map" in opts:
        print("mapped: " + ",".join(f"{mapt(float(t)):.3f}" for t in opts["map"].split(",")))


if __name__ == "__main__":
    main()
