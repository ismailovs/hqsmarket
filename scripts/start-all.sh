#!/usr/bin/env bash
# Start all local services for Arzon Qurilish
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  echo "❌ Copy .env.example to .env and set TELEGRAM_BOT_TOKEN"
  exit 1
fi

# shellcheck disable=SC1091
set -a; source .env; set +a

echo "=== Starting Arzon Qurilish ==="

# Ensure DB schema exists
if ! curl -sf "http://127.0.0.1:54321/rest/v1/regions?limit=1" \
  -H "apikey: ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}" >/dev/null 2>&1; then
  echo "⚠️  Supabase API not ready. Run: npx supabase start"
  exit 1
fi

TABLE_COUNT=$(PGPASSWORD=postgres psql -h 127.0.0.1 -p 54322 -U postgres -d postgres -tAc \
  "SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_name='stores'" 2>/dev/null || echo "0")

if [[ "$TABLE_COUNT" == "0" ]]; then
  echo "Applying migrations..."
  ./scripts/apply-migrations.sh
fi

# Stop stale processes (use p — do not overwrite PORT from .env)
for p in 3000 3001 3002; do
  lsof -ti :$p 2>/dev/null | xargs kill -9 2>/dev/null || true
done
sleep 1
for p in 3000 3001 3002; do
  if lsof -ti :$p >/dev/null 2>&1; then
    echo "❌ Port $p still in use. Run: lsof -ti :$p | xargs kill -9"
    exit 1
  fi
done

# Clear webhook for local polling (non-fatal if offline)
if [[ -n "${TELEGRAM_BOT_TOKEN:-}" ]]; then
  curl -sf "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/deleteWebhook?drop_pending_updates=true" >/dev/null \
    && echo "✅ Telegram webhook cleared" || echo "⚠️  Webhook clear skipped (bot clears on startup)"
fi

echo "Starting bot (${PORT:-3001}), web (3000), sync-worker (${SYNC_WORKER_PORT:-3002})..."
npm run build -w @arzonqurilish/shared --silent 2>/dev/null || true

node --import tsx apps/bot/src/index.ts > /tmp/arzonqurilish-bot.log 2>&1 &
BOT_PID=$!
PORT=3000 npm run dev:web > /tmp/arzonqurilish-web.log 2>&1 &
WEB_PID=$!
SYNC_WORKER_PORT="${SYNC_WORKER_PORT:-3002}" node --import tsx apps/sync-worker/src/index.ts > /tmp/arzonqurilish-sync.log 2>&1 &
SYNC_PID=$!

sleep 5

echo ""
echo "✅ Services running:"
curl -sf http://127.0.0.1:3001/health && echo "  Bot:      http://127.0.0.1:3001/health" || echo "  ❌ Bot failed — see /tmp/arzonqurilish-bot.log"
curl -sf http://127.0.0.1:3000 >/dev/null && echo "  Web:      http://127.0.0.1:3000" || echo "  ❌ Web failed — see /tmp/arzonqurilish-web.log"
curl -sf http://127.0.0.1:3002/health && echo "  Sync:     http://127.0.0.1:3002/health" || echo "  ❌ Sync failed — see /tmp/arzonqurilish-sync.log"
echo "  Mini App: http://127.0.0.1:3000/mini-app"
echo "  Studio:   http://127.0.0.1:54323"
echo ""
echo "Send /start to your Telegram bot."
echo "Press Ctrl+C to stop all."
echo "PIDs: bot=$BOT_PID web=$WEB_PID sync=$SYNC_PID"

wait
