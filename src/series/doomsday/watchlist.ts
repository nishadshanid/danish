/* Marvel's official list of 15 titles to watch before Avengers: Doomsday (as given by the user, 2026-11-17).
   The series recaps these. Posters: public/doomsday/intro/list-NN.jpg (sources in docs/sources-doomsday-intro.md). */
export const WATCHLIST = [
  { n: 1, title: "X-Men", year: 2000 },
  { n: 2, title: "X2: X-Men United", year: 2003 },
  { n: 3, title: "Captain America: The First Avenger", year: 2011 },
  { n: 4, title: "The Avengers", year: 2012 },
  { n: 5, title: "Avengers: Infinity War", year: 2018 },
  { n: 6, title: "Avengers: Endgame", year: 2019 },
  { n: 7, title: "Loki – Seasons 1 & 2", year: 2021 },
  { n: 8, title: "Shang-Chi and the Legend of the Ten Rings", year: 2021 },
  { n: 9, title: "Spider-Man: No Way Home", year: 2021 },
  { n: 10, title: "Black Panther: Wakanda Forever", year: 2022 },
  { n: 11, title: "Captain America: Brave New World", year: 2025 },
  { n: 12, title: "Deadpool & Wolverine", year: 2024 },
  { n: 13, title: "Doctor Strange in the Multiverse of Madness", year: 2022 },
  { n: 14, title: "Thunderbolts*", year: 2025 },
  { n: 15, title: "The Fantastic Four: First Steps", year: 2025 },
].map((w) => ({ ...w, poster: `doomsday/intro/list-${String(w.n).padStart(2, "0")}.jpg` }));
