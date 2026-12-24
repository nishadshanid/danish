import { LINKS } from "../data";
import { BODY, CARD_H, CARD_W, cover, DISPLAY, drawFooter, fit, fontsReady, rrect, wrap } from "./canvas";
import { rng } from "./pool";

/* Five TVA cards, one per XP level. All are drawn here on a canvas; nothing is a copied picture. */
export interface Photo { im: HTMLImageElement; x: number; y: number; zoom: number }
export interface CardData { name: string; crime: string; status: string; photo: Photo | null; rank: string }
type Ctx = CanvasRenderingContext2D;

export const CARDS = [
  { name: "Variant card", line: "The basic paper ID every variant gets." },
  { name: "Recruit badge", line: "A clip-on staff badge with the TVA seal." },
  { name: "Hunter card", line: "The engraved orange field card." },
  { name: "Timeline card", line: "Black card with your own branching timeline." },
  { name: "Timekeeper card", line: "Gold foil. Clearance: all time." },
];

const ORANGE = "#d9691e";
const BROWN = "#3b2212";
const CREAM = "#efe2c6";
const TYPE = "'Courier New', Courier, monospace";

function hash(text: string, mod = 9000) {
  let h = 7;
  for (const c of text.toUpperCase()) h = (h * 31 + c.charCodeAt(0)) % mod;
  return h;
}
const variantNo = (name: string) => `L${1000 + hash(name.trim() || "X")}`;
const shown = (name: string) => (name.trim() || "YOUR NAME").toUpperCase();
const today = () => new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

function hourglass(ctx: Ctx, x: number, y: number, r: number, color: string, line = 8) {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = line;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  const [w, h] = [r * 0.52, r * 0.6];
  ctx.beginPath();
  ctx.moveTo(x - w, y - h);
  ctx.lineTo(x + w, y - h);
  ctx.lineTo(x - w, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

/** The visitor's photo inside a box (or circle), with an old-print colour wash. */
function photoIn(ctx: Ctx, photo: Photo | null, x: number, y: number, w: number, h: number, radius: number, wash: "warm" | "sepia" | "light", round = false) {
  ctx.save();
  if (round) {
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
  } else rrect(ctx, x, y, w, h, radius);
  ctx.clip();
  ctx.fillStyle = "#c9b48c";
  ctx.fillRect(x, y, w, h);
  if (photo) {
    cover(ctx, photo.im, x, y, w, h, photo.x, photo.y, photo.zoom);
    if (wash === "sepia") {
      ctx.globalCompositeOperation = "saturation";
      ctx.fillStyle = "rgba(120,120,120,.85)";
      ctx.fillRect(x, y, w, h);
    }
    ctx.globalCompositeOperation = "color";
    ctx.fillStyle = wash === "light" ? "rgba(196,120,60,.2)" : wash === "sepia" ? "rgba(170,120,70,.6)" : "rgba(196,120,60,.55)";
    ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = `rgba(255,214,150,${wash === "light" ? 0.25 : 0.5})`;
    ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = "source-over";
  } else {
    ctx.fillStyle = "rgba(59,34,18,.45)";
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.38, w * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 1.02, w * 0.42, h * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function barcode(ctx: Ctx, x: number, y: number, w: number, h: number, name: string, color: string) {
  let seed = 11 + hash(name || "x", 9973);
  let bx = x;
  ctx.fillStyle = color;
  while (bx < x + w) {
    seed = (seed * 9301 + 49297) % 233280;
    const bw = 3 + (seed % 4) * 3;
    ctx.fillRect(bx, y, bw, h);
    bx += bw + 5 + (seed % 3) * 3;
  }
}

/** The three letters built from straight slanted strokes, as on the show's badges: T, then V and A sharing the darker middle stroke. */
function tvaLogo(ctx: Ctx, x: number, y: number, h: number, main: string, shared: string) {
  const k = h / 120;
  const shape = (pts: number[][], color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(x + px * k, y + py * k) : ctx.moveTo(x + px * k, y + py * k)));
    ctx.closePath();
    ctx.fill();
  };
  shape([[0, 0], [112, 0], [100, 30], [0, 30]], main); // T bar
  shape([[38, 30], [76, 30], [76, 120], [38, 120]], main); // T stem
  shape([[108, 0], [150, 0], [205, 120], [163, 120]], main); // V, left stroke
  shape([[240, 0], [282, 0], [337, 120], [295, 120]], main); // A, right stroke
  shape([[163, 120], [205, 120], [262, 0], [220, 0]], shared); // the stroke V and A share
}
const LOGO_W = 337 / 120; // width for a height of 1

function backdrop(ctx: Ctx, base: string, ring: string, cy = 860) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  for (let r = 1500; r > 0; r -= 90) {
    ctx.beginPath();
    ctx.arc(540, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${ring},${(r / 90) % 2 ? 0.1 : 0.04})`;
    ctx.fill();
  }
}
function tagline(ctx: Ctx, y: number, color: string) {
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.font = `600 30px ${BODY}`;
  ctx.fillText("F O R   A L L   T I M E .   A L W A Y S .", 540, y);
  ctx.textAlign = "left";
}
async function footer(ctx: Ctx, line: string) {
  ctx.fillStyle = "#0b0603";
  ctx.fillRect(0, 1600, CARD_W, CARD_H - 1600);
  ctx.fillStyle = line;
  ctx.fillRect(0, 1600, CARD_W, 6);
  await drawFooter(ctx, LINKS.handle, 1680);
}
/** The crime line under a card, centred. */
function crimeBelow(ctx: Ctx, crime: string, y: number, accent: string) {
  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.font = `700 22px ${BODY}`;
  ctx.fillText("C R I M E   A G A I N S T   T H E   S A C R E D   T I M E L I N E", 540, y);
  ctx.fillStyle = "#f4eee3";
  ctx.font = `600 34px ${BODY}`;
  wrap(ctx, crime, 540, y + 52, 940, 44, 2);
  ctx.textAlign = "left";
}

/* ---------- 1: Variant card (cream paper) ---------- */
async function variantCard(ctx: Ctx, d: CardData) {
  backdrop(ctx, "#170e07", "217,105,30");
  tagline(ctx, 210, "#f0b27a");
  const [cx, cy, cw, ch] = [90, 290, 900, 1220];
  const B = { x: 150, y: 600, w: 360, h: 450 };
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.7)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  rrect(ctx, cx, cy, cw, ch, 44);
  ctx.fillStyle = CREAM;
  ctx.fill();
  ctx.restore();
  ctx.save();
  rrect(ctx, cx, cy, cw, ch, 44);
  ctx.clip();
  ctx.fillStyle = ORANGE;
  ctx.fillRect(cx, cy, cw, 230);
  ctx.fillStyle = BROWN;
  ctx.fillRect(cx, cy + 230, cw, 12);
  hourglass(ctx, cx + 130, cy + 115, 66, CREAM);
  ctx.textAlign = "left";
  ctx.font = `800 54px ${DISPLAY}`;
  ctx.fillText("TIME VARIANCE", cx + 230, cy + 100);
  ctx.fillText("AUTHORITY", cx + 230, cy + 160);
  ctx.font = `600 24px ${BODY}`;
  ctx.fillStyle = BROWN;
  ctx.fillText("V A R I A N T   I D E N T I F I C A T I O N", cx + 232, cy + 204);
  ctx.strokeStyle = "rgba(59,34,18,.10)";
  ctx.lineWidth = 2;
  for (let y = cy + 290; y < cy + ch; y += 46) {
    ctx.beginPath();
    ctx.moveTo(cx, y);
    ctx.lineTo(cx + cw, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.textAlign = "left";

  photoIn(ctx, d.photo, B.x, B.y, B.w, B.h, 18, "warm");
  ctx.lineWidth = 6;
  ctx.strokeStyle = BROWN;
  rrect(ctx, B.x, B.y, B.w, B.h, 18);
  ctx.stroke();

  const fx = B.x + B.w + 44;
  const fw = cx + cw - 50 - fx;
  const field = (label: string, value: string, y: number, size = 50) => {
    ctx.fillStyle = ORANGE;
    ctx.font = `700 22px ${BODY}`;
    ctx.fillText(label, fx, y);
    ctx.fillStyle = BROWN;
    fit(ctx, value, 800, DISPLAY, size, fw);
    ctx.fillText(value, fx, y + 56);
  };
  field("N A M E", shown(d.name), B.y + 30, 58);
  field("V A R I A N T   N O .", variantNo(d.name), B.y + 170);
  field("S T A T U S", d.status, B.y + 310, 44);
  ctx.fillStyle = ORANGE;
  ctx.font = `700 22px ${BODY}`;
  ctx.fillText("I S S U E D", fx, B.y + 440);
  ctx.fillStyle = BROWN;
  ctx.font = `700 30px ${BODY}`;
  ctx.fillText(today(), fx + 150, B.y + 442);

  const y = B.y + B.h + 80;
  ctx.fillStyle = ORANGE;
  ctx.font = `700 24px ${BODY}`;
  ctx.fillText("C R I M E   A G A I N S T   T H E   S A C R E D   T I M E L I N E", B.x, y);
  ctx.fillStyle = BROWN;
  ctx.font = `700 44px ${DISPLAY}`;
  wrap(ctx, d.crime, B.x, y + 66, cw - 120, 56, 3);

  const by = cy + ch - 150;
  barcode(ctx, B.x, by, 420, 84, d.name, BROWN);
  stamp(ctx, cx + cw - 220, by + 30, "VARIANT", "P R O C E S S E D", ORANGE);
  await footer(ctx, ORANGE);
}
function stamp(ctx: Ctx, x: number, y: number, big: string, small: string, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.16);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 6;
  rrect(ctx, -170, -54, 340, 108, 14);
  ctx.stroke();
  ctx.textAlign = "center";
  fit(ctx, big, 800, DISPLAY, 40, 300);
  ctx.fillText(big, 0, -2);
  ctx.font = `700 20px ${BODY}`;
  ctx.fillText(small, 0, 34);
  ctx.restore();
  ctx.textAlign = "left";
}

/* ---------- 2: Recruit badge (white clip-on badge) ---------- */
async function recruitBadge(ctx: Ctx, d: CardData) {
  backdrop(ctx, "#14100c", "226,112,42", 820);
  tagline(ctx, 190, "#f0b27a");
  const O = "#e2702a";
  // strap and metal clip
  ctx.fillStyle = "rgba(255,255,255,.16)";
  rrect(ctx, 490, 400, 100, 170, 12);
  ctx.fill();
  let g = ctx.createLinearGradient(470, 0, 610, 0);
  g.addColorStop(0, "#8f949a");
  g.addColorStop(0.45, "#eef0f2");
  g.addColorStop(1, "#7c8187");
  ctx.fillStyle = g;
  rrect(ctx, 470, 270, 140, 170, 16);
  ctx.fill();
  ctx.fillStyle = "#14100c";
  ctx.beginPath();
  ctx.arc(540, 312, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c9ccd0";
  ctx.strokeStyle = "#6d7278";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(540, 500, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // laminate + card
  const [cx, cy, cw, ch] = [80, 545, 920, 590];
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.65)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 20;
  rrect(ctx, cx - 26, cy - 26, cw + 52, ch + 52, 40);
  ctx.fillStyle = "rgba(235,240,245,.2)";
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,.45)";
  ctx.lineWidth = 3;
  rrect(ctx, cx - 26, cy - 26, cw + 52, ch + 52, 40);
  ctx.stroke();
  ctx.save();
  rrect(ctx, cx, cy, cw, ch, 14);
  ctx.clip();
  ctx.fillStyle = "#f6f3ec";
  ctx.fillRect(cx, cy, cw, ch);
  ctx.fillStyle = "#a39d92";
  ctx.fillRect(cx, cy, 300, ch);
  ctx.restore();
  ctx.fillStyle = "#14100c";
  rrect(ctx, 480, cy + 16, 120, 22, 11);
  ctx.fill();

  // photo and seal on the grey side
  const B = { x: cx + 35, y: cy + 40, w: 230, h: 280 };
  photoIn(ctx, d.photo, B.x, B.y, B.w, B.h, 4, "light");
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#2b2622";
  ctx.strokeRect(B.x, B.y, B.w, B.h);
  const [sx, sy] = [cx + 150, cy + 455];
  ctx.fillStyle = "#c98a3c";
  ctx.beginPath();
  ctx.arc(sx, sy, 104, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a5a1e";
  ctx.lineWidth = 4;
  for (const r of [98, 80]) {
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(sx, sy);
  ctx.fillStyle = "#8a5a1e";
  ctx.font = `700 15px ${BODY}`;
  ctx.textAlign = "center";
  const ring = "TIME VARIANCE AUTHORITY · FOR ALL TIME · ALWAYS · ";
  for (let i = 0; i < ring.length; i++) {
    ctx.save();
    ctx.rotate((i / ring.length) * Math.PI * 2);
    ctx.fillText(ring[i], 0, -84);
    ctx.restore();
  }
  ctx.restore();
  hourglass(ctx, sx, sy, 52, "#8a5a1e", 5);

  // right side: lettering and typed boxes
  const rx = cx + 330;
  const rw = cw - 360;
  tvaLogo(ctx, rx + (rw - 168 * LOGO_W) / 2, cy + 66, 168, O, "#b5432a");
  ctx.textAlign = "center";
  ctx.fillStyle = O;
  ctx.font = `700 34px ${BODY}`;
  ctx.fillText("Time Variance Authority", rx + rw / 2, cy + 290);
  ctx.textAlign = "left";
  const box = (label: string, value: string, y: number, color: string) => {
    ctx.strokeStyle = "#2b2622";
    ctx.lineWidth = 3;
    ctx.strokeRect(rx, y, rw, 112);
    ctx.fillStyle = "#2b2622";
    ctx.font = `700 18px ${BODY}`;
    ctx.fillText(label, rx + 14, y + 28);
    ctx.fillStyle = color;
    fit(ctx, value, 700, TYPE, 52, rw - 40);
    ctx.fillText(value, rx + 18, y + 86);
  };
  box("NAME", d.name.trim() || "Your Name", cy + 326, "#2b2622");
  box("RANK", d.rank.toUpperCase(), cy + 448, "#a8421c");

  // case slip under the badge
  const [px, py, pw, ph] = [80, 1215, 920, 320];
  ctx.fillStyle = CREAM;
  rrect(ctx, px, py, pw, ph, 18);
  ctx.fill();
  ctx.fillStyle = ORANGE;
  ctx.font = `700 22px ${BODY}`;
  ctx.fillText("C R I M E   A G A I N S T   T H E   S A C R E D   T I M E L I N E", px + 40, py + 56);
  ctx.fillStyle = BROWN;
  ctx.font = `700 40px ${DISPLAY}`;
  wrap(ctx, d.crime, px + 40, py + 116, pw - 80, 50, 3);
  ctx.fillStyle = BROWN;
  ctx.font = `700 26px ${TYPE}`;
  ctx.fillText(`${variantNo(d.name)}  ·  ${d.status}  ·  ${today()}`, px + 40, py + ph - 42);
  await footer(ctx, O);
}

/* ---------- 3: Hunter card (orange on charcoal, engraved look) ---------- */
const CARD = { x: 150, y: 170, w: 780, h: 1230 };
function cardBody(ctx: Ctx, fill: string) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.75)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  rrect(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 46);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}
async function hunterCard(ctx: Ctx, d: CardData) {
  backdrop(ctx, "#100b07", "240,138,36", 780);
  tagline(ctx, 110, "#f0b27a");
  const O = "#f08a24";
  const K = "#2c2a2b";
  const { x, y, w } = CARD;
  cardBody(ctx, K);
  ctx.strokeStyle = O;
  ctx.lineWidth = 5;
  rrect(ctx, x + 20, y + 20, w - 40, CARD.h - 40, 30);
  ctx.stroke();
  // side rails
  ctx.lineWidth = 4;
  for (const sx of [x + 40, x + w - 40]) {
    ctx.beginPath();
    ctx.moveTo(sx, y + 150);
    ctx.lineTo(sx, y + CARD.h - 80);
    ctx.stroke();
  }
  // name plate of the office
  rrect(ctx, x + 70, y + 54, w - 140, 84, 10);
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = O;
  fit(ctx, "TIME VARIANCE AUTHORITY", 800, DISPLAY, 44, w - 190);
  ctx.fillText("TIME VARIANCE AUTHORITY", 540, y + 112);
  ctx.font = `600 34px ${BODY}`;
  ctx.fillText(`ID # 620701-${String(10000 + hash(d.name || "x", 89999))}`, 540, y + 188);
  // one orange body: a narrower head for the lettering, shoulders, then the frame around the photo window
  ctx.fillStyle = O;
  ctx.strokeStyle = O;
  ctx.lineWidth = 24;
  ctx.lineJoin = "round";
  ctx.beginPath();
  [[x + 182, y + 232], [x + w - 182, y + 232], [x + w - 158, y + 286], [x + w - 82, y + 286], [x + w - 82, y + 920], [x + 82, y + 920], [x + 82, y + 286], [x + 158, y + 286]].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.lineJoin = "miter";
  tvaLogo(ctx, 540 - (176 * LOGO_W) / 2, y + 268, 176, K, "#55402e");
  ctx.fillStyle = K;
  rrect(ctx, x + 136, y + 478, w - 272, 428, 30);
  ctx.fill();
  const B = { x: x + 232, y: y + 500, w: w - 464, h: 384 };
  ctx.fillStyle = O;
  for (let i = 0; i < 9; i++) {
    const ty = B.y + 14 + i * 40;
    for (const [tx, dir] of [[x + 158, 1], [x + w - 158, -1]] as const) {
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + 52 * dir, ty + (i % 2 ? 0 : 30));
      ctx.lineTo(tx + (i % 2 ? 52 * dir : 0), ty + 30);
      ctx.closePath();
      ctx.fill();
    }
  }
  photoIn(ctx, d.photo, B.x, B.y, B.w, B.h, 6, "sepia");
  // plates: name, rank, status
  ctx.fillStyle = O;
  rrect(ctx, x + 70, y + 960, w - 140, 112, 20);
  ctx.fill();
  ctx.fillStyle = K;
  ctx.textAlign = "center";
  fit(ctx, shown(d.name), 800, DISPLAY, 66, w - 200);
  ctx.fillText(shown(d.name), 540, y + 1040);
  const half = (w - 160) / 2;
  [["RANK", d.rank.toUpperCase()], ["STATUS", d.status]].forEach(([label, value], i) => {
    const bx = x + 70 + i * (half + 20);
    ctx.strokeStyle = O;
    ctx.lineWidth = 4;
    rrect(ctx, bx, y + 1092, half, 96, 16);
    ctx.stroke();
    ctx.fillStyle = O;
    ctx.font = `700 18px ${BODY}`;
    ctx.fillText(label.split("").join(" "), bx + half / 2, y + 1122);
    fit(ctx, value, 800, DISPLAY, 36, half - 30);
    ctx.fillText(value, bx + half / 2, y + 1166);
  });
  crimeBelow(ctx, d.crime, 1462, O);
  await footer(ctx, O);
}

/* ---------- 4 and 5: Timeline card and Timekeeper card (your own branching tree) ---------- */
async function treeCard(ctx: Ctx, d: CardData, gold: boolean) {
  backdrop(ctx, gold ? "#0d0a04" : "#0e0a07", gold ? "150,112,44" : "240,138,36", 760);
  tagline(ctx, 110, gold ? "#ffe2a0" : "#f0b27a");
  const { x, y, w, h } = CARD;
  cardBody(ctx, "#141315");
  const rand = rng(hash(d.name || "x", 99991) + 5);
  // speckled surface
  ctx.save();
  rrect(ctx, x, y, w, h, 46);
  ctx.clip();
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.03 + rand() * 0.1})`;
    ctx.fillRect(x + rand() * w, y + rand() * h, 2, 2);
  }
  ctx.restore();
  let ink: string | CanvasGradient = "#f08a24";
  if (gold) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, "#fff0b8");
    g.addColorStop(0.35, "#e6b450");
    g.addColorStop(0.65, "#fff3c4");
    g.addColorStop(1, "#c8922c");
    ink = g;
  }
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (gold) {
    ctx.shadowColor = "rgba(255,200,90,.75)";
    ctx.shadowBlur = 16;
  }
  ctx.lineWidth = gold ? 9 : 6;
  rrect(ctx, x + 3, y + 3, w - 6, h - 6, 44);
  ctx.stroke();
  // inner frame with cut corners
  ctx.lineWidth = 4;
  const [fx, fy, fw, fh, c] = [x + 34, y + 110, w - 68, h - 370, 70];
  ctx.beginPath();
  ctx.moveTo(fx + c, fy);
  ctx.lineTo(fx + fw - c, fy);
  ctx.lineTo(fx + fw, fy + c);
  ctx.lineTo(fx + fw, fy + fh);
  ctx.moveTo(fx, fy + fh);
  ctx.lineTo(fx, fy + c);
  ctx.lineTo(fx + c, fy);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.font = `800 30px ${DISPLAY}`;
  ctx.fillText("TIME VARIANCE AUTHORITY", 540, y + 78);

  // the tree: every name grows a different one
  const [tx, ty] = [540, y + 720];
  ctx.save();
  ctx.beginPath();
  ctx.rect(fx + 8, fy + 8, fw - 16, fh);
  ctx.clip();
  const grow = (px: number, py: number, angle: number, len: number, depth: number) => {
    const bend = (rand() - 0.5) * 0.25;
    const mx = px + Math.cos(angle) * len * 0.5;
    const my = py - Math.sin(angle) * len * 0.5;
    const ex = mx + Math.cos(angle + bend) * len * 0.5;
    const ey = my - Math.sin(angle + bend) * len * 0.5;
    ctx.lineWidth = 2.5 + depth * 2.2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(mx, my);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    if (depth === 0 || (depth < 3 && rand() < 0.12)) {
      ctx.beginPath();
      ctx.arc(ex, ey, 7, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    const kids = depth > 4 ? 2 : rand() < 0.4 ? 3 : 2;
    for (let i = 0; i < kids; i++) {
      const spread = 0.32 + rand() * 0.38;
      const a = kids === 2 ? angle + (i ? -spread : spread) : angle + (i - 1) * (spread + 0.12);
      grow(ex, ey, a, len * (0.68 + rand() * 0.12), depth - 1);
    }
  };
  grow(tx, ty, Math.PI / 2, 170, 6);
  ctx.restore();
  // roots as circuit lines
  ctx.lineWidth = 5;
  [-250, -170, -90, 0, 90, 170, 250].forEach((dx, i) => {
    const sx = tx + dx * 0.3;
    const top = y + 870;
    const drop = 26 + (i % 3) * 16;
    ctx.beginPath();
    ctx.moveTo(sx, top);
    ctx.lineTo(sx, top + drop);
    ctx.lineTo(tx + dx, top + drop + Math.abs(dx - dx * 0.3) * 0.55);
    ctx.lineTo(tx + dx, y + 1000 - (i % 2) * 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx + dx, y + 1000 - (i % 2) * 22, 8, 0, Math.PI * 2);
    ctx.fill();
  });
  // photo in the heart of the tree
  const R = 150;
  ctx.shadowBlur = 0;
  photoIn(ctx, d.photo, tx - R, y + 740 - R, R * 2, R * 2, 0, "sepia", true);
  if (gold) ctx.shadowBlur = 16;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(tx, y + 740, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(tx, y + 740, R + 16, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = ink;
  fit(ctx, shown(d.name), 800, DISPLAY, 72, w - 110);
  ctx.fillText(shown(d.name), 540, y + 1092);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#f4eee3";
  ctx.font = `700 28px ${BODY}`;
  ctx.fillText(gold ? "TIMEKEEPER  ·  CLEARANCE: ALL TIME" : `${d.rank.toUpperCase()}  ·  ${variantNo(d.name)}`, 540, y + 1142);
  ctx.fillStyle = "#b5ab9c";
  ctx.font = `600 22px ${BODY}`;
  ctx.fillText(`${d.status}  ·  ISSUED ${today()}`, 540, y + 1184);
  ctx.lineCap = "butt";
  crimeBelow(ctx, d.crime, 1462, gold ? "#ffd67a" : "#f08a24");
  await footer(ctx, gold ? "#e6b450" : "#f08a24");
}

export async function drawTva(canvas: HTMLCanvasElement, tier: number, d: CardData) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  await fontsReady();
  ctx.shadowBlur = 0;
  if (tier === 1) return recruitBadge(ctx, d);
  if (tier === 2) return hunterCard(ctx, d);
  if (tier >= 3) return treeCard(ctx, d, tier === 4);
  return variantCard(ctx, d);
}
