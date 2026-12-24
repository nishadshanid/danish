"""Shared builder for "Avengers Doomsday Ultimate" (YouTube 1920x1080). Import after setting ULT_TAKE:
  ULT_TAKE=1 (default): public/audio/narration-dd-ultimate.wav + scripts/doomsday/cuts-dd-ultimate.json   (Part 1 recording)
  ULT_TAKE=2           : public/audio/narration-dd-ultimate-2.wav + scripts/doomsday/cuts-dd-ultimate-2.json (Part 2 recording)
Stories are always dd-ultimate-p<N>; join-parts.mjs joins p1..pN into out/dd-ultimate-youtube.mp4.
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "pylib"))
sys.path.insert(0, os.path.join(ROOT, "scripts", "voice"))
import numpy as np, soundfile as sf  # noqa: E402
from sync_voice import envelope  # noqa: E402

ID = "dd-ultimate"
TAKE = os.environ.get("ULT_TAKE", "1")
TK = ID if TAKE == "1" else f"{ID}-{TAKE}"
FF = os.path.join(ROOT, "tools/ffmpeg/ffmpeg")
FP = os.path.join(ROOT, "tools/ffmpeg/ffprobe")
C = {int(k[1:]): v for k, v in json.load(open(os.path.join(ROOT, f"scripts/doomsday/cuts-{TK}.json"))).items() if k[0] == "L"}
y, sr = sf.read(os.path.join(ROOT, f"public/audio/narration-{TK}.wav")); y = y if y.ndim == 1 else y.mean(1)
TAKE_END = len(y) / sr
OFF, PRE, TR = 0.45, 0.18, 8 / 30
LEAD, TAIL = 0.35, 0.45
LINES = sorted(C)

def quiet(p, w=0.12):                       # quietest 5 ms point near p (take seconds)
    n = int(0.005 * sr); best = None
    for i in range(int((p - w) * sr), int((p + w) * sr), n // 2):
        e = float(np.sqrt(np.mean(y[i:i + n] ** 2)) + 1e-9)
        if best is None or e < best[0]: best = (e, i / sr + 0.0025)
    return best[1], 20 * np.log10(best[0])

def nxt(k):
    i = LINES.index(k)
    return C[LINES[i + 1]] if i + 1 < len(LINES) else TAKE_END
def W(k, f):                                # a point f (0..1) through line k
    return C[k] + f * (nxt(k) - C[k])

# ── clips: library key "folder/name" → 1080p re-cut "ult/folder--name" (when --cut made it) ──────────────
SPECS = {}
for f in sorted(os.listdir(os.path.join(ROOT, "scripts/doomsday"))):
    if f.startswith("clips-") and f.endswith(".json") and "scenes" not in f:
        d = json.load(open(os.path.join(ROOT, "scripts/doomsday", f)))
        folder = d["dir"].split("/")[-1]
        for n, c in d["clips"].items():
            SPECS.setdefault(f"{folder}/{n}", (d["src"], c))
USED = set()
def M(k):
    if k.startswith("ult/") or k.endswith(".jpg"): return k
    USED.add(k)
    hd = "ult/" + k.replace("/", "--")
    return hd if os.path.exists(os.path.join(ROOT, "public/doomsday", hd + ".mp4")) else k

# ── section beds ─────────────────────────────────────────────────────────
MU = "music/doomsday/"
TRACKS = {"encounter": MU + "sb_monomyth_7_theencounter.mp3", "katabasis": MU + "Katabasis_I.mp3", "balefire": MU + "Balefire.mp3", "uprising": MU + "Uprising.mp3",
          "void": MU + "EyesInTheVoid.mp3", "summon": MU + "sb_thesummoning.mp3", "emergent": MU + "sb_emergent.mp3",
          "endure": MU + "sb_monomyth_8_theendurance.mp3", "march": MU + "sb_marchofmidnight.mp3", "jugg": MU + "Juggernaut.mp3"}

# ── shot table ───────────────────────────────────────────────────────────
S = []          # (line, frac, scene, props-fn, transition)
def shot(line, scene, fn, tr="dissolve", frac=0.0):
    if line in C: S.append((line, frac, scene, fn, tr))
def B(media, f=0.0, en=None, hl=(), **kw):
    b = dict(media=media, f=f, **kw)
    if en: b["en"] = en; b["hl"] = list(hl)
    return b
def film(line, *beats, tr="dissolve", frac=0.0, **kw):
    bs = list(beats)
    def fn(r, d):
        out = []
        for b in bs:
            b = dict(b); f = b.pop("f")
            b["media"] = M(b["media"]); b["at"] = 0 if not out else round(r(W(line, f)), 2)
            out.append(b)
        return dict(beats=out, seed=line, **kw)
    shot(line, "ufFilm", fn, tr, frac)
def anim(line, scene, tr="dissolve", frac=0.0, times=(), **props):
    def fn(r, d):
        p = dict(props)
        if times: p["beatTimes"] = [(-1.0 if isinstance(f, float) and f < 0 else round(max(0.2, r(W(line, f)) if isinstance(f, float) else r(W(*f))), 2)) for f in times]
        for k in ("media",):
            if k in p: p[k] = M(p[k])
        for lst in ("cards", "earths", "teams"):
            if lst in p: p[lst] = [dict(c, media=M(c["media"]) if c.get("media") else "", chips=[dict(x, media=M(x["media"])) for x in c.get("chips", [])]) if lst == "earths" else dict(c, media=M(c["media"])) for c in p[lst]]
        for side in ("left", "right"):
            if side in p: p[side] = dict(p[side], media=M(p[side]["media"]))
        return p
    shot(line, scene, fn, tr, frac)

E616 = dict(id="EARTH-616", name="THE MCU", media="before/avengers-ny-attack", rgb="90,170,255")
E10005 = dict(id="EARTH-10005", name="FOX X-MEN", media="xmen-2000-long/team", rgb="255,200,90")
E828 = dict(id="EARTH-828", name="FANTASTIC FOUR", media="before/f4-four-street", rgb="255,106,92")
OURS = dict(id="OUR UNIVERSE", name="", media="before/avengers-ny-skyline", rgb="90,170,255")

# ── movie moments with their own sound: (take-time position, key) ─────────────────────────────────────
SC = {}
def scene(key, media, snd, pos, length, subs, stamp=None):
    if not (os.path.exists(os.path.join(ROOT, "public/doomsday", media + ".mp4")) and os.path.exists(os.path.join(ROOT, "public", snd))): return
    p, db = quiet(pos) if pos < TAKE_END - 0.01 else (TAKE_END, -99)
    SC[key] = dict(media=media, snd=snd, pos=p, len=length, glen=LEAD + length + TAIL, subs=subs, stamp=stamp)
    print(f"scene {key} at take {p:.3f} s ({db:.0f} dB), {length:.2f} s")

# ── assemble a part ─────────────────────────────────────────────────────────
def build(part, a_line, b_line, beds, tail_shots):
    a = C[a_line]; b = C[b_line] if b_line else TAKE_END
    a0, b0 = (0.0 if a_line == LINES[0] else quiet(a - 0.12)[0]), (TAKE_END if not b_line else quiet(b - 0.12)[0])
    gaps = sorted((s["pos"], k) for k, s in SC.items() if a0 - 1e-6 <= s["pos"] <= b0 + 1e-6)
    N = lambda t: (t - a0) + sum(SC[k]["glen"] for p, k in gaps if p <= t + 1e-6)          # take time → part narration time
    gstart = lambda key: SC[key]["pos"] - a0 + sum(SC[k]["glen"] for p, k in gaps if p < SC[key]["pos"] - 1e-6)
    seg = y[int(a0 * sr):int(b0 * sr)].copy(); f = int(0.006 * sr)
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    parts_, pos = [], 0
    for p, k in gaps:
        i = int(round((p - a0) * sr)); parts_ += [seg[pos:i], np.zeros(int(round(SC[k]["glen"] * sr)))]; pos = i
    parts_.append(seg[pos:])
    yg = np.concatenate(parts_).astype(np.float32)
    WAV = f"audio/narration-{ID}-{part}.wav"; sf.write(os.path.join(ROOT, "public", WAV), yg, sr)
    END = len(yg) / sr
    rows = [(l, fr, scn, fn, tr) for (l, fr, scn, fn, tr) in S if a_line <= l and (b_line is None or l < b_line)]
    items = []
    for (l, fr, scn, fn, tr) in rows:
        items.append((OFF + N(W(l, fr)) - (PRE if l != a_line else 0), ("line", l, scn, fn, tr)))
    for p, k in gaps:
        items.append((OFF + gstart(k), ("scene", k)))
    items.sort(key=lambda x: x[0]); items[0] = (0.0, items[0][1])
    k = 1
    while k < len(items):                    # a line under 1.15 s joins the shot before it
        nx = items[k + 1][0] if k + 1 < len(items) else OFF + END + 0.3
        if items[k][1][0] == "line" and nx - items[k][0] < 1.15:
            print(f"  merged line {items[k][1][1]} ({nx - items[k][0]:.2f} s) into the shot before"); items.pop(k)
        else: k += 1
    total = OFF + END + sum(d for d, _ in tail_shots) + 0.4
    out = []
    for i, (st, it) in enumerate(items):
        nx = items[i + 1][0] if i + 1 < len(items) else OFF + END + 0.3
        d = round(nx - st + TR, 3)
        rel = (lambda s0: (lambda t: round(OFF + N(t) - s0, 2)))(st)
        if it[0] == "scene":
            s = SC[it[1]]
            if "card" in s:
                out.append(dict(s["card"], durationSec=d, narration=""))
                continue
            props = dict(media=s["media"], sound=s["snd"], at=LEAD, len=round(s["len"], 3), clipAt=LEAD, clipLen=round(s["len"], 3), subs=[dict(at=x, until=z, text=tx, who=w) for x, z, tx, w in s["subs"]])
            if s.get("stamp"): props["stamp"] = s["stamp"]
            out.append(dict(scene="ufScene", durationSec=d, props=props, narration="", transition="dissolve"))
        else:
            _, l, scn, fn, tr = it
            props = fn(rel, d)
            if scn == "ufFilm":
                for bb in props["beats"]:
                    if "year" in bb:
                        yv = bb.pop("year"); bb["year"] = {"from": yv["frm"], "to": yv["to"], "at": yv["at"], "len": yv["len"]}
            out.append(dict(scene=scn, durationSec=d, props=props, narration="", transition=tr))
    for d, sh in tail_shots:
        sh = dict(sh); sh["durationSec"] = round(d + TR, 3); out.append(sh)
    out[-1]["durationSec"] = round(out[-1]["durationSec"] - TR, 3)
    total = sum(s["durationSec"] for s in out) - TR * (len(out) - 1)
    # music: beds = [(take time or "end", track, offset)] → one bed for the part, 2.5 s crossfades
    bg = np.zeros((int((total + 1) * sr), 2), np.float32)
    edges = []
    for bt, tk, off in beds:
        t0 = 0.0 if bt == "start" else max(0.0, OFF + N(C[bt]) - 1.2)
        edges.append((t0, tk, off))
    for j, (t0, tk, off) in enumerate(edges):
        t1 = edges[j + 1][0] + 2.5 if j + 1 < len(edges) else total + 1
        L = t1 - t0
        raw = subprocess.run([FF, "-v", "error", "-ss", str(off), "-t", f"{L:.3f}", "-i", os.path.join(ROOT, TRACKS[tk]), "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"], capture_output=True).stdout
        m = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
        if len(m) < int(L * sr) - sr:            # track ran out: continue with the next of the same mood
            print(f"  note: {tk} shorter than its section ({len(m)/sr:.1f} < {L:.1f} s)")
        fi, fo = int(2.5 * sr) if j else int(1.0 * sr), int(2.5 * sr)
        m[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)[:len(m[:fi]), None]
        if j + 1 < len(edges): m[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)[-len(m[-fo:]):, None]
        i0 = int(t0 * sr); n = min(len(m), len(bg) - i0); bg[i0:i0 + n] += m[:n]
    fo = int(3 * sr); e = int(total * sr); bg[max(0, e - fo):e] *= np.linspace(1, 0, min(fo, e), dtype=np.float32)[:, None]; bg[e:] = 0
    bgm = f"audio/bgm-{ID}-{part}.wav"; sf.write(os.path.join(ROOT, "public", bgm), bg, sr)
    pad = np.concatenate([np.zeros(int(OFF * sr)), yg, np.zeros(int(2 * sr))])
    story = dict(id=f"{ID}-{part}", title=f"Avengers Doomsday Ultimate ({part})", theme="doomsday", format="landscape", platform="youtube",
                 transitionSec=round(TR, 4), shots=out,
                 audio=dict(bgm=bgm, bgmVolume=0.34, duckDb=-13, narration=WAV, narrationOffsetSec=OFF, voiceEnv=envelope(pad.astype(np.float32), sr, total), sfx=dict(volume=0.42)))
    for suf in (".json", ".timed.json"):
        json.dump(story, open(os.path.join(ROOT, f"src/data/stories/{ID}-{part}" + suf), "w"), ensure_ascii=False, indent=1)
    print(f"{part}: shots {len(out)}  total {total:.2f} s  shortest {min(s['durationSec'] for s in out):.2f}  voice energy {float(np.sum(yg.astype(np.float64)**2)) / float(np.sum(seg.astype(np.float64)**2)):.4f}")
    return out

def card(key, pos, length, shot):
    """a picture-only insert (music, no voice): a silence of `length` s opened in the take at the quiet point near pos."""
    p, db = quiet(pos)
    SC[key] = dict(card=shot, pos=p, len=length, glen=length)
    print(f"card {key} at take {p:.3f} s ({db:.0f} dB), {length:.2f} s")

def finish():
    need = sorted(USED)
    json.dump(need, open(os.path.join(ROOT, f"scripts/doomsday/used-{TK}.json"), "w"), indent=0)
    missing = [k for k in need if not os.path.exists(os.path.join(ROOT, "public/doomsday", k + ".mp4")) and not os.path.exists(os.path.join(ROOT, "public/doomsday", k + ".jpg"))]
    if missing: print("MISSING media:", missing)
