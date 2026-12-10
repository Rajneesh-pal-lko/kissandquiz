// Evening question idea for every paired Earn a Kiss user (Vercel Cron, see vercel.json).
// Vercel sends "Authorization: Bearer <CRON_SECRET>" when CRON_SECRET is set.
import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { siteOrigin } from "@/lib/auth";
import { sendDailyIdeas } from "@/lib/eak/bot";
import { storeAvailable } from "@/lib/store";
import { tgConfigured } from "@/lib/tg/api";
import { telegramMessenger } from "@/lib/tg/adapter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(req: Request): boolean {
  const want = process.env.CRON_SECRET ? `Bearer ${process.env.CRON_SECRET}` : "";
  const got = req.headers.get("authorization") ?? "";
  const a = Buffer.from(want);
  const b = Buffer.from(got);
  return want.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  if (!authorized(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!tgConfigured() || !storeAvailable()) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  try {
    const r = await sendDailyIdeas(telegramMessenger(siteOrigin(req)));
    return NextResponse.json({ ok: true, ...r });
  } catch (err) {
    console.error("daily kiss cron failed", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
