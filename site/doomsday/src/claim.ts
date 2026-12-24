import { LINKS } from "./data";
import { getStore, setStore } from "./store";
import { playHistory, sealXp } from "./xp";

/* The Timekeeper claim code. It is worked out from the name, a per-device ID and the play history, so a code only matches
   the name it was made for, two people with the same name get different codes, and the owner can see how the XP was earned.
   tools/claim-check.html holds the same sum, for checking the claims that come in. Keep the two in step. */
const SALT = "sacred-timeline-616";
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I, so codes are easy to read out

export const cleanName = (name: string) => name.toUpperCase().replace(/[^A-Z0-9]/g, "");
/** A short random ID made once per device, so two people with the same name still get different codes. */
function deviceId() {
  let id = getStore<string>("device", "");
  if (!/^[A-Z2-9]{4}$/.test(id)) {
    id = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * 32)]).join("");
    setStore("device", id);
  }
  return id;
}
const enc = (value: number, len: number) => {
  let v = Math.max(0, Math.min(32 ** len - 1, Math.round(value)));
  let out = "";
  for (let i = 0; i < len; i++) {
    out = LETTERS[v % 32] + out;
    v = Math.floor(v / 32);
  }
  return out;
};
/** The play history as 7 letters: games that earned XP (2), days played (1), XP in hundreds (2), XP from before the history in hundreds (2). */
export function claimStats() {
  const h = playHistory();
  return enc(h.n, 2) + enc(h.d, 1) + enc(Math.floor(getStore<number>("xp", 0) / 100), 2) + enc(Math.ceil(h.gx / 100), 2);
}
/** TK-<name>-<device ID>-<history>-<check letters>. The check letters only fit this name with this ID and this history. */
export function claimCode(name: string, id = deviceId(), stats = claimStats()) {
  const n = cleanName(name);
  let h = 2166136261;
  for (const c of `${SALT}:${n}:${id}:${stats}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  let tail = "";
  for (let i = 0; i < 5; i++) {
    tail += LETTERS[h % 32];
    h = Math.floor(h / 32);
  }
  return `TK-${n.slice(0, 8)}-${id}-${stats}-${tail}`;
}
/** True only when the form accepts answers without a Google sign-in (set "direct" in links.json after testing with tools/claim-send-check.mjs). */
export const claimOpen = () => !!(LINKS.claim?.direct && LINKS.claim.form && LINKS.claim.handleField);
/** The Google Form itself, with the name and code already filled in. Used while the form needs a sign-in. */
export function claimUrl(name: string, code = claimCode(name)) {
  const c = LINKS.claim;
  if (!c?.form) return "";
  const u = new URL(c.form);
  u.searchParams.set(c.nameField, name.trim());
  u.searchParams.set(c.codeField, code);
  return u.toString();
}
/**
 * Sends the claim straight into the Google Form's answer sheet. The visitor only types their Instagram handle here;
 * the name and code are filled in by the page, so the code cannot be edited on the way.
 * Google does not let the page read its reply, so "sent" means the request left without an error.
 */
export async function sendClaim(name: string, handle: string) {
  const c = LINKS.claim!;
  const body = new URLSearchParams({ [c.nameField]: name.trim(), [c.handleField!]: handle.trim(), [c.codeField]: claimCode(name) });
  await fetch(c.form.replace(/\/viewform.*$/, "/formResponse"), { method: "POST", mode: "no-cors", body });
  setStore("claimed", { code: claimCode(name), handle: handle.trim() });
}
export const claimSent = () => getStore<{ code: string; handle: string } | null>("claimed", null);

/**
 * Owner's test switch. Opening the site with ?preview=tk-7Q4M makes this browser a Timekeeper so the claim box can be seen;
 * ?preview=off puts it back to zero. A test browser gets the device ID "TEST", and the checker marks such codes
 * as test codes, so this link cannot be used to enter the draw.
 */
export function testMode() {
  const q = new URLSearchParams(location.search);
  const v = q.get("preview");
  if (v !== "tk-7Q4M" && v !== "off") return;
  if (v === "off") {
    setStore("xp", 0);
    setStore("device", "");
    setStore("claimed", null);
    setStore("claimName", "");
    setStore("claimCode", "");
    setStore("played", 0);
    setStore("hist", { n: 0, d: 0, last: "", gx: 0 });
  } else {
    setStore("xp", 26000);
    setStore("device", "TEST");
  }
  sealXp();
  q.delete("preview");
  history.replaceState(null, "", location.pathname + (q.size ? `?${q}` : ""));
}
