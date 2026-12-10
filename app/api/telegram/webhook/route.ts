// Telegram webhook for the Earn a Kiss bot (docs/EARN_A_KISS_BOT.md).
// Telegram calls this for every message/button tap. Checked with the secret token header
// that we set in /api/telegram/setup. Always answers 200 so Telegram doesn't retry forever.
import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { siteOrigin } from "@/lib/auth";
import { handleEvent } from "@/lib/eak/bot";
import { store, storeAvailable } from "@/lib/store";
import { tgConfigured } from "@/lib/tg/api";
import { telegramMessenger, toEvent, type TgUpdate } from "@/lib/tg/adapter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

function secretOk(req: Request): boolean {
  const want = process.env.TELEGRAM_WEBHOOK_SECRET ?? "";
  const got = req.headers.get("x-telegram-bot-api-secret-token") ?? "";
  const a = Buffer.from(want);
  const b = Buffer.from(got);
  return want.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  if (!tgConfigured() || !storeAvailable()) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  if (!secretOk(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  let update: TgUpdate;
  try {
    update = (await req.json()) as TgUpdate;
  } catch {
    return NextResponse.json({ ok: true });
  }
  try {
    // Telegram may resend an update if we were slow: handle each update_id once.
    if (typeof update.update_id === "number" && (await store().hitRate(`tgupd:${update.update_id}`)) > 1) {
      return NextResponse.json({ ok: true });
    }
    const ev = toEvent(update);
    if (ev) await handleEvent(ev, telegramMessenger(siteOrigin(req)));
  } catch (err) {
    console.error("telegram update failed", err);
  }
  return NextResponse.json({ ok: true });
}
