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
  platform_s1_2_org_workspace_admin
  platform_s1_3_invitations
  platform_s1_4_onboarding
  platform_s1_5_design_system
  platform_s1_6_navigation
  platform_s1_7_widgets
  platform_s1_8_settings
  platform_s1_9_sync
  platform_s2_1_scanner
  platform_s2_2_vault
  platform_s2_3_consent_center
  platform_s2_4_privacy_score
  platform_s2_5_mission_control
  platform_s2_6_inbox_messaging
  platform_s2_7_document_requests
  platform_s3_1_ai_gateway
  platform_s3_2_copilot_insights
  platform_s3_3_federated_search
  platform_s3_4_policy_discovery
  platform_s4_1_ca_console
  platform_s4_2_sharing_e2ee
  platform_s4_3_rights_dsar
  platform_s4_4_compliance_center
  platform_s4_5_reports_evidence
  platform_s4_6_audit_center
  platform_s4_7_security_center
  platform_s4_8_sync_hardening
  platform_s5_1_billing
  platform_s5_2_connected_systems
  platform_s5_3_templates_themes
  platform_s5_4_ea_surfaces
  platform_s6_1_observability
  platform_s6_2_resilience
  platform_s6_3_localization
  platform_s6_4_security_privacy
  platform_s6_5_accessibility_launch
  platform_m0_thin_slice
  platform_m1_spine
  platform_m2_flagship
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
