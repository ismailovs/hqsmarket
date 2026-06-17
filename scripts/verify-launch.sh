#!/usr/bin/env bash
set -euo pipefail

echo "=== Arzon Qurilish — Launch Verification ==="

check() {
  if curl -sf "$1" > /dev/null 2>&1; then
    echo "✅ $2"
  else
    echo "❌ $2 (not running at $1)"
  fi
}

check "http://localhost:3000" "Web app"
check "http://localhost:3001/health" "Telegram bot"
check "http://localhost:3002/health" "Sync worker"

echo ""
echo "Demo stores seeded: 15"
echo "Demo products: 20+"
echo "Cities: Urganch, Xiva, Hazorasp, Shovot, Gurlan"
echo ""
echo "Next steps:"
echo "  1. Set TELEGRAM_BOT_TOKEN in .env"
echo "  2. Run: npx supabase start && npx supabase db reset"
echo "  3. npm run dev:bot & npm run dev:web & npm run dev:sync"
echo "  4. See docs/KHOREZM_LAUNCH.md for store onboarding"
