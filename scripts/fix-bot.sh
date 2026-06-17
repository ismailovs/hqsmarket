#!/usr/bin/env bash
# Fix common bot startup issues
set -euo pipefail
cd "$(dirname "$0")/.."

echo "=== Arzon Qurilish Bot — Fix & Restart ==="

if [[ ! -f .env ]]; then
  echo "❌ Missing .env — copy from .env.example and set TELEGRAM_BOT_TOKEN"
  exit 1
fi

# shellcheck disable=SC1091
source .env 2>/dev/null || true

if [[ -z "${TELEGRAM_BOT_TOKEN:-}" ]]; then
  echo "❌ TELEGRAM_BOT_TOKEN not set in .env"
  exit 1
fi

echo "1. Stopping services on ports 3000, 3001, 3002..."
for p in 3000 3001 3002; do
  lsof -ti :$p 2>/dev/null | xargs kill -9 2>/dev/null || true
done
sleep 1

echo "2. Clearing Telegram webhook (enable polling)..."
curl -sf "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/deleteWebhook?drop_pending_updates=true" \
  | grep -q '"ok":true' && echo "   Webhook cleared" || echo "   ⚠️ Could not clear webhook (check token/network)"

echo "3. Checking Supabase..."
if curl -sf "http://127.0.0.1:54321/rest/v1/" -o /dev/null 2>/dev/null; then
  echo "   Supabase API reachable"
  echo "   Applying migrations (if needed)..."
  bash scripts/apply-migrations.sh 2>/dev/null && echo "   Migrations OK" || echo "   ⚠️ Run: npm run db:apply"
else
  echo "   ⚠️ Supabase not running — start Docker then: npx supabase start"
fi

echo "4. Starting bot..."
echo "   Run: npm run dev:bot"
echo ""
echo "Then send /start to your bot in Telegram."
