#!/usr/bin/env bash
# Check whether the local HTTPS tunnel matches WEB_APP_URL in .env
set -uo pipefail
cd "$(dirname "$0")/.."

PID_FILE="/tmp/arzonqurilish-tunnel.pid"
LOG_FILE="/tmp/arzonqurilish-tunnel.log"
MINI_APP_PORT="${MINI_APP_PORT:-3000}"
if [[ -f .env ]]; then
  # shellcheck disable=SC1091
  set -a; source .env; set +a
fi
PORT="${MINI_APP_PORT:-3000}"
WEB_URL="${WEB_APP_URL:-http://localhost:3000}"

web_ok=false
tunnel_ok=false
public_ok=false

echo "=== Tunnel status ==="
echo "WEB_APP_URL: ${WEB_URL}"

if lsof -ti :"${PORT}" >/dev/null 2>&1 || curl -sf "http://127.0.0.1:${PORT}/" >/dev/null 2>&1; then
  web_ok=true
  echo "Web server:  ✅ running on http://127.0.0.1:${PORT}"
else
  echo "Web server:  ❌ not running — run: npm run start:all"
fi

tunnel_pid=""
if [[ -f "$PID_FILE" ]]; then
  tunnel_pid="$(tr -d '[:space:]' < "$PID_FILE")"
fi

if [[ -n "$tunnel_pid" ]] && kill -0 "$tunnel_pid" 2>/dev/null; then
  tunnel_cmd=$(ps -p "$tunnel_pid" -o command= 2>/dev/null || true)
  if [[ "$tunnel_cmd" == *cloudflared* ]] || [[ "$tunnel_cmd" == *ngrok* ]]; then
    tunnel_ok=true
    if [[ "$tunnel_cmd" == *cloudflared* ]]; then
      echo "cloudflared: ✅ running (PID $tunnel_pid)"
    else
      echo "ngrok:       ✅ running (PID $tunnel_pid)"
    fi
  fi
fi

if [[ "$tunnel_ok" == false ]]; then
  if pgrep -f "cloudflared.*tunnel.*${PORT}" >/dev/null 2>&1; then
    tunnel_ok=true
    tunnel_pid=$(pgrep -f "cloudflared.*tunnel.*${PORT}" | head -1)
    echo "cloudflared: ✅ running (PID ${tunnel_pid})"
  elif pgrep -f "ngrok http ${PORT}" >/dev/null 2>&1; then
    tunnel_ok=true
    tunnel_pid=$(pgrep -f "ngrok http ${PORT}" | head -1)
    echo "ngrok:       ✅ running (PID ${tunnel_pid})"
  else
    echo "Tunnel:      ❌ not running — run: npm run tunnel:mini-app"
    if [[ -n "$tunnel_pid" ]]; then
      echo "             ⚠️  stale PID file ($tunnel_pid) — tunnel was closed"
      rm -f "$PID_FILE"
    fi
  fi
fi

if [[ -f "$LOG_FILE" ]]; then
  log_url=$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' "$LOG_FILE" 2>/dev/null \
    | grep -v 'api\.trycloudflare\.com' | tail -1 || true)
  if [[ -n "$log_url" && "$log_url" != "$WEB_URL" ]]; then
    echo "URL mismatch: ⚠️  .env has different URL than last tunnel log"
    echo "             log: ${log_url}"
  fi
fi

if [[ "$WEB_URL" == https://* ]]; then
  body=$(curl -fsS "$WEB_URL/" 2>/dev/null || true)
  code=$(curl -s -o /dev/null -w "%{http_code}" "$WEB_URL/" 2>/dev/null || echo "000")
  if [[ "$code" == "200" || "$code" == "307" || "$code" == "308" ]] && [[ "$body" == *"Arzon Qurilish"* ]]; then
    public_ok=true
    echo "Public URL:  ✅ app reachable ($code)"
  elif [[ "$body" == *"Error 1033"* ]] || [[ "$body" == *"Cloudflare Tunnel error"* ]]; then
    echo "Public URL:  ❌ Cloudflare Error 1033 — tunnel offline"
  elif [[ "$code" == "200" ]]; then
    echo "Public URL:  ⚠️  HTTP 200 but app content not detected (tunnel may be stale)"
  else
    echo "Public URL:  ❌ unreachable (HTTP $code)"
  fi
else
  echo "Public URL:  ⚠️  localhost only (Telegram needs HTTPS tunnel)"
fi

echo ""
if [[ "$web_ok" == true && "$tunnel_ok" == true && "$public_ok" == true ]]; then
  echo "Overall:     ✅ Ready — use Telegram → Shahsiy kabinet → Do'kon paneli"
elif [[ "$web_ok" == true && "$tunnel_ok" == false ]]; then
  echo "Overall:     ⚠️  Start tunnel: npm run tunnel:mini-app  (keep terminal open)"
  echo "             Then: npm run stop:all && npm run start:all"
elif [[ "$web_ok" == false ]]; then
  echo "Overall:     ❌ Start services first: npm run start:all"
else
  echo "Overall:     ❌ Fix items above, then restart bot"
fi

if [[ -n "$tunnel_pid" && "$tunnel_ok" == true ]]; then
  echo "Tunnel PID:  ${tunnel_pid}"
fi
