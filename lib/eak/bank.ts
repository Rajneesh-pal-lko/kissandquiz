// Built-in question ideas for Earn a Kiss. Used when the AI is off, slow, over its daily
// limit, or returns something unusable, and for the free daily nudge (no AI cost).
// Reuses the couple quiz bank (questions are already about the asker, in first person).
import { QUESTIONS, type Category } from "@/lib/questions";
import type { MoodKey } from "./rules";

export type Idea = { q: string; options: string[] };

const CATEGORIES: Record<Exclude<MoodKey, "flirty">, Category[]> = {
  fun: ["funny", "habits"],
  romantic: ["love", "future"],
  deep: ["personality", "past", "future"],
  desi: ["favourites", "habits"],
};

// Flirty = playful, never sexual or explicit (decision: "spicy, not explicit"; 18+ area is separate).
const FLIRTY: Idea[] = [
  { q: "What did I notice first about you?", options: ["Your smile", "Your eyes", "Your voice", "Your style"] },
  { q: "Which of your looks makes me melt?", options: ["Ethnic wear", "Casual tee", "Fresh out of the shower", "Sleepy morning face"] },
  { q: "Where would I steal a kiss if nobody was watching?", options: ["In the lift", "At a family function", "In the car", "In the movie hall"] },
  { q: "What's my favourite way to tease you?", options: ["Ignore you on purpose", "Silly nicknames", "Steal your food", "Flirty texts"] },
  { q: "Which compliment from you makes me blush most?", options: ["You look hot", "You're so smart", "I missed you", "You smell good"] },
  { q: "What would I want on a lazy date night?", options: ["Cuddles + movie", "Late-night drive", "Cook together", "Talk till 3 am"] },
  { q: "How do I want to be greeted when we meet?", options: ["Tight hug", "Forehead kiss", "Lift me up", "A cheeky wink"] },
  { q: "Which song would I dedicate to you?", options: ["A Bollywood romantic", "An old classic", "A Punjabi banger", "An English love song"] },
  { q: "What's my secret move to win an argument with you?", options: ["Puppy eyes", "Sudden hug", "Make you laugh", "Go silent"] },
  { q: "What do I want more of from you?", options: ["Surprise kisses", "Good-morning texts", "Holding hands", "Voice notes"] },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function ideasFor(mood: MoodKey): Idea[] {
  if (mood === "flirty") return FLIRTY;
  const cats = CATEGORIES[mood];
  return QUESTIONS.filter((q) => !q.retired && cats.includes(q.category)).map((q) => ({ q: q.ask, options: q.options }));
}

/** `n` random ideas for a mood, never repeating `avoid` (question texts). */
export function pickIdeas(mood: MoodKey, n: number, avoid: string[] = []): Idea[] {
  const pool = ideasFor(mood).filter((i) => !avoid.includes(i.q));
  return shuffle(pool.length >= n ? pool : ideasFor(mood)).slice(0, n);
}

/** One idea for the daily nudge: same for everyone on the same day (Wordle-style). */
export function ideaOfTheDay(date: Date): Idea {
  const all = [...ideasFor("romantic"), ...ideasFor("fun"), ...FLIRTY, ...ideasFor("desi")];
  const day = Math.floor(date.getTime() / 86_400_000);
  return all[day % all.length];
}
