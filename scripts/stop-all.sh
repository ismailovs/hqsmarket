#!/usr/bin/env bash
# Stop bot, web, and sync-worker
set -euo pipefail

echo "Stopping services on ports 3000, 3001, 3002..."
for p in 3000 3001 3002; do
  PIDS=$(lsof -ti :$p 2>/dev/null || true)
  if [[ -n "$PIDS" ]]; then
    echo "  Port $p → kill $PIDS"
    echo "$PIDS" | xargs kill -9 2>/dev/null || true
  fi
done
sleep 1
echo "Done."
