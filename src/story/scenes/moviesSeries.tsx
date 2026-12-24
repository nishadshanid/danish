import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig } from "remotion";
import { DateChip, eo, io, lin, MS, PlatformLogo, Poster, rnd } from "../../series/movies/kit";
import { useT } from "../../world25/Stage";
import type { SceneProps } from "./index";

/* MOVIES & SERIES SUGGESTIONS scenes (kit + look rules: src/series/movies/kit.tsx). Story theme must be "movies":
   StoryEpisode then draws the snowy backdrop under every shot and passes props.platform to the scenes.
   All `…At` props are SECONDS from the shot start (voice word time − line start + ~0.17). */

const num = (v: unknown, d: number) => (typeof v === "number" ? v : d);
const str = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const OUT = 0.3; // content leaves over the last 0.3 s (the seam's crossfade)

const Tag: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => (
  <div style={{ fontFamily: MS.font, fontWeight: 700, fontSize: 30, letterSpacing: "0.34em", color: MS.gold, textAlign: "center", ...style }}>{text}</div>
);

// ─── msWall: every poster, blurred, drifting; the video's title over it ───
const MsWall: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const posters = arr<string>(props.posters);
  const cols = 3, w = 400, h = 560, gap = 26;
  const out = 1 - lin(t, dur - OUT, dur);
  const k1 = eo(lin(t, 0.25, 0.8)), k2 = eo(lin(t, num(props.titleAt, 0.6), num(props.titleAt, 0.6) + 0.5)), k3 = eo(lin(t, num(props.dateAt, 1.6), num(props.dateAt, 1.6) + 0.45));
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ filter: "blur(13px)", opacity: 0.62, transform: "scale(1.08) rotate(-4deg)" }}>
        {Array.from({ length: cols }, (_, c) => {
          const list = posters.filter((_, i) => i % cols === c);
          const loop = list.length * (h + gap);
          const off = ((t * (c === 1 ? -46 : 40) + c * 190) % loop + loop) % loop;
          return [...list, ...list, ...list].map((p, i) => (
            <div key={`${c}-${i}`} style={{ position: "absolute", left: (1080 - cols * w - (cols - 1) * gap) / 2 + c * (w + gap), top: i * (h + gap) - off - 200 }}>
              <Poster src={p} w={w} h={h} radius={18} />
            </div>
          ));
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(70% 42% at 50% 45%, rgba(6,23,17,0.86) 0%, rgba(6,23,17,0.35) 100%)" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 640, textAlign: "center" }}>
        <Tag text={str(props.kicker, "CHRISTMAS WEEK")} style={{ opacity: k1, fontSize: 36 }} />
        <div style={{ marginTop: 22, fontFamily: MS.font, fontWeight: 900, fontSize: 132, lineHeight: 1.02, color: MS.white, opacity: k2, transform: `translateY(${(1 - k2) * 40}px)` }}>{str(props.title, "OTT Releases")}</div>
        <div style={{ marginTop: 40, display: "flex", justifyContent: "center", opacity: k3, transform: `translateY(${(1 - k3) * 24}px)` }}><DateChip text={str(props.dates, "DEC 24 – 25")} /></div>
      </div>
    </AbsoluteFill>
  );
};

// ─── msCard: one title — poster, name, cast, platform + date ───
const MsCard: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const posterAt = num(props.posterAt, 0.12), titleAt = num(props.titleAt, posterAt + 0.1);
  const castAt = num(props.castAt, titleAt + 0.6), platAt = num(props.platAt, 99), dateAt = num(props.dateAt, 99), noteAt = num(props.noteAt, 99);
  const title = str(props.title), cast = str(props.cast), note = str(props.note), lang = str(props.lang);
  const langIntro = props.langIntro === true;
  const out = 1 - io(lin(t, dur - OUT, dur));
  const kp = eo(lin(t, posterAt, posterAt + 0.5));
  const show = (at: number, len = 0.4) => eo(lin(t, at, at + len));
  const PW = 580, PH = 812, PT = 312;
  // language word: big and centred first (langIntro), then it settles as the small tag above the poster
  const kl = langIntro ? io(lin(t, posterAt - 0.15, posterAt + 0.4)) : 1;
  const tagIn = langIntro ? eo(lin(t, 0.08, 0.45)) : 1;
  const big = title.length > 20;
  return (
    <AbsoluteFill style={{ opacity: out, transform: `translateY(${(1 - out) * -30}px)` }}>
      {lang && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 246 + (1 - kl) * 600, opacity: tagIn, transform: `scale(${1 + (1 - kl) * 1.5})` }}>
          <Tag text={lang} />
        </div>
      )}
      <div style={{ position: "absolute", left: (1080 - PW) / 2, top: PT, opacity: kp, transform: `translateY(${(1 - kp) * 90}px) scale(${0.96 + 0.04 * kp})` }}>
        <Poster src={str(props.poster)} w={PW} h={PH} zoom={1 + 0.05 * lin(t, posterAt, dur)} />
        {note && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 22, display: "flex", justifyContent: "center", opacity: show(noteAt), transform: `translateY(${(1 - show(noteAt)) * 16}px)` }}>
            <div style={{ fontFamily: MS.font, fontWeight: 700, fontSize: 30, color: "#0A2A20", background: MS.gold, padding: "9px 22px", borderRadius: 999, boxShadow: "0 8px 22px rgba(0,0,0,0.45)" }}>{note}</div>
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 150, right: 150, top: PT + PH + 26, textAlign: "center" }}>
        <div style={{ fontFamily: MS.font, fontWeight: 800, fontSize: big ? 50 : 64, lineHeight: 1.12, color: MS.white, opacity: show(titleAt), transform: `translateY(${(1 - show(titleAt)) * 22}px)` }}>{title}</div>
        {cast && <div style={{ marginTop: 10, fontFamily: MS.font, fontWeight: 500, fontSize: 32, color: MS.soft, opacity: show(castAt) }}>{cast}</div>}
      </div>
      <div style={{ position: "absolute", left: 150, right: 150, top: 1340, height: 96, display: "flex", alignItems: "center", justifyContent: "center", gap: 34 }}>
        <div style={{ opacity: show(platAt), transform: `scale(${0.9 + 0.1 * show(platAt)})` }}><PlatformLogo id={str(props.ott)} /></div>
        <div style={{ opacity: show(dateAt), transform: `translateX(${(1 - show(dateAt)) * 20}px)` }}><DateChip text={str(props.date)} /></div>
      </div>
    </AbsoluteFill>
  );
};

// ─── msPick: all posters sharp in a grid, "which one first?" ───
const MsPick: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const posters = arr<string>(props.posters);
  const cols = 4, w = 216, h = 302, gap = 18;
  const left = (1080 - cols * w - (cols - 1) * gap) / 2, top = 400;
  const out = 1 - lin(t, dur - OUT, dur);
  const kq = eo(lin(t, 0.15, 0.6)), kc = eo(lin(t, num(props.commentAt, 2.0), num(props.commentAt, 2.0) + 0.4));
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 80, right: 80, top: 250, textAlign: "center", fontFamily: MS.font, fontWeight: 800, fontSize: 58, lineHeight: 1.15, color: MS.white, opacity: kq, transform: `translateY(${(1 - kq) * 24}px)` }}>
        Which one is your <span style={{ color: MS.gold }}>first pick?</span>
      </div>
      {posters.map((p, i) => {
        const k = eo(lin(t, 0.25 + i * 0.06, 0.6 + i * 0.06));
        return (
          <div key={i} style={{ position: "absolute", left: left + (i % cols) * (w + gap), top: top + Math.floor(i / cols) * (h + gap), opacity: k, transform: `translateY(${(1 - k) * 40}px) rotate(${(1 - k) * (rnd(i) - 0.5) * 8}deg)` }}>
            <Poster src={p} w={w} h={h} radius={12} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1368, display: "flex", justifyContent: "center", opacity: kc, transform: `scale(${0.85 + 0.15 * kc})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: MS.font, fontWeight: 800, fontSize: 40, color: "#0A2A20", background: MS.white, padding: "12px 30px", borderRadius: 999 }}>
          <svg width={40} height={40} viewBox="0 0 24 24"><path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" fill="#0A2A20" /></svg>
          Comment below
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ─── msClip: full-screen movie clips (hard cuts on the voice) + timed labels, poster and two-poster moments ───
type Cut = { clip: string; at?: number; from?: number; rate?: number; z0?: number; z1?: number };
type Label = { at: number; until?: number; text: string; kicker?: string; size?: number };
type PosterCue = { src: string; at: number; until?: number; title?: string; sub?: string; sub2?: string; sub2At?: number; mode?: "big" | "corner"; tag?: string };
type DuoCue = { at: number; until?: number; posters: string[]; lines?: { at: number; until?: number; text: string }[] };
const TS = "0 3px 0 rgba(0,0,0,0.5), 0 0 24px rgba(0,0,0,0.85), 0 0 60px rgba(0,0,0,0.6)";

const ClipLayer: React.FC<{ c: Cut; len: number }> = ({ c, len }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const z = (c.z0 ?? 1) + ((c.z1 ?? 1.05) - (c.z0 ?? 1)) * Math.min(1, t / Math.max(0.5, len));
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, background: "#000" }}>
      <OffthreadVideo src={staticFile(c.clip)} muted startFrom={Math.round((c.from ?? 0) * fps)} playbackRate={c.rate ?? 1} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

/** two posters side by side with one line under them */
const Duo: React.FC<{ d: DuoCue; dur: number }> = ({ d, dur }) => {
  const t = useT();
  const end = d.until ?? dur + 1;
  if (t < d.at || t > end) return null;
  const k = eo(lin(t, d.at, d.at + 0.5)) * (1 - lin(t, end - 0.25, end));
  return (
    <AbsoluteFill style={{ opacity: k }}>
      {d.posters.map((p, i) => {
        const ki = eo(lin(t, d.at + i * 0.12, d.at + 0.5 + i * 0.12));
        return (
          <div key={i} style={{ position: "absolute", left: i === 0 ? 76 : 556, top: 420, transform: `translateY(${(1 - ki) * 70}px) rotate(${(i === 0 ? -2.5 : 2.5) * ki}deg)` }}>
            <Poster src={p} w={448} radius={18} zoom={1 + 0.03 * lin(t, d.at, end)} />
          </div>
        );
      })}
      {(d.lines ?? []).map((l, i) => {
        const le = l.until ?? end;
        const kl = eo(lin(t, l.at, l.at + 0.35)) * (1 - lin(t, le - 0.2, le));
        return (
          <div key={i} style={{ position: "absolute", left: 90, right: 90, top: 1150, textAlign: "center", fontFamily: MS.font, fontWeight: 800, fontSize: 62, lineHeight: 1.15, color: MS.white, textShadow: TS, opacity: kl, transform: `translateY(${(1 - eo(lin(t, l.at, l.at + 0.35))) * 20}px)` }}>{l.text}</div>
        );
      })}
    </AbsoluteFill>
  );
};

const MsClip: React.FC<SceneProps> = ({ dur, props }) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const cuts = arr<Cut>(props.cuts), labels = arr<Label>(props.labels);
  const poster = props.poster as PosterCue | undefined, duo = props.duo as DuoCue | undefined;
  const pEnd = poster ? poster.until ?? dur + 1 : 0;
  const big = !!poster && poster.mode !== "corner";
  const kp = poster ? eo(lin(t, poster.at, poster.at + 0.5)) * (1 - lin(t, pEnd - 0.3, pEnd)) : 0;
  const kd = duo ? lin(t, duo.at, duo.at + 0.4) * (1 - lin(t, (duo.until ?? dur + 1) - 0.25, duo.until ?? dur + 1)) : 0;
  const back = Math.max(big ? kp : 0, kd); // clip steps back (blur + dim) behind a poster moment
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: back > 0.01 ? `blur(${back * 22}px) brightness(${1 - back * 0.62})` : undefined, transform: back > 0.01 ? `scale(${1 + back * 0.08})` : undefined }}>
        {cuts.map((c, i) => {
          const a = c.at ?? 0, b = i < cuts.length - 1 ? cuts[i + 1].at ?? dur : dur + 0.5;
          return (
            <Sequence key={i} from={Math.round(a * fps)} durationInFrames={Math.max(1, Math.round((b - a) * fps))} layout="none">
              <ClipLayer c={c} len={b - a} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {labels.length > 0 && <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.5) 64%, rgba(0,0,0,0.5) 74%, rgba(0,0,0,0.12) 92%, transparent 100%)", opacity: 1 - back }} />}
      {labels.map((l, i) => {
        const end = l.until ?? (i < labels.length - 1 ? labels[i + 1].at : dur + 1);
        if (t < l.at || t > end) return null;
        const kin = eo(lin(t, l.at, l.at + 0.3)), k = kin * (1 - lin(t, end - 0.15, end)) * (1 - back);
        return (
          <div key={i} style={{ position: "absolute", left: 80, right: 170, top: 1210, opacity: k, transform: `translateY(${(1 - kin) * 26}px)` }}>
            {l.kicker && <div style={{ fontFamily: MS.font, fontWeight: 700, fontSize: 30, letterSpacing: "0.26em", color: MS.gold, textShadow: TS, marginBottom: 10 }}>{l.kicker}</div>}
            <div style={{ fontFamily: MS.font, fontWeight: 800, fontSize: l.size ?? 62, lineHeight: 1.12, color: MS.white, textShadow: TS }}>{l.text}</div>
          </div>
        );
      })}
      {poster && big && t >= poster.at && t <= pEnd && (
        <AbsoluteFill style={{ opacity: Math.min(1, kp * 1.3) }}>
          {poster.tag && <Tag text={poster.tag} style={{ position: "absolute", left: 0, right: 0, top: 262, textShadow: TS }} />}
          <div style={{ position: "absolute", left: 250, top: 330, transform: `translateY(${(1 - kp) * 90}px) scale(${0.94 + 0.06 * kp})` }}>
            <Poster src={poster.src} w={580} zoom={1 + 0.04 * lin(t, poster.at, pEnd)} />
          </div>
          <div style={{ position: "absolute", left: 100, right: 100, top: 1172, textAlign: "center" }}>
            <div style={{ fontFamily: MS.font, fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: MS.white, textShadow: TS, opacity: eo(lin(t, poster.at + 0.15, poster.at + 0.55)) }}>{poster.title}</div>
            {poster.sub && <div style={{ marginTop: 14, fontFamily: MS.font, fontWeight: 600, fontSize: 36, color: MS.gold, textShadow: TS, opacity: eo(lin(t, poster.at + 0.4, poster.at + 0.8)) }}>{poster.sub}</div>}
            {poster.sub2 && <div style={{ marginTop: 16, fontFamily: MS.font, fontWeight: 600, fontSize: 38, lineHeight: 1.2, color: MS.white, textShadow: TS, opacity: eo(lin(t, poster.sub2At ?? poster.at + 1, (poster.sub2At ?? poster.at + 1) + 0.4)) }}>{poster.sub2}</div>}
          </div>
        </AbsoluteFill>
      )}
      {poster && !big && t >= poster.at && t <= pEnd && (
        <div style={{ position: "absolute", left: 80, top: 250, opacity: kp, transform: `translateX(${(1 - kp) * -60}px) rotate(-3deg)` }}>
          <Poster src={poster.src} w={250} radius={14} />
        </div>
      )}
      {duo && <Duo d={duo} dur={dur} />}
    </AbsoluteFill>
  );
};

// ─── msFollow: end card — Follow (Instagram) / Subscribe (YouTube) ───
const MsFollow: React.FC<SceneProps> = ({ dur, props }) => {
  const t0 = useT();
  const duo = props.duo as DuoCue | undefined;
  const t = t0 - num(props.cardAt, 0); // the card's own clock (after an optional two-poster intro)
  const yt = props.platform === "youtube";
  const k1 = eo(lin(t, 0.15, 0.6)), kb = eo(lin(t, num(props.buttonAt, 1.5), num(props.buttonAt, 1.5) + 0.4)), kn = eo(lin(t, num(props.nameAt, 2.2), num(props.nameAt, 2.2) + 0.45));
  return (
    <AbsoluteFill>
      {duo && <Duo d={duo} dur={dur} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", opacity: kn, transform: `scale(${0.9 + 0.1 * kn})` }}>
        <Img src={staticFile("brand/logo.png")} style={{ width: 380, height: 380, borderRadius: "50%", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 860, textAlign: "center", fontFamily: MS.font, fontWeight: 800, fontSize: 54, color: MS.white, opacity: kn }}>Danish of All Trades</div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 990, textAlign: "center", fontFamily: MS.font, fontWeight: 500, fontSize: 40, lineHeight: 1.3, color: MS.soft, opacity: k1, transform: `translateY(${(1 - k1) * 20}px)` }}>
        More <span style={{ color: MS.gold, fontWeight: 700 }}>movie &amp; series</span> updates
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center", opacity: kb, transform: `scale(${0.8 + 0.2 * kb})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: MS.font, fontWeight: 800, fontSize: 52, color: "#fff", background: yt ? "#E62117" : "linear-gradient(45deg, #F9A63A 0%, #E1306C 50%, #7B3FE4 100%)", padding: "20px 46px", borderRadius: 999, boxShadow: "0 16px 40px rgba(0,0,0,0.45)" }}>
          {yt ? (
            <svg width={64} height={46} viewBox="0 0 64 46"><rect width={64} height={46} rx={12} fill="#fff" /><path d="M25 12 L45 23 L25 34 Z" fill="#E62117" /></svg>
          ) : (
            <svg width={54} height={54} viewBox="0 0 54 54" fill="none" stroke="#fff" strokeWidth={5}><rect x={4} y={4} width={46} height={46} rx={13} /><circle cx={27} cy={27} r={11} /><circle cx={40} cy={14} r={2.5} fill="#fff" stroke="none" /></svg>
          )}
          {yt ? "Subscribe" : "Follow"}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MOVIES_SERIES_SCENES = { msWall: MsWall, msCard: MsCard, msPick: MsPick, msFollow: MsFollow, msClip: MsClip };
