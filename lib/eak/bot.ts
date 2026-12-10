// Earn a Kiss bot: the conversation logic, written against a small `Messenger` interface so the
// same code can run on Telegram now and WhatsApp later (only the adapter changes).
// Flow and rules: docs/EARN_A_KISS_BOT.md. Kisses go into the Kiss Wallet (docs/KISS_WALLET_RULES.md).
import "server-only";
import { randomBytes } from "crypto";
import { cleanName } from "@/lib/reveal/rules";
import {
  hashToken,
  newSecret,
  newWalletId,
  store,
  type BotUserDoc,
  type CoupleDoc,
  type KissQuestionDoc,
} from "@/lib/store";
import { DAILY_GAME_CAP, khataId, rateCardSplit } from "@/lib/wallet/rules";
import { settleGame } from "@/lib/wallet/server";
import { suggestIdeas } from "./ai";
import { ideaOfTheDay } from "./bank";
import {
  AI_PER_WINDOW,
  AI_WINDOW_MINUTES,
  ANSWER_DAYS,
  INVITE_RE,
  KISS_PER_QUESTION,
  MOODS,
  OPEN_MAX,
  OPTIONS_MAX,
  QUESTION_ID_RE,
  QUESTION_MAX,
  USER_PER_MINUTE,
  cleanText,
  esc,
  kissWord,
  moodOf,
  parseOptions,
  winnerOf,
} from "./rules";

// ---------- the chat app side ----------
export type Button = { text: string; data?: string; url?: string };
export type Buttons = Button[][];

export interface Messenger {
  /** Send an HTML message. `menu` shows the main keyboard. Returns the message ID. */
  send(chatId: number, html: string, opts?: { buttons?: Buttons; menu?: boolean }): Promise<number | undefined>;
  /** Replace a message's text and buttons (no buttons = remove them). */
  edit(chatId: number, messageId: number, html: string, buttons?: Buttons): Promise<void>;
  /** Answer a button tap (small toast). */
  ack(tapId: string, text?: string): Promise<void>;
  /** Link that opens the bot with an invite code. */
  inviteLink(code: string): Promise<string>;
  /** Website origin for private wallet links, e.g. https://kissandquiz.com */
  origin: string;
}

export type Who = { id: string; chatId: number; firstName?: string };
export type BotEvent =
  | { kind: "start"; who: Who; payload?: string }
  | { kind: "text"; who: Who; text: string }
  | { kind: "tap"; who: Who; data: string; tapId: string; messageId?: number };

export const MENU = { ask: "💋 Ask a question", kisses: "👛 My kisses", page: "🌐 My page", help: "❓ Help" };

const DAY_MS = 86_400_000;

function randomId(len: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let s = "";
  for (const b of randomBytes(len)) s += chars[b % chars.length];
  return s;
}

const b = (s: string) => `<b>${esc(s)}</b>`;

// ---------- helpers ----------
type Ctx = { io: Messenger; me: BotUserDoc; now: Date; firstName?: string };

async function loadUser(who: Who, now: Date): Promise<BotUserDoc> {
  const u = await store().getBotUser(who.id);
  if (u) {
    if (u.chatId !== who.chatId || now.getTime() - u.lastActiveAt.getTime() > 60 * 60 * 1000) {
      await store().updateBotUser(u._id, { chatId: who.chatId, lastActiveAt: now });
      u.chatId = who.chatId;
      u.lastActiveAt = now;
    }
    return u;
  }
  const doc: BotUserDoc = { _id: who.id, chatId: who.chatId, createdAt: now, lastActiveAt: now };
  try {
    await store().insertBotUser(doc);
  } catch (err) {
    if ((err as { code?: number }).code !== 11000) throw err; // two first messages at once
  }
  return (await store().getBotUser(who.id)) ?? doc;
}

async function patch(ctx: Ctx, p: Partial<Omit<BotUserDoc, "_id">>) {
  await store().updateBotUser(ctx.me._id, p);
  Object.assign(ctx.me, p);
}

function ready(u: BotUserDoc): boolean {
  return Boolean(u.name && u.adult && u.walletId);
}

/** The partner (if the couple is complete). */
async function partnerOf(u: BotUserDoc): Promise<{ couple: CoupleDoc; partner: BotUserDoc } | null> {
  if (!u.coupleId) return null;
  const couple = await store().getCouple(u.coupleId);
  if (!couple || !couple.b) return null;
  const pid = couple.a === u._id ? couple.b : couple.a;
  const partner = await store().getBotUser(pid);
  return partner ? { couple, partner } : null;
}

async function balances(me: BotUserDoc, partner: BotUserDoc): Promise<{ owedToMe: number; iOwe: number }> {
  if (!me.walletId || !partner.walletId) return { owedToMe: 0, iOwe: 0 };
  const k = await store().getKhata(khataId(me.walletId, partner.walletId));
  return { owedToMe: k?.owed[me.walletId] ?? 0, iOwe: k?.owed[partner.walletId] ?? 0 };
}

function walletUrl(io: Messenger, u: BotUserDoc): string | null {
  return u.walletId && u.walletToken ? `${io.origin}/wallet/#${u.walletId}.${u.walletToken}` : null;
}

function moodButtons(): Buttons {
  const rows: Buttons = [];
  for (let i = 0; i < MOODS.length; i += 2) rows.push(MOODS.slice(i, i + 2).map((m) => ({ text: m.label, data: `mood:${m.key}` })));
  rows.push([{ text: "✍️ Write my own", data: "own" }]);
  return rows;
}

// ---------- onboarding ----------
async function askName(ctx: Ctx, firstName?: string) {
  await patch(ctx, { step: "name" });
  const first = cleanName(firstName);
  await ctx.io.send(
    ctx.me.chatId,
    `Hi 👋 I'm the <b>Earn a Kiss</b> bot by KissAndQuiz.\n\n` +
      `Ask your partner a question about you. Right answer → they earn a kiss from you. Wrong → you earn one from them 😘. Kisses are paid when you meet.\n\n` +
      `First, what's your name? (Your partner will see it.)`,
    first ? { buttons: [[{ text: `Use "${first}"`, data: "name:use" }]] } : undefined,
  );
}

async function askAdult(ctx: Ctx) {
  await ctx.io.send(ctx.me.chatId, `Nice to meet you, ${b(ctx.me.name!)}! One check: are you and your partner both 18 or older?`, {
    buttons: [[{ text: "✅ Yes, we're both 18+", data: "adult:yes" }], [{ text: "No", data: "adult:no" }]],
  });
}

async function makeWallet(ctx: Ctx) {
  if (ctx.me.walletId) return;
  const token = newSecret();
  for (let i = 0; i < 3; i++) {
    const id = newWalletId();
    try {
      await store().insertWallet({ _id: id, name: ctx.me.name!, tokenHash: hashToken(token), createdAt: ctx.now, lastActiveAt: ctx.now });
      await patch(ctx, { walletId: id, walletToken: token });
      return;
    } catch (err) {
      if ((err as { code?: number }).code !== 11000) throw err;
    }
  }
  throw new Error("could not create wallet");
}

/** Continue sign-up wherever it stopped. Returns true when the user is fully set up. */
async function continueSetup(ctx: Ctx): Promise<boolean> {
  if (!ctx.me.name) {
    await askName(ctx, ctx.firstName);
    return false;
  }
  if (!ctx.me.adult) {
    await askAdult(ctx);
    return false;
  }
  await makeWallet(ctx);
  return true;
}

async function sendInvite(ctx: Ctx): Promise<void> {
  let code = ctx.me.coupleId;
  const existing = code ? await store().getCouple(code) : null;
  if (existing?.b) return showHome(ctx); // already paired
  if (!existing) {
    for (let i = 0; i < 3; i++) {
      const c = randomId(8);
      try {
        await store().insertCouple({ _id: c, a: ctx.me._id, createdAt: ctx.now, updatedAt: ctx.now });
        code = c;
        break;
      } catch (err) {
        if ((err as { code?: number }).code !== 11000) throw err;
      }
    }
    await patch(ctx, { coupleId: code });
  }
  const link = await ctx.io.inviteLink(code!);
  const shareText = `${ctx.me.name} wants to play Earn a Kiss with you 😘 Tap to join:`;
  await ctx.io.send(
    ctx.me.chatId,
    `Now invite your partner 💌\n\nSend them this link. When they open it and tap Start, you're paired:\n${esc(link)}`,
    {
      buttons: [
        [{ text: "Send on WhatsApp", url: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${link}`)}` }],
        [{ text: "Send on Telegram", url: `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(shareText)}` }],
      ],
      menu: true,
    },
  );
}

async function join(ctx: Ctx, code: string) {
  const couple = await store().getCouple(code);
  if (!couple) {
    await patch(ctx, { pendingJoin: null });
    await ctx.io.send(ctx.me.chatId, "This invite link is old or wrong 🤔 Ask your partner to send a new one (/invite in the bot).", { menu: true });
    return;
  }
  if (couple.a === ctx.me._id) {
    await patch(ctx, { pendingJoin: null });
    await ctx.io.send(ctx.me.chatId, "That's your own invite link 😄 Send it to your partner.", { menu: true });
    return;
  }
  if (couple.b && couple.b !== ctx.me._id) {
    await patch(ctx, { pendingJoin: null });
    await ctx.io.send(ctx.me.chatId, "This invite was already used by someone else. Ask your partner for a new one.", { menu: true });
    return;
  }
  const mine = await partnerOf(ctx.me);
  if (mine && mine.couple._id !== code) {
    await patch(ctx, { pendingJoin: null });
    await ctx.io.send(ctx.me.chatId, `You're already paired with ${b(mine.partner.name ?? "your partner")}. To change partner, send /unpair first.`, { menu: true });
    return;
  }
  // Drop my own unused invite, if any.
  if (ctx.me.coupleId && ctx.me.coupleId !== code) await store().deleteCouple(ctx.me.coupleId);
  if (couple.b !== ctx.me._id && !(await store().joinCouple(code, ctx.me._id, ctx.now))) {
    await patch(ctx, { pendingJoin: null });
    await ctx.io.send(ctx.me.chatId, "This invite was just used by someone else. Ask your partner for a new one.", { menu: true });
    return;
  }
  await patch(ctx, { coupleId: code, pendingJoin: null });
  const inviter = await store().getBotUser(couple.a);
  const iname = inviter?.name ?? "your partner";
  await ctx.io.send(ctx.me.chatId, `💞 You're paired with ${b(iname)}!\n\nAsk ${esc(iname)} your first question, or wait for theirs.`, {
    buttons: [[{ text: `💋 Ask ${iname}`, data: "ask" }]],
    menu: true,
  });
  if (inviter) {
    await safeSend(ctx.io, inviter.chatId, `💞 ${b(ctx.me.name!)} joined! You're paired.\n\nAsk ${esc(ctx.me.name!)} your first question 👇`, {
      buttons: [[{ text: `💋 Ask ${ctx.me.name}`, data: "ask" }]],
      menu: true,
    });
  }
}

async function safeSend(io: Messenger, chatId: number, html: string, opts?: { buttons?: Buttons; menu?: boolean }) {
  try {
    return await io.send(chatId, html, opts);
  } catch (err) {
    console.error("eak send failed", (err as Error).message);
    return undefined;
  }
}

/** After name + 18+ are done: join a pending invite, or send our own invite, or show home. */
async function afterSetup(ctx: Ctx) {
  if (ctx.me.pendingJoin) return join(ctx, ctx.me.pendingJoin);
  if (!(await partnerOf(ctx.me))) return sendInvite(ctx);
  return showHome(ctx);
}

async function showHome(ctx: Ctx): Promise<void> {
  const p = await partnerOf(ctx.me);
  if (!p) return sendInvite(ctx);
  await ctx.io.send(
    ctx.me.chatId,
    `You're playing with ${b(p.partner.name ?? "your partner")} 💞\n\n` +
      `${esc(MENU.ask)}: pick a mood, choose one of 5 questions (or write your own), mark the right answer, send.\n` +
      `Right answer → ${esc(p.partner.name ?? "they")} earns a kiss from you. Wrong → you earn one.\n\n` +
      `${esc(MENU.kisses)}: who owes whom.\n${esc(MENU.page)}: your full page on the website.\n\n` +
      `/stop turns off the daily idea · /daily turns it on · /unpair · /delete`,
    { menu: true },
  );
}

// ---------- asking ----------
async function startAsk(ctx: Ctx) {
  const p = await partnerOf(ctx.me);
  if (!p) return sendInvite(ctx);
  const open = await store().countOpenKissQuestions(ctx.me._id, new Date(ctx.now.getTime() - ANSWER_DAYS * DAY_MS));
  if (open >= OPEN_MAX) {
    await ctx.io.send(ctx.me.chatId, `You already have ${open} questions waiting for ${b(p.partner.name ?? "your partner")} ⏳ Wait till they answer some.`, { menu: true });
    return;
  }
  await patch(ctx, { step: null, draft: null });
  await ctx.io.send(ctx.me.chatId, `What's the mood today? I'll suggest 5 questions for ${b(p.partner.name ?? "your partner")}.`, {
    buttons: moodButtons(),
  });
}

async function suggest(ctx: Ctx, moodKey: string, messageId?: number) {
  const mood = moodOf(moodKey);
  const p = await partnerOf(ctx.me);
  if (!mood || !p) return startAsk(ctx);
  const windowId = Math.floor(ctx.now.getTime() / (AI_WINDOW_MINUTES * 60_000));
  let allowAi = true;
  try {
    allowAi = (await store().hitRate(`eak-ai:${ctx.me._id}:${windowId}`)) <= AI_PER_WINDOW;
  } catch {
    allowAi = false;
  }
  const { ideas } = await suggestIdeas({ mood: mood.key, asker: ctx.me.name!, partner: p.partner.name ?? "partner", allowAi });
  await patch(ctx, { step: null, draft: { mood: mood.key, sugg: ideas } });
  const list = ideas
    .map((i, n) => `${n + 1}. ${b(i.q)}\n    <i>${esc(i.options.join(" · "))}</i>`)
    .join("\n\n");
  const html = `${esc(mood.label)} questions for ${b(p.partner.name ?? "your partner")}:\n\n${list}\n\nPick one 👇`;
  const buttons: Buttons = [
    ideas.map((_, n) => ({ text: String(n + 1), data: `sug:${n}` })),
    [
      { text: "🔄 New ideas", data: `mood:${mood.key}` },
      { text: "✍️ Write my own", data: "own" },
    ],
  ];
  if (messageId) {
    try {
      await ctx.io.edit(ctx.me.chatId, messageId, html, buttons);
      return;
    } catch {
      /* fall through to a new message */
    }
  }
  await ctx.io.send(ctx.me.chatId, html, { buttons });
}

async function askCorrect(ctx: Ctx) {
  const d = ctx.me.draft!;
  await patch(ctx, { step: "pick_correct" });
  await ctx.io.send(ctx.me.chatId, `${b(d.q!)}\n\nWhich one is the right answer? (Only you know 😉)`, {
    buttons: d.options!.map((o, i) => [{ text: o, data: `cor:${i}` }]),
  });
}

async function confirm(ctx: Ctx) {
  const d = ctx.me.draft!;
  const p = await partnerOf(ctx.me);
  if (!p) return sendInvite(ctx);
  const pn = p.partner.name ?? "your partner";
  await patch(ctx, { step: "confirm" });
  await ctx.io.send(
    ctx.me.chatId,
    `Ready? 💌\n\n${b(d.q!)}\n${d.options!.map((o, i) => `${i === d.correct ? "✅" : "▫️"} ${esc(o)}`).join("\n")}\n\n` +
      `If ${esc(pn)} gets it right, ${esc(pn)} earns ${kissWord(KISS_PER_QUESTION)} from you. If not, you earn ${kissWord(KISS_PER_QUESTION)} from ${esc(pn)}.`,
    {
      buttons: [
        [{ text: `💌 Send to ${pn}`, data: "send" }],
        [
          { text: "✏️ Start over", data: "ask" },
          { text: "✖️ Cancel", data: "cancel" },
        ],
      ],
    },
  );
}

async function sendQuestion(ctx: Ctx) {
  const d = ctx.me.draft;
  if (ctx.me.step !== "confirm" || !d?.q || !d.options || d.correct === undefined) return startAsk(ctx);
  const p = await partnerOf(ctx.me);
  if (!p) return sendInvite(ctx);
  const open = await store().countOpenKissQuestions(ctx.me._id, new Date(ctx.now.getTime() - ANSWER_DAYS * DAY_MS));
  if (open >= OPEN_MAX) {
    await ctx.io.send(ctx.me.chatId, `You already have ${open} questions waiting ⏳ Wait till some are answered.`, { menu: true });
    return;
  }
  const q: KissQuestionDoc = {
    _id: randomId(10),
    couple: p.couple._id,
    from: ctx.me._id,
    to: p.partner._id,
    text: d.q,
    options: d.options,
    correct: d.correct,
    status: "open",
    createdAt: ctx.now,
  };
  await store().insertKissQuestion(q);
  await patch(ctx, { step: null, draft: null });
  const me = ctx.me.name!;
  const msgId = await safeSend(
    ctx.io,
    p.partner.chatId,
    `💌 ${b(me)} asked you:\n\n${b(q.text)}\n\nRight answer → you earn ${kissWord(KISS_PER_QUESTION)} from ${esc(me)}. Wrong → you owe ${esc(me)} ${kissWord(KISS_PER_QUESTION)} 😜`,
    { buttons: q.options.map((o, i) => [{ text: o, data: `ans:${q._id}:${i}` }]) },
  );
  if (!msgId) {
    await store().deleteKissQuestion(q._id);
    await ctx.io.send(
      ctx.me.chatId,
      `I couldn't reach ${b(p.partner.name ?? "your partner")} 😕 They may have stopped the bot. Ask them to open it again.`,
      { menu: true },
    );
    return;
  }
  await store().updateKissQuestion(q._id, { msg: { chatId: p.partner.chatId, messageId: msgId } });
  await ctx.io.send(ctx.me.chatId, `Sent to ${b(p.partner.name ?? "your partner")} 💌 I'll tell you when they answer.`, { menu: true });
}

// ---------- answering ----------
async function answer(ctx: Ctx, qid: string, choice: number, tapId: string, messageId?: number) {
  const q = QUESTION_ID_RE.test(qid) ? await store().getKissQuestion(qid) : null;
  if (!q || q.to !== ctx.me._id) return ctx.io.ack(tapId, "This question isn't for you.");
  if (q.status !== "open") return ctx.io.ack(tapId, "Already answered ✅");
  if (!Number.isInteger(choice) || choice < 0 || choice >= q.options.length) return ctx.io.ack(tapId);
  if (ctx.now.getTime() - q.createdAt.getTime() > ANSWER_DAYS * DAY_MS) return ctx.io.ack(tapId, "This question expired ⌛");
  if (!(await store().answerKissQuestion(q._id, ctx.me._id, choice, ctx.now))) return ctx.io.ack(tapId, "Already answered ✅");
  await ctx.io.ack(tapId);

  const asker = await store().getBotUser(q.from);
  const askerName = asker?.name ?? "your partner";
  const right = winnerOf(q.correct, choice) === "answerer";
  // Wallet order: 0 = asker, 1 = answerer.
  const applied = await settleGame({
    wallets: [asker?.walletId, ctx.me.walletId],
    outcome: { winner: right ? 1 : 0, earnings: [{ to: right ? 1 : 0, amount: KISS_PER_QUESTION, kind: "win" }] },
    game: { type: "eak", id: q._id },
    label: q.text.slice(0, 80),
    at: ctx.now,
  });
  const capped = applied !== null && applied[0] === 0;
  const capNote = capped ? `\n<i>(Today's limit of ${DAILY_GAME_CAP} kisses is reached, so this one didn't count.)</i>` : "";

  const mine = asker ? await balances(ctx.me, asker) : { owedToMe: 0, iOwe: 0 };
  const line = (owedToMe: number, iOwe: number, other: string) =>
    `\n\n👛 ${esc(other)} owes you ${owedToMe}${owedToMe >= 3 ? ` (${esc(rateCardSplit(owedToMe))})` : ""} · you owe ${esc(other)} ${iOwe}`;

  const verdictMe = right
    ? `✅ Correct! You earn ${kissWord(KISS_PER_QUESTION)} from ${esc(askerName)} 😘`
    : `❌ Not quite! ${esc(askerName)}'s answer: ${b(q.options[q.correct])}. You owe ${esc(askerName)} ${kissWord(KISS_PER_QUESTION)} 😜`;
  const myHtml = `${b(q.text)}\nYour answer: ${b(q.options[choice])}\n\n${verdictMe}${capNote}${line(mine.owedToMe, mine.iOwe, askerName)}`;
  const myButtons: Buttons = [[{ text: `💋 Your turn: ask ${askerName}`, data: "ask" }]];
  let edited = false;
  if (messageId) {
    try {
      await ctx.io.edit(ctx.me.chatId, messageId, myHtml, myButtons);
      edited = true;
    } catch {
      /* send instead */
    }
  }
  if (!edited) await ctx.io.send(ctx.me.chatId, myHtml, { buttons: myButtons });

  if (asker) {
    const theirs = await balances(asker, ctx.me);
    const verdictThem = right
      ? `✅ ${esc(ctx.me.name!)} got it right! ${esc(ctx.me.name!)} earns ${kissWord(KISS_PER_QUESTION)} from you 😘`
      : `❌ ${esc(ctx.me.name!)} got it wrong! You earn ${kissWord(KISS_PER_QUESTION)} from ${esc(ctx.me.name!)} 😎`;
    await safeSend(
      ctx.io,
      asker.chatId,
      `${b(ctx.me.name!)} answered ${b(q.options[choice])} to\n${b(q.text)}\n\n${verdictThem}${capNote}${line(theirs.owedToMe, theirs.iOwe, ctx.me.name!)}`,
      { buttons: [[{ text: "💋 Ask another", data: "ask" }]] },
    );
  }
}

// ---------- wallet / page ----------
async function showKisses(ctx: Ctx) {
  const p = await partnerOf(ctx.me);
  if (!p) return sendInvite(ctx);
  const pn = p.partner.name ?? "your partner";
  const { owedToMe, iOwe } = await balances(ctx.me, p.partner);
  const url = walletUrl(ctx.io, ctx.me);
  await ctx.io.send(
    ctx.me.chatId,
    `👛 ${b("Your kisses")}\n\n${esc(pn)} owes you: ${b(String(owedToMe))}${owedToMe >= 3 ? ` (${esc(rateCardSplit(owedToMe))})` : ""}\n` +
      `You owe ${esc(pn)}: ${b(String(iOwe))}\n\nPay up when you meet 😘 On your page you can mark kisses as received, forgive, or gift some.`,
    url ? { buttons: [[{ text: "🌐 Open my page", url }]] } : { menu: true },
  );
}

async function showPage(ctx: Ctx): Promise<void> {
  const url = walletUrl(ctx.io, ctx.me);
  if (!url) {
    await continueSetup(ctx);
    return;
  }
  await ctx.io.send(
    ctx.me.chatId,
    `🌐 Your private page: all your kisses, the history and the rate card.\n\nKeep this link to yourself: anyone with it can open your wallet.`,
    { buttons: [[{ text: "Open my page", url }]] },
  );
}

// ---------- leaving ----------
async function unpair(ctx: Ctx) {
  const p = await partnerOf(ctx.me);
  if (ctx.me.coupleId) await store().deleteCouple(ctx.me.coupleId);
  await patch(ctx, { coupleId: null, step: null, draft: null });
  if (p) {
    await store().updateBotUser(p.partner._id, { coupleId: null });
    await safeSend(ctx.io, p.partner.chatId, `${b(ctx.me.name ?? "Your partner")} unpaired. Your kisses stay on your page. Send /invite to pair again.`, {
      menu: true,
    });
  }
  await ctx.io.send(ctx.me.chatId, "Unpaired. Your kisses stay on your page. Send /invite to pair with someone.", { menu: true });
}

async function deleteAll(ctx: Ctx) {
  const p = await partnerOf(ctx.me);
  if (ctx.me.coupleId) {
    await store().deleteKissQuestions(ctx.me.coupleId);
    await store().deleteCouple(ctx.me.coupleId);
  }
  if (p) {
    await store().updateBotUser(p.partner._id, { coupleId: null });
    await safeSend(ctx.io, p.partner.chatId, `${b(ctx.me.name ?? "Your partner")} deleted their Earn a Kiss data. Send /invite to pair again.`, { menu: true });
  }
  if (ctx.me.walletId) await store().deleteWalletCascade(ctx.me.walletId);
  await store().deleteBotUser(ctx.me._id);
  await ctx.io.send(ctx.me.chatId, "Done. Your name, questions, kisses and wallet are deleted. Send /start any time to play again. 👋");
}

// ---------- entry point ----------
export async function handleEvent(ev: BotEvent, io: Messenger, now = new Date()): Promise<void> {
  // Spam guard per person per minute.
  try {
    if ((await store().hitRate(`eak-msg:${ev.who.id}:${Math.floor(now.getTime() / 60_000)}`)) > USER_PER_MINUTE) {
      if (ev.kind === "tap") await io.ack(ev.tapId, "Slow down 🙂");
      return;
    }
  } catch {
    /* rate store down: carry on */
  }

  const me = await loadUser(ev.who, now);
  const firstName = ev.who.firstName;
  const ctx: Ctx = { io, me, now, firstName };

  if (ev.kind === "start") {
    const code = ev.payload?.startsWith("j_") ? ev.payload.slice(2) : undefined;
    if (code && INVITE_RE.test(code)) await patch(ctx, { pendingJoin: code });
    if (!ready(me)) {
      if (await continueSetup(ctx)) return afterSetup(ctx);
      return;
    }
    return afterSetup(ctx);
  }

  if (ev.kind === "tap") {
    const [cmd, a1, a2] = ev.data.split(":");
    if (cmd === "ans") return answer(ctx, a1, Number(a2), ev.tapId, ev.messageId);
    await io.ack(ev.tapId);
    if (cmd === "name" && a1 === "use" && !me.name) {
      const n = cleanName(firstName);
      if (!n) return askName(ctx, firstName);
      await patch(ctx, { name: n, step: null });
      return askAdult(ctx);
    }
    if (cmd === "adult") {
      if (!me.name) return askName(ctx, firstName);
      if (a1 === "no") {
        await io.send(me.chatId, "Sorry, Earn a Kiss is only for couples who are both 18+. Nothing about you is kept. 🙏");
        await store().deleteBotUser(me._id);
        return;
      }
      await patch(ctx, { adult: true });
      await makeWallet(ctx);
      return afterSetup(ctx);
    }
    if (cmd === "delete") return a1 === "yes" ? deleteAll(ctx) : io.send(me.chatId, "OK, nothing deleted 🙂", { menu: true }).then(() => undefined);
    if (!ready(me)) {
      if (await continueSetup(ctx)) return afterSetup(ctx);
      return;
    }
    switch (cmd) {
      case "ask":
        return startAsk(ctx);
      case "mood":
        return suggest(ctx, a1, ev.messageId);
      case "sug": {
        const s = me.draft?.sugg?.[Number(a1)];
        if (!s) return startAsk(ctx);
        await patch(ctx, { draft: { ...me.draft, q: s.q, options: s.options.slice(0, OPTIONS_MAX), correct: undefined } });
        return askCorrect(ctx);
      }
      case "own": {
        const p = await partnerOf(me);
        if (!p) return sendInvite(ctx);
        await patch(ctx, { step: "own_q", draft: { ...(me.draft ?? {}), q: undefined, options: undefined } });
        await io.send(me.chatId, `✍️ Type your question for ${b(p.partner.name ?? "your partner")}. Make it about you, e.g. "What's my favourite sweet?"`);
        return;
      }
      case "cor": {
        const i = Number(a1);
        if (me.step !== "pick_correct" || !me.draft?.options || !(i >= 0 && i < me.draft.options.length)) return startAsk(ctx);
        await patch(ctx, { draft: { ...me.draft, correct: i } });
        return confirm(ctx);
      }
      case "send":
        return sendQuestion(ctx);
      case "cancel":
        await patch(ctx, { step: null, draft: null });
        await io.send(me.chatId, "Cancelled. Tap 💋 Ask a question any time.", { menu: true });
        return;
      case "unpair":
        return a1 === "yes" ? unpair(ctx) : io.send(me.chatId, "OK, still paired 💞", { menu: true }).then(() => undefined);
      default:
        return showHome(ctx);
    }
  }

  // ---- text ----
  const text = ev.text.trim();
  const cmd = text.startsWith("/") ? text.split(/[\s@]/)[0].toLowerCase() : null;

  if (me.step === "name" && !cmd) {
    const n = cleanName(text);
    if (!n) return askName(ctx, firstName);
    await patch(ctx, { name: n, step: null });
    return askAdult(ctx);
  }
  if (cmd === "/delete") {
    await io.send(me.chatId, "Delete everything: your name, questions, kisses and wallet? This can't be undone.", {
      buttons: [[{ text: "Yes, delete", data: "delete:yes" }, { text: "No", data: "delete:no" }]],
    });
    return;
  }
  if (!ready(me)) {
    if (await continueSetup(ctx)) return afterSetup(ctx);
    return;
  }
  if (cmd) {
    switch (cmd) {
      case "/ask":
        return startAsk(ctx);
      case "/kisses":
        return showKisses(ctx);
      case "/page":
        return showPage(ctx);
      case "/invite":
        return sendInvite(ctx);
      case "/stop":
        await patch(ctx, { dailyOff: true });
        await io.send(me.chatId, "Daily idea turned off. Send /daily to turn it back on.", { menu: true });
        return;
      case "/daily":
        await patch(ctx, { dailyOff: false });
        await io.send(me.chatId, "Daily idea is on 🌙 You'll get one question idea every evening.", { menu: true });
        return;
      case "/unpair":
        await io.send(me.chatId, "Unpair from your partner? Your kisses stay on your page.", {
          buttons: [[{ text: "Yes, unpair", data: "unpair:yes" }, { text: "No", data: "unpair:no" }]],
        });
        return;
      default:
        return showHome(ctx);
    }
  }
  if (text === MENU.ask) return startAsk(ctx);
  if (text === MENU.kisses) return showKisses(ctx);
  if (text === MENU.page) return showPage(ctx);
  if (text === MENU.help) return showHome(ctx);

  if (me.step === "own_q") {
    const q = cleanText(text, QUESTION_MAX);
    if (!q || q.length < 5) {
      await io.send(me.chatId, `Please type a question (5–${QUESTION_MAX} characters).`);
      return;
    }
    await patch(ctx, { step: "own_opts", draft: { ...(me.draft ?? {}), q } });
    await io.send(me.chatId, `Now send 2–4 answer options, ${b("one per line")}. For example:\nGulab jamun\nRasmalai\nJalebi`);
    return;
  }
  if (me.step === "own_opts") {
    const options = parseOptions(text);
    if (!options) {
      await io.send(me.chatId, "I need 2–4 different options, one per line (max 40 characters each). Try again 🙂");
      return;
    }
    await patch(ctx, { draft: { ...(me.draft ?? {}), options } });
    return askCorrect(ctx);
  }
  return showHome(ctx);
}

// ---------- daily nudge (cron) ----------
/** Send tonight's question idea to every paired user who hasn't turned it off. */
export async function sendDailyIdeas(io: Messenger, now = new Date(), limit = 500): Promise<{ sent: number; failed: number }> {
  const idea = ideaOfTheDay(now);
  const users = await store().listDailyBotUsers(new Date(now.getTime() - 30 * DAY_MS), limit);
  let sent = 0;
  let failed = 0;
  for (const u of users) {
    const p = await partnerOf(u);
    if (!p) continue;
    const pn = p.partner.name ?? "your partner";
    await store().updateBotUser(u._id, { step: null, draft: { mood: "romantic", sugg: [idea] } });
    const id = await safeSend(io, u.chatId, `🌙 Tonight's question idea for ${b(pn)}:\n\n${b(idea.q)}\n<i>${esc(idea.options.join(" · "))}</i>`, {
      buttons: [[{ text: "💋 Ask this", data: "sug:0" }], [{ text: "🎲 More ideas", data: "ask" }]],
    });
    if (id) sent++;
    else failed++;
    await new Promise((r) => setTimeout(r, 40)); // stay under Telegram's ~30 messages/second
  }
  return { sent, failed };
}
