#!/usr/bin/env bash
# Rebuild a disposable Postgres and apply the full migration chain, exactly as
# CI does (same image, same pgmq skip, same auth.users shim). One command, so
# every sprint verifies against the SAME chain CI verifies against.
#   usage: scripts/platform_local_chain.sh [container] [port]
set -euo pipefail
NAME="${1:-kavach-chain}"; PORT="${2:-55480}"
IMG=public.ecr.aws/supabase/postgres:15.6.1.115
export PGPASSWORD=postgres
PSQL="psql -h localhost -p $PORT -U postgres -d postgres -v ON_ERROR_STOP=1 -q"

docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" -e POSTGRES_PASSWORD=postgres -p "$PORT":5432 "$IMG" >/dev/null
for _ in $(seq 1 60); do $PSQL -c 'select 1' >/dev/null 2>&1 && break; sleep 2; done

# GoTrue in this raw image predates email_confirmed_at (CI carries the same shim).
$PSQL -c "ALTER TABLE auth.users ADD COLUMN IF NOT EXISTS email_confirmed_at timestamptz;" >/dev/null

cd supabase/migrations
for f in $(ls ./*.sql | sort); do
  [[ "$f" == *pgmq* ]] && continue          # pgmq unavailable in this image (KNOWN_GAPS)
  if ! out=$($PSQL -f "$f" 2>&1); then
    echo "❌ $(basename "$f")"; echo "$out" | grep -B1 -A3 ERROR | head -20; exit 1
  fi
done
echo "✅ full migration chain applied on $NAME (port $PORT)"
