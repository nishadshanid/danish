import { toast } from "../components/ui";

export const CARD_W = 1080;
export const CARD_H = 1920;
export const DISPLAY = "Poppins";
export const BODY = "'Montserrat Variable', sans-serif";

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, fail) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = fail;
    im.src = src;
  });
}
export async function fontsReady() {
  try {
    await Promise.all([document.fonts.load(`800 60px ${DISPLAY}`), document.fonts.load(`700 60px ${DISPLAY}`), document.fonts.load(`600 30px ${BODY}`), document.fonts.load(`500 30px ${BODY}`)]);
  } catch {
    /* fall back to system fonts */
  }
}
export function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
/** Draw an image so it fills the box. `fx`,`fy` (0–1) choose which part stays in view; `zoom` ≥ 1. */
export function cover(ctx: CanvasRenderingContext2D, im: HTMLImageElement | HTMLCanvasElement, x: number, y: number, w: number, h: number, fx = 0.5, fy = 0.5, zoom = 1) {
  const s = Math.max(w / im.width, h / im.height) * zoom;
  const dw = im.width * s;
  const dh = im.height * s;
  ctx.drawImage(im, x - (dw - w) * fx, y - (dh - h) * fy, dw, dh);
}
/** Wrapped text; returns the y after the last line. */
export function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lineH: number, maxLines = 9) {
  const words = text.split(/\s+/);
  let line = "";
  let n = 0;
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) {
      ctx.fillText(line, x, y);
      y += lineH;
      line = w;
      if (++n >= maxLines - 1) break;
    } else line = t;
  }
  ctx.fillText(line, x, y);
  return y + lineH;
}
/** Sets the biggest font size (from `size` down) at which the text fits `maxW`. */
export function fit(ctx: CanvasRenderingContext2D, text: string, weight: number, family: string, size: number, maxW: number) {
  do {
    ctx.font = `${weight} ${size}px ${family}`;
    size -= 4;
  } while (ctx.measureText(text).width > maxW && size > 20);
}

const blobOf = (c: HTMLCanvasElement) => new Promise<Blob>((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("no image"))), "image/png"));
export async function saveCanvas(c: HTMLCanvasElement, name: string) {
  const url = URL.createObjectURL(await blobOf(c));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast("Saved. Now post it and tag us!");
}
export async function shareCanvas(c: HTMLCanvasElement, name: string, text: string) {
  try {
    const file = new File([await blobOf(c)], name, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text });
  } catch {
    return; // the visitor closed the share sheet
  }
  await saveCanvas(c, name); // no file sharing on this device: save it instead
}

/** Channel footer used on every shareable card. */
export async function drawFooter(ctx: CanvasRenderingContext2D, handle: string, y = 1700) {
  const logo = await loadImage("/brand/logo-card.png"); // logo with its black background removed
  ctx.drawImage(logo, 60, y - 50, 330, 330 * (logo.height / logo.width));
  ctx.textAlign = "right";
  ctx.fillStyle = "#f4eee3";
  ctx.font = `800 40px ${DISPLAY}`;
  ctx.fillText("doomsday countdown", CARD_W - 80, y + 30);
  ctx.fillStyle = "#2fd67d";
  ctx.font = `600 30px ${BODY}`;
  ctx.fillText(handle, CARD_W - 80, y + 78);
  ctx.fillStyle = "#9aa69f";
  ctx.font = `500 26px ${BODY}`;
  ctx.fillText(`Make yours: ${location.host}`, CARD_W - 80, y + 122);
  ctx.textAlign = "left";
}
