// Earn a Kiss (chat bot) rules. Pure functions and constants, no database.
// How it works: docs/EARN_A_KISS_BOT.md. Kisses follow docs/KISS_WALLET_RULES.md.

/** Moods the asker picks before getting 5 suggested questions. */
export const MOODS = [
  { key: "fun", label: "😂 Fun", hint: "funny, light and silly" },
  { key: "romantic", label: "💕 Romantic", hint: "sweet and romantic" },
  { key: "flirty", label: "😏 Flirty", hint: "playful and teasing, but never sexual or explicit" },
  { key: "deep", label: "🤔 Deep", hint: "thoughtful: dreams, fears, values, memories" },
  { key: "desi", label: "🪔 Desi", hint: "Indian life: food, Bollywood, family, festivals, cricket" },
] as const;
export type MoodKey = (typeof MOODS)[number]["key"];

export function moodOf(raw: unknown): (typeof MOODS)[number] | null {
  return MOODS.find((m) => m.key === raw) ?? null;
}

/** Each question is played for exactly 1 kiss (Raj's decision, 2026-12-11). */
export const KISS_PER_QUESTION = 1;
export const QUESTION_MAX = 120;
export const OPTION_MAX = 40;
export const OPTIONS_MIN = 2;
export const OPTIONS_MAX = 4;
/** Unanswered questions one person can have waiting at once. */
export const OPEN_MAX = 5;
/** A question can be answered for this many days. */
export const ANSWER_DAYS = 7;
/**
 * Live AI suggestion requests per person per 2-hour window (cost cap; rate counters are
 * kept 2 hours). After that the built-in bank is used, so the bot never stops working.
 */
export const AI_PER_WINDOW = 10;
export const AI_WINDOW_MINUTES = 120;
/** Messages a person can send the bot per minute before it stops replying (spam guard). */
export const USER_PER_MINUTE = 30;
/** Invite codes = couple IDs: 8 chars [A-Za-z0-9]. */
export const INVITE_RE = /^[A-Za-z0-9]{8}$/;
/** Question IDs: 10 chars [A-Za-z0-9]. */
export const QUESTION_ID_RE = /^[A-Za-z0-9]{10}$/;

/** Strip control characters, squeeze spaces, trim, cut to `max` characters (not bytes). */
export function cleanText(raw: unknown, max: number): string | null {
  if (typeof raw !== "string") return null;
  const t = raw
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .normalize("NFC");
  const cut = Array.from(t).slice(0, max).join("").trim();
  return cut.length > 0 ? cut : null;
}

/** "Chai\nCoffee\nCold drink" (or one line split by commas) → 2–4 unique options, or null. */
export function parseOptions(raw: unknown): string[] | null {
  if (typeof raw !== "string") return null;
  const parts = raw.includes("\n") ? raw.split("\n") : raw.split(",");
  const out: string[] = [];
  for (const p of parts) {
    const o = cleanText(p.replace(/^\s*(?:[-•*]|\d+[.)]|[a-dA-D][.)])\s*/, ""), OPTION_MAX);
    if (o && !out.some((x) => x.toLocaleLowerCase() === o.toLocaleLowerCase())) out.push(o);
  }
  return out.length >= OPTIONS_MIN && out.length <= OPTIONS_MAX ? out : null;
}

/** Validate one suggested question (from the AI or the bank). */
export function cleanSuggestion(raw: unknown): { q: string; options: string[] } | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { q?: unknown; options?: unknown };
  const q = cleanText(r.q, QUESTION_MAX);
  if (!q || !Array.isArray(r.options)) return null;
  const options: string[] = [];
  for (const o of r.options) {
    const c = cleanText(o, OPTION_MAX);
    if (c && !options.some((x) => x.toLocaleLowerCase() === c.toLocaleLowerCase())) options.push(c);
  }
  return options.length >= OPTIONS_MIN ? { q, options: options.slice(0, OPTIONS_MAX) } : null;
}

/** Who earns the kiss: right answer → the one who answered; wrong → the one who asked. */
export function winnerOf(correct: number, answer: number): "answerer" | "asker" {
  return correct === answer ? "answerer" : "asker";
}

export function kissWord(n: number): string {
  return `${n} ${n === 1 ? "kiss" : "kisses"}`;
}

/** Text for HTML messages (Telegram parse_mode=HTML). */
export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
