# Compliance Event Catalog

**Source:** `docs/architecture/ARCHITECTURE_BLUEPRINT.md` (event model section)  
**Date:** 2026-07-08

This document is the authoritative reference for all compliance event types emitted by PrivacyKavach.

Every event shares a common envelope:

```typescript
interface ComplianceEvent {
  id: string;               // UUID
  tenant_id: string;        // Always tenant-scoped
  event_type: EventType;    // See catalog below
  actor_id: string;         // User who triggered this
  actor_role: string;       // Role at time of action
  subject_type: string;     // 'document' | 'consent' | 'request' | 'vendor'
  subject_id: string;       // ID of affected entity
  payload: Record<string, unknown>;
  occurred_at: string;      // ISO 8601
  ip_address?: string;
  device_id?: string;
  immutable: boolean;       // If true, logged to append-only ledger
}
```

---

## Discovery Events

| Event Type | Trigger | Subject |
|---|---|---|
| `document.detected` | Document classified | pii_inventory |
| `document.vaulted` | Encryption + upload complete | pii_inventory |
| `document.deleted` | Erasure completed | pii_inventory |
| `document.accessed` | Vault viewer or secure link accessed | pii_inventory |
| `document.shared` | Secure link created | secure_links |

---

## Consent Events

| Event Type | Trigger | Subject |
|---|---|---|
| `consent.requested` | Consent request sent to principal | consent_logs |
| `consent.granted` | Principal replied with agreement | consent_artifacts |
| `consent.denied` | Principal declined | consent_logs |
| `consent.withdrawn` | Consent revoked by principal or operator | consent_artifacts |
| `consent.expired` | valid_until passed | consent_artifacts |
| `consent.renewed` | New consent collected after expiry | consent_artifacts |

---

## Rights and Grievance Events

| Event Type | Trigger | Subject |
|---|---|---|
| `rights.request_created` | Rights request submitted and verified | rights_requests |
| `rights.verified` | OTP identity verification passed | rights_requests |
| `rights.fulfilled` | Operator completes the request | rights_requests |
| `rights.rejected` | Operator rejects with reason | rights_requests |
| `rights.overdue` | SLA deadline exceeded | rights_requests |
| `rights.escalated` | Request escalated | rights_requests |
| `grievance.submitted` | Public grievance form submitted | grievance_tickets |
| `grievance.acknowledged` | Operator marks as in-progress | grievance_tickets |
| `grievance.resolved` | Operator resolves | grievance_tickets |
| `grievance.closed` | Ticket closed | grievance_tickets |

---

## Evidence Events

| Event Type | Trigger | Subject |
|---|---|---|
| `evidence.created` | Evidence item auto-generated | evidence_items |
| `evidence.updated` | Evidence status changed | evidence_items |
| `evidence.expired` | Evidence validity window passed | evidence_items |
| `evidence.bundle_generated` | Audit bundle created | evidence_bundles |

---

## Vendor Events

| Event Type | Trigger | Subject |
|---|---|---|
| `vendor.added` | New vendor registered | vendors |
| `vendor.reviewed` | Review completed | vendors |
| `vendor.risk_changed` | Risk tier updated | vendors |
| `vendor.dpa_updated` | DPA status changed | vendors |

---

## Compliance Events

| Event Type | Trigger | Subject |
|---|---|---|
| `compliance.score_updated` | Scheduled compliance check ran | compliance_snapshots |
| `compliance.obligation_violated` | Critical rule failed | dpdp_obligations |
| `compliance.obligation_resolved` | Previously violated rule now passing | dpdp_obligations |
| `compliance.risk_detected` | New risk identified | — |

---

## System Events

| Event Type | Trigger | Subject |
|---|---|---|
| `policy.updated` | Tenant policy change | tenants |
| `regulation.updated` | DPDP obligation catalog updated | dpdp_obligations |
| `user.added` | New profile created | profiles |
| `user.removed` | Profile deactivated | profiles |
| `key.rotated` | Encryption key rotation | — |

---

## Security Events

These are emitted with `level: security` and stored immutably.

| Event Type | Trigger |
|---|---|
| `auth.login_success` | Successful login |
| `auth.login_failure` | Failed login attempt |
| `auth.session_expired` | Session auto-expired |
| `auth.biometric_challenge` | Biometric re-auth required |
| `auth.biometric_failure` | Biometric challenge failed |
| `document.access_attempt_blocked` | Attempt to access vault without permission |
| `document.screenshot_attempt` | FLAG_SECURE trigger detected |
| `link.access_expired` | Expired secure link accessed |
| `link.max_views_exceeded` | Secure link view limit hit |
| `rls.policy_denial` | Postgres RLS rejected a query |
| `otp.failed_attempt` | Incorrect OTP submitted |
| `otp.lockout_triggered` | Too many OTP failures |
| `rate_limit.triggered` | IP or tenant rate limit hit |

---

## Event Storage

- All events are written to `compliance_events` via Edge Functions using the service role.
- Client code never writes directly to `compliance_events`.
- Events with `immutable: true` also land in `audit_ledger` (hash-chained, append-only).
- `compliance_events` is partitioned by `tenant_id`. See [ADR-0011](../adr/ADR-0011-compliance-event-partitioning.md).
