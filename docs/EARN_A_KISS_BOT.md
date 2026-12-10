# Earn a Kiss — Telegram bot (v1, 2026-12-11)

**One line:** a couple pairs up in a Telegram bot. One asks a question about themselves (picked from 5 AI ideas for
their mood, or written by hand), with options and the right answer. The partner taps an answer.
**Right → the partner earns 1 kiss from the asker. Wrong → the asker earns 1 kiss from the partner.**
Kisses go into the Kiss Wallet (`docs/KISS_WALLET_RULES.md`); the full history is on the website.

Decisions (Raj, 2026-12-11): Telegram first (WhatsApp later, same core), live AI suggestions now, always 1 kiss,
build the bot together with the Kiss Wallet (domain later).

## Flow

1. **Start:** open the bot (Instagram ad/post → `t.me/<bot>`) → Start → name (or "Use <Telegram first name>") →
   "we're both 18+" (No = nothing kept) → a Kiss Wallet is made → invite link `t.me/<bot>?start=j_<code>` with
   "Send on WhatsApp" / "Send on Telegram" buttons.
2. **Pair:** partner opens the link → Start → name → 18+ → paired. Both get "💞 You're paired".
3. **Ask:** 💋 Ask a question → mood (😂 Fun, 💕 Romantic, 😏 Flirty, 🤔 Deep, 🪔 Desi, or ✍️ Write my own) →
   5 ideas (AI; 🔄 New ideas) → pick one → tap the right answer → confirm → 💌 Send.
   Write my own: type the question (5–120 chars) → 2–4 options, one per line (max 40 chars each).
4. **Answer:** partner gets the question with one button per option. One tap, once. Both get the verdict and the
   current khata ("Raj owes you 4 · you owe Raj 2"), plus "Your turn: ask …".
5. **Every evening (8 pm IST):** one question idea of the day (same for everyone, from the built-in bank, no AI cost)
   with "💋 Ask this" / "🎲 More ideas". `/stop` turns it off, `/daily` on.
6. **Menu:** 💋 Ask a question · 👛 My kisses · 🌐 My page (private `/wallet/#id.token` link: all kisses, history,
   mark received / forgive / gift) · ❓ Help. Commands: `/ask /kisses /page /invite /daily /stop /unpair /delete`.

## Rules

| Rule | Value | Where |
| --- | --- | --- |
| Kisses per question | 1 | `lib/eak/rules.ts` `KISS_PER_QUESTION` |
| Wallet daily cap / khata max | 15 per day per partner / 99 (shared with games) | `lib/wallet/rules.ts` |
| Open (unanswered) questions per asker | 5 | `OPEN_MAX` |
| Answer window | 7 days | `ANSWER_DAYS` |
| Live AI calls per person | 10 per 2 hours, then built-in ideas | `AI_PER_WINDOW` |
| Messages per person per minute | 30 (spam guard) | `USER_PER_MINUTE` |
| Only 18+ | asked once; "No" deletes the profile | `lib/eak/bot.ts` |
| Flirty mood | playful, never sexual or explicit (AI prompt + bank) | `lib/eak/ai.ts`, `lib/eak/bank.ts` |

Each answer is settled once (history line ID `eak:<questionId>:0`), worked out on the server.

## Code

| Path | Purpose |
| --- | --- |
| `lib/eak/bot.ts` | Conversation logic against a small `Messenger` interface (Telegram now, WhatsApp later); `sendDailyIdeas` |
| `lib/eak/rules.ts` | Moods, limits, text/option cleaning, who wins |
| `lib/eak/ai.ts` | Live ideas via Anthropic Messages API (plain fetch). Sends only both first names + mood. 9 s timeout, JSON validated, falls back to the bank |
| `lib/eak/bank.ts` | Built-in ideas (couple-quiz bank by category + 10 flirty ones); idea of the day |
| `lib/tg/api.ts`, `lib/tg/adapter.ts` | Telegram Bot API client; update → event; buttons; command list |
| `app/api/telegram/webhook/` | Webhook (checks `X-Telegram-Bot-Api-Secret-Token`, handles each `update_id` once, always 200) |
| `app/api/telegram/setup/` | One-time setup: setWebhook, commands, description (`?key=<TELEGRAM_WEBHOOK_SECRET>`) |
| `app/api/cron/daily-kiss/` + `vercel.json` | Daily idea at 14:30 UTC = 8 pm IST (needs `CRON_SECRET`) |
| `lib/store.ts` | Collections `botUsers` (`_id` = `tg:<id>`), `couples` (`_id` = invite code), `kissQuestions`; 180-day TTL |

## Setup (Raj)

1. In Telegram, open **@BotFather** → `/newbot` → name "KissAndQuiz – Earn a Kiss", username e.g. `KissAndQuizBot`
   (must end in "bot"). Copy the token. **Don't paste it in chat**; put it straight into Vercel.
2. Vercel → Project → Settings → Environment Variables (Production, and Preview if you test there):

   | Name | Value |
   | --- | --- |
   | `TELEGRAM_BOT_TOKEN` | the token from BotFather |
   | `TELEGRAM_WEBHOOK_SECRET` | any random 32+ characters, only `A–Z a–z 0–9 _ -` |
   | `TELEGRAM_BOT_USERNAME` | e.g. `KissAndQuizBot` (optional; saves one call) |
   | `ANTHROPIC_API_KEY` | from console.anthropic.com (set a monthly spend limit there). Without it the bot uses built-in ideas |
   | `EAK_AI_MODEL` | optional; default `claude-haiku-5-5` |
   | `CRON_SECRET` | any random 32+ characters (Vercel sends it to the daily job) |
   | `MONGODB_URI` | already set |

3. Redeploy, then open once: `https://<deployment>/api/telegram/setup/?key=<TELEGRAM_WEBHOOK_SECRET>`.
   It should answer `{"ok":true,"bot":"@KissAndQuizBot",…}`.
   - The webhook points at the deployment you opened it on. One bot = one webhook: for testing, make a second test bot
     for the preview, or test on production.
   - Previews with Vercel Deployment Protection block Telegram. Turn on **Protection Bypass for Automation**; if the
     setup answer shows `"protectionBypass": false`, test on production instead.
4. Test with two Telegram accounts (two phones): start → invite → partner joins → ask → answer → 👛 My kisses →
   🌐 My page opens the wallet on the website.
5. The daily idea runs from `vercel.json`. On the free Vercel plan a cron runs at most once a day and may fire any time
   within that hour.

## WhatsApp later (cost note)

The core (`lib/eak/bot.ts`) doesn't change; only a WhatsApp adapter is added. But on WhatsApp Business API a message
the bot starts (the question to the partner, the daily idea) needs a paid template when the person hasn't written
in the last 24 hours (India marketing ≈ ₹0.86 per message, Jan 2026), and replies inside the 24-hour window are
billable since 1 Oct 2026. Estimate before switching.

## Not done yet / later

- Merge with a website wallet made in the browser (a bot wallet and a browser wallet are separate for now).
- "Got kisses" / forgive / gift inside the bot (they're on the website page now).
- WhatsApp adapter. Bigger daily sends (the cron sends up to 500 per run, ~25 per second).
