import { DEFAULT_BOT_USERNAME } from "@arzonqurilish/shared";

export const config = {
  botToken: required("TELEGRAM_BOT_TOKEN"),
  webhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET ?? "dev-secret",
  webhookUrl: process.env.WEBHOOK_URL,
  port: Number(process.env.PORT ?? 3001),
  supabaseUrl: required("SUPABASE_URL"),
  supabaseServiceKey: required("SUPABASE_SERVICE_ROLE_KEY"),
  webAppUrl: process.env.WEB_APP_URL ?? "http://localhost:3000",
  botUsername: process.env.NEXT_PUBLIC_BOT_USERNAME ?? DEFAULT_BOT_USERNAME,
  superAdminTelegramIds: (process.env.SUPER_ADMIN_TELEGRAM_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .map(Number),
};

function required(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required env var: ${key}`);
  return value;
}
