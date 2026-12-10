// Telegram ⇄ Earn a Kiss bot. Turns Telegram updates into bot events and bot replies into
// Bot API calls. A WhatsApp adapter later only needs the same two jobs. Server-only.
import "server-only";
import { MENU, type BotEvent, type Buttons, type Messenger } from "@/lib/eak/bot";
import { botUsername, tg } from "./api";

type TgUser = { id: number; is_bot?: boolean; first_name?: string };
type TgChat = { id: number; type: string };
export type TgUpdate = {
  update_id: number;
  message?: { message_id: number; from?: TgUser; chat: TgChat; text?: string };
  callback_query?: { id: string; from: TgUser; data?: string; message?: { message_id: number; chat: TgChat } };
};

/** Only private chats with people; groups, channels and other bots are ignored. */
export function toEvent(u: TgUpdate): BotEvent | null {
  if (u.message) {
    const m = u.message;
    if (!m.from || m.from.is_bot || m.chat.type !== "private" || typeof m.text !== "string") return null;
    const who = { id: `tg:${m.from.id}`, chatId: m.chat.id, firstName: m.from.first_name };
    const start = /^\/start(?:@\w+)?(?:\s+(\S+))?/.exec(m.text);
    if (start) return { kind: "start", who, payload: start[1] };
    return { kind: "text", who, text: m.text.slice(0, 1000) };
  }
  if (u.callback_query) {
    const c = u.callback_query;
    if (c.from.is_bot || !c.message || c.message.chat.type !== "private" || !c.data) return null;
    return {
      kind: "tap",
      who: { id: `tg:${c.from.id}`, chatId: c.message.chat.id, firstName: c.from.first_name },
      data: c.data.slice(0, 64),
      tapId: c.id,
      messageId: c.message.message_id,
    };
  }
  return null;
}

function markup(buttons?: Buttons, menu?: boolean) {
  if (buttons?.length) {
    return {
      inline_keyboard: buttons.map((row) => row.map((btn) => (btn.url ? { text: btn.text, url: btn.url } : { text: btn.text, callback_data: btn.data ?? "noop" }))),
    };
  }
  if (menu) {
    return {
      keyboard: [[{ text: MENU.ask }], [{ text: MENU.kisses }, { text: MENU.page }], [{ text: MENU.help }]],
      resize_keyboard: true,
      is_persistent: true,
    };
  }
  return undefined;
}

export function telegramMessenger(origin: string): Messenger {
  return {
    origin,
    async send(chatId, html, opts) {
      const r = await tg<{ message_id: number }>("sendMessage", {
        chat_id: chatId,
        text: html,
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
        reply_markup: markup(opts?.buttons, opts?.menu),
      });
      return r.message_id;
    },
    async edit(chatId, messageId, html, buttons) {
      await tg("editMessageText", {
        chat_id: chatId,
        message_id: messageId,
        text: html,
        parse_mode: "HTML",
        link_preview_options: { is_disabled: true },
        ...(buttons?.length ? { reply_markup: markup(buttons) } : {}),
      });
    },
    async ack(tapId, text) {
      try {
        await tg("answerCallbackQuery", { callback_query_id: tapId, ...(text ? { text } : {}) });
      } catch {
        /* a late ack (after ~15 s) fails harmlessly */
      }
    },
    async inviteLink(code) {
      return `https://t.me/${await botUsername()}?start=j_${code}`;
    },
  };
}

/** Commands shown in Telegram's "/" menu. */
export const COMMANDS = [
  { command: "ask", description: "Ask your partner a question" },
  { command: "kisses", description: "Who owes whom" },
  { command: "page", description: "Your private page on the website" },
  { command: "invite", description: "Invite your partner" },
  { command: "daily", description: "Turn the evening question idea on" },
  { command: "stop", description: "Turn the evening question idea off" },
  { command: "unpair", description: "Unpair from your partner" },
  { command: "delete", description: "Delete all your data" },
];
