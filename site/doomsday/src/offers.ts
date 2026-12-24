/* The end of the ticket offers (16 December 2026). The games stay open; only the two ticket giveaways are over.
   All the times live in data/challenge.json. */
import cfg from "./data/challenge.json";

export const CHALLENGE_OVER = Date.parse(cfg.end); // the "highest score wins" challenge
export const CLAIMS_CLOSE = Date.parse(cfg.claimsClose); // the lucky-draw claims (Timekeeper codes)
export const DRAW_AT = Date.parse(cfg.drawAt); // the live lucky draw
export const DRAW_ON = cfg.drawOn;
export const claimsOpen = () => Date.now() < CLAIMS_CLOSE;
/** "8 PM", "10 PM" in India time. */
export const clock = (ms: number) => new Date(ms).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).replace(":00", "").toUpperCase();
/** "today" / "16 December", as seen from now in India time. */
export function dayWord(ms: number) {
  const d = (t: number) => new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  return d(ms) === d(Date.now()) ? "today" : d(ms);
}
/** Which notice to show: before the challenge ends nothing; then claims still open; then the draw is coming; then all over. */
export function offersStage(now = Date.now()): "none" | "claims" | "draw" | "over" {
  if (now < CHALLENGE_OVER) return "none";
  if (now < CLAIMS_CLOSE) return "claims";
  if (now < DRAW_AT + 45 * 60000) return "draw";
  return "over";
}
