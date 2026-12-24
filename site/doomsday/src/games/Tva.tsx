import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { askFollow, FollowButtons } from "../components/ui";
import { LINKS } from "../data";
import { Link } from "../router";
import { Claim } from "../components/Profile";
import { useStore } from "../store";
import { fmt, LEVELS, useXp } from "../xp";
import { loadImage, saveCanvas, shareCanvas } from "./canvas";
import { StageShell } from "./Stage";
import { CARDS, drawTva, type Photo } from "./tvaCards";

const CRIMES = [
  "Watched the post-credits scene before the film",
  "Said \"I am inevitable\" at a family dinner",
  "Skipped the recap and pretended to understand",
  "Spoiled the ending in the group chat",
  "Started the marathon one day too late",
  "Asked \"who is that?\" during the big cameo",
  "Left the theatre before the second post-credits scene",
  "Told everyone the multiverse makes perfect sense",
  "Ate all the popcorn during the trailers",
  "Created a branch by choosing a different seat",
];
const STATUS = ["TO BE PRUNED", "RESET PENDING", "UNDER REVIEW", "ESCAPED CUSTODY"];
/** Make a TVA-style ID card with your own photo. Everything happens on this device; nothing is uploaded. */
export function Tva({ onClose }: { onClose: () => void }) {
  const [name, setName] = useStore<string>("name", "");
  const { xp, level } = useXp();
  const [tier, setTier] = useState(level.index);
  const [crime, setCrime] = useState(() => CRIMES[Math.floor(Math.random() * CRIMES.length)]);
  const [status, setStatus] = useState(STATUS[0]);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  useEffect(() => {
    if (canvas.current) drawTva(canvas.current, tier, { name, crime, status, photo, rank: level.name });
  }, [name, crime, status, photo, tier, level.name]);

  const pick = async (file?: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      const im = await loadImage(url);
      setPhoto({ im, x: 0.5, y: 0.3, zoom: 1 });
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  // drag the picture inside its frame
  const down = (e: React.PointerEvent) => {
    if (!photo) return;
    drag.current = { x: e.clientX, y: e.clientY, px: photo.x, py: photo.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    if (!drag.current || !photo) return;
    const k = 2.2 / (canvas.current!.clientWidth * photo.zoom);
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    setPhoto({ ...photo, x: clamp(drag.current.px - (e.clientX - drag.current.x) * k), y: clamp(drag.current.py - (e.clientY - drag.current.y) * k) });
  };
  const shuffleCrime = () => setCrime(CRIMES[(CRIMES.indexOf(crime) + 1 + Math.floor(Math.random() * (CRIMES.length - 1))) % CRIMES.length]);
  const file = `tva-${CARDS[tier].name.split(" ")[0].toLowerCase()}-${(name.trim() || "variant").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;

  return (
    <StageShell title="Make your TVA card" onClose={onClose}>
      <div className="tva">
        <canvas ref={canvas} className="card-canvas on" style={{ touchAction: "none", cursor: photo ? "grab" : "default" }} onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} />
        <div className="tva-form">
          <div className="field">
            <span>Your card · you are a <b>{level.name}</b> ({fmt(xp)} XP)</span>
            <div className="card-picks">
              {CARDS.map((c, i) => {
                const locked = i > level.index;
                return (
                  <button key={c.name} className={`card-pick ${i === tier ? "on" : ""} ${locked ? "locked" : ""}`} disabled={locked} onClick={() => setTier(i)}>
                    <b>{locked && <Icon name="lock" size={13} />} {c.name}</b>
                    <small>{locked ? `Reach ${LEVELS[i].name}: ${fmt(LEVELS[i].min - xp)} XP to go` : c.line}</small>
                  </button>
                );
              })}
            </div>
            {level.next && <Link to="/games" className="more">Play games to earn XP and unlock the next card</Link>}
          </div>
          <label className="btn primary block file">
            <Icon name="spark" size={18} /> {photo ? "Change photo" : "Add your photo"}
            <input type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0])} />
          </label>
          {photo && (
            <label className="field">
              <span>Zoom · drag the photo to move it</span>
              <input type="range" min="1" max="3" step="0.02" value={photo.zoom} onChange={(e) => setPhoto({ ...photo, zoom: Number(e.target.value) })} />
            </label>
          )}
          <label className="field">
            <span>Your name</span>
            <input type="text" maxLength={18} value={name} placeholder="Type your name" onChange={(e) => setName(e.target.value)} />
          </label>
          <div className="field">
            <span>Your crime</span>
            <button className="opt" onClick={shuffleCrime}>{crime} <Icon name="replay" size={15} /></button>
          </div>
          <div className="field">
            <span>Status</span>
            <div className="chips">
              {STATUS.map((s) => (
                <button key={s} className={`chip ${s === status ? "on" : ""}`} onClick={() => setStatus(s)}>{s}</button>
              ))}
            </div>
          </div>
          <div className="result-actions" style={{ margin: "6px 0 0" }}>
            <button className="btn primary" onClick={async () => { await shareCanvas(canvas.current!, file, `My TVA ${CARDS[tier].name}${name.trim() ? ` (${name.trim()}, ${level.name})` : ""}. Make yours: ${location.origin}/games/tva`); setTimeout(askFollow, 500); }}>
              <Icon name="share" size={18} /> Share
            </button>
            <button className="btn ghost" onClick={() => { saveCanvas(canvas.current!, file); setTimeout(askFollow, 700); }}>Save image</button>
          </div>
          <Claim />
          <p className="privacy">Your photo never leaves your phone. The card is drawn right here in your browser and nothing is uploaded.</p>
          <div className="result-follow">
            <p>Post it to your story and tag {LINKS.handle}.</p>
            <FollowButtons compact />
          </div>
        </div>
      </div>
    </StageShell>
  );
}
