import "server-only";
import { readFeriSettings, writeFeriSettings } from "@/lib/feri/settings";

const api = (token: string, method: string) => `https://api.telegram.org/bot${token}/${method}`;

/** Finds the chat of whoever last wrote to the bot, e.g. "Start". */
export async function findTelegramChat(token: string): Promise<string | null> {
  try {
    const r = await fetch(api(token, "getUpdates"), { cache: "no-store" });
    const j = (await r.json()) as { result?: { message?: { chat?: { id?: number } } }[] };
    const id = j.result?.reverse().find((u) => u.message?.chat?.id)?.message?.chat?.id;
    return id ? String(id) : null;
  } catch {
    return null;
  }
}

export async function validTelegramToken(token: string): Promise<boolean> {
  try {
    const r = await fetch(api(token, "getMe"), { cache: "no-store" });
    return r.ok;
  } catch {
    return false;
  }
}

/** Sends a short notice to the person's phone. Does nothing without a bot. */
export async function sendTelegram(text: string): Promise<boolean> {
  const tg = readFeriSettings().telegram;
  if (!tg?.botToken) return false;
  let chatId = tg.chatId;
  if (!chatId) {
    chatId = (await findTelegramChat(tg.botToken)) ?? undefined;
    if (!chatId) return false;
    writeFeriSettings((s) => ({ ...s, telegram: { ...s.telegram, chatId } }));
  }
  const r = await fetch(api(tg.botToken, "sendMessage"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  }).catch(() => null);
  return !!r?.ok;
}
