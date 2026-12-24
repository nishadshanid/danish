#!/usr/bin/env python3
"""
AI narrator takes for a story (an extra version, NOT the channel's main voice).
Uses AI4Bharat Indic Parler-TTS (Apache-2.0) on CPU. The voice comes from a speaker name + description;
nothing is cloned.

  tools/tts-venv/bin/python scripts/voice/tts_parler.py <story-id> [--takes=3] [--lines=1,5] [--speaker=Harish]

Writes out/ai-voice-takes/<story-id>/line<NN>_s<seed>.wav (one file per line per seed).
"""
import json
import os
import sys
import time

import soundfile as sf
import torch
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MODEL = "ai4bharat/indic-parler-tts"


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    opts = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    sid = args[0]
    takes = int(opts.get("takes", 3))
    speaker = opts.get("speaker", "Harish")
    story = json.load(open(os.path.join(ROOT, "src", "data", "stories", f"{sid}.json")))
    lines = [s["narration"].strip() for s in story["shots"] if s.get("narration", "").strip()]
    only = [int(x) for x in opts["lines"].split(",")] if "lines" in opts else list(range(1, len(lines) + 1))
    description = opts.get(
        "description",
        f"{speaker} speaks in a warm, friendly and expressive conversational tone at a slightly fast pace, like a YouTube presenter. "
        "The recording is very clear audio, with his voice sounding close up and almost no background noise.",
    )
    out_dir = os.path.join(ROOT, "out", "ai-voice-takes", sid)
    os.makedirs(out_dir, exist_ok=True)
    torch.set_num_threads(os.cpu_count() or 8)

    model = ParlerTTSForConditionalGeneration.from_pretrained(MODEL).eval()
    tok = AutoTokenizer.from_pretrained(MODEL)
    dtok = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
    d = dtok(description, return_tensors="pt")
    json.dump({"model": MODEL, "speaker": speaker, "description": description, "lines": lines}, open(os.path.join(out_dir, "meta.json"), "w"), ensure_ascii=False, indent=2)

    for n in only:
        text = lines[n - 1]
        p = tok(text, return_tensors="pt")
        for seed in range(1, takes + 1):
            path = os.path.join(out_dir, f"line{n:02d}_s{seed}.wav")
            if os.path.exists(path):
                continue
            torch.manual_seed(seed)
            t0 = time.time()
            with torch.inference_mode():
                g = model.generate(input_ids=d.input_ids, attention_mask=d.attention_mask, prompt_input_ids=p.input_ids, prompt_attention_mask=p.attention_mask)
            audio = g.cpu().numpy().squeeze()
            sf.write(path, audio, model.config.sampling_rate)
            print(f"line {n:02d} seed {seed}: {len(audio) / model.config.sampling_rate:.1f}s audio in {time.time() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main()
