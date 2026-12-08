#!/usr/bin/env bash
# Apply all migrations + seed + RLS tests to a throwaway PostgreSQL database.
# Usage: PGHOST=... PGUSER=... supabase/tests/run.sh
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
DB="${TEST_DB:-polywa_test}"
dropdb --if-exists "$DB" && createdb "$DB"
psql -v ON_ERROR_STOP=1 -q -d "$DB" -f "$DIR/tests/00_auth_stub.sql"
for f in "$DIR"/migrations/*.sql; do
  echo "→ $(basename "$f")"; psql -v ON_ERROR_STOP=1 -q -d "$DB" -f "$f"
done
echo "→ seed.sql"; psql -v ON_ERROR_STOP=1 -q -d "$DB" -f "$DIR/seed.sql"
for f in "$DIR"/tests/[1-9]*.sql; do
  echo "→ test $(basename "$f")"; psql -v ON_ERROR_STOP=1 -q -d "$DB" -f "$f"
done
echo "All database tests passed."
