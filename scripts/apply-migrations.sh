#!/usr/bin/env bash
# Apply migrations directly via psql (works even when supabase CLI can't reach Docker)
set -euo pipefail
cd "$(dirname "$0")/.."

DB_URL="${DATABASE_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}"

echo "Applying migrations to $DB_URL ..."
for f in supabase/migrations/*.sql; do
  echo "  → $(basename "$f")"
  psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$f" -q
done

echo "✅ Migrations applied. Tables:"
psql "$DB_URL" -c "\dt public.*"
