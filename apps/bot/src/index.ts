import "./load-env.js";
import express from "express";
import { webhookCallback } from "grammy";
import { bot } from "./bot.js";
import { config } from "./config.js";
import { setupTelegramMenuButton } from "./setup-telegram.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "arzonqurilish-bot" });
});

async function startBot() {
  await setupTelegramMenuButton();

  if (config.webhookUrl) {
    app.use(`/webhook/${config.webhookSecret}`, webhookCallback(bot, "express"));
    await bot.api.setWebhook(`${config.webhookUrl}/webhook/${config.webhookSecret}`);
    console.log(`Webhook mode: ${config.webhookUrl}`);
    return;
  }

  // Clear webhook so long-polling receives updates (retry on transient network errors)
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      await bot.api.deleteWebhook({ drop_pending_updates: false });
      break;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (attempt === 5) {
        console.warn(`⚠️  deleteWebhook failed after ${attempt} attempts: ${msg}`);
        console.warn("   Continuing with polling — if updates don't arrive, check network/webhook.");
        break;
      }
      console.warn(`⚠️  deleteWebhook attempt ${attempt} failed, retrying...`);
      await new Promise((r) => setTimeout(r, attempt * 1000));
    }
  }

  bot.start({
    onStart: (info) => console.log(`Bot @${info.username} started in polling mode`),
  });
}

startBot().catch((err) => console.error("Bot startup failed:", err));

app.listen(config.port, () => {
  console.log(`Bot server listening on port ${config.port}`);
}).on("error", (err: NodeJS.ErrnoException) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Port ${config.port} is already in use. Run: lsof -ti :${config.port} | xargs kill -9`);
  }
  throw err;
});
