// Live AI question ideas for Earn a Kiss (Anthropic Messages API, plain fetch, no SDK).
// Only the two first names and the mood are sent; never answers or chat history.
// Falls back to the built-in bank when there is no key, the call fails or is slow, or the
// output doesn't pass validation. Server-only.
import "server-only";
import { pickIdeas, type Idea } from "./bank";
import { cleanSuggestion, moodOf, type MoodKey } from "./rules";

const API = "https://api.anthropic.com/v1/messages";
const TIMEOUT_MS = 9000;
/** Cheapest current model by default; change with EAK_AI_MODEL without a code change. */
const MODEL = () => process.env.EAK_AI_MODEL || "claude-haiku-5-5";

export function aiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

const SYSTEM = `You write questions for "Earn a Kiss", a playful game for adult couples (both 18+) in India.
One partner (the asker) asks the other a multiple-choice question ABOUT THE ASKER. The asker knows the right answer; the partner guesses.
Rules:
- Every question is about the asker, written in first person ("What's my...", "Where would I...").
- Simple English; a little Hinglish is fine. Warm, playful, never mean.
- Question: max 90 characters. Exactly 4 options, each max 28 characters, all plausible, no "all of the above".
- Never sexual, explicit or crude, even for the flirty mood. Nothing about exes, body weight or looks shaming, religion, caste, politics, money problems, health, or anyone under 18.
- Make the 5 questions different from each other and not generic; surprise them a little.
Reply with ONLY a JSON array, no other text: [{"q":"...","options":["...","...","...","..."]}]`;

function userPrompt(mood: MoodKey, asker: string, partner: string): string {
  const m = moodOf(mood)!;
  // Names are user text: pass them as data, cut short.
  return `Asker's first name: ${JSON.stringify(asker.slice(0, 24))}. Partner's first name: ${JSON.stringify(partner.slice(0, 24))}.
Mood: ${m.key} (${m.hint}). Seed: ${Math.random().toString(36).slice(2, 8)}.
Write 5 questions.`;
}

function parseIdeas(text: string): Idea[] {
  const start = text.indexOf("[");
  const end = text.lastIndexOf("]");
  if (start < 0 || end <= start) return [];
  try {
    const arr = JSON.parse(text.slice(start, end + 1));
    if (!Array.isArray(arr)) return [];
    return arr.map(cleanSuggestion).filter((x): x is Idea => !!x);
  } catch {
    return [];
  }
}

/** 5 ideas. `source` says whether the AI made them (for logs/tests). Never throws. */
export async function suggestIdeas(args: {
  mood: MoodKey;
  asker: string;
  partner: string;
  allowAi: boolean;
}): Promise<{ ideas: Idea[]; source: "ai" | "bank" }> {
  const fallback = () => ({ ideas: pickIdeas(args.mood, 5), source: "bank" as const });
  if (!args.allowAi || !aiConfigured()) return fallback();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(API, {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY as string,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL(),
        max_tokens: 900,
        system: SYSTEM,
        messages: [{ role: "user", content: userPrompt(args.mood, args.asker, args.partner) }],
      }),
    });
    if (!res.ok) {
      console.error("eak ai http", res.status, (await res.text()).slice(0, 300));
      return fallback();
    }
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    const text = (data.content ?? []).map((c) => (c.type === "text" ? c.text ?? "" : "")).join("");
    const ideas = parseIdeas(text);
    if (ideas.length < 3) return fallback();
    // Top up from the bank if the AI gave fewer than 5 usable ones.
    const extra = ideas.length < 5 ? pickIdeas(args.mood, 5 - ideas.length, ideas.map((i) => i.q)) : [];
    return { ideas: [...ideas, ...extra].slice(0, 5), source: "ai" };
  } catch (err) {
    console.error("eak ai failed", (err as Error).name);
    return fallback();
  } finally {
    clearTimeout(timer);
  }
}
