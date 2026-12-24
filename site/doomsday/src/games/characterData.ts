/* "Which Doomsday character are you?": the characters, the question pool and the scoring.
   Pure data and functions (no React), so tools/character-check.mjs can run it directly.

   Scoring: every answer adds points to personality traits. Every character has a trait profile. The result is the
   character whose profile points the same way as the player's totals (cosine match, so a character with a "bigger"
   profile has no head start). To add a character: one line in WHO. To add a question: one entry in QUESTIONS.
   No film spoilers in any text here (site rule). */

export type Trait = "leader" | "brain" | "heart" | "rebel" | "joker" | "loner" | "pride" | "fighter";
export const TRAITS: Trait[] = ["leader", "brain", "heart", "rebel", "joker", "loner", "pride", "fighter"];
type Mix = Partial<Record<Trait, number>>;

export type Key =
  | "doom" | "thor" | "loki" | "cap" | "reed" | "yelena" | "namor" | "xavier" | "wolverine" | "bucky" | "sue" | "magneto" | "shang" | "guardian"
  | "torch" | "thing" | "cyclops" | "mystique" | "antman" | "sentry" | "ghost" | "usagent" | "mbaku" | "steve";

const M = "/films/mcu/faces/";
const X = "/films/x-men/faces/";
export const WHO: Record<Key, { name: string; line: string; traits: string[]; img: string; fy: number; is: Mix }> = {
  doom: { name: "Doctor Doom", line: "You don't follow the plan. You are the plan.", traits: ["Brilliant", "Unbending", "Three steps ahead"], img: M + "doctor-doom.webp", fy: 0.2, is: { brain: 3, pride: 3, leader: 2, loner: 1 } },
  thor: { name: "Thor", line: "Loud, loyal and stronger than anyone in the room.", traits: ["Big heart", "Loves a fight", "Life of the party"], img: M + "thor.webp", fy: 0.1, is: { fighter: 3, joker: 2, heart: 2, pride: 1 } },
  loki: { name: "Loki", line: "Nobody knows your next move. Sometimes not even you.", traits: ["Clever", "Charming", "Full of surprises"], img: M + "loki.webp", fy: 0.2, is: { rebel: 3, brain: 2, joker: 2, pride: 1 } },
  cap: { name: "Captain America", line: "No serum needed. You show up and do the right thing.", traits: ["Steady", "Brave", "People trust you"], img: M + "sam-wilson.webp", fy: 0.1, is: { leader: 3, heart: 3, fighter: 1 } },
  reed: { name: "Mister Fantastic", line: "There's no problem you can't think your way out of.", traits: ["Curious", "Calm", "Family first"], img: M + "reed-richards.webp", fy: 0.1, is: { brain: 4, heart: 2, leader: 1 } },
  yelena: { name: "Yelena Belova", line: "Sarcasm on the outside, loyalty on the inside.", traits: ["Sharp", "Funny", "Tougher than she looks"], img: M + "yelena-belova.webp", fy: 0.15, is: { joker: 3, fighter: 2, rebel: 1, heart: 1 } },
  namor: { name: "Namor", line: "Your people come first. Everyone else can wait.", traits: ["Proud", "Protective", "Never backs down"], img: M + "namor.webp", fy: 0.15, is: { pride: 3, leader: 2, fighter: 2, loner: 1 } },
  xavier: { name: "Professor X", line: "You see the best in people, even when they can't.", traits: ["Wise", "Patient", "Natural teacher"], img: X + "professor-x.webp", fy: 0.3, is: { heart: 3, brain: 2, leader: 2 } },
  wolverine: { name: "Wolverine", line: "You act like you don't care. You care more than anyone.", traits: ["Lone wolf", "Blunt", "Never stays down"], img: M + "wolverine.webp", fy: 0, is: { loner: 3, fighter: 3, rebel: 1 } },
  bucky: { name: "Bucky Barnes", line: "Few words, long memory, and loyal to the very end.", traits: ["Quiet", "Loyal", "Gets it done"], img: M + "bucky-barnes.webp", fy: 0.15, is: { loner: 3, heart: 2, fighter: 1 } },
  sue: { name: "Invisible Woman", line: "You hold everyone together, and nobody gets past you.", traits: ["Warm", "Protective", "Stronger than she shows"], img: M + "sue-storm.webp", fy: 0.15, is: { heart: 3, leader: 2, brain: 1, fighter: 1 } },
  magneto: { name: "Magneto", line: "You believe in your cause, and you will not bend.", traits: ["Driven", "Commanding", "Unshakeable"], img: X + "magneto.webp", fy: 0.1, is: { leader: 3, pride: 2, rebel: 2 } },
  shang: { name: "Shang-Chi", line: "Easy-going on the surface, a master underneath.", traits: ["Humble", "Skilled", "Great friend"], img: M + "shang-chi.webp", fy: 0.15, is: { fighter: 3, heart: 2, joker: 1 } },
  guardian: { name: "Red Guardian", line: "The loudest, proudest person in any room, and all heart.", traits: ["Big energy", "Proud", "Family dad"], img: M + "red-guardian.webp", fy: 0.1, is: { joker: 2, pride: 2, heart: 2, fighter: 1 } },
  torch: { name: "Human Torch", line: "You walk in and the room gets louder.", traits: ["Show-off", "Fearless", "Loyal sibling"], img: M + "johnny-storm.webp", fy: 0.15, is: { joker: 3, pride: 2, rebel: 1, fighter: 1 } },
  thing: { name: "The Thing", line: "Rock on the outside, the softest heart in the room.", traits: ["Tough", "Loyal", "Tells it straight"], img: M + "ben-grimm.webp", fy: 0.15, is: { fighter: 3, heart: 3, loner: 1 } },
  cyclops: { name: "Cyclops", line: "Someone has to lead. It has always been you.", traits: ["Disciplined", "Focused", "Team first"], img: X + "cyclops.webp", fy: 0.15, is: { leader: 4, fighter: 1, brain: 1, loner: 1 } },
  mystique: { name: "Mystique", line: "You could be anyone. You choose to be yourself.", traits: ["Independent", "Sharp", "Hard to read"], img: X + "mystique.webp", fy: 0.15, is: { rebel: 3, loner: 2, brain: 1 } },
  antman: { name: "Ant-Man", line: "Nobody expects much from you, and then you save the day.", traits: ["Funny", "Big heart", "Underdog"], img: M + "scott-lang.webp", fy: 0.15, is: { joker: 3, heart: 3, brain: 1 } },
  sentry: { name: "Sentry", line: "Quiet and gentle, and far stronger than you know.", traits: ["Gentle", "Shy", "Hidden power"], img: M + "bob.webp", fy: 0.15, is: { loner: 3, heart: 3 } },
  ghost: { name: "Ghost", line: "In, done and gone before anyone notices.", traits: ["Quiet", "Independent", "Survivor"], img: M + "ghost.webp", fy: 0.15, is: { loner: 3, rebel: 3, brain: 1 } },
  usagent: { name: "U.S. Agent", line: "You have something to prove, and you'll prove it loudly.", traits: ["Proud", "Stubborn", "All in"], img: M + "john-walker.webp", fy: 0.15, is: { pride: 3, fighter: 3, rebel: 1 } },
  mbaku: { name: "M'Baku", line: "You laugh loud, stand tall and bow to no one.", traits: ["Proud", "Strong", "Great sense of humour"], img: M + "m-baku.webp", fy: 0.15, is: { pride: 2, joker: 2, leader: 2, fighter: 2 } },
  steve: { name: "Steve Rogers", line: "You can do this all day.", traits: ["Stubborn", "Selfless", "Old-school"], img: M + "steve-rogers.webp", fy: 0.15, is: { leader: 2, fighter: 2, rebel: 2, heart: 1 } },
};

/** An answer: its text, the trait it speaks for most (2 points) and a second one (1 point). */
export type Answer = [text: string, main: Trait, also: Trait];
export interface Question { q: string; a: Answer[] }
export const QUESTIONS: Question[] = [
  { q: "The group project is due tomorrow and nobody has started. You…", a: [["Take over and give everyone a job", "leader", "pride"], ["Do the whole thing myself tonight", "loner", "brain"], ["Tell jokes until someone else panics", "joker", "rebel"], ["Bring snacks and keep everyone going", "heart", "joker"]] },
  { q: "Doom offers you a seat at his table. You…", a: [["Ask what's in it for my people", "pride", "leader"], ["Sit down. I'd have built a better table.", "brain", "pride"], ["Flip the table", "fighter", "rebel"], ["Smile, accept, and plan the double-cross", "rebel", "brain"]] },
  { q: "Your phone is at 2%. The last text goes to…", a: [["My family: \"I'm fine, don't wait up\"", "heart", "loner"], ["Nobody. I work alone.", "loner", "fighter"], ["The group chat: \"watch this\"", "joker", "pride"], ["The team, with the whole plan", "leader", "brain"]] },
  { q: "Someone new and nervous joins the team. You…", a: [["Train them properly, every single day", "leader", "heart"], ["Tease them a little, then guard them with my life", "joker", "heart"], ["Keep my distance until they prove themselves", "loner", "pride"], ["Throw them into a fight. Best way to learn.", "fighter", "rebel"]] },
  { q: "Pick your entrance.", a: [["Front door, head high, everyone looks", "pride", "leader"], ["Nobody saw me come in", "loner", "rebel"], ["Late, loud and carrying food", "joker", "heart"], ["Through the wall", "fighter", "joker"]] },
  { q: "You lost. Badly. That night you…", a: [["Study what went wrong until sunrise", "brain", "loner"], ["Train twice as hard", "fighter", "pride"], ["Check that everyone else is okay first", "heart", "leader"], ["Lost? I call that a strategic retreat.", "rebel", "joker"]] },
  { q: "A whole free day, no missions. You…", a: [["Finally finish that thing I've been building", "brain", "loner"], ["Big lunch with the whole family", "heart", "joker"], ["Disappear. Nobody needs to know where.", "loner", "rebel"], ["Find something to compete at", "fighter", "pride"]] },
  { q: "In a fight, you're the one who…", a: [["Calls the plays", "leader", "brain"], ["Hits first and hits hardest", "fighter", "pride"], ["Was never where they expected", "rebel", "loner"], ["Shields whoever can't shield themselves", "heart", "fighter"]] },
  { q: "What actually makes you angry?", a: [["Being underestimated", "pride", "fighter"], ["People who hurt the ones I love", "heart", "fighter"], ["Being told what to do", "rebel", "loner"], ["Stupid plans", "brain", "leader"]] },
  { q: "How do you say sorry?", a: [["I don't", "pride", "rebel"], ["I fix the problem and never mention it", "loner", "brain"], ["Awkwardly, with a joke", "joker", "heart"], ["Straight, face to face", "leader", "heart"]] },
  { q: "Which rule would you break?", a: [["All of them. It's more fun.", "rebel", "joker"], ["Any rule that keeps me from my family", "heart", "rebel"], ["None. I write the rules.", "leader", "pride"], ["The laws of physics", "brain", "rebel"]] },
  { q: "People always get this wrong about you:", a: [["They think I'm cold. I'm just quiet.", "loner", "heart"], ["They think I'm joking. I'm usually not.", "joker", "brain"], ["They think I'm arrogant. I'm just right.", "pride", "brain"], ["They think I'm reckless. I'm committed.", "fighter", "rebel"]] },
  { q: "What does winning look like?", a: [["Everyone gets home safe", "heart", "leader"], ["They finally admit I was right", "pride", "brain"], ["A good fight and a better story", "fighter", "joker"], ["Being left in peace", "loner", "heart"]] },
  { q: "You find a strange glowing object. You…", a: [["Take it apart to see how it works", "brain", "rebel"], ["Poke it", "joker", "fighter"], ["Lock it away where nobody can misuse it", "leader", "loner"], ["Keep it. Could be useful later.", "rebel", "pride"]] },
  { q: "The team is arguing again. You…", a: [["End it with one sentence", "leader", "pride"], ["Lighten the mood", "joker", "heart"], ["Leave the room", "loner", "rebel"], ["Let them shout, then show them the answer", "brain", "leader"]] },
  { q: "Your friends would describe you as…", a: [["The one with the plan", "brain", "leader"], ["The one who's always there", "heart", "loner"], ["The one who starts the trouble", "rebel", "joker"], ["The one you want next to you in a fight", "fighter", "heart"]] },
];
export const ASKED = 9;

function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/** The questions for one play: ASKED of the pool, in random order, answers shuffled too. */
export function pickQuestions(rand: () => number = Math.random): Question[] {
  return shuffle(QUESTIONS, rand).slice(0, ASKED).map((x) => ({ q: x.q, a: shuffle(x.a, rand) }));
}
/** Adds one answer to the running trait totals. */
export function addAnswer(tally: Mix, [, main, also]: Answer): Mix {
  return { ...tally, [main]: (tally[main] ?? 0) + 2, [also]: (tally[also] ?? 0) + 1 };
}
/** How closely a character's profile matches the totals (1 = same direction). */
export function match(tally: Mix, key: Key): number {
  const is = WHO[key].is;
  // both sides are measured from their own average, so a profile spread over many traits is not favoured by mixed answers
  const mean = (m: Mix) => TRAITS.reduce((n, t) => n + (m[t] ?? 0), 0) / TRAITS.length;
  const [mx, my] = [mean(tally), mean(is)];
  let dot = 0, a = 0, b = 0;
  for (const t of TRAITS) {
    const [x, y] = [(tally[t] ?? 0) - mx, (is[t] ?? 0) - my];
    dot += x * y;
    a += x * x;
    b += y * y;
  }
  return a && b ? dot / Math.sqrt(a * b) : 0;
}
/** The winner of a finished quiz; equal matches are settled by chance, not by list order. */
export function pickResult(tally: Mix, rand: () => number = Math.random): Key {
  const keys = Object.keys(WHO) as Key[];
  const scores = keys.map((k) => match(tally, k));
  const top = Math.max(...scores);
  const best = keys.filter((_, i) => scores[i] > top - 1e-9);
  return best[Math.floor(rand() * best.length)];
}
