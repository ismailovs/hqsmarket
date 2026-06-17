import { bot } from "./bot.js";
import { isHttpsUrl, miniAppPath } from "./utils/telegram-url.js";

export async function setupTelegramMenuButton(): Promise<void> {
  const url = miniAppPath();

  if (!isHttpsUrl(url)) {
    console.warn("⚠️  Telegram Mini App requires HTTPS (http://localhost does not work in Telegram)");
    console.warn("   Run in a second terminal: npm run tunnel:mini-app");
    console.warn(`   Current WEB_APP_URL: ${url.replace(/\/mini-app$/, "")}`);
    return;
  }

  try {
    await bot.api.setChatMenuButton({
      menu_button: {
        type: "web_app",
        text: "🔍 Qidiruv",
        web_app: { url },
      },
    });
    console.log(`✅ Telegram Menu Button → ${url}`);
  } catch (err) {
    console.warn(
      "⚠️  Could not set Menu Button:",
      err instanceof Error ? err.message : err
    );
  }

  try {
    await bot.api.setMyDescription(
      "🏗 Arzon Qurilish — Xorazm viloyatidagi qurilish materiallari bo'yicha narx taqqoslash. Sement, armatura, plitka va boshqalar."
    );
    await bot.api.setMyShortDescription("Qurilish materiallari qidiruvi — Xorazm");
  } catch {
    // non-critical
  }
}

export { miniAppPath as miniAppUrl };
