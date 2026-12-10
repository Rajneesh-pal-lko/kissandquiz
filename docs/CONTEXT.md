# KissAndQuiz — Project Context

Living document. Update it at the end of every working session (see "Progress log").
Last updated: 2026-12-11 (session 20)

---

## 1. What we're building
**KissAndQuiz** (kissandquiz.com): a website of free, AI-powered couple games that partners play by sharing a link. No app, no login. India-first, but global in tone and brand.

**Why this shape:** our research found that viral couple trends are all two-person tests filmed for the reaction, and the top complaint about paid couple apps is the paywall. No free web product does partner-vs-partner games well. The second partner is the key user: joining must take one tap from a link.

**Owner:** Raj (developer in India; Salesforce background). Side project, built evenings and weekends.

---

## 2. Brand decisions
| Decision | Status |
| --- | --- |
| Brand name: **KissAndQuiz** | Decided |
| Main domain: **kissandquiz.com** | Decided (buy it); optional redirect **kissnquiz.com** |
| Global, flirty brand (no need to be "family-safe") | Decided by Raj |
| **Whole site themed around the Kiss Wallet** (every game: play → win/lose kisses → settle when you meet). Conditions: wallet never blocks playing, stays light (small stakes, forgive, gifts), kisses never buyable | Decided by Raj, 2026-11-18 (session 16) |
| Rejected names: KissAndFun (weaker recall, vague), Couply / Nuzzle / Twine / Twogether / Twosome / DuoPlay / Luvly / Saath (already used by existing apps or brands), Jodi (betting spam in India), Flirtle (reads as a dating app), TwoTango (a "Tango" couples app already exists) | Rejected |
| Alternatives considered: Kissmet, Smooch, Nok Jhok, Aapas | Not chosen |

To verify still: domain purchase, Instagram/YouTube/X handles (`kissandquiz`), trademark search (India IP office, USPTO).

---

## 3. Code and hosting
- **Repo:** https://github.com/Rajneesh-pal-lko/kissandquiz (branch `main`). Claude has push access via the Claude GitHub App.
- **Stack:** Next.js 15 (App Router, pinned 15.5.29) + React 19 (19.2.9) + TypeScript, **plain CSS (`app/globals.css`). **Backend since 2026-11-18:** Next.js API routes on Vercel + **MongoDB Atlas Free** (`MONGODB_URI` env var in Vercel; never commit it). Static export was removed (superseded: needed for API routes); pages are still pre-rendered where possible.
- **Hosting plan:** Vercel (free), with the custom domain kissandquiz.com. Raj already hosts happynewyear2027.in on Vercel (domain from GoDaddy).
- **Commands:** `npm install`, `npm run dev` (localhost:3000), `npm run build` (output in `./out`).

### Design system v2 "Blush & Plum" (2026-11-18, live on `main`)
- **Look:** warm cream background (`#fff6f3`) with three slow-drifting blurred blobs (blush, peach, lilac), plum-black text (`#2a0f1f`), brand pink `#e8336f` for accents and a deeper gradient (`#e62a6c → #b8134f`) for buttons so white text passes contrast. Chunky "press-down" buttons (Duolingo-style bottom edge), 24–32 px rounded cards, soft pink shadows. WhatsApp buttons are bright green with **dark** text (white on `#25d366` failed contrast).
- **Fonts:** Bricolage Grotesque (headings) + Plus Jakarta Sans (body), self-hosted via `@fontsource-variable/*` (OFL, no Google Fonts request). Hindi names fall back to the system font.
- **Icons:** Microsoft **Fluent Emoji 3D** (MIT) instead of the phone's own emoji, so every phone looks the same. Static: `public/emoji/3d/<codepoint>.webp` (256 px, ~5 KB each). Animated: `public/emoji/anim/<name>.webp` (converted from Microsoft's animated APNGs to animated WebP, 128–192 px, 50–150 KB each), used only for hero heart, share-screen party popper, score reactions and CTA bands. Licence file: `public/emoji/LICENSE-fluent-emoji.txt`. To add an icon: copy from the npm package `@lobehub/fluent-emoji-3d` (`assets/<codepoint>.webp`).
- **Motion (all CSS, no animation library):** hero "live quiz" preview loop, floating emoji stickers, highlighted word underline, question slide-in, option pop / shake on wrong, heart burst + "+1" on right guesses, score ring count-up, heart confetti (`components/fx.ts`, dependency-free), sticky mobile CTA. Everything turns off with the phone's "reduce motion" setting.
- **Rules:** keep motion purposeful and cheap (transform/opacity only), lazy-load images below the fold, keep tap targets ≥ 46 px and inputs ≥ 16 px font (no iOS zoom).

### Current files
| Path | Purpose |
| --- | --- |
| `app/page.tsx` | Home page = **game store**: hero (headline, CTAs, highlight chips, live quiz preview), How it works (3 steps), featured live game card, "Coming soon" rail (swipe on phones, grid on desktop), value props, final CTA band, sticky mobile CTA. Built from `lib/games.ts` |
| `components/Emoji.tsx` | `<Emoji code>` (static 3D emoji), `<AnimatedEmoji name code>` (animated WebP, static fallback for reduce-motion), `<WhatsAppIcon>` |
| `components/SiteChrome.tsx` | Sticky glass header (logo, My results, Account, "Play free") and footer (links incl. Privacy, emoji credit). `hideCta` hides "Play free" in the quiz flows |
| `components/QuizPreview.tsx` | Pure-CSS looping demo of a partner guessing question #29 (hero art on home + game page) |
| `components/StickyCta.tsx` | Bottom CTA bar on phones; appears after the hero CTA scrolls away |
| `components/ScoreRing.tsx` | Animated score ring + count-up on the partner's score screen |
| `components/fx.ts` | `heartBurst(el, "+1")` and `confetti()`; skipped for reduce-motion |
| `lib/ui.ts` | Category labels + 3D icons, option letters, `scoreMood(pct)` (verdict + animated reaction) |
| `lib/seo.ts` | `SHARE_IMAGE` for pages that set their own `openGraph` (Next.js drops the parent's image otherwise) |
| `app/opengraph-image.jpg`, `app/icon.png`, `app/apple-icon.png` | Default share image (1200×630, 76 KB), favicon and home-screen icon (Fluent heart-with-arrow) |
| `lib/games.ts` | Game catalog (slug, title, tagline, emoji, `icon` = 3D emoji codepoint, status live/soon, category, time, card colours). To launch a game: add its page under `app/games/<slug>/` and set status to `live`. `FEATURED_SLUG` = big card on home (How Well Do You Know Me). Home "Play now" is a **bento grid** (`.play-grid`): on desktop the featured card spans 2 of 3 columns and other live games sit beside it as `.feature.mini` cards (own violet-plum gradient, art that shows the game, e.g. a real WYR question with "Riya" / "Aarav's guess"); cards switch layout with container queries (side by side when the card is ≥ 620 px wide, stacked below that). Add per-game art in `MiniArt` in `app/page.tsx` |
| `app/games/how-well-do-you-know-me/page.tsx` | Game 1 landing page: hero + preview, How it works, "78 questions, 7 topics" chips (counted from the bank), FAQ with FAQPage JSON-LD, CTA band, sticky mobile CTA |
| `app/create/page.tsx` | Creator flow: name → 10 questions (Back/Next, auto-advance on tap, 🔄 swap question) → review screen (tap to edit, change name) → share (WhatsApp, native share, copy, edit answers, new quiz). Draft saved in localStorage (`kq.create.v1`) so refresh doesn't lose work |
| `app/create/layout.tsx` | Share/SEO metadata for `/create/` |
| `app/play/page.tsx` | Old long links `/play/#…` (kept forever; no results saved). Uses `PlayGame`. Partner flow: intro → guess each question (one guess, locked after reveal, shows creator's answer) with Back/Next → score + verdict → "See all answers" review, send score on WhatsApp / native share, play again, make own quiz. Progress saved in sessionStorage per link; reloads on hash change |
| `app/play/layout.tsx` | Share preview title "How well do you know me? 💘"; `noindex` (quiz links are personal) |
| `lib/questions.ts` | **81 questions (78 active)** in 7 categories (favourites, habits, personality, love, past, future, funny), 4–6 options each. Index = stable ID. **Only append; never reorder or delete questions or options.** Use `retired: true` to stop picking a question (old links still decode). Picker takes max 2 per category. Static for now; can move to a DB later keeping the index as ID |
| `lib/store.ts` | Server-only data layer: MongoDB (cached client, TTL indexes, 180-day auto-delete, **7 s connect timeout** so pages show "try again" before Vercel times out) or in-memory store in local dev. Collections `quizzes` `{_id: 8-char id, n, a, ownerHash, ownerUserId?, createdAt}`, `users` (unique email), `loginTokens`, `sessions`, `results` `{quizId, partner, guesses, score, total, createdAt}`, **`games`** `{_id: 8-char id, type, q, players: [{name, tokenHash, answers: [{pick, guess} \| null], joinedAt, finishedAt?, score?: {correct, matches}}], createdAt, joinedAt?, finishedAt?}` (180-day TTL) and **`rateLimits`** (2-hour TTL) |
| `lib/quizRules.ts` | Shared validation (name, pairs, guesses, score) for browser and API |
| `app/api/quiz/…` | `POST /api/quiz/` create → `{id, token}`; `GET /api/quiz/<id>/`; `POST /api/quiz/<id>/result/` (score computed server-side, max 10 per quiz); `GET /api/quiz/<id>/results/` with header `x-owner-token` (creator only) |
| `app/q/[id]/` | Short quiz link, server-rendered so WhatsApp preview says "How well do you know <name>? 💘"; noindex. Partner can enter their name; result saved once (replays not saved) |
| `app/results/` | Creator's results page (partner's score + every answer). Quizzes listed from this phone's localStorage (`kq.myquizzes.v1`) or a private link `/results/?id=<id>#<token>`. Also lists "Your Would You Rather games" from this phone |
| `components/PlayGame.tsx` | The partner game, shared by `/play/#…` (old links) and `/q/<id>/` |
| `lib/myQuizzes.ts` | Creator's quiz list + secret tokens in localStorage |
| `lib/auth.ts` | Optional accounts: email validation, session cookie `kq_session` (hashed in DB, 30 days), current user, Resend email sender (dev: link logged) |
| `app/api/auth/{start,verify,logout}/` | Email sign-in link flow. `start` {name,email,consent} → emails `/account/verify/#<token>` (single use, 15 min, max 3 per 15 min). `verify` {t} → creates account if email is new (one per email; existing keeps its name), signs in |
| `app/api/me/` | GET profile + quizzes; PATCH name; DELETE account (cascades quizzes + results). `app/api/me/claim/` moves this phone's quizzes into the account |
| `app/account/`, `app/account/verify/`, `app/privacy/` | Account page (sign in / profile / quizzes / log out / delete), sign-in landing page (button, so email scanners can't use the link), plain-language privacy policy |
| `lib/storage.ts` | Safe localStorage/sessionStorage wrappers (never throw) |
| `lib/quizLink.ts` | Encodes `{n: name, a: [[questionIdx, answerIdx], …]}` as base64url in the URL **hash** (`/play/#…`). UTF-8 safe (Hindi and emoji tested). Light obfuscation, not security. Decoder cleans input: name max 24 chars, max 30 pairs, drops duplicates and bad pairs |
| `app/layout.tsx` | Site-wide metadata ("Free Games for Couples") and Open Graph tags |
| `README.md` | Run, build and deploy steps |
| `lib/reveal/types.ts`, `configs.ts`, `rules.ts` | **Reveal engine** (2026-11-18, session 14) for two-player "answer privately → reveal" games. A game = a config: `type`, question bank, `rounds`, `maxPerCategory`, `prediction` (guess the partner), `scoring`, `reveal` policy (`"full"` or `"matches-only"`), `match(a,b)`, step texts. Options may use `{A}`/`{B}` (player names), never "me/you". `rules.ts` = shared validation, scoring, question picker (max 2 per category), swap, name helpers |
| `lib/reveal/view.ts` | Server-only **privacy filter** `viewFor(game, me)`: the only way game data leaves the server. Strangers get creator name + "full?" only. A player gets the other's answer for a round only after submitting that round. `"matches-only"` never sends the other's answers (for Yes/No/Maybe later) |
| `lib/reveal/myGames.ts` | This phone's games + player tokens in localStorage (`kq.games.v1`), private creator link `/w/<id>/#<token>`, rematch hand-off (`kq.reveal.rematch.v1`) |
| `lib/rateLimit.ts` | Per-IP limit stored in Mongo (`rateLimits`, salted SHA-256 of IP, 2-hour TTL). Create game 30/h, join 60/h. Optional env `RATE_LIMIT_SALT` |
| `app/api/game/…` | `POST /api/game/` {type,name,q,answers} → {id,token}; `POST /api/game/<id>/join/` {name} → {token,game} (atomic: first joiner takes slot B, then 409 "full"); `POST /api/game/<id>/round/` (header `x-player-token`) {round,pick,guess} → rounds in order, once, locked after the reveal; `GET /api/game/<id>/state/` (optional token) → `viewFor` |
| `lib/wyrQuestions.ts` | **Would You Rather bank: 120 questions** (6 categories × 20: Funny, Romantic, Food & Travel, Desi / Bollywood, Future & Life, Deep), `{a, b, category, retired?}`. Index = stable ID. Append-only, same rules as `lib/questions.ts`. `WYR_SAMPLE_IDS` = 20 fixed samples for the landing page |
| `app/games/would-you-rather/page.tsx` | Game 2 landing page: H1 "Would You Rather for Couples", how it works, topic chips, 20 sample questions as text, FAQ + FAQPage JSON-LD, CTA, sticky mobile CTA, canonical |
| `app/games/would-you-rather/start/` | Creator flow (noindex): name → 10 × ("Your pick" → "Their pick?") with swap → review → share (WhatsApp, copy, native share, "Open my game", private link). Draft in localStorage `kq.wyr.create.v1` |
| `app/w/[id]/page.tsx` | Game link, server-rendered preview "Riya wants to play Would You Rather with you 💞", noindex. Broken/expired/offline screens |
| `components/reveal/` | `CreateGame` (creator flow), `RevealGame` (join, "Are you {A}?" guard, rounds, creator waiting/progress with 10 s polling, "game full", private-link restore), `RoundReveal` (both picks, both guesses ✅/❌, heart burst + confetti on match), `FinalResult` (winner/tie, X/10 lines, same-pick count, WhatsApp, rematch, all answers), `Choices` (two big option cards + OR badge), `WyrPreview` (landing art) |

### Kiss Wallet (built 2026-11-18, session 16; on branch **`feat/kiss-wallet`**, commits `9f9e89a` + `5544a44` (session 17 account/header fixes), **not merged**)
Rules: **`docs/KISS_WALLET_RULES.md`** (standard rules A1–G2 with reasons and sources); every number lives in `lib/wallet/rules.ts` (change both together).
| Path | Purpose |
| --- | --- |
| `lib/wallet/rules.ts` | Constants (stakes 1/2/3/5, daily game cap 15, khata cap 99, gift cap 10/day, quiz bands 70%/40%, perfect bonus +1, rate card) + pure outcome functions `revealOutcome`, `quizOutcome`, `rateCardSplit`. Shared by browser and server |
| `lib/wallet/server.ts` | `walletFromRequest` (header `x-wallet: <id>.<token>`, hash compare), `settleGame` (idempotent: history line IDs `wyr:<id>:<i>` / `quiz:<id>:<i>`; stops if line 0 exists), `walletView`/`khataView` |
| `lib/wallet/client.ts` | Wallet on this phone (`kq.wallet.v1`), `ensureWallet(name)` (4 s timeout, never throws), private link `/wallet/#<id>.<token>`, header chip cache |
| `lib/store.ts` | New collections `wallets` {name, tokenHash, lastActiveAt}, `khatas` {w:[a,b], owed:{walletId: n}} (id = sorted `a_b`), `kissLog` (history). TTL 180 days of inactivity. `GamePlayer.walletId`, `GameDoc.stake`, `QuizDoc.stake/walletId` (wallet IDs never sent to browsers) |
| `app/api/wallet/` | POST create · GET summary · PATCH rename · DELETE (cascade). `khata/[kid]/` POST `received` (rate card item, only the person owed), `forgive` (1 or all), `gift` (1/2/3/5, adds to what *I* owe) |
| `app/wallet/` | Wallet page: hero total, one card per partner (owes you / you owe, rate-card split, today x/15), Got kisses / Gift / Forgive, WhatsApp reminder, "Play {partner} for more kisses", history, keep-your-wallet private link, rename, delete, rules |
| `components/wallet/` | `StakePicker` (review step of both creators), `KissOutcome` (final/score screens), `WalletChip` (header "💋 n") |
Hooks: WYR create/join and quiz create/result send `x-wallet`; the round that finishes a WYR game settles kisses before replying; the first quiz result with a wallet settles. Games/quizzes made without a maker wallet (all older ones) show no kiss UI. Privacy page + README updated. New emoji: 1f917, 1f3ac, 1f45b, 1f607.

### Earn a Kiss Telegram bot (built 2026-12-11, session 20; branch **`feat/earn-a-kiss-bot`** at `af22fb8`, on top of `feat/kiss-wallet`; **not merged, not deployed**)
Full spec + setup: **`docs/EARN_A_KISS_BOT.md`** (on the branch).
| Path | Purpose |
| --- | --- |
| `lib/eak/bot.ts` | Conversation logic on a small `Messenger` interface (Telegram now, WhatsApp later = new adapter only): onboarding (name → 18+ → wallet → invite), pairing, ask (mood → 5 ideas / write own → right answer → confirm → send), answer (settle 1 kiss), My kisses, My page, /invite /daily /stop /unpair /delete; `sendDailyIdeas` |
| `lib/eak/rules.ts` | 5 moods (fun, romantic, flirty, deep, desi), limits (1 kiss, 5 open questions, 7-day answer window, AI 10 per 2 h, 30 msgs/min), cleaning, `winnerOf` |
| `lib/eak/ai.ts` | Live ideas via Anthropic Messages API (fetch; `ANTHROPIC_API_KEY`, `EAK_AI_MODEL` default `claude-haiku-5-5`); sends only both first names + mood; 9 s timeout; JSON validated; falls back to the bank |
| `lib/eak/bank.ts` | Built-in ideas: couple-quiz bank by category + 10 flirty (PG-13); idea of the day |
| `lib/tg/api.ts`, `lib/tg/adapter.ts` | Telegram Bot API client (fetch); update → event (private chats only); inline buttons + persistent menu; command list |
| `app/api/telegram/webhook/` | Checks `X-Telegram-Bot-Api-Secret-Token`; each `update_id` once; always 200 |
| `app/api/telegram/setup/` | `?key=<TELEGRAM_WEBHOOK_SECRET>` → setWebhook (+ Vercel protection bypass if set), commands, description |
| `app/api/cron/daily-kiss/` + `vercel.json` | 14:30 UTC (8 pm IST) idea of the day; needs `CRON_SECRET` |
| `lib/store.ts` | New collections `botUsers` (`_id` = `tg:<id>`, keeps `walletToken` so the bot can send the private wallet link), `couples` (`_id` = invite code), `kissQuestions`; 180-day TTL. `KissLogDoc.game.type` now `"wyr" \| "quiz" \| "eak"`; `settleGame` takes a `label` and returns applied amounts |
| `app/wallet/page.tsx`, `app/privacy/page.tsx` | History shows "won a kiss in Earn a Kiss: “question”"; privacy covers the bot + AI provider |
Tested (sandbox, fake Telegram + mocked AI, in-memory store): 61 flow checks (onboarding, own-invite/used-invite/bad-invite, HTML escaping of names, suggestions → right answer → send → answer right/wrong → khata, double answer, stranger, own question + option parsing, validation, 5-open cap, 15/day cap note, My kisses + private link, daily idea + /stop, AI shown/escaped/names-only/bad JSON/HTTP error/per-window cap, unreachable partner, unpair, delete cascade, under-18, adapter parsing) + route checks (wrong/missing secret 403, duplicate update ignored, invite link format, setup, cron auth). `npm run build` passes. **Not tested:** real Telegram, real Anthropic API, real Atlas, Vercel cron.

### Game 1: "How Well Do You Know Me?" (built, 2026-11-17)
Flow: create, then share the link, then the partner plays, then sees the score, then sends it back and makes their own quiz. That last step is the viral loop.

### Game 2: "Would You Rather for Couples" (built 2026-11-18, session 14; **merged to `main` and deployed to production 2026-11-18**)
Flow: A opens `/games/would-you-rather/` → Start → name → 10 questions, two taps each (own pick, then guess partner's pick), swap allowed → link `/w/<id>/` → B joins with a name → each round: pick → guess A → reveal (both picks, both guesses ✅/❌, celebration on a match) → final ("{A} guessed 7/10 of your picks · You guessed 6/10 of theirs → winner / tie", same-pick count) → send result on WhatsApp / **rematch (B becomes creator, guesses A by name: the viral loop)** / see all answers. A reopens the link → "Waiting for your partner" (share again) / "{B} is playing… 4/10" (auto-refresh) / full reveal. Third person → "This game already has two players". Twist = prediction (guess your partner).
Decisions (session 14): creator flow on its own page `/start/` (landing stays a clean SEO page); rounds lock once revealed (no changing after seeing A's answer); A sees only B's progress until B finishes (server would allow more, UI keeps the reveal a moment); private creator link `/w/<id>/#<token>` + "Are you {A}?" guard, because WhatsApp's in-app browser has separate storage and A could otherwise take slot B; server validates questions (10, active, unique) but not the category mix; per-IP rate limit (Raj OK); games list on `/results/` (Raj OK); **no `rematchOf` field** (funnel tracking stays paused); games not linked to accounts (6-month auto-delete). Engine is ready for Most Likely To (options with `{A}`/`{B}`), Never Have I Ever and Yes/No/Maybe (`reveal: "matches-only"`, prediction off).

---

## 4. Research summary (2026-11-17)
Full reports are in three Claude Docs:
- Niche report (demand, competitors, monetization, India): https://claude.ai/artifact/6cboEcVYDnpjxnrvpCfyy3
- Couple games research (viral games, paid games, gaps, master list of 14 ideas): https://claude.ai/artifact/T7J74X5xqXZd54Eo1hLF1d
- Brand name check: https://claude.ai/artifact/Qe6UbUUrKYRJo26TckbQnL

Key facts:
- **Search demand:** "love letter" about 201K/month globally (301K in Feb); "date night" about 110K/month (+22% in a year); "truth or dare questions spicy" about 26K/month in the US; "conversation starters for couples" about 9.9K/month in the US.
- **Viral proof:** orange peel theory hashtag 47M–111M TikTok views; "12 questions" quiz trend; "send this to your partner" videos at 1M+ views; We're Not Really Strangers Couples Edition sold 1M+ copies.
- **Competitors:** Paired (12M+ downloads, about $200K/month estimated, from $14.99/month); Agapé (€55.99/yr; partner answer sync is premium); Couple Joy (5M installs); Love8 (8.6M installs); Couple Zone (small free web site with couple games).
- **Biggest gap:** a free daily question with partner sync on the web (Agapé and Paired charge for it). The #1 complaint in negative reviews (28%) is everything being locked behind a paywall.
- **India angles not yet served:** Antakshari for two, Couple Ludo with dares (Ludo King has 1B+ downloads, about 80% from India), and a wedding "shoe game" / "who knows the couple best" kit.
- **Risks:** Google AI Overviews cut clicks to the top result by about 58%; demand is seasonal (Valentine's spike); one-time use (revenue of indie couple apps fades after launch spikes); Indian ad revenue per view is very low.
- **Monetization direction:** viral free games first, then a paid tier or one-off purchases (premium packs priced in rupees, printable decks), not ads alone.

### Research 2 (2026-11-17): is game 1 designed right? What should the platform be?
**Game 1 verdict:** the core loop (creator answers about self → link → partner guesses → score) is the proven "BuddyMeter / Bestie Quiz" format. Keep it. Gaps vs. the winners, by impact:
1. **Creator never sees results.** Friendship-quiz sites link every taker's score back to the creator's scoreboard/leaderboard, which the creator keeps refreshing. Ours depends on the partner manually sending the score. Needs a tiny backend.
2. **No shareable score-card image** (competitors generate one for WhatsApp/Stories). Doable static with canvas.
3. **Link preview can't be personal.** Quiz data is in the URL hash, which crawlers never see, so WhatsApp can't show "How well do you know Riya?". WhatsApp also drops og:images over ~300–600 KB. Fix: short links (`/q/<id>`) + server-rendered meta.
4. **Long links** (WhatsApp sometimes cuts them). Short IDs fix this too.
5. **No custom questions** (competitors let creators write their own).
6. **One taker per link.** Friendship quizzes get many takers per link (leaderboard drama); a couple quiz gets one. Options: let friends play too ("who knows me best"), and/or a couple-only **Mirror mode** (both answer, then compare, like Paired's "answer to unlock your partner's answer").

**What couples search for (clusters):** (A) games to play together — viral, weak SEO; (B) fun "tests" — love calculator, FLAMES (huge in India), compatibility, love language; (C) words to send — wishes, shayari, quotes, captions, love letters (huge but saturated, AI-Overview-prone, low RPM); (D) plans — date ideas, gift ideas, Valentine Week (Feb 7–14, a big India search moment); (E) talk prompts — questions to ask, truth or dare, would you rather.
**Strategy:** build interactive **tools and games, not article lists**. AI Overviews cut organic clicks (Pew: 15% → 8%); interactive/transactional pages hold up better. Each tool gets an SEO landing page and a "send this to your partner" share step.
**Money:** India entertainment AdSense RPM ≈ ₹40–165 per 1,000 pageviews, so ads alone won't pay. Mix: ads + gift affiliate links + premium packs later.
**Hosting risk:** Vercel Hobby is **non-commercial only** (ads/affiliate not allowed). Cloudflare Pages free tier allows commercial use, unlimited bandwidth, and has Workers + D1 for a small backend. Supabase free pauses after 7 days idle (bad for quiz links opened weeks later).
**Privacy:** storing names/answers brings India's DPDP Act into play (full compliance due May 2027). Keep data minimal, add a privacy notice, auto-delete old quizzes.

### Original strategy PDF vs. where we are (reviewed 2026-11-18, session 6)
The founding doc is **"AI Couple Games — Brand Strategy" (PDF, Nov 2026)**: 14 game ideas, 4 phases, a 12-week Valentine's test, and the pass/fail rule **"30%+ of players send the link; 10%+ come back in week 2"** (fail → switch niche).
| PDF said | What we did | Note |
| --- | --- | --- |
| Pick a name first (Dono, Saath, Hum Do…) | **KissAndQuiz** | Saath rejected (taken) |
| Weeks 1–4: domain, Next.js on Vercel, game 1 | Game 1 + short links + creator results + accounts + redesign, all live | **Ahead on code. Domain still not bought.** |
| Supabase | MongoDB Atlas Free | Supabase free pauses when idle; Mongo is fine |
| Week 5: AdSense + email list + AI directories | Not done | AdSense **deferred** (Vercel Hobby forbids ads; new sites usually get "low value content" rejection; India RPM low) |
| Weeks 6–7: Truth or Dare + Love Letter writer, Product Hunt | Not started | Love Letter is ChatGPT-replaceable; build two-player things first |
| Weeks 8–11: 20–30 Shorts/Reels | Not started | **Start in December, not week 8** |
| Measure send rate + week-2 return | **No analytics yet** | Biggest gap: we can't run the PDF's test without it |
Fresh checks (2026-11-18): Vercel Hobby still bans ads, AdSense, affiliate-first sites and even donations; Pro is $20/month. Next.js 15 can run on Cloudflare Workers via the OpenNext adapter (free plan: 100K requests/day, 3 MiB worker limit). AdSense restricts sexually suggestive content, so spicy modes must stay off ad pages. Couple-test trends keep coming (12 questions, forest question, bird test, "would you still love me if I was a worm"); "send this to your partner" captions are still the common hook. Rose Day 2027 = Sun Feb 7; Valentine's Day 2027 = Sun Feb 14.

---

## 5. Roadmap (priority order)
**Viral picks:** (1) How Well Do You Know Me (done), (2) "Would You Still Love Me If…" hypotheticals with a reaction card, (3) Couple Ludo with dares.
**SEO picks:** truth or dare for couples; a deep-question deck with levels; a scratch-off date night generator.
**Retention:** a partner-synced daily question with streaks (the clearest gap).
**Deadline to aim for:** Valentine's Week, Feb 7–14, 2027.

---

### Valentine's 2027 plan (proposed 2026-11-18, session 6; waiting for Raj's OK)
Rule: **distribution is now the bottleneck, not code.** No new big features (no paid tier, no Ludo, no AI API) before Feb 15.
| Week | Build (evenings/weekends) | Distribution |
| --- | --- | --- |
| Nov 18–24 | Buy domain, switch env vars, test on 2 real phones (WhatsApp/Instagram in-app browsers). **Funnel tracking:** tag quizzes made from a partner's score screen (`fromQuiz`), so the DB shows created → played → partner made own quiz. Search Console + sitemap | Reserve `kissandquiz` handles (Instagram, YouTube, X) |
| Nov 25–Dec 8 | Score-card image (canvas) for WhatsApp/Stories | First 6–8 Shorts/Reels: screen-record real partner reactions, "send this to your partner" |
| Dec 9–22 | Love Calculator + FLAMES (Hinglish, funnels into game 1). Publish `/valentine-week/` hub page early (so Google indexes it) | 2–3 videos/week |
| Dec 23–Jan 12 | Game 2 "Would You Still Love Me If…" (static bank, reaction card) | r/SideProject + Indie Hackers posts |
| Jan 13–Feb 6 | Valentine Week hub: one small tool/card per day (Rose → Valentine's), reusing existing pieces. Truth or Dare (mild/medium default, spicy opt-in, noindex) only if time | Product Hunt launch late Jan; daily posts from Feb 1 |
| Feb 7–14 | Bug fixes only | Post daily (one per Valentine Week day) |
| Feb 15 | **Review:** share rate, partner completion, % partners who make their own quiz, week-2 return. Then pick: daily question + streaks (retention bet) vs. India games (Ludo/Antakshari) | |
Money decision: stay on Vercel Hobby with **no ads** through Valentine's. After Feb 15, if traffic is real, choose Vercel Pro ($20/mo) or move to Cloudflare Workers (OpenNext) before any ads/affiliate/payments. *(Partly superseded by session 7: Raj wants paid features, so payments may come before Feb 15; still no AdSense.)*

### Monetisation plan (proposed 2026-11-18, session 7; waiting for Raj's decisions)
Raj clarified his original goal: **not AdSense**. Reach a big crowd (India first, global too) and sell cheap premium features worth "10x the price", including 18+ couple games (truth or dare, spicy scratch cards, sex-position games, a daily question for both partners). He also floated a premium-only, limited launch tested with paid ads.
Full research: **Claude Doc "KissAndQuiz — How to Make Money (Premium + 18+ Research)"** https://claude.ai/artifact/Xfw312fPBtk7VhUKrgykPx
Key findings:
- **What sells:** double-blind yes/maybe/no matching where only shared yeses are revealed (Spicer ~$4.99/mo or $39.99/yr, ~$10K/mo est.; Kindu; Secret Desires $24.99 lifetime; Tease $5.99/mo). Competitors need two app installs and often charge per phone. Our edge: one link, no install, **one payment covers both partners**.
- **Spicy-only apps are small earners** (Desire: ~46.6K installs, under $10K/mo est., 73% ads). Paired (broad relationship ritual) earns far more.
- **18+ line: "spicy, not explicit".** Explicit sex content (sex-position illustrations, graphic acts, nudity) is blocked by Stripe, Lemon Squeezy, Paddle and Indian gateways (Zoho Payments bans "sexually suggestive materials (including literature)"; Razorpay terms not checked yet), by Vercel's AUP ("obscene"), by Meta ads (no ads discussing sexual practices) and by AdSense, and it carries Indian law risk (IT Act 67/67A; 25 OTT apps blocked in 2025, 5 more in Feb 2026; draft 2026 rules add an "Adult-only" rating with age verification). Adult processors (CCBill ~10.8–14.5%, reserves, cards only, no UPI) are poor for India. Apple/Google allow 17+ spicy text apps (Spicer, Desire) but take 15–30% and need an install.
- **Google SafeSearch:** explicit pages should sit on a separate domain/subdomain, or the whole site may be filtered.
- **Minors:** DPDP Rules notified Nov 2025; verifiable parental consent for under-18s; most duties from 14 May 2027. Use an 18+ gate.
- **Pricing:** India prefers one-time payments (Razorpay: a one-off ₹499 feels easier than ₹99/month). UPI AutoPay renews up to ₹15,000 without OTP. RevenueCat 2026: hard paywall 10.7% vs freemium 2.1% day-35 conversion; India/SEA 1.4%; year-1 value per payer $14 in India/SEA vs $32 in North America.
- **Premium-only vs freemium:** a paywall before the partner joins kills the viral loop. Fake scarcity backfires for unknown brands; real scarcity (founders' price) is fine.
- **Paid ads test:** Instagram Reels in India costs about ₹45–140 per 1,000 views and ₹4–55 per click. Use a real pre-order, not "notify me".
**Decision (Raj, 2026-11-18, session 7):** 18+ content lives on a **separate subdomain**. No nudity or vulgar content; censored words (asterisks) and hint-style silhouette art only (no anime style for anything sexual). Launch order: normal games + Couple Pass go live first once a payment gateway approves them; the **18+ subdomain stays offline until the gateway has reviewed and approved the 18+ content itself, in writing** (same merchant account, so approval for normal games doesn't cover it). Sex-position silhouettes only as a later deck, after that approval.
Proposed (for Raj to decide):
1. **Model B:** free first game + one-time **Couple Pass** that unlocks premium for both partners (not premium-only).
2. **Flagship paid feature: Spicy Match** (text-only yes/maybe/no, Mild level free, Hot levels paid) on an 18+ subdomain, noindex, no ads. **Don't build an illustrated sex-position game.**
3. Prices to test: single pack ₹49/$1.99; Couple Pass 1 year ₹199/$14.99; lifetime ₹399/$29; **founders' offer: first 500 at ₹99/$4.99 lifetime**.
4. Before charging: buy domain → written gateway approval (Razorpay/Cashfree) with 10 sample cards → one IT/cyber lawyer consult → move off Vercel Hobby (Pro $20/mo or Cloudflare).
5. ₹10,000 Instagram Reels pre-order test in mid-January with PG-13 ad creatives; pass = 1.5%+ of visitors pay, 30%+ partner completion.

### Game lineup: 10 free + 10 spicy (proposed 2026-11-18, session 8; waiting for Raj's OK)
Raj's idea: no "bombarding" with many games; instead the 10 best Indian couple games free + 10 best spicy ones (18+ subdomain), free at first and later behind the Couple Pass.
Verdict (Claude): **right direction, but launch in waves, not all 20 at once.**
- Choice overload is not the issue (a 2010 meta-analysis of 50 experiments found an average effect of about zero); **presentation** is. Jackbox ships packs of ~5 games and still had to build a "Party Starter" because players asked where to start. So: one featured game + mood groups.
- Precedent for a separate spicy set: Jackbox released a smaller 3-game "Naughty Pack" (2024).
- Competitor: connectedcouples.app already has **10 free browser couple games, no account** (Never Have I Ever, Would You Rather, This or That, Most Likely To, Truth or Dare, How Well Do You Know Me, 21 Questions, Two Truths and a Lie, 5 Second Rule, Date Night Roulette). "10 free games" alone is not our edge; **India (Hinglish, Ludo, Antakshari, FLAMES, shaadi games) + partner-over-link + spicy zone** is.
- Google's scaled content abuse policy targets many low-value pages; 20 real games with useful pages are fine, 100 thin template pages are not.
- "Free now, paid later" risk: Paired reviews complain features moved behind the paywall. So keep Mild levels free forever, and label spicy Hot levels "free for launch week" from day one.
- **Build 20 games on ~5 shared engines** (content changes, code doesn't): A) quiz-and-guess (exists), B) card deck with levels, C) private match (both answer, reveal), D) random generator (calculator / wheel / dice / scratch), E) board (Ludo).
Free 10: How Well Do You Know Me (A, live) · Love Calculator + FLAMES (D) · Truth or Dare Mild, Hinglish (B) · Never Have I Ever (B) · Would You Rather / This or That (C) · Who's More Likely To (C) · Would You Still Love Me If… (B/C) · Couple Ludo with Dares (E) · Antakshari for Two (B) · Shaadi Shoe Game / Who Knows the Couple Best (C).
Spicy 10 (18+ subdomain, text + hint art): Spicy Match yes/maybe/no (C, flagship) · Spicy Truth or Dare (B) · Naughty Never Have I Ever (B) · Spicy Would You Rather (C) · Dare Dice (D) · Spicy Scratch Cards (D) · Hot Seat Rapid Fire (B) · Spicy Ludo (E) · Fantasy Builder (C) · 7-Day Spicy Challenge (B, daily unlock, Valentine's Week). Later: position-silhouette deck after gateway approval.
**Batch 1 decision (Raj, 2026-11-18, session 9): only well-known, established games, no brand-new formats yet.** People should instantly know what the site is for; original games come later once there's data and a design. Claude agrees, with one rule: keep the famous name and familiar rules, and add **one KissAndQuiz twist** per game (the "Most Advanced Yet Acceptable" principle: people prefer novelty as long as the product stays typical). Use the exact known name in titles/URLs (e.g. "Truth or Dare for Couples"), not invented brand names.
Evidence (Semrush): India "love calculator" 368K/month, "love calculator name" 450K, "calculator love" 201K (Oct 2026); India "flames" 110K, "flames calculator" 90.5K, "flames game" 22.2K. US "truth or dare questions" 74K, "never have I ever questions" 74K, "would you rather" ~60–74K. These spaces are crowded (truthordarequiz.com 5,000+ questions, lovebae.app with heat levels, luvsita.com Hinglish truth and dare), so the twist is required.
Batch 1 lineup (proposed):
- Free: 1) How Well Do You Know Me (live; twist: partner plays over a link, creator sees results) · 2) Love Calculator + FLAMES (twist: Hinglish result card, then "prove it" → quiz) · 3) Truth or Dare for Couples, Mild, Hinglish (twist: send a truth/dare to your partner over WhatsApp) · 4) Never Have I Ever for Couples (twist: both answer privately on their own phones, side-by-side reveal) · 5) Would You Rather for Couples (twist: both pick privately, match score at the end).
- Spicy (18+ subdomain): 1) Spicy Truth or Dare (Hot levels) · 2) Naughty Never Have I Ever · 3) Yes / No / Maybe — Couples Edition (the established sex-therapy checklist; only shared yeses revealed; this is the "Spicy Match" paid mechanic, renamed to its known name).
- Needs 4 engines: quiz (done), card deck, private reveal (**built 2026-11-18 with Would You Rather, session 14**), calculator. Moved to batch 2: Couple Ludo (board engine), Antakshari, Who's More Likely, Would You Still Love Me If, Shoe Game, spicy dice/scratch/hot seat.

Waves: **Wave 1 by Feb 7, 2027:** free 5 (HWDYKM, Love Calc+FLAMES, Truth or Dare Mild, Never Have I Ever, Would You Rather) + spicy 3 (Spicy Match, Spicy ToD, Naughty NHIE) — uses engines A, B, C, D only. **Wave 2 (Mar–Apr):** Ludo + Spicy Ludo, Antakshari, Who's More Likely, Would You Still Love Me If, Shoe Game, Dare Dice, Scratch Cards, Hot Seat, Fantasy Builder, 7-Day Challenge. Add a game only when the previous one is good.

### Kiss Wallet rules v1 (2026-11-18, session 16) — built on `feat/kiss-wallet`
Full rulebook: `docs/KISS_WALLET_RULES.md`. Summary: one free wallet per person (auto, no sign-up); one khata per partner with two numbers (owes you / you owe, not netted); creator picks **1/2/3/5 kisses** (default 1); two-player games: more correct guesses wins the stake, **tie = both win**, perfect score +1; couple quiz: **7–10 partner wins, 4–6 tie, 0–3 maker wins**; each game counts once; both players need different wallets; **15 kisses/day from games per partner, 99 max per khata**; gifts 1–5, max 10/day; **only the person owed can mark received (rate card: peck 1, hug + kiss 3, 10-second kiss 5, movie kiss 10) or forgive**; no interest/penalties/expiry/push nagging; never buyable or convertible (Online Gaming Act: free non-convertible tokens = social game; "play for", never "bet"); kisses only (spicy items later, 18+ area, mutual-yes only); 180-day auto-delete; delete wallet any time.
Research used (session 16): Online Gaming Act 2025 "other stakes" definition + Rules 2026 (in force 1 May 2026; registration optional for most non-money social games; OGAI classifies games partly by betting/staking features); loss aversion ≈2× (keep stakes small); game-economy faucets/sinks (caps + paying as sinks); Octalysis warning on fear/loss mechanics; session 10 relationship research.
Open: 18+ tick on the wallet? Merge two wallets of one person (WhatsApp browser + Chrome) via sign-in later. Payments note: under the 2026 Rules banks must verify registration before payments for *registered* social games; check with the lawyer before the Couple Pass.

### Idea: Kiss Wallet / couple "khata" (Raj, 2026-11-18, session 10) — rated; **superseded by the built rules v1 above (session 16)**
Raj's idea: a couple profile with a wallet. Whoever wins a game earns kisses owed by the partner; partners can bet 1, 2 or more kisses on a game; the paid tier adds other rewards (including sexual acts).
**Rating (Claude): 6/10 as described, 8/10 with the fixes below.** Strongest idea so far for retention: it ties all games into one loop (play → win/bet → balance → come back to settle).
- For: playfulness predicts relationship satisfaction (Proyer 2014, small effect); shared novel and arousing activities raise relationship quality (Aron et al. 2000); the "Love Bank" metaphor (Willard Harley) is widely used by counsellors; an open balance is a reason to return.
- Against: keeping score is an *exchange* norm, not a *communal* one (Clark & Mills); tangible, performance-contingent rewards undermine intrinsic motivation (Deci, Koestner & Ryan 1999 meta-analysis of 128 studies, d ≈ -0.28 to -0.40); sex done to avoid a partner's disappointment (avoidance motives) predicts lower desire and satisfaction (Impett et al.). Precedents exist: Kahnoodle (2011) had "Koupons" incl. oral sex and was criticised for making love extrinsic; Kyupid (points → nice/naughty "kyupons"), Love Voucher, Couple Coupons. New part = earned by winning games + bets, on the web, over one link.
- India Online Gaming Act 2025 (rules in force 1 May 2026) bans online money games; "other stakes" = tokens/credits bought with money. **Kisses must never be buyable or convertible to money**; the Couple Pass unlocks decks, not kisses.
Fixes (proposed design):
1. Kisses only in the free wallet (a kiss is mutual, low pressure). Name idea: "Kiss Khata".
2. Spicy rewards are **wishes, not debts**: only items both partners marked "Yes" in Yes/No/Maybe can be wagered; the giver can always skip/swap; no "owed" counter shown for spicy items; spicy wishes expire.
3. Betting with guard rails: cap per bet (e.g. 1–5), "double or nothing" comeback, luck elements so the better player doesn't always win, a "clear the khata" / forgive-all button.
4. Games need winners: add a "guess your partner" scoring mode (two-way How Well Do You Know Me, guess-your-partner Would You Rather / Never Have I Ever). In Mild Truth or Dare, skipping a dare can cost 1 kiss; in Spicy, skipping is always free.
5. Pairing via the shared couple link (no email needed); email optional to keep it.
Timing idea: launch the Kiss Khata on **Kiss Day, Feb 13, 2027** (Valentine Week).

### Game idea: "Earn Kisses" (Raj, 2026-11-18, session 15) — designed, waiting for Raj's decisions
Raj's idea: a game where one partner sends tasks over the link (questions, truth or dare, challenges, more); the other earns kisses into a **kiss wallet**; the partner pays them **when they meet**. Either partner can send. This is the session 10 Kiss Wallet in a simpler, standalone shape (supersedes "Kiss Wallet on hold until earning rules are decided": the earning rules are below).
**Verdict (Claude): strongest original idea so far, 8/10.** The "pay when we meet" (udhaar/khata) angle is the hook nobody uses; it fits Indian couples who can't meet daily and long-distance couples. Unlike our one-shot games, every task is a new WhatsApp message, so it has a built-in return loop (the PDF's week-2 return test).
Competitors (checked 2026-11-18): Kyupid (complete tasks → points → "Kyupons", iPhone only), Favour (tasks for each other, rewards spent in each other's custom shop), Cutest Couple (tasks → XP and "Love Coins" → wishes), BetweenUs (send a question/challenge, earn points, streaks), Couple Coupons + Couple Game by iPassion (prizes for answering), Couple Cards ("Steal a Kiss" cards), Hint of Us (kisses + streaks, $59.99/yr). All are app installs with points/coupons; none is a free web link, none is kiss-only, none is built around "settle when you meet".
Conflict with the batch 1 rule (known games only): Earn Kisses is a new format, but every earning mode inside it is a known game (questions, truth or dare, challenges, would you rather). Treat it as the **wrapper** that makes the known games matter, not as an extra game.

**Core loop:** A creates a couple room (2 names, "we're both 18+" tick) → picks or writes tasks and sets a kiss price (1–5 each) → sends on WhatsApp ("Riya sent you 3 tasks worth 8 kisses 😘") → B answers/does them → A approves (✅ / "nahi chalega" ❌, B can tap "Objection!" → coin flip) → kisses land in B's wallet → B sends tasks back → when they meet: "Pay now" → both tap → balance drops, confetti.
**Earning modes:**
1. **Ask & Earn** (Raj #1): questions from a bank or written by the sender; sender approves the answer.
2. **Guess Me** (auto-scored, no approval fights): reuse How Well Do You Know Me / Would You Rather; each correct guess = 1 kiss.
3. **Truth or Dare for Kisses** (Raj #2): truth 1–2, dare 2–3; skipping is always allowed but earns nothing (in Mild the sender may set "skip = you pay 1").
4. **Challenges** (Raj #3): small tasks done on the phone, proof sent on WhatsApp (voice note singing a song line, silliest selfie, 4-line shayari, "describe me in 3 emojis", "plan our next date in 5 lines"). No uploads stored by us.
5. **Bets / double or nothing**: wager 1–5 kisses on a guess; comeback for the one who is behind.
6. **Daily Kiss Drop** (later): one question per day, both answer, match = +1 each, streaks.
7. **Lucky Spin** (later): one spin per day, luck so the weaker player can still win.
8. **Gift kisses**: give kisses for nothing ("just because"), keeps it loving, not a trade.
**Twist: Kiss rate card** — the wallet counts kisses, paid with kiss types: peck/forehead 1, hug + kiss 3, 10-second kiss 5, "movie kiss" 10. Card shows "Raj owes Riya 23 kisses = 2 movie kisses + 1 hug-kiss".
**Guard rails:** max 5 per task and a daily cap; "Forgive all / clear the khata" button; either partner can pause the room; kisses are **never buyable or convertible to money** (India Online Gaming Act 2025); the Couple Pass may unlock task decks, never kisses; anything beyond kisses lives only on the 18+ subdomain, only mutual-yes items (session 10 rules), skip always free.
**Share card:** "Riya owes Raj 23 kisses 😘 · Settle on our next meet" (khata/receipt style) for WhatsApp/Stories = the viral asset.
**Tech (proposed):** couple room link `/k/<id>/` with a private per-player token (same pattern as `/w/<id>/#<token>`); collections `kissRooms` {players[name, tokenHash], createdAt, nextMeet?} and `kissTasks` {roomId, from, to, mode, text, price, status sent/answered/approved/rejected/skipped, answer, createdAt} + `kissPayments`; balance computed from these; no realtime (refresh on open, WhatsApp message is the notification); 6-month auto-delete; per-IP rate limit.
**MVP (about 2 weekends):** room + Ask & Earn (bank + custom, price 1–5) + approve/objection + wallet + Pay when we meet + rate card + share text. V2: Truth or Dare deck, Challenges deck, Guess Me linking existing games, bets. V3: Daily Kiss Drop, Lucky Spin, meet countdown, share-card image.
**Risks:** "earn kisses" has no proven search demand (growth must come from WhatsApp + Reels, not Google); "kiss" games attract teens (18+ tick, no minors' data); score-keeping can feel transactional (gift kisses, forgive-all, low prices); approval disputes (objection coin flip turns it into a joke).
Name options: **Earn Kisses** (clear, global; Claude's pick for the game title/URL `/games/earn-kisses/`), **Kiss Khata** (Hinglish name for the wallet), Kiss Jar. Launch push: **Kiss Day, Sat Feb 13, 2027**.
Decisions for Raj: (1) name, (2) build the MVP now (before Most Likely To) or after the known games, (3) OK with the rate card + guard rails.

### Growth plan: from building to people who love it (session 18, 2026-12-11) — proposed, waiting for Raj
Full plan (Claude Doc): **"KissAndQuiz — Growth Plan: from building to people who love it"** https://claude.ai/artifact/FZ8zFe6v3YeRXEfU6P8Nzs
Raj's goal (session 18): **at least ₹5,000/month profit**, as a by-product of giving couples something they love. Ready to invest ₹10K–30K max; positive money at the end matters most.
**Diagnosis:** product is ahead, audience is at zero. 17 build sessions, 2 live games, Kiss Wallet built; no domain, no analytics, no videos, no known count of real couples who played.
**8 principles from research** (sources in the doc): (1) real need first — CB Insights: 42% of failed startups cite "no market need"; (2) recruit first users by hand (Paul Graham, "Do Things That Don't Scale"); (3) distribution beats features for indie makers (Indie Hackers case studies: a daily distribution habit, not one launch); (4) fast "aha moment" (time to value); (5) retention is the proof — curve flattens above zero; Sean Ellis 40% "very disappointed" test; (6) a daily ritual creates habit (Wordle: one a day + spoiler-free share grid; Paired: one daily question, partner's answer unlocks after you answer; JMIR 2025 study: couples built it into routines; Hook model); (7) short viral loops (K-factor × cycle time); (8) make things people send — Instagram's top signals are watch time, likes per reach and **sends per reach** (strongest for non-followers).
**Value we sell:** a couple feeling known and laughing together in 5 minutes over one WhatsApp link, especially when they can't meet. **Start audience:** Indian couples 20–32 who don't live together (dating, engaged, long distance, different cities).
**Money math:** Razorpay supports individual/unregistered sellers, ~2.36% incl. GST; Dodo Payments (MoR) 4% + $0.15 for Indian UPI/cards (~₹17 on ₹99) → Razorpay for India. ₹5,000 profit ≈ 53 sales at ₹99 or 27 at ₹199 (free hosting; ~70 / ~35 on Vercel Pro) ≈ **2,000–4,000 couples playing per month** at ~1.4% India conversion. PostHog free up to 1M events/month. Budget: domain now (~₹1–1.5K); hosting with commercial use before first payment (Cloudflare free or Vercel Pro ~₹1,700/mo); ₹10K Reels ads test mid-Jan only if organic play works; rest in reserve.
**Plan (5 phases, ~8–10 h/week, each ends with a gate):**
1. *Ship what's built (Dec 11–17):* Kiss Wallet phone test + merge; buy domain; un-pause funnel tracking (6 events: game created, link shared, partner opened, partner finished, partner made own game/rematch, creator returned within 7 days); reserve handles; Search Console. Gate: full flow works inside WhatsApp's browser.
2. *First 50 couples by hand (Dec 18–Jan 4):* send to 20 known couples; watch 5–10 play; fix top 3 frictions; r/LongDistance (~2.3M members) + Indian couple communities per their rules; 3 Reels/Shorts a week ("send this to your partner"); Sean Ellis question to repeat players. Gate: 50+ couples, 50%+ partners finish, 20%+ partners start own game/rematch.
3. *Reason to come back (Jan 5–25):* share-card image; **Daily Kiss Drop** (one question/day, both answer, unlock after both, streak, +1 kiss on match, share line); Valentine Week hub early; Razorpay individual account; founders' Couple Pass ₹99 for first 500 (extra packs for both; free games + daily question stay free). Gate: 10%+ week-2 return.
4. *Valentine push (Jan 26–Feb 14):* daily Reels Feb 1–14 (Kiss Day Feb 13 for the wallet); ₹10K ads test only if gate 3 passed; Feb 7–14 bug fixes only.
5. *Review Feb 15* against checkpoints: partner finish 60%+, own game/rematch 20%+, week-2 return 10%+, 2,000+ couples/month, 1.5%+ visitors buy, 40%+ "very disappointed".
**Weekly split:** 50% distribution, 30% building, 20% talking to users. **Feature freeze until Feb 15:** no new games (Most Likely To, Ludo, Truth or Dare), no 18+ subdomain, no redesigns, no paid tools.
Decisions for Raj: (1) 50/30/20 split + freeze, (2) un-pause funnel tracking, (3) Daily Kiss Drop in January, (4) ₹99 founders' pass via Razorpay individual, (5) face or no face in Reels.

### Daily Kiss Drop: free daily question for couples (session 19, 2026-12-11) — designed, waiting for Raj
Raj's idea: a **free "subscription"** where a couple gets one question every day, both answer, and matching answers add a kiss to their wallets; delivered by a **WhatsApp or Telegram bot** so they keep coming back. Later: partners write their own questions for each other ("what's my fav food?" + options), and **AI** makes questions on a chosen topic or adds daily surprises.
**Verdict (Claude): right idea, it is the Phase 3 retention bet (Wordle + Paired pattern) and should stay free forever. But not a WhatsApp bot.**
Delivery research (2026-12-11):
- **WhatsApp Business API is not free.** A business-started daily message must be a template; a daily question counts as **marketing ≈ ₹0.86/message in India** (Jan 2026 rate; some BSPs quote ₹1.09) + GST + BSP fee. 2 partners × 30 days ≈ **₹60/couple/month → ~₹60,000/month for 1,000 couples**. Free-form replies inside the 24-hour window became billable from **1 Oct 2026** (some BSPs say first 1,000/month free). Meta also bans general-purpose AI chatbots on the API since 15 Jan 2026 (a game feature using AI is likely fine, but it's a risk).
- **Telegram bots are free** (Bot API, webhook on our API route). India is Telegram's biggest market (~104M users), but many couples don't use it, so it's an optional channel.
- **WhatsApp Channels are free** but one-way, followers can't reply, and **notifications are muted by default** → good for discovery, weak as a reminder.
- **Web push is free**: works in Android Chrome; on iPhone only after "Add to Home Screen" (iOS 16.4+).
**Proposed design (MVP, ~2 weekends, reuses the reveal engine + wallet):**
1. Couple room `/d/<id>/` made once (2 names, 18+ tick, private per-player token like `/w/<id>/#<token>`); both "join Daily Kiss Drop" free.
2. Every day at a fixed time (e.g. 8 pm IST) one question unlocks (same for all couples, Wordle-style, from a static bank). Each partner: own answer + guess the partner's answer.
3. Reveal only after both answer (Paired-style, enforced by `viewFor`). Same pick = +1 kiss each; correct guess = +1 kiss; streak counter; 7-day streak bonus. Caps follow wallet rules (15/day).
4. **Main free reminder = the partner:** after answering, "Tell {partner} it's their turn" → pre-filled WhatsApp message from their own phone (free, and a message from your partner beats any bot). Plus web push (opt-in) and an optional Telegram bot. WhatsApp Channel posts the daily question for discovery.
5. Share line: "Day 12 🔥 · We matched 4/5 this week · Raj owes Riya 3 kisses".
**V2 (after Feb 15 unless data says sooner): "Ask Me" custom questions** — A writes a question + options + the right answer, B answers (same as "Ask & Earn" in the Earn Kisses design; custom questions = Research 2 gap 5). Private between the couple; length limits + basic word filter.
**V3: AI** — (a) Claude pre-writes a large question bank by topic (free, reviewed by Raj, no live AI cost); (b) live "pick a topic → AI makes 5 questions" and personalised surprises later, likely in the Couple Pass (API cost, content filter, answers sent to an AI provider must be in the privacy policy, DPDP). No WhatsApp AI bot.
**Money link:** daily question stays free forever (Paired's free tier is also one question a day; paywalling it is the #1 complaint). Couple Pass can add extra daily packs, custom/AI topics, later spicy drops.
Decisions for Raj: (1) web room + partner-relay + web push + optional Telegram (Claude's pick) vs. WhatsApp bot at ~₹60/couple/month, (2) daily time (8 pm IST?), (3) scoring: match + guess (Claude's pick) or match only, (4) Ask Me and AI after Feb 15?

### Earn a Kiss bot: decisions (session 20, 2026-12-11) — built on `feat/earn-a-kiss-bot`
Raj's idea: a WhatsApp/Telegram bot (not website-only) where one partner asks a question about themselves with options + the right answer; partner answers right → earns a kiss from the asker, wrong → the asker earns one; 5 recommended questions, ask the mood; profile on the website with all data, bot shows totals; growth via Instagram ads/posts → people subscribe to the bot and get a daily message.
**Decisions (Raj, session 20):** Telegram first (WhatsApp later; money question for WhatsApp later); **live AI suggestions now** (Claude recommended a bank first, Raj chose AI); build the Kiss Wallet + bot now, **domain later**; **always 1 kiss** per question.
**Supersedes:** session 19's "web-first Daily Kiss Drop, no bot" recommendation (Raj chose a bot-first product). The free WhatsApp-relay idea stays useful for the invite step (bot gives a "Send on WhatsApp" button). The growth plan's feature freeze is partly superseded: the bot is the January retention bet.
Flagged risks: both partners need Telegram (extra step vs a web link); WhatsApp version costs per business-started message (see session 19); preview deployments with Vercel protection block Telegram webhooks; wallet token is kept on the bot user doc (needed for the page link).

## 6. Next steps
**Session 20 (current, priority order):** 1) **Raj:** create the bot in @BotFather; add `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `TELEGRAM_BOT_USERNAME`, `CRON_SECRET`, `ANTHROPIC_API_KEY` (+ spend limit) in Vercel (never in chat). 2) Deploy `feat/earn-a-kiss-bot`, open `/api/telegram/setup/?key=…` once, test with two Telegram accounts: start → invite → join → ask (AI ideas) → answer → My kisses → My page; also the old web games + wallet on two phones. 3) If OK → merge `feat/kiss-wallet` + `feat/earn-a-kiss-bot` to `main`. 4) Bot launch content: 5–10 Reels/posts "Ask your partner this… 💋 link in bio" pointing to `t.me/<bot>`; first 20 couples by hand. 5) Then: funnel tracking for the bot (started → paired → first question → first answer → active day 7), domain, Got kisses/forgive inside the bot, WhatsApp adapter cost check.
**Session 18 (current, priority order; replaces the older lists below once Raj agrees to the growth plan):** 0) Raj decides the 5 growth-plan questions (section 5, "Growth plan"). 1) **Raj:** Preview env vars → test Kiss Wallet on two phones (one inside WhatsApp) → approve merge of `feat/kiss-wallet`. 2) Buy kissandquiz.com, point to Vercel, switch `SITE_URL` + Resend domain. 3) Funnel tracking (6 events) once Raj un-pauses it. 4) Reserve @kissandquiz handles; Search Console + sitemap. 5) Dec 18–Jan 4: send to 20 known couples, watch 5–10 play, fix top 3 frictions, start 3 Reels/week. 6) Jan: share card + Daily Kiss Drop (design in section 5, session 19: web room + partner relay + web push + optional Telegram bot; no paid WhatsApp bot) + Razorpay + founders' pass. 7) Rotate the Atlas password (still open).
**Session 17 (priority order; folded into the session 18 list above):** 0) **Raj, Vercel → Settings → Environment Variables → Preview:** make sure `MONGODB_URI`, `RESEND_API_KEY` and `EMAIL_FROM` are ticked for **Preview** (the account page on a preview now names any that are missing). `SITE_URL` can stay as it is: previews ignore it now. Redeploy the branch, then sign in on the preview and open the emailed link **in the same browser** (cookies belong to one browser and one address). Then do the session 16 test below.
**Session 16 (priority order):** 1) **Raj:** open the Vercel preview of `feat/kiss-wallet` on two phones (one inside WhatsApp): make a Would You Rather game for 2 kisses → partner plays → both see the kiss card → open `/wallet/` → "Got kisses" / Gift / Forgive → private wallet link on the other browser; also a couple quiz with a stake. Preview needs `MONGODB_URI` for Preview. 2) Raj approves → merge to `main`. 3) Decide the open questions (18+ tick? home page "Kiss Wallet" hero/section?). 4) Then: home page + game pages themed around the wallet ("Play for kisses"), share-card image "Riya owes Raj 23 kisses", Most Likely To on the reveal engine (it gets kisses for free via `settleGame`). 5) Still open: buy kissandquiz.com, rotate the Atlas password, Search Console.

**Session 15 (proposed, waiting for Raj):** 0) Raj decides on Earn Kisses: name, build now vs. after Most Likely To, rate card + guard rails. 1) If "now": build the Earn Kisses MVP (room `/k/<id>/`, Ask & Earn, approve/objection, wallet, Pay when we meet, rate card, share text), then Most Likely To. If "later": Most Likely To → Never Have I Ever → Truth or Dare, and Earn Kisses in January for Kiss Day (Feb 13). 2) Session 14 items still open: real-phone test of Would You Rather, rotate the Atlas password, buy kissandquiz.com.

**Session 14 (current, priority order):** 1) **Raj:** play Would You Rather on production with two real phones (WhatsApp in-app browser + Chrome): create → send → partner joins → per-round reveal → final → creator reopens link. If `/w/<id>/` shows "Couldn't load this game", check Production `MONGODB_URI` and Atlas Network Access (`0.0.0.0/0`). 2) **Rotate the preview Atlas password** (it was shared in chat) and update Vercel. 3) ~~Merge `feat/would-you-rather` into `main`~~ (done 2026-11-18, Raj asked to push to main). 4) Optional: set `RATE_LIMIT_SALT` in Vercel (Production + Preview). 4) Next game on the reveal engine: **Most Likely To** (options `{A}` / `{B}` / "Both"), then Never Have I Ever, then Truth or Dare (deck engine), then two-way How Well Do You Know Me. 5) Still open from before: buy kissandquiz.com, score-card image, Search Console + sitemap, Kiss Wallet rules (scores are already stored per player for it).

**Session 7 (proposed, priority order; replaces the session 6 order once Raj approves):** 0) Raj decides: Model B, "spicy not explicit", founders' price, hosting (Vercel Pro vs Cloudflare). 1) Buy kissandquiz.com (gateways need a live site with terms, refund policy, contact). 2) Email Razorpay + Cashfree 10 sample Spicy Match cards; get written approval; one lawyer consult. 3) Build Spicy Match (Mild free + one paid Hot level) on the existing link + MongoDB, 18+ subdomain. 4) Checkout (UPI + cards) + Couple Pass unlock for both partners + simple funnel tracking (paused by Raj for now; needed before the ads test). 5) Mid-Jan ₹10,000 ads pre-order test. 6) Feb 7–14 Valentine push with founders' offer. 7) Feb 15 review; if people pay, add Scratch-off dates and Truth or Dare Spicy.

**Session 6 (proposed, priority order; partly superseded by session 7, funnel tracking paused by Raj):** 1) buy kissandquiz.com + handles, 2) real-phone test, 3) funnel tracking (`fromQuiz`) + Search Console, 4) score-card image, 5) start Shorts/Reels in December, 6) Love Calculator/FLAMES + early `/valentine-week/` page, 7) Game 2, 8) Valentine Week hub, 9) Feb 15 review. Items below are the older list (still valid; step 5 MongoDB is done, see session 4).

Proposed order after Research 2:
1. Test the current flows on two real phones (WhatsApp and Instagram in-app browsers, Chrome, Safari).
2. Buy kissandquiz.com (+ kissnquiz.com redirect); reserve the `kissandquiz` handles.
3. Hosting: **stay on Vercel Hobby for now** (decided 2026-11-17). Before turning on ads, affiliate links or payments, either upgrade to Vercel Pro or move to Cloudflare Pages. Keep code portable (no Vercel-only features) so a move stays cheap.
4. ~~Default share image~~ (done in the redesign, 76 KB) → still to do: **score-card image** the partner can share.
5. **Raj: connect MongoDB** — add `MONGODB_URI` in Vercel env vars, allow `0.0.0.0/0` in Atlas Network Access, redeploy, test create → partner plays → results on two phones. Then **change the Atlas DB password** (it was shared in chat) and update the Vercel variable. Until then the site falls back to long links.
5b. **Accounts go live after:** buy kissandquiz.com → create a Resend account → verify the domain (DNS records) → add `RESEND_API_KEY`, `EMAIL_FROM` (e.g. `KissAndQuiz <hello@kissandquiz.com>`), `SITE_URL=https://kissandquiz.com` in Vercel → redeploy. Until then `/account/` shows "coming soon". Add a real contact email to `/privacy/`.
6. Free analytics (Cloudflare Web Analytics): share rate, partner completion, partners who make their own quiz.
7. Love Calculator + FLAMES (Hinglish, shareable result, funnels into game 1). India SEO magnet.
8. Game 2: "Would You Still Love Me If…".
9. Hindi/Hinglish question pack.
10. Valentine Week hub (Feb 7–14, 2027): one mini game or tool per day. Must be live by early Feb.
11. Later: Mirror mode (both partners answer), custom questions, AI love letter / shayari generator (API cost → premium), daily question with streaks, date-idea scratch card with gift affiliate links.

---

## 7. Progress log
### 2026-12-11 (session 20) — Earn a Kiss Telegram bot built
- Raj: build "Earn a Kiss" as a WhatsApp/Telegram bot (ask a question about yourself with options + right answer; right → partner earns a kiss from you, wrong → you earn one), 5 recommended questions by mood, profile + all data on the website, daily message; promote via Instagram.
- Decisions (Raj): Telegram first, live AI suggestions now, wallet + bot now (domain later), always 1 kiss.
- Built on `feat/earn-a-kiss-bot` (`af22fb8`, based on `feat/kiss-wallet`): bot logic, Telegram adapter, AI ideas with bank fallback, webhook/setup/cron routes, 3 new collections, wallet history + privacy updates, `docs/EARN_A_KISS_BOT.md`, README section. Details in section 3.
- Tested in the sandbox: 61 bot-flow checks + route checks; build passes. Not tested against real Telegram/Anthropic/Atlas.
- Next: Raj creates the bot + env vars, deploys the branch, tests with two Telegram accounts, approves the merge.

### 2026-12-11 (session 19) — Daily Kiss Drop design (free daily question, bot or not?)
- Raj: free daily question subscription for couples, both answer, match = kiss in wallet, delivered by a WhatsApp/Telegram bot; later partner-written questions and AI topic questions/surprises.
- Research: WhatsApp Business API pricing in India (marketing template ≈ ₹0.86/msg from Jan 2026; service replies billable from 1 Oct 2026), WhatsApp general-purpose AI chatbot ban (15 Jan 2026), Telegram in India (~104M users), WhatsApp Channels (one-way, muted by default), iOS web push (needs Add to Home Screen).
- Verdict: keep it free and web-first; the partner's own WhatsApp message is the free reminder; Telegram bot optional; no paid WhatsApp bot (~₹60/couple/month). Design + V2 (Ask Me) + V3 (AI) in section 5 "Daily Kiss Drop".
- No code changed. Waiting for Raj's 4 decisions.

### 2026-12-11 (session 18) — Growth plan: how to get real couples using it
- Raj asked for internet research on what makes projects relevant and loved by people, then a step-by-step plan, with the goal of at least ₹5,000/month profit as a by-product of real value (budget ₹10K–30K max).
- Research: startup failure reasons (CB Insights 42% "no market need"), Paul Graham "Do Things That Don't Scale", Sean Ellis 40% test + retention curves (Sequoia, Mixpanel), time to value / aha moment (Amplitude), Hook model, Wordle's daily + share-grid design, Paired's daily question (App Store, JMIR 2025 study), K-factor and cycle time, Instagram "sends per reach", Indie Hackers distribution lessons, Razorpay for individuals vs Dodo Payments fees, PostHog free tier, r/LongDistance, December 2026 couple trends.
- Verdict: the bottleneck is distribution and measurement, not code. Proposed a 5-phase plan to Feb 15 with gates, a 50/30/20 weekly split, a feature freeze, the Daily Kiss Drop as the retention bet, and the ₹5K money math. Details in section 5 "Growth plan" and the Claude Doc https://claude.ai/artifact/FZ8zFe6v3YeRXEfU6P8Nzs
- No code changed. Repo state unchanged since session 17 (`feat/kiss-wallet` at `e7b0cb5`, not merged).
- Next: Raj answers the 5 decisions, tests and merges the Kiss Wallet, buys the domain.

### 2026-11-18 (session 17) — Preview accounts fixed + Account link back on phones
- Raj: on the preview, the account either seems to use the old account or shows "Accounts are coming soon".
- Found in code: (1) `siteOrigin()` always used `SITE_URL` (production address), so a sign-in started on a preview emailed a link to the live site; it signed in there and the preview stayed signed out ("old account"). (2) "Coming soon" appears when the deployment has no `MONGODB_URI` (503) or no `RESEND_API_KEY`/`EMAIL_FROM`, with no hint which. (3) Regression from session 16: the header "Account" link had been made desktop-only.
- Fixed on `feat/kiss-wallet` (`5544a44`): previews (`VERCEL_ENV=preview`) put their own address in sign-in links (production still uses `SITE_URL`); outside production `/api/me` returns `setup.missing` (names only) and the coming-soon card shows a setup note; preview share images use `VERCEL_BRANCH_URL`; header on phones: Account as a round icon button (bust emoji 1f464, hidden only under 340 px), wallet chip icon + number, smaller logo/CTA under 420/380 px, back link hidden next to "Play free" under 420 px.
- Tested: preview-mode sign-in link points to the preview's own address; production mode still uses `SITE_URL`; full sign-in → verify → signed in (dev); production build never shows the setup note, preview build lists the 3 missing settings; header has no overflow on 8 pages at 320/360/375/390/414/768/1440 px (also with "99+"); wallet API 92/92, wallet browser flow 30/30 at 360, 390, 1440 px; build passes.
- Could not open the real preview from the sandbox (not on the allowlist), so the missing-settings cause is unconfirmed until Raj checks.
- Next: Raj sets Preview env vars, redeploys, tests accounts + wallet on two phones, approves the merge.

### 2026-11-18 (session 16) — Kiss Wallet rules + wallet built
- Raj asked (yes/no) whether to theme the whole site around a kiss wallet where winners earn and losers owe kisses. Claude: **yes**, with 3 conditions (never blocks playing, light not debt-like, never buyable). Raj then asked for researched standard rules and a wallet for every person.
- Research: Online Gaming Act 2025 + Rules 2026 (other stakes, social game, OGAI classification), loss aversion, faucet/sink economy design, Octalysis loss/fear warning; reused session 10 relationship research.
- Wrote **`docs/KISS_WALLET_RULES.md`** (rules A1–G2) and built the wallet on branch **`feat/kiss-wallet`** (`9f9e89a`): wallets/khatas/kissLog collections, wallet API, settlement for Would You Rather and the couple quiz, stake picker (1/2/3/5), kiss result card, wallet page, header chip, privacy page + README. Details in section 3 "Kiss Wallet".
- Decisions (Claude, for Raj to review): balances not netted; tie = both win; only the owed person can mark received/forgive; a game counts only with two different wallets; old games/quizzes (no maker wallet) show no kiss UI; header "Account" link now desktop-only, wallet chip always visible; `.link-btn.full` min height 46 px (tap target).
- Tested: `npm run build` passes, no TypeScript errors. API (92 checks): create/auth/wrong token, win/tie/perfect bonus/bad stake, game counted once + locked rounds, daily cap 15 with "capped" history line, same wallet / no wallet not counted, received/forgive/gift rules + caps, stranger blocked, quiz bands 8/5/2/10 of 10, second quiz attempt not counted, rename visible to partner, delete cascade. Browser (Playwright, two isolated Chrome profiles) at **360, 390 and 1440 px, 30 checks each**: empty wallet, stake picker, share text, join badge, B wins 3, A sees "Riya wins 3", wallet page, rate card (movie disabled), history, gift, A can't mark received, private wallet link in a third browser, rules, quiz with stake + kiss card + wallet; no horizontal scroll, tap targets ≥ 38 px; no console errors. Old `/q/` quiz without wallet and legacy `/play/#` link: no kiss UI, no errors.
- Not tested: real Atlas cluster and real phones / WhatsApp in-app browser.
- Next: Raj tests the preview on two phones and approves the merge.

### 2026-11-18 (session 15) — "Earn Kisses" game designed
- Raj's idea: "Earn Kisses": partners send each other questions, truth or dare, challenges and other tasks over the link; answers earn kisses into a kiss wallet, paid when they meet.
- Research: competitor couple apps with tasks → points → coupons (Kyupid, Favour, Cutest Couple, BetweenUs, Couple Coupons/Couple Game, Couple Cards, Hint of Us); all app installs, none web-link, none "settle when you meet". Reused session 10 research on rewards in relationships and the Online Gaming Act.
- Proposed design in section 5 ("Game idea: Earn Kisses"): 8 earning modes, kiss rate card twist, guard rails, share card, data model, MVP scope, Kiss Day launch. Rated 8/10.
- No code changed. Waiting for Raj: name, build now vs. later, rate card + guard rails.

### 2026-11-18 (session 14) — Built Would You Rather + the reveal engine
- Raj's spec: Would You Rather for Couples with a prediction twist, built as the reusable "private answer → reveal" engine for Most Likely To, Never Have I Ever and Yes/No/Maybe. Claude sent a plan; Raj said OK (per-IP rate limit yes, games list on `/results/` yes, `rematchOf` left out).
- Built on branch `feat/would-you-rather` (not merged): engine `lib/reveal/` (config, rules, server-only `viewFor` privacy filter), `games` + `rateLimits` collections, `/api/game/` routes, 120 questions (`lib/wyrQuestions.ts`), landing page, creator flow `/games/would-you-rather/start/`, game link `/w/<id>/` with server-rendered WhatsApp preview, per-round reveal, final screen, rematch loop, creator waiting/progress/reveal, third-player block, private creator link, home card (HWDYKM stays featured), footer link, results list, privacy page update, README, 3 new Fluent 3D emoji (✈️ 2708, 🪔 1fa94, 🆚 1f19a).
- Also: MongoDB client now fails after 7 s (was 30 s) so users get the friendly "try again" screen before a Vercel function times out; this also helps quiz links.
- Tested: `npm run build` passes, no TypeScript errors. API called directly (45 checks): validation, stranger sees only public info, **no answer of the other player before the requester submits that round**, rounds locked/in order, tampered/missing tokens, concurrent joins (exactly 1 wins) and concurrent round submits, rate limit (30 then 429), old quiz API. Unit test: "matches-only" never sends the other player's answers. Browser (Playwright + Chrome, two isolated profiles = two phones) at **390 px and 360 px, 51 checks each**: landing (H1, 20 samples, JSON-LD), creator flow with swap + refresh mid-flow, share link + WhatsApp text, personal og:title + noindex in server HTML, B joins with a Hindi name, per-round reveal, refresh mid-round and on a reveal, A sees "4 of 10", B's own browser can't fetch future rounds, final screen, all answers, A's reveal on return, third person blocked, tampered stored token, bad private link, private link on another device, "Are you Meera?" guard, broken/expired links, rematch, results list, home card, old `/q/<id>/`, `/play/#…` and `/create/`; no horizontal scroll, tap targets ≥ 46 px, input font ≥ 16 px; no console errors. Production build without DB and with DB unreachable: friendly "Couldn't load this game" / "Couldn't create your game" (≈7 s), answers kept.
- Not tested: real Atlas cluster (sandbox can't reach it) and real phones / WhatsApp in-app browser. Raj to test on the preview.
- Security: Raj shared the preview Atlas user + password in chat; not stored in repo, docs or memory. Rotate it after testing.
- Next: Raj sets Preview env vars, tests on two phones, approves the merge.
- **Merged to `main`** (fast-forward, `1b96c35..6e7402a`) on Raj's go-ahead; Vercel production deployment completed. Claude could not open the live site from the sandbox, so Raj to check it on phones.
- Later the same session: Raj flagged the home "Play now" section on desktop as bad (WYR card half width, empty gradient, blank right half). Claude had only checked phone widths. Fixed: bento grid (featured 2/3 + WYR 1/3 at the same height on desktop, full-width side-by-side cards on tablet, stacked on phones), WYR card redesigned with its own gradient and a real question as art. Also on wide screens: landing-page sample questions and the "How it works" steps (both game pages) now use two columns. Checked at 1440, 1180, 1024, 820 and 390 px; the 2-profile flow test still passes at 390 and 360 px. Lesson: screenshot desktop and tablet widths too, not just phones.

### 2026-11-18 (session 13) — ChatGPT deep-research report reviewed
- Raj ran a ChatGPT deep-research prompt (written by Claude) and shared the report. Claude cross-checked the key claims.
- Report's main change: **replace Love Language Test with Most Likely To** in batch 1 (Love Language is a one-time assessment with no winner; Most Likely To is couple-native, replayable, scoreable). Claude agrees. Love Language → batch 2.
- Proposed batch 1 (final, waiting for Raj's OK): Free — How Well Do You Know Me (live), Would You Rather, Most Likely To, Truth or Dare (Mild), Never Have I Ever. Spicy — Spicy Truth or Dare, Naughty Never Have I Ever (a deck on the NHIE engine), Yes / No / Maybe.
- Adopted ideas from the report: "Prediction" twist across games (answer for yourself + guess your partner, points for correct guesses → gives every game a winner for the future Kiss Wallet); Yes/No/Maybe privacy enforced in the backend (the API never sends a partner's "No"); short games with a fixed number of rounds; track game start → link shared → partner joined → both finished → repeat → purchase.
- Verified: Paired's FAQ says Premium is $79.99 per couple per year (App Store also shows $39.99 and other prices). **Kulfi** (Indian, WooshAuto) is a couples-only app with Never Have I Ever, Who's More Likely To, Would You Rather — "answer privately, then reveal together". Foreplay (Couples Games): 13–15 games, US lifetime $34.99. Other apps already use partner prediction (Doodi, Twosome Quiz). **Could not verify "Jodi Reveal"** (Hinglish wedding quiz with invite links) — treat as unconfirmed.
- Implication: neither the games nor the private-reveal mechanic is unique. **Our edge = no install, no login, one WhatsApp link, India/Hinglish flavour, one payment for both partners.** Speed and reliability of joining matter most.
- Build order proposed: Would You Rather (private reveal + prediction) → Most Likely To → Never Have I Ever → Truth or Dare (deck) → upgrade How Well Do You Know Me to two-way prediction.

### 2026-11-18 (session 12) — Drop Love Calculator + FLAMES?
- Raj: Love Calculator and FLAMES feel "noob" and look like crush tools, not couple games. Asked to validate.
- Research: FLAMES apps describe it as a game for "teens and pre-teens who are beginning to explore the world of crushes"; love calculator apps/sites are almost all marketed as "you and your crush", audience incl. teenagers. 5lovelanguages.com: "love language test" 60.5K and "love language quiz" 27.1K US searches/month (Semrush, Oct 2026), ~1.1M visits in Oct 2026, 74% US traffic; they sell a premium report.
- Verdict (Claude): Raj is right. High traffic but wrong audience (singles/crushes, many minors), clashes with an 18+ zone and premium positioning, and those visitors don't play partner-link games or buy a Couple Pass. **Superseded: Love Calculator + FLAMES removed from batch 1** (maybe a small side tool much later, never core).
- Proposed replacement: **Love Language Test for Couples** (both take it, compare results; adult couple audience; write our own questions, avoid Chapman's trademarked "5 Love Languages" name; present as fun, not science; India demand unproven).
- New proposed batch 1 free 5: How Well Do You Know Me (live), Would You Rather for Couples, Never Have I Ever for Couples, Truth or Dare for Couples (Mild, Hinglish), Love Language Test for Couples. Spicy 3 unchanged. Build next: **Would You Rather for Couples** (creates the private-reveal engine), then Love Language Test. Waiting for Raj's OK.

### 2026-11-18 (session 11) — Next game
- Raj: Kiss Wallet on hold until earning rules are decided (rules discussion still to do). Asked which game to build next.
- Recommendation: **Love Calculator + FLAMES first** (largest India demand, smallest build, needs Google indexing time before Feb, funnels into game 1), then **Would You Rather** (builds the private-reveal engine reused by Never Have I Ever and Yes/No/Maybe). Waiting for Raj's OK.

### 2026-11-18 (session 10) — Kiss Wallet idea rated
- Raj: couple wallet where the winner earns kisses from the partner, kisses can be bet, paid tier adds other (sexual) rewards. Asked for a research-based rating.
- Research: communal vs exchange relationships (Clark & Mills), overjustification (Deci, Koestner & Ryan 1999), self-expansion (Aron et al. 2000), approach/avoidance sexual motives (Impett et al.), adult playfulness (Proyer), Love Bank (Harley), precedents (Kahnoodle, Kyupid, love-coupon apps), India Online Gaming Act 2025.
- Rating: 6/10 as described, 8/10 with fixes (kisses only in free; spicy = mutual-yes wishes with free skip; bet caps; never buyable). Details in section 5. Waiting for Raj's go-ahead.
- No code changed.

### 2026-11-18 (session 9) — Batch 1: known games only?
- Raj: batch 1 (5 free + 3 spicy) should be the most popular, already-known games, not new ones, so visitors know why they came.
- Research: Semrush search volumes (India love calculator / FLAMES; US truth or dare, never have I ever, would you rather), MAYA principle (Hekkert et al. 2003), yes/no/maybe list as an established sex-therapy tool, crowded truth-or-dare sites incl. Hinglish ones.
- Decision (Raj): batch 1 = known games only. Proposed lineup + one twist per game in section 5. Waiting for Raj to confirm the exact 8.
- No code changed.

### 2026-11-18 (session 8) — How many games?
- Raj asked: many games, or the 10 best Indian couple games free + 10 best spicy (free first, later Couple Pass)? Asked to ignore payment/legal for this question.
- Research: choice-overload meta-analysis (mixed, ~zero average effect), Jackbox pack design (5 per pack, separate 3-game Naughty Pack, "Party Starter" for where-to-start), competitor connectedcouples.app (10 free browser couple games), Google scaled content abuse, Indian wedding/couple games (Antakshari, ring-in-milk, joota chupai, shoe game), Paired complaints about features moving behind paywall.
- Proposed: 10 free + 10 spicy lineup built on ~5 shared engines, launched in two waves (5 free + 3 spicy by Feb 7). Details in section 5 "Game lineup". Waiting for Raj's OK.
- No code changed.

### 2026-11-18 (session 7) — Monetisation and 18+ research
- Raj: hold off on funnel tracking. Clarified the original goal: big crowd (India + global) and cheap paid premium features, including 18+ couple games (truth or dare, spicy scratch cards, sex-position games, a daily question for both partners), not AdSense. Asked whether to launch premium-only/limited and test with paid ads.
- Deep research written to the Claude Doc "KissAndQuiz — How to Make Money (Premium + 18+ Research)": https://claude.ai/artifact/Xfw312fPBtk7VhUKrgykPx (competitor prices, pricing in India, payment gateway / law / ads / hosting rules for 18+, premium-only vs freemium, ads test plan, free vs premium feature map, risks). Summary in section 5 "Monetisation plan".
- Proposed: Model B (free first game + one-time Couple Pass covering both partners); flagship paid feature Spicy Match (text only); "spicy, not explicit" (no illustrated sex-position game); founders' price; ₹10K Reels pre-order test in mid-January. Waiting for Raj's decisions.
- Decision (Raj): 18+ on its own subdomain, hint-style (no nudity/vulgar), goes live only after gateway approval of the 18+ content; normal games + payments launch first.
- No code changed.
- Next: Raj decides; buy domain; gateway approval with sample cards.

### 2026-11-18 (session 6) — Strategy review vs. original PDF
- Raj shared the founding "AI Couple Games — Brand Strategy" PDF and asked how to proceed. Compared it with what's built (table in section 4) and re-checked the web: Vercel Hobby terms, OpenNext on Cloudflare, AdSense content rules and new-site rejections, current couple trends, Valentine Week 2027 dates.
- Findings: code is ahead of the PDF's plan; domain, analytics and content/distribution are behind. We can't run the PDF's pass/fail test (30% send, 10% return) without tracking.
- Proposed (waiting for Raj): the Valentine's 2027 week-by-week plan in section 5; no ads before Feb 15; funnel tracking via a `fromQuiz` field; start videos in December.
- No code changed.
- Next: Raj confirms the plan and buys the domain; then funnel tracking + score card.

### 2026-11-18 (session 5) — UI redesign v2
- Raj asked for a professional, mobile-first redesign with animations and richer visuals than text + emoji. Researched 2026 UI trends (motion-first UI, tactile/"light skeuomorphic" buttons, bento/card grids, dopamine colours), couple apps (Paired's warm rebrand, partner-name framing), quiz-site patterns, Duolingo-style micro-interactions, and licences for 3D/animated emoji (Fluent Emoji = MIT; Noto animated = CC BY 4.0, not used).
- Decision (Claude, for Raj to review): design system **"Blush & Plum"** (see section 3), Fluent 3D + animated emoji, Bricolage Grotesque + Plus Jakarta Sans, CSS-only motion with reduce-motion support. No new runtime libraries (only the two font packages).
- Built on branch **`redesign-v2`** (merged to `main` the same night): every page restyled (home, game page, create, play, score, results, broken links, account, verify, privacy), sticky glass header + footer, sticky mobile CTA, default share image + favicon + Apple icon, FAQ + JSON-LD on the game page. Fixed contrast on pink and WhatsApp buttons. Partner sees no "Play free" button while playing (less distraction). Pages scroll to top on step change.
- Merged the redesign with session 3's account feature (account/verify/privacy pages restyled; results page keeps the signed-in quiz list; share screen keeps "save it to a free account").
- `metadataBase` now reads `SITE_URL` so share images get absolute URLs.
- Tested: production build passes; full flow on 390 px and 360 px phones (create → short link → partner plays → score → creator results), long-link fallback, Hindi name, broken/expired links, account sign-in with dev link, privacy page. No console errors except the expected 401 from `/api/me/` when signed out. Not yet checked on real phones or inside WhatsApp/Instagram in-app browsers.
- Raj reviewed the preview and approved. **Merged `redesign-v2` → `main`** (fast-forward). Raj saw no working account on the preview, most likely because Vercel's `MONGODB_URI`/Resend env vars are set for Production only (the preview then shows "Accounts are coming soon"). Production deploy of `1a3ab1a` reported success; Raj to confirm the account page works there.
- Decision (home page, for later): keep the single featured game while there is one. Once 3+ games are live: general hero + featured button picked from real play data + "Trending" row; special takeover for Valentine's Week. Needs analytics first.
- Next: test on real phones (WhatsApp/Instagram in-app browsers); then score-card image, analytics, Love Calculator/FLAMES.

### 2026-11-18 (session 4)
- Live at https://kissandquiz-mu.vercel.app with MongoDB + Resend configured: `/api/me/` returns `{"error":"signed_out","accounts":true}`.
- Test email setup: Resend domain happynewyear2027.in (sending verified; "receiving" MX not needed, keep it off), new send-only API key, `EMAIL_FROM=KissAndQuiz <login@happynewyear2027.in>`, `SITE_URL=https://kissandquiz-mu.vercel.app`. Switch to kissandquiz.com once bought.
- Next: Raj tests sign-in email + quiz flow on two phones; rotate Atlas password.

### 2026-11-18 (session 3)
- Decision (Raj): add **optional creator accounts** now (option A): name + email, **one profile per email**, sign in with an emailed link (no passwords). Partners never need an account (keeps the one-tap join).
- Built and pushed (`c04b53e`): users/loginTokens/sessions in MongoDB; `/account` (sign in, profile, quiz list, rename, log out, delete account with its quizzes and results), `/account/verify`, `/privacy`; quizzes made while signed in are saved to the account; quizzes made on the phone are claimed on sign-in; results readable on any signed-in phone. Email via Resend (free: 3,000/month, 100/day, needs a verified domain).
- Tested locally (in-memory store, dev sign-in links): sign up, same email on a 2nd phone keeps the first name, results via account, quiz created while signed in, rename, reused link rejected, bad email / no consent rejected, rate limit (4th link → 429), stranger can't read results, logout, delete cascade (partner link then shows "expired"). No console errors.
- Next: Raj connects MongoDB and tests on phones; buy domain → Resend → env vars to switch accounts on.

### 2026-11-18 (session 2)
- Built the backend (commit `dc813a3`): short links `/q/<id>/`, creator results page `/results/`, personal WhatsApp preview, partner name (optional), server-side scoring, max 10 results per quiz, 180-day auto-delete, creator secret token (only hash stored). Old `/play/#…` links unchanged; create falls back to them if the API is unavailable.
- Decision: MongoDB Atlas Free + Next.js API routes on Vercel. Static export removed (superseded the "no backend / static export" decision because creator results need a database).
- Tested locally with the in-memory store: full create → play → results flow, private results link on another device, wrong token, tampered input, replay not double-saved, legacy links, expired/broken links, production fallback when DB is missing. No console errors. Could not test against the real Atlas cluster from the sandbox (network blocked).
- Security: Raj shared the DB password in chat; it is not stored in the repo, context or memory. Raj to rotate it after setup.
- Next: Raj sets `MONGODB_URI` in Vercel and tests on phones; then OG/score-card images.

### 2026-11-18
- Decision (Raj): **partner only** plays a quiz. No friends leaderboard. (Supersedes the "let friends play" option in Research 2, gap 6.) Mirror mode stays on the later list.
- Raj asked about backend platform and MongoDB. Recommendation: keep backend on Vercel (Next.js API routes), MongoDB Atlas Free is fine for this data. Waiting for go-ahead.
- Next: on go-ahead, build short links + creator results page.

### 2026-11-17 (session 5)
- Deep research: how quiz-by-link games are designed (BuddyMeter-style friendship quiz sites, couple quiz tools, Paired), what couples search for, AI Overview impact, India ad RPM, hosting terms, DPDP Act. Findings in section 4 → "Research 2".
- Verdict: game 1's core loop is right; biggest gaps are creator-side results, score-card image, personalised/short links, custom questions, one taker per link.
- Platform direction (proposed): interactive tools and games, not article lists; India hooks (Love Calculator/FLAMES, Valentine Week, Hinglish).
- Flagged risk: Vercel Hobby forbids commercial use; Cloudflare Pages recommended.
- Pending decisions for Raj: (1) move to Cloudflare Pages, (2) add a small backend for short links + creator results, (3) partner-only vs. friends-can-play leaderboard.
- Decision (Raj, same day): **stay on Vercel** for now; buy Vercel Pro later if needed. Fine while the site makes no money. Revisit before any ads/affiliate/payments. Decision (1) closed; (2) and (3) still open.
- Next: Raj decides; then OG + score-card image, then backend.

### 2026-11-17 (session 4)
- Audited game 1 end to end and fixed everything found:
  - Create: added Back/Next, 🔄 swap question, review screen with tap-to-edit and change name, saved draft across refresh, native share button (Instagram/Telegram), "Edit answers" and "New quiz" on the share screen, progress bar now reaches 100%.
  - Play: replaced the 0.9s auto-jump with explicit Next/Back; one guess per question, locked after reveal; shows "{name}'s answer" and "{name} picked X"; results page has "See all answers" review, native share and "Play again"; refresh resumes; pasting a new link in the same tab loads it; `{name}` replaced everywhere.
  - Links: stricter decoding (name cap, dedupe, invalid pairs dropped); pluralisation fix.
  - SEO/share: `/play/` has its own share title and is `noindex`; `/create/` has its own title.
- Question bank: researched popular "how well do you know me" lists (The Knot, Paired, Bonobology, Marriage.com, AhaSlides, MyHeartCraft). Common themes: favourites, habits, personality, love, childhood, future, funny what-ifs. Wrote **61 new multiple-choice questions** (indexes 20–80), India-flavoured but global. Added a `category` to every question.
- Decision: retired 3 old questions instead of deleting them (old links still work): #2 favourite food (too few options; replaced by #20 cuisine and #29 comfort meal), #9 emoji (creator and partner were asked different things; replaced by #39), #14 who says sorry first ("Me/You" flips meaning for the partner). Rule added: every question must be about the creator only, no "me/you" options.
- Decision: keep questions static in code for now. If we add a database later, the array index stays the question ID.
- Verified: the 20 old questions are unchanged; 2,000 random picks were valid; browser test of both flows on mobile, old-format links with retired questions, tampered and broken links — no console errors. Pushed as `7c8f515`.
- Idea for later: let creators write one custom question of their own (e.g. "Where did we first meet?"), which needs the free-text answer stored in the link.
- Next: test on real phones, buy the domain, add the share image.

### 2026-11-17 (session 3)
- First Vercel deploy is live.
- Decision (Raj): KissAndQuiz is a **store of many couple games**, not one quiz. Home page redesigned as a game store: responsive card grid (1/2/3 columns), "Play now" section (game 1) and "Coming soon" section (Would You Still Love Me If…, Couple Ludo with Dares, Truth or Dare, Deep Questions Deck, Date Night Scratch-off, Daily Couple Question).
- Game 1 moved to its own page `/games/how-well-do-you-know-me/`. URL convention for new games: `/games/<slug>/`. `/create/` and `/play/` were not moved, so old shared links still work.
- Coming-soon cards are not clickable yet (no "notify me", since we have no backend).
- Build passes; checked on desktop and mobile. Pushed as `71ee823`.
- Next: test on two phones, buy the domain, add the share image.

### 2026-11-17 (session 2)
- First Vercel deploy was blocked: Next.js 15.5.6 has a security vulnerability (CVE-2025-66478).
- Upgraded to next 15.5.29 and react/react-dom 19.2.9 (exact versions), ran `npm audit fix`. Build passes. Pushed as `1908ed3`.
- Decision: stay on Next.js 15 (latest backport patch) for now, not 16, to avoid breaking changes. Remaining `npm audit` warnings (PostCSS inside Next, sharp) are build-time only and don't ship in the static site; revisit when moving to Next 16.
- Next: confirm deploy, test on two phones, buy the domain, add the share image.

### 2026-11-17
- Researched the niche, couple games and brand names (three Claude Docs above).
- Chose the brand **KissAndQuiz**, domain **kissandquiz.com**.
- Created the GitHub repo and pushed the starter site with game 1 ("How Well Do You Know Me?"). Build passes; quiz link round-trip tested, including Hindi and emoji.
- Next: buy the domain, deploy on Vercel, add the share image.
