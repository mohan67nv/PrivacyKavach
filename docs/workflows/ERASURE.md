# Workflow: Consent-Driven Erasure

**Source:** Restructured from original architecture and workflow designs (Workflow 4).
**Date:** 2026-07-08

Triggered by: consent denial, consent withdrawal, or a direct erasure rights request.

---

## Flow

```
TRIGGER: consent_denied | consent_withdrawn | erasure_request

  1. Lookup all pii_inventory records for this principal (phone_hash)
  2. For each record:
      a. Delete blob from R2 via process-erasure edge function
      b. Mark pii_inventory: deleted_at=now, consent_status='revoked'
      c. Write consent_log: action='erasure_completed'
      d. Generate deletion certificate (compliance_reports)
  3. Emit compliance_event: document.deleted (per record)
  4. Update evidence: mark consent evidence as 'fulfilled'
  5. Deliver webhook: 'erasure.completed'
  6. Send confirmation to principal
```

---

## Evidence Created

- `deletion_certificate` — proof that erasure occurred, with SHA-256 of the erased record
- `evidence_item` — type `erasure_completion`, status `current`, linked to DPDP-S11 control

---

## Events Emitted

- `document.deleted` (one per record erased)
- `erasure.completed` (aggregate)

---

## Why This Workflow Exists

DPDP requires organizations to honor deletion requests and consent withdrawals. The deletion must be provable — not just a database `DELETE` but a documented, evidenced removal. The deletion certificate is the proof that survives the erasure.

---

## Related Workflow

See also [RIGHTS.md](RIGHTS.md) — the erasure rights request workflow triggers this flow.
