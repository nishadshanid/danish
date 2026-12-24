/* Shared pieces of the owner's Story posters (Desk.tsx, DrawWheel.tsx): 1080×1920, dark Doomsday look, gold tickets. */
import { BODY, CARD_H, CARD_W, cover, DISPLAY, fit, fontsReady, loadImage, rrect } from "../games/canvas";

export async function posterBase(ctx: CanvasRenderingContext2D, art: string, ax = 0.5, ay = 0.2) {
  await fontsReady();
  ctx.fillStyle = "#040605";
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  try {
    ctx.globalAlpha = 0.55;
    cover(ctx, await loadImage(art), 0, 0, CARD_W, CARD_H, ax, ay);
  } catch {
    /* plain background */
  }
  ctx.globalAlpha = 1;
  const shade = ctx.createLinearGradient(0, 0, 0, CARD_H);
  shade.addColorStop(0, "rgba(4,6,5,0.45)");
  shade.addColorStop(0.4, "rgba(4,6,5,0.78)");
  shade.addColorStop(1, "rgba(4,6,5,0.97)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const glow = ctx.createRadialGradient(CARD_W / 2, 820, 40, CARD_W / 2, 820, 700);
  glow.addColorStop(0, "rgba(230,180,80,0.22)");
  glow.addColorStop(1, "rgba(230,180,80,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#2fd67d";
  ctx.font = `700 34px ${BODY}`;
  ctx.fillText("D O O M S D A Y   C O U N T D O W N", CARD_W / 2, 330);
}
export async function posterLogo(ctx: CanvasRenderingContext2D) {
  try {
    const logo = await loadImage("/brand/logo-card.png");
    ctx.drawImage(logo, CARD_W / 2 - 100, 1612 - 200 * (logo.height / logo.width), 200, 200 * (logo.height / logo.width));
  } catch {
    /* no logo */
  }
  ctx.textAlign = "left";
}
/** A plain printed cinema ticket, cream paper with a stub, centred on x. */
export function ticket(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, tilt = -0.05) {
  const h = w * 0.42;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.shadowColor = "rgba(255,205,110,0.55)";
  ctx.shadowBlur = 60;
  rrect(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.fillStyle = "#efe6d2";
  ctx.fill();
  ctx.shadowBlur = 0;
  const stub = w / 2 - w * 0.24;
  ctx.strokeStyle = "rgba(60,48,30,0.45)";
  ctx.setLineDash([10, 10]);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(stub, -h / 2 + 14);
  ctx.lineTo(stub, h / 2 - 14);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#b3261e";
  ctx.font = `800 ${Math.round(w * 0.034)}px ${BODY}`;
  ctx.textAlign = "left";
  ctx.fillText("ADMIT ONE", -w / 2 + w * 0.06, -h / 2 + h * 0.24);
  ctx.fillStyle = "#1d1a15";
  ctx.font = `800 ${Math.round(w * 0.085)}px ${DISPLAY}`;
  ctx.fillText("AVENGERS", -w / 2 + w * 0.06, -h / 2 + h * 0.52);
  ctx.fillText("DOOMSDAY", -w / 2 + w * 0.06, -h / 2 + h * 0.76);
  ctx.textAlign = "center";
  ctx.fillStyle = "#b3261e";
  ctx.font = `800 ${Math.round(w * 0.03)}px ${BODY}`;
  ctx.fillText("17 DEC", stub + (w / 2 - stub) / 2, -h / 2 + h * 0.3);
  ctx.fillStyle = "#1d1a15";
  ctx.font = `800 ${Math.round(w * 0.1)}px ${DISPLAY}`;
  ctx.fillText("01", stub + (w / 2 - stub) / 2, -h / 2 + h * 0.7);
  ctx.restore();
}

/** The two lucky-draw winners (live draw, 16 December 2026). */
export async function drawDrawWinners(canvas: HTMLCanvasElement, w: { name: string; handle: string }[]) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  await posterBase(ctx, "/art/gold-card.webp", 0.5, 0.35);
  ctx.fillStyle = "#ffd67a";
  ctx.font = `800 46px ${BODY}`;
  ctx.fillText("L U C K Y   D R A W", CARD_W / 2, 420);
  ctx.fillStyle = "#f4eee3";
  ctx.font = `800 150px ${DISPLAY}`;
  ctx.fillText("winners", CARD_W / 2, 570);
  w.slice(0, 2).forEach((p, i) => {
    const y = 640 + i * 258;
    rrect(ctx, 110, y, CARD_W - 220, 240, 34);
    ctx.fillStyle = "rgba(230,180,80,0.16)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,214,122,0.85)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#ffd67a";
    ctx.font = `800 40px ${BODY}`;
    ctx.fillText(`WINNER ${i + 1}`, CARD_W / 2, y + 60);
    ctx.fillStyle = "#f4eee3";
    fit(ctx, p.handle || p.name, 800, DISPLAY, 78, CARD_W - 300);
    ctx.fillText(p.handle || p.name, CARD_W / 2, y + 140);
    if (p.handle) {
      ctx.fillStyle = "#9aa69f";
      fit(ctx, p.name, 600, BODY, 34, CARD_W - 300);
      ctx.fillText(p.name, CARD_W / 2, y + 206);
    }
  });
  ticket(ctx, CARD_W / 2 - 110, 1262, 400, -0.08);
  ticket(ctx, CARD_W / 2 + 120, 1286, 400, 0.06);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f4eee3";
  ctx.font = `800 46px ${BODY}`;
  ctx.fillText("Congratulations!", CARD_W / 2, 1432);
  ctx.fillStyle = "#9aa69f";
  ctx.font = `600 32px ${BODY}`;
  ctx.fillText("Avengers: Doomsday tickets · we'll DM you", CARD_W / 2, 1480);
  await posterLogo(ctx);
}
