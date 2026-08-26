#!/usr/bin/env bash
# Run every platform SQL suite against an already-built chain, plus the full deno
# suite. Verdict comes from psql's EXIT CODE (ON_ERROR_STOP), not from grepping
# output -- a NOTICE that merely contains the word "error" is not a failure, and
# grepping for it produced exactly that false positive once.
#   usage: scripts/platform_regression.sh [port]
set -uo pipefail
PORT="${1:-55480}"
export PGPASSWORD=postgres
SUITES=(
  platform_event_backbone
  platform_s0_2_security_baseline
  platform_s0_3_persistence
  platform_s0_4_tenancy
  platform_s0_5_key_ceremonies
  platform_s0_6_document_consent
  platform_s0_7_jobs_i18n_reports
  platform_s0_8_ai_policy_usage
  platform_s0_9_ingestion
  platform_s1_1_identity
  platform_m0_thin_slice
  rls_fuzz/tenant_isolation_fuzz
  rights_request_human_approval_gate
)
fails=0
for t in "${SUITES[@]}"; do
  if out=$(psql -h localhost -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 \
             -f "supabase/tests/$t.sql" 2>&1); then
    echo "✅ $(basename "$t")"
  else
    echo "❌ $(basename "$t")"; echo "$out" | grep -E 'ERROR|FAIL' | head -3; fails=$((fails+1))
  fi
done
echo "--- deno ---"
deno test --node-modules-dir=auto --allow-env --allow-read supabase/tests/*.test.ts 2>&1 | tail -1 || fails=$((fails+1))
[ "$fails" -eq 0 ] && echo "✅ ALL SUITES PASS" || { echo "❌ $fails suite(s) failed"; exit 1; }
