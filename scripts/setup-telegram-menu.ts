/**
 * Standalone script to configure Telegram Menu Button.
 * Usage: npm run tunnel:mini-app   (auto HTTPS via cloudflared/ngrok)
 *    or: WEB_APP_URL=https://your-domain.com npx tsx scripts/setup-telegram-menu.ts
 */
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { Bot } from "grammy";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(repoRoot, ".env") });

const token = process.env.TELEGRAM_BOT_TOKEN;
const webAppUrl = (process.env.WEB_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
const miniAppUrl = `${webAppUrl}/mini-app`;

if (!token) {
  console.error("Set TELEGRAM_BOT_TOKEN in .env");
  process.exit(1);
}

if (!webAppUrl.startsWith("https://")) {
  console.error("❌ Telegram Mini App requires HTTPS.");
  console.error("   Current WEB_APP_URL:", webAppUrl);
  console.error("   Run: npm run tunnel:mini-app");
  process.exit(1);
}

const bot = new Bot(token);

async function main() {
  await bot.api.setChatMenuButton({
    menu_button: {
      type: "web_app",
      text: "🔍 Qidiruv",
      web_app: { url: miniAppUrl },
    },
  });

  await bot.api.setMyCommands([
    { command: "start", description: "Botni ishga tushirish" },
    { command: "app", description: "Mini App qidiruvni ochish" },
    { command: "search", description: "Material qidirish" },
    { command: "menu", description: "Asosiy menyu" },
    { command: "partner", description: "Do'kon sifatida qo'shilish" },
  ]);

  console.log("✅ Menu Button →", miniAppUrl);
  console.log("✅ Bot commands registered");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
