#!/usr/bin/env bash
# Expose local Next.js (port 3000) via HTTPS for Telegram Mini App.
# Telegram rejects http://localhost — this script creates a public HTTPS URL.
set -euo pipefail
cd "$(dirname "$0")/.."

PORT="${MINI_APP_PORT:-3000}"
ENV_FILE=".env"
LOG_FILE="/tmp/arzonqurilish-tunnel.log"
PID_FILE="/tmp/arzonqurilish-tunnel.pid"

if [[ ! -f "$ENV_FILE" ]]; then
  echo "❌ Missing .env — copy from .env.example"
  exit 1
fi

if ! curl -sf "http://127.0.0.1:${PORT}/mini-app" >/dev/null 2>&1; then
  echo "❌ Web server not running on http://127.0.0.1:${PORT}"
  echo "   Start it first: npm run dev:web   (or npm run start:all)"
  exit 1
fi

stop_tunnel() {
  if [[ -f "$PID_FILE" ]]; then
    kill "$(cat "$PID_FILE")" 2>/dev/null || true
    rm -f "$PID_FILE"
  fi
  pkill -f "ngrok http ${PORT}" 2>/dev/null || true
  pkill -f "cloudflared tunnel --url http://127.0.0.1:${PORT}" 2>/dev/null || true
}

wait_for_ngrok_url() {
  for _ in $(seq 1 30); do
    local url
    url=$(curl -sf "http://127.0.0.1:4040/api/tunnels" 2>/dev/null \
      | python3 -c "import sys,json; d=json.load(sys.stdin); print(next((t['public_url'] for t in d.get('tunnels',[]) if t.get('proto')=='https'), ''))" 2>/dev/null || true)
    if [[ -n "$url" ]]; then
      echo "$url"
      return 0
    fi
    sleep 1
  done
  return 1
}

wait_for_cloudflared_url() {
  for _ in $(seq 1 60); do
    local url
    url=$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' "$LOG_FILE" 2>/dev/null \
      | grep -v 'https://api\.trycloudflare\.com' \
      | head -1 || true)
    if [[ -n "$url" ]]; then
      echo "$url"
      return 0
    fi
    if [[ -f "$PID_FILE" ]] && ! kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
      return 1
    fi
    sleep 1
  done
  return 1
}

cloudflared_running() {
  pgrep -f "cloudflared tunnel --url http://127.0.0.1:${PORT}" >/dev/null 2>&1
}

is_valid_public_url() {
  local url="$1"
  [[ -n "$url" ]] || return 1
  [[ "$url" == http://localhost* ]] && return 1
  [[ "$url" == http://127.0.0.1* ]] && return 1
  [[ "$url" == *"api.trycloudflare.com"* ]] && return 1
  return 0
}

update_env_url() {
  local https_url="$1"
  if grep -q '^WEB_APP_URL=' "$ENV_FILE"; then
    if [[ "$(uname)" == "Darwin" ]]; then
      sed -i '' "s|^WEB_APP_URL=.*|WEB_APP_URL=${https_url}|" "$ENV_FILE"
    else
      sed -i "s|^WEB_APP_URL=.*|WEB_APP_URL=${https_url}|" "$ENV_FILE"
    fi
  else
    echo "WEB_APP_URL=${https_url}" >> "$ENV_FILE"
  fi
}

echo "=== Telegram Mini App tunnel ==="
stop_tunnel
: > "$LOG_FILE"

HTTPS_URL=""
TUNNEL_TOOL=""

if command -v cloudflared >/dev/null 2>&1; then
  TUNNEL_TOOL="cloudflared"
  echo "Starting cloudflared (recommended for Telegram)..."
  cloudflared tunnel --url "http://127.0.0.1:${PORT}" >> "$LOG_FILE" 2>&1 &
  echo $! > "$PID_FILE"
  HTTPS_URL=$(wait_for_cloudflared_url) || true
fi

if ! is_valid_public_url "${HTTPS_URL:-}" && command -v ngrok >/dev/null 2>&1; then
  if [[ "$TUNNEL_TOOL" == "cloudflared" ]]; then
    if cloudflared_running; then
      echo "cloudflared is still starting — waiting a bit longer..."
      HTTPS_URL=$(wait_for_cloudflared_url) || true
    fi
  fi
fi

if ! is_valid_public_url "${HTTPS_URL:-}" && command -v ngrok >/dev/null 2>&1; then
  if [[ "$TUNNEL_TOOL" == "cloudflared" ]]; then
    echo "cloudflared failed — trying ngrok..."
    stop_tunnel
    : > "$LOG_FILE"
  fi
  TUNNEL_TOOL="ngrok"
  echo "Starting ngrok..."
  ngrok http "${PORT}" --log=stdout >> "$LOG_FILE" 2>&1 &
  echo $! > "$PID_FILE"
  HTTPS_URL=$(wait_for_ngrok_url) || true
elif [[ -z "$TUNNEL_TOOL" ]] && command -v ngrok >/dev/null 2>&1; then
  TUNNEL_TOOL="ngrok"
  echo "Starting ngrok..."
  ngrok http "${PORT}" --log=stdout >> "$LOG_FILE" 2>&1 &
  echo $! > "$PID_FILE"
  HTTPS_URL=$(wait_for_ngrok_url) || true
elif [[ -z "$TUNNEL_TOOL" ]]; then
  echo "❌ Install a tunnel tool:"
  echo "   brew install cloudflared    (recommended, free)"
  echo "   brew install ngrok/ngrok/ngrok"
  exit 1
fi

if [[ -z "$HTTPS_URL" ]] || ! is_valid_public_url "$HTTPS_URL"; then
  echo "❌ Could not get HTTPS URL. See $LOG_FILE"
  exit 1
fi

update_env_url "$HTTPS_URL"

# shellcheck disable=SC1091
set -a; source "$ENV_FILE"; set +a

echo ""
echo "✅ HTTPS URL: ${HTTPS_URL}"
echo "   Mini App:  ${HTTPS_URL}/mini-app"
echo "   Updated WEB_APP_URL in .env"

echo ""
echo "Registering Telegram Menu Button..."
if npx tsx scripts/setup-telegram-menu.ts; then
  echo "✅ Menu Button set in Telegram"
else
  echo "⚠️  Menu Button setup failed — check TELEGRAM_BOT_TOKEN"
fi

echo ""
if [[ "$TUNNEL_TOOL" == "ngrok" ]]; then
  echo "⚠️  ngrok free tier may show a warning page in Telegram."
  echo "   If Mini App is blank, install cloudflared: brew install cloudflared"
fi

echo ""
echo "Next steps:"
echo "  1. Restart bot:  npm run stop:all && npm run start:all"
echo "  2. Telegram → Shahsiy kabinet → Do'kon paneli (fresh link)"
echo "  3. Check tunnel: npm run tunnel:status"
echo ""
echo "IMPORTANT: Keep this terminal open. Closing it stops the tunnel (Cloudflare Error 1033)."
echo "Log: $LOG_FILE"

wait "$(cat "$PID_FILE")"
