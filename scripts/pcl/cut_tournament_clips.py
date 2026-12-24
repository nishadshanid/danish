"""Cut the PCL tournament cricket shots: 9:16 centre crop, 1080x1920, 30 fps, muted.
Writes public/pcl/tournament/clips/cNN.mp4, src/series/pcl/tournamentClips.json and docs/sources-pcl-tournament.md.
Run from the repo root: python3 -I scripts/pcl/cut_tournament_clips.py"""
import json, os, subprocess

ROOT = os.getcwd()
FF = f"{ROOT}/tools/ffmpeg/ffmpeg"
SRC = f"{ROOT}/media-src/pcl/clips"
OUT = f"{ROOT}/public/pcl/tournament/clips"
T = json.load(open(f"{ROOT}/src/series/pcl/tournamentTiming.json"))
bars = T["bars"]
B = T["beat"]

SOURCES = {
    "fBIqzpkaIy8": "ICC: Biggest Sixes, Cricket World Cup 2019",
    "8MWMvoZqt0E": "ICC: Carnage with the ball, best deliveries of T20WC 2024",
    "Mq3K4bD1zJ0": "ICC: MS Dhoni, the quickest hands in the east",
    "CE_iOr_qb-E": "ICC: Best Catches So Far, Cricket World Cup 2019",
    "pgR3GMQEezA": "XL Sport: Top 50 Stumps Flying Wickets (No Music)",
}
# Mq3K4bD1zJ0 is letterboxed inside 1280x720: content rows 58..664
CROP = {"Mq3K4bD1zJ0": "crop=342:606:(iw-342)/2+{dx}:58"}


def gap(i, n):
    """split the gap between bar i and bar i+1 into n equal shots"""
    a, b = bars[i], bars[i + 1]
    return [(a + (b - a) * k / n, (b - a) / n) for k in range(n)]


# revision 1: 9 shots (logos, teams and text scenes took the rest of the time)
SHOTS = list(zip(gap(10, 2) + gap(12, 2)[:1] + gap(16, 2) + gap(19, 4), [
    ("8MWMvoZqt0E", 5.2, "bowling", 0),
    ("fBIqzpkaIy8", 110.25, "batting", 0),
    ("CE_iOr_qb-E", 112.35, "catch", 0),
    ("Mq3K4bD1zJ0", 67.25, "stumping", 0),
    ("pgR3GMQEezA", 118.0, "celebration", 0),
    ("CE_iOr_qb-E", 126.0, "catch", 0),
    ("fBIqzpkaIy8", 84.7, "stumps", 0),
    ("8MWMvoZqt0E", 78.8, "celebration", 0),
    ("CE_iOr_qb-E", 144.3, "celebration", 0),
]))

os.makedirs(OUT, exist_ok=True)
clips, doc = [], ["# PCL Season 4 tournament Reel: cricket shot sources", "", "All shots muted, 9:16 centre crop, 1080x1920 30 fps.", "", "| file | at (s) | dur | kind | source | from (s) |", "|---|---|---|---|---|---|"]
for k, ((at, dur), (sid, ss, kind, dx)) in enumerate(SHOTS):
    name = f"c{k:02d}.mp4"
    crop = CROP.get(sid, "crop=ih*9/16:ih:(iw-ih*9/16)/2+{dx}:0").format(dx=dx)
    subprocess.run([FF, "-v", "error", "-y", "-ss", f"{ss:.3f}", "-i", f"{SRC}/{sid}.mp4", "-t", f"{dur + 0.15:.3f}", "-an",
                    "-vf", f"{crop},scale=1080:1920:flags=lanczos,fps=30,setsar=1", "-c:v", "libx264", "-crf", "16", "-preset", "medium",
                    "-pix_fmt", "yuv420p", f"{OUT}/{name}"], check=True)
    clips.append({"file": f"clips/{name}", "at": round(at, 3), "dur": round(dur, 3), "kind": kind})
    doc.append(f"| {name} | {at:.2f} | {dur:.2f} | {kind} | [{SOURCES[sid]}](https://youtu.be/{sid}) | {ss} |")
json.dump(clips, open(f"{ROOT}/src/series/pcl/tournamentClips.json", "w"), indent=1)
open(f"{ROOT}/docs/sources-pcl-tournament.md", "w").write("\n".join(doc) + "\n\nMusic: Chatha Pacha, Title Track (https://youtu.be/yM-WzD5ewhg), 0:05.94-0:29.09 + 1:11.66-1:33.86.\n")
print(len(clips), "clips")
