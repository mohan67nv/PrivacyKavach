# Workflow: Daily Compliance Score Computation

**Source:** Restructured from original architecture and workflow designs (Workflow 6).
**Date:** 2026-07-08

**Schedule:** Runs as a scheduled Edge Function every 6 hours.

---

## Flow

```
FOR EACH ACTIVE TENANT:

  1. EVIDENCE CHECK
     - Query evidence_items: count by status (current/stale/missing/failed)
     - Compute evidence_coverage = current / (current + missing)

  2. CONSENT CHECK
     - Count pii_inventory where consent_status='pending' AND age > 24h
     - Count expired consent_artifacts

  3. RIGHTS SLA CHECK
     - Count rights_requests where status='overdue'
     - Count grievance_tickets where status='OPEN' AND due_at < now()

  4. RETENTION CHECK
     - Count pii_inventory where retention_until < now() AND deleted_at IS NULL

  5. SCORE CALCULATION (deterministic)
     - Base:               40 points
     - Consent coverage:   up to 20 points
     - Evidence coverage:  up to 20 points
     - Rights SLA:         up to 10 points
     - Retention:          up to 10 points

  6. UPSERT compliance_snapshots
  7. EMIT compliance_event: compliance.score_updated
  8. IF critical violations > 0: emit compliance.obligation_violated
```

---

## Score Thresholds

| Score | Status |
|---|---|
| 80-100 | EXCELLENT |
| 60-79 | GOOD |
| 40-59 | NEEDS_ATTENTION |
| 0-39 | CRITICAL |

---

## Events Emitted

- `compliance.score_updated` (every run)
- `compliance.obligation_violated` (if critical violations exist)

---

## Why This Workflow Exists

Compliance is not a yearly audit. It is a daily state. Organizations need to know whether they are compliant today, not whether they were compliant last quarter.

**Design constraint:** Notifications from this workflow should only fire when there is something actionable. Do not send "You are 84% compliant." Send "2 consent requests expired last night."

---

## Related ADR

- [ADR-0006](../adr/ADR-0006-event-sourced-compliance-memory.md) — compliance events from this workflow feed the compliance memory
