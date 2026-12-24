#!/usr/bin/env python3
"""
Polish a raw narration recording into a clean, broadcast-level voice track.

  python3 -I scripts/voice/process_voice.py <id> <recording.(m4a|mp3|wav|ogg|...)>

Output:
  public/audio/narration-<id>.wav   48 kHz mono 24-bit, −16 LUFS, true peak ≤ −1.5 dBTP
  docs/voice-report-<id>.md         before/after measurements, pitch analysis, phrase list

Chain (natural polish, no auto-tune):
  decode → spectral noise reduction (noisereduce, non-stationary) → high-pass 80 Hz →
  light FFT denoise (afftdn) → de-click → gentle gate between phrases → EQ (mud cut,
  presence, air) → de-esser → 2-stage compression → two-pass loudness normalisation → limiter
"""
import json
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

FFMPEG = os.path.join(ROOT, "tools", "ffmpeg", "ffmpeg")
SR = 48000


def run(args):
    return subprocess.run(args, capture_output=True, text=True, check=True)


def db(x):
    return 20 * np.log10(max(1e-9, float(x)))


def frame_rms(y, sr, win=0.02):
    n = int(sr * win)
    k = len(y) // n
    if k == 0:
        return np.array([np.sqrt(np.mean(y**2))])
    return np.sqrt(np.mean(y[: k * n].reshape(k, n) ** 2, axis=1) + 1e-12)


def measure(y, sr):
    r = frame_rms(y, sr)
    return {
        "peak_dbfs": round(db(np.max(np.abs(y))), 1),
        "rms_dbfs": round(db(np.sqrt(np.mean(y**2))), 1),
        "noise_floor_dbfs": round(db(np.percentile(r, 10)), 1),
        "speech_level_dbfs": round(db(np.percentile(r, 90)), 1),
        "duration_s": round(len(y) / sr, 2),
    }


def loudness(path):
    out = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    li = [l for l in out.splitlines() if l.strip().startswith("I:")]
    tp = [l for l in out.splitlines() if l.strip().startswith("Peak:")]
    return (li[-1].split()[1] if li else "?") + " LUFS", (tp[-1].split()[1] if tp else "?") + " dBTP"


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    dry = "--dry" in sys.argv
    # --natural: lighter touch for takes that sound over-processed (one gentle denoise, soft gate,
    # lighter compression, no room echo). Default chain unchanged so older videos rebuild identically.
    # --enhance: natural chain + corrective "presenter" EQ for close phone takes that sound boomy/dull
    # (less 200-500 Hz mud, more 2-5 kHz clarity and air, firmer de-essing). Still no pitch change.
    enhance = "--enhance" in sys.argv
    natural = "--natural" in sys.argv or enhance
    dry = dry or natural
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    vid, src = args[0], args[1]
    tmp = os.path.join(ROOT, "out", "voice-tmp")
    os.makedirs(tmp, exist_ok=True)
    raw = os.path.join(tmp, f"{vid}-raw.wav")
    run([FFMPEG, "-y", "-hide_banner", "-i", src, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_f32le", raw])
    y, sr = sf.read(raw, dtype="float32")
    before = measure(y, sr)

    # 1) trim leading/trailing silence (keep 0.2 s). --no-trim keeps the exact length (audio under a video clip)
    r = frame_rms(y, sr)
    thr = max(np.percentile(r, 10) * 4, 10 ** (-50 / 20))
    active = np.where(r > thr)[0]
    if len(active) and "--no-trim" not in sys.argv:
        a = max(0, int((active[0] * 0.02 - 0.2) * sr))
        b = min(len(y), int(((active[-1] + 1) * 0.02 + 0.2) * sr))
        y = y[a:b]

    # 2) noise reduction. --df[=<dB>]: DeepFilterNet neural speech cleaner (tools/deepfilter/deep-filter, removes
    # room noise + some echo; delay-compensated so timing is unchanged; dB = attenuation limit, default 28 to stay natural).
    # Otherwise: spectral noise reduction (noise profile learned from the quietest frames).
    df_opt = next((a for a in sys.argv if a == "--df" or a.startswith("--df=")), None)
    den = os.path.join(tmp, f"{vid}-den.wav")
    if df_opt:
        atten = df_opt.split("=", 1)[1] if "=" in df_opt else "28"
        src48 = os.path.join(tmp, f"{vid}-df-in.wav")
        sf.write(src48, y, sr, subtype="FLOAT")
        dfdir = os.path.join(tmp, "df-out")
        os.makedirs(dfdir, exist_ok=True)
        run([os.path.join(ROOT, "tools", "deepfilter", "deep-filter"), "-D", "-a", atten, "-o", dfdir, src48])
        yd, dsr = sf.read(os.path.join(dfdir, os.path.basename(src48)), dtype="float32")
        yd = yd.mean(1) if yd.ndim > 1 else yd
        assert dsr == sr, f"deep-filter returned {dsr} Hz"
        n = min(len(y), len(yd))
        y = np.concatenate([yd[:n], np.zeros(len(y) - n, np.float32)]).astype(np.float32)
    else:
        import noisereduce as nr

        y = nr.reduce_noise(y=y, sr=sr, stationary=False, prop_decrease=0.45 if natural else 0.6, n_std_thresh_stationary=1.5).astype(np.float32)
    sf.write(den, y, sr, subtype="FLOAT")

    # 3) cleanup + tone + dynamics (first pass, before loudness)
    # a clean take gets only the spectral pass above; FFT denoise is added for noisy rooms
    noisy = before["noise_floor_dbfs"] > -58 and not natural
    chain = ",".join(
        [
            "highpass=f=80:poles=2",
            *(["afftdn=nr=8:nf=-42:tn=1"] if noisy else []),
            "adeclick",
            "agate=threshold=0.01:ratio=2:attack=10:release=350:range=0.1" if natural else "agate=threshold=0.012:ratio=2.5:attack=8:release=280:range=0.18",
            *(
                [
                    "highpass=f=75:poles=2",
                    "equalizer=f=110:t=q:w=1.0:g=1.0",
                    "equalizer=f=320:t=q:w=1.3:g=-4.0",
                    "equalizer=f=700:t=q:w=1.5:g=-1.0",
                    "equalizer=f=2800:t=q:w=1.1:g=4.0",
                    "equalizer=f=5000:t=q:w=1.2:g=2.5",
                    "treble=g=2.5:f=10000",
                    "deesser=i=0.55:m=0.5:f=0.5",
                ]
                if enhance
                else [
                    "bass=g=1.5:f=150:w=0.7",
                    "equalizer=f=260:t=q:w=1.0:g=-2.5",
                    "equalizer=f=4200:t=q:w=1.2:g=2.5",
                    "treble=g=1.5:f=10000",
                    "deesser=i=0.45:m=0.5:f=0.5",
                ]
            ),
            "acompressor=threshold=-22dB:ratio=2:attack=12:release=150:makeup=1.5" if natural else "acompressor=threshold=-22dB:ratio=3:attack=6:release=90:makeup=2",
            "acompressor=threshold=-14dB:ratio=2:attack=2:release=60",
            # a whisper of short room so the voice sits in the music instead of on top of it
            *([] if dry else ["aecho=1.0:1.0:17|29|41|59|83:0.05|0.04|0.032|0.024|0.016"]),
        ]
    )
    # --clean-only: the user's own voice, untouched apart from noise removal (+ a sub-60 Hz rumble filter);
    # no EQ, gate, compression or room. Loudness is still normalised below (gain + peak limiter only).
    if "--clean-only" in sys.argv:
        chain = "highpass=f=60:poles=2"
    pre = os.path.join(tmp, f"{vid}-pre.wav")
    run([FFMPEG, "-y", "-hide_banner", "-i", den, "-af", chain, "-c:a", "pcm_f32le", pre])

    # 4) two-pass loudness normalisation to −16 LUFS, true peak ≤ −1.5 dBTP
    meas = subprocess.run([FFMPEG, "-hide_banner", "-i", pre, "-af", "loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(meas[meas.rindex("{") : meas.rindex("}") + 1])
    ln = f"loudnorm=I=-16:TP=-1.5:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
    out_path = os.path.join(ROOT, "public", "audio", f"narration-{vid}.wav")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    run([FFMPEG, "-y", "-hide_banner", "-i", pre, "-af", f"{ln},alimiter=limit=0.84:attack=3:release=50:level=0,aresample={SR}", "-ac", "1", "-c:a", "pcm_s24le", out_path])

    y2, _ = sf.read(out_path, dtype="float32")
    after = measure(y2, sr)
    lufs, tp = loudness(out_path)

    # 5) pitch analysis (report only — natural voice is kept)
    import librosa

    y_lo = librosa.resample(y2, orig_sr=sr, target_sr=16000)
    f0, voiced, _ = librosa.pyin(y_lo, fmin=65, fmax=420, sr=16000, frame_length=1024, hop_length=160)
    f0v = f0[voiced & ~np.isnan(f0)]
    pitch = {}
    flags = []
    if len(f0v) > 10:
        med = float(np.median(f0v))
        semis = 12 * np.log2(f0v / med)
        pitch = {"median_hz": round(med, 1), "range_semitones_p5_p95": [round(float(np.percentile(semis, 5)), 1), round(float(np.percentile(semis, 95)), 1)]}
        # sudden jumps > 7 semitones within 30 ms inside voiced runs = possible crack/strain
        times = librosa.times_like(f0, sr=16000, hop_length=160)
        prev = None
        for i in range(len(f0)):
            if voiced[i] and not np.isnan(f0[i]):
                if prev is not None and abs(12 * np.log2(f0[i] / f0[prev])) > 7 and i - prev <= 3:
                    flags.append(round(float(times[i]), 2))
                prev = i
            else:
                prev = None

    report = [
        f"# Voice report: {vid}",
        "",
        f"Source: `{os.path.relpath(src, ROOT)}` → `public/audio/narration-{vid}.wav`",
        "",
        "| | Before | After |",
        "|---|---|---|",
        f"| Duration | {before['duration_s']} s | {after['duration_s']} s |",
        f"| Peak | {before['peak_dbfs']} dBFS | {after['peak_dbfs']} dBFS |",
        f"| Noise floor (quiet 10%) | {before['noise_floor_dbfs']} dBFS | {after['noise_floor_dbfs']} dBFS |",
        f"| Speech level (loud 10%) | {before['speech_level_dbfs']} dBFS | {after['speech_level_dbfs']} dBFS |",
        f"| Signal-to-noise | {round(before['speech_level_dbfs'] - before['noise_floor_dbfs'], 1)} dB | {round(after['speech_level_dbfs'] - after['noise_floor_dbfs'], 1)} dB |",
        f"| Integrated loudness | — | {lufs} |",
        f"| True peak | — | {tp} |",
        "",
        f"Pitch: median {pitch.get('median_hz', '?')} Hz, typical range {pitch.get('range_semitones_p5_p95', '?')} semitones around it. No pitch shifting applied (natural polish).",
        "",
        ("Possible voice cracks / strained spots (check these, re-take if they sound off): " + ", ".join(f"{t}s" for t in flags[:12])) if flags else "No pitch cracks detected.",
        "",
    ]
    if before["peak_dbfs"] > -0.3:
        report.append("⚠️ The raw recording touches 0 dBFS — it may be clipped. If you hear distortion, record a little further from the mic.")
    os.makedirs(os.path.join(ROOT, "docs"), exist_ok=True)
    with open(os.path.join(ROOT, "docs", f"voice-report-{vid}.md"), "w") as f:
        f.write("\n".join(report) + "\n")
    print("\n".join(report))


if __name__ == "__main__":
    main()
