// One-time setup for the Earn a Kiss Telegram bot: points Telegram's webhook at this
// deployment and sets the command menu. Open once after deploying:
//   https://<your-site>/api/telegram/setup/?key=<TELEGRAM_WEBHOOK_SECRET>
// See docs/EARN_A_KISS_BOT.md.
import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { siteOrigin } from "@/lib/auth";
import { tg, tgConfigured } from "@/lib/tg/api";
import { COMMANDS } from "@/lib/tg/adapter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function keyOk(key: string | null): boolean {
  const want = process.env.TELEGRAM_WEBHOOK_SECRET ?? "";
  const a = Buffer.from(want);
  const b = Buffer.from(key ?? "");
  return want.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  if (!tgConfigured()) {
    return NextResponse.json({ error: "Set TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET in Vercel first." }, { status: 503 });
  }
  if (!keyOk(new URL(req.url).searchParams.get("key"))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  // Use this deployment's own address, so a preview's bot talks to the preview.
  const own = new URL(req.url).origin;
  const url = new URL(`${own}/api/telegram/webhook/`);
  // Vercel Deployment Protection blocks Telegram on previews unless the bypass secret is in the URL.
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  if (bypass) url.searchParams.set("x-vercel-protection-bypass", bypass);
  try {
    await tg("setWebhook", {
      url: url.toString(),
      secret_token: process.env.TELEGRAM_WEBHOOK_SECRET,
      allowed_updates: ["message", "callback_query"],
      drop_pending_updates: true,
    });
    await tg("setMyCommands", { commands: COMMANDS });
    await tg("setMyDescription", {
      description:
        "Earn a Kiss 😘 Ask your partner a question about you. Right answer, they earn a kiss from you; wrong, you earn one from them. Pay when you meet. By KissAndQuiz.",
    });
    const me = await tg<{ username: string }>("getMe");
    const info = await tg<{ url: string; pending_update_count: number; last_error_message?: string }>("getWebhookInfo");
    return NextResponse.json({
      ok: true,
      bot: `@${me.username}`,
      webhook: info.url.replace(/x-vercel-protection-bypass=[^&]+/, "x-vercel-protection-bypass=***"),
      walletLinksUse: siteOrigin(req),
      protectionBypass: Boolean(bypass),
      lastError: info.last_error_message ?? null,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
