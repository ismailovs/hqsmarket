#!/usr/bin/env bash
# Print store admin panel URL (uses WEB_APP_URL from .env)
set -euo pipefail
cd "$(dirname "$0")/.."

STORE_ID="${1:-565a29bf-6026-4dc0-85e2-c705848b0349}"

if [[ -f .env ]]; then
  # shellcheck disable=SC1091
  set -a; source .env; set +a
fi

BASE="${WEB_APP_URL:-http://localhost:3000}"
BASE="${BASE%/}"

API_KEY=$(PGPASSWORD=postgres psql -h 127.0.0.1 -p 54322 -U postgres -d postgres -tAc \
  "SELECT api_key FROM stores WHERE id='${STORE_ID}'" 2>/dev/null | tr -d '[:space:]' || true)

if [[ -z "$API_KEY" ]]; then
  echo "❌ Store not found: $STORE_ID"
  exit 1
fi

URL="${BASE}/admin/store?storeId=${STORE_ID}&apiKey=${API_KEY}"

echo "Store admin panel:"
echo "$URL"
echo ""
if [[ "$BASE" == http://localhost* || "$BASE" == http://127.0.0.1* ]]; then
  echo "⚠️  localhost faqat shu kompyuterdan ochiladi."
  echo "   Telegram/telefondan ochish uchun tunnel ishga tushiring:"
  echo "   npm run tunnel:mini-app"
fi
