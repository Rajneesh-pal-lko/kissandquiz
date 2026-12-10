// Minimal Telegram Bot API client (plain fetch, no library). Server-only.
// Docs: https://core.telegram.org/bots/api
import "server-only";

export class TelegramError extends Error {
  constructor(
    public method: string,
    public code: number,
    public description: string,
  ) {
    super(`telegram ${method} ${code}: ${description}`);
  }
}

export function tgConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_WEBHOOK_SECRET);
}

export async function tg<T = unknown>(method: string, body: Record<string, unknown> = {}): Promise<T> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new TelegramError(method, 0, "TELEGRAM_BOT_TOKEN missing");
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: T; error_code?: number; description?: string };
  if (!data.ok) throw new TelegramError(method, data.error_code ?? res.status, data.description ?? "unknown error");
  return data.result as T;
}

let cachedUsername: string | undefined;
/** The bot's @username (without @), for t.me invite links. */
export async function botUsername(): Promise<string> {
  if (process.env.TELEGRAM_BOT_USERNAME) return process.env.TELEGRAM_BOT_USERNAME.replace(/^@/, "");
  if (!cachedUsername) cachedUsername = (await tg<{ username: string }>("getMe")).username;
  return cachedUsername;
}

/** True when Telegram says the user blocked the bot or never started it. */
export function unreachable(err: unknown): boolean {
  return err instanceof TelegramError && (err.code === 403 || /chat not found/i.test(err.description));
}
