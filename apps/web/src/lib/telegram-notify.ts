export async function sendTelegramMessage(
  chatId: number,
  text: string,
  opts?: { parseMode?: "HTML" | "Markdown" }
): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.warn("TELEGRAM_BOT_TOKEN missing — Telegram notification skipped");
    return false;
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: opts?.parseMode,
    }),
  });

  if (!res.ok) {
    console.error("Telegram sendMessage failed:", await res.text());
    return false;
  }

  return true;
}
