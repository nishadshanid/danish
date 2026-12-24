import { useEffect, useMemo, useState } from "react";
import { pick } from "../data";
import { buzz, type GameProps } from "./Stage";

// five-letter Marvel names; any five letters are accepted as a guess
const NAMES = "LOGAN STORM ROGUE PEGGY BUCKY STEVE GROOT WANDA SHURI NAMOR OKOYE PETER BRUCE CLINT SCOTT CAROL GHOST MBAKU FRIGG YONDU CASEY SERSI THENA DRUIG KINGO MORDO NAKIA BLADE LAURA KITTY BEAST ANGEL HAPPY STARK QUILL MARIA JANET WENWU SUSAN CABLE RAVEN BOBBY PIOTR FLINT KAREN HOGAN BETTY DARCY HYDRA TALOS DUGAN COSMO RONAN ARNIM JIMMY AGNES BILLY TOMMY VANKO FRANK KLAUE".split(" ");
const ROWS = 6;
const KEYS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
type Mark = "hit" | "near" | "miss";

function check(guess: string, answer: string): Mark[] {
  const marks: Mark[] = Array(5).fill("miss");
  const rest: string[] = [];
  for (let i = 0; i < 5; i++) {
    if (guess[i] === answer[i]) marks[i] = "hit";
    else rest.push(answer[i]);
  }
  for (let i = 0; i < 5; i++) {
    const k = rest.indexOf(guess[i]);
    if (marks[i] !== "hit" && k >= 0) {
      marks[i] = "near";
      rest.splice(k, 1);
    }
  }
  return marks;
}

/** Codename: work out the five-letter Marvel name in six tries. */
export function Word({ onDone }: GameProps) {
  const answer = useMemo(() => NAMES[pick(NAMES.length)], []);
  const [rows, setRows] = useState<string[]>([]);
  const [cur, setCur] = useState("");
  const [end, setEnd] = useState<null | boolean>(null);

  const press = (k: string) => {
    if (end != null) return;
    if (k === "DEL") return setCur((c) => c.slice(0, -1));
    if (k === "GO") {
      if (cur.length < 5) return buzz(false);
      const all = [...rows, cur];
      setRows(all);
      setCur("");
      const won = cur === answer;
      buzz(won);
      if (won || all.length === ROWS) setEnd(won);
      return;
    }
    if (cur.length < 5) setCur((c) => c + k);
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "Enter") press("GO");
      else if (e.key === "Backspace") press("DEL");
      else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toUpperCase());
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  });

  const keyMark: Record<string, Mark> = {};
  rows.forEach((r) => check(r, answer).forEach((m, i) => {
    if (m === "hit" || (m === "near" && keyMark[r[i]] !== "hit") || !keyMark[r[i]]) keyMark[r[i]] = m;
  }));
  const tries = rows.length;

  return (
    <>
      <p className="g-intro center">A five-letter Marvel name. Green: right letter, right place. Yellow: right letter, wrong place.</p>
      <div className="word">
        {Array.from({ length: ROWS }, (_, r) => {
          const text = rows[r] ?? (r === tries ? cur : "");
          const marks = rows[r] ? check(rows[r], answer) : [];
          return (
            <div key={r} className="word-row">
              {Array.from({ length: 5 }, (_, i) => (
                <span key={i} className={`cell ${marks[i] ?? ""} ${text[i] ? "full" : ""}`} style={{ animationDelay: `${i * 0.08}s` }}>{text[i] ?? ""}</span>
              ))}
            </div>
          );
        })}
      </div>
      {end == null ? (
        <div className="kb">
          {KEYS.map((row, r) => (
            <div key={row} className="kb-row">
              {r === 2 && <button className="key wide" onClick={() => press("GO")}>Enter</button>}
              {row.split("").map((k) => (
                <button key={k} className={`key ${keyMark[k] ?? ""}`} onClick={() => press(k)}>{k}</button>
              ))}
              {r === 2 && <button className="key wide" onClick={() => press("DEL")} aria-label="Delete">⌫</button>}
            </div>
          ))}
        </div>
      ) : (
        <div className="g-foot">
          <p className="why center">{end ? `Got it in ${tries}.` : `It was ${answer}.`}</p>
          <button className="btn primary block" style={{ marginTop: 12 }} autoFocus onClick={() => onDone({ points: end ? (ROWS + 1 - tries) * 150 : 0, right: end ? 1 : 0, total: 1, grade: end ? (ROWS + 1 - tries) / 5 : 0, line: end ? `Solved in ${tries} of ${ROWS} tries` : "Not this time" })}>
            See my score
          </button>
        </div>
      )}
    </>
  );
}
