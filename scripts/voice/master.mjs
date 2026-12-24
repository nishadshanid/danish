// Master an MP4's audio to −14 LUFS / −1.5 dBTP (Reels/Shorts level), video stream copied untouched.
// master(file, {lufs, tp}) sets another target (dd-witches: −12 / −1.0, the user asked for more volume/punch);
// a louder target also gets a brick-wall limiter after loudnorm so the true peak holds.
import { spawnSync } from "node:child_process";
import { renameSync } from "node:fs";

const FF = "tools/ffmpeg/ffmpeg";

export function master(file, { lufs = -14, tp = -1.5 } = {}) {
  const meas = spawnSync(FF, ["-hide_banner", "-i", file, "-af", `loudnorm=I=${lufs}:TP=${tp}:LRA=11:print_format=json`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const j = JSON.parse(meas.slice(meas.lastIndexOf("{"), meas.lastIndexOf("}") + 1));
  let ln = `loudnorm=I=${lufs}:TP=${tp}:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`;
  if (lufs > -14) ln += `,alimiter=limit=${Math.pow(10, (tp - 0.3) / 20).toFixed(3)}:attack=4:release=60:level=0`;
  const tmp = file.replace(/\.mp4$/, ".master.mp4");
  const r = spawnSync(FF, ["-y", "-hide_banner", "-loglevel", "error", "-i", file, "-c:v", "copy", "-af", `${ln},aresample=48000`, "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", tmp], { stdio: "inherit" });
  if (r.status !== 0) throw new Error(`mastering failed for ${file}`);
  renameSync(tmp, file);
  const fin = spawnSync(FF, ["-hide_banner", "-nostats", "-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const I = fin.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop()?.replace(/\s+/g, " ");
  const P = fin.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop()?.replace(/\s+/g, " ");
  return `${I}, true ${P}`;
}
