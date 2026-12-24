# Re-lay a re-polished voice with the EXACT placements of the approved sync.
# Placements come from the approved paced audio (same timeline), audio from the new one.
import sys, json, os
sys.path.insert(0, 'scripts/voice'); sys.path.insert(0, 'tools/pylib')
import numpy as np, soundfile as sf
import sync_voice as sv
S = sys.argv[1]  # folder holding v4/ = the approved narration + timed.json backups
CUTS = [float(c) for c in sys.argv[2].split(',')]
LEAD = 0.2
m = lambda y: y.mean(1) if y.ndim > 1 else y
yo, sr = sf.read(S + '/v4/narration-ronaldo-retirement.wav', dtype='float32'); yo = m(yo)
yn, sr2 = sf.read('public/audio/narration-ronaldo-retirement.wav', dtype='float32'); yn = m(yn)
assert sr == sr2 and len(yo) == len(yn)
timed = json.load(open(S + '/v4/ronaldo-retirement.timed.json'))
shots, tr = timed['shots'], timed['transitionSec']
segs = sv.segments(yo, sr)
edges = [-1e9] + CUTS + [1e9]
lines = []
for k in range(len(edges) - 1):
    parts = [[max(g[0], edges[k]), min(g[1], edges[k + 1])] for g in segs if g[1] > edges[k] and g[0] < edges[k + 1]]
    parts = [q for q in parts if q[1] - q[0] >= 0.05]
    lines.append([parts[0][0], parts[-1][1]])
spoken = [i for i, s in enumerate(shots) if s.get('narration', '').strip()]
assert len(lines) == len(spoken)
starts, t = [], 0.0
for i, s in enumerate(shots):
    starts.append(t); t += s['durationSec'] - (0 if i == len(shots) - 1 else tr)
total = t
order = sorted(lines)
pl = []
for i, (a, b) in zip(spoken, lines):
    k = order.index([a, b])
    lo = max(a - 0.05, (order[k - 1][1] + a) / 2 if k > 0 else 0.0)
    hi = min(b + 0.12, (b + order[k + 1][0]) / 2 if k + 1 < len(order) else len(yo) / sr)
    pl.append((lo, hi, starts[i] + (0.5 if i == 0 else LEAD)))
def build(y):
    c = np.zeros(int((total + 0.5) * sr), np.float32)
    for a, b, at in pl: sv.place(c, y, sr, a, b, at)
    return np.clip(c, -0.99, 0.99)
ref, _ = sf.read(S + '/v4/narration-ronaldo-retirement.synced.wav', dtype='float32'); ref = m(ref)
chk = build(yo); n = min(len(ref), len(chk))
print('reproduction of approved synced: max diff', float(np.max(np.abs(ref[:n] - chk[:n]))))
new = build(yn)
sf.write('public/audio/narration-ronaldo-retirement.synced.wav', new, sr, subtype='PCM_24')
timed['audio']['voiceEnv'] = sv.envelope(new, sr, total)
with open('src/data/stories/ronaldo-retirement.timed.json', 'w') as f:
    json.dump(timed, f, ensure_ascii=False, indent=2); f.write('\n')
print('written; total', round(total, 2))
