# Workflow: Consent Lifecycle

**Source:** Restructured from original architecture and workflow designs (Workflow 2).
**Date:** 2026-07-08

---

## Flow

```
INITIATION
──────────
1. Vault completes OR manual trigger
2. Look up purpose catalog → select template
3. Determine channel: WhatsApp (if phone) / Web link / SDK
4. Send consent request message (22 language support)
5. Create consent_log entry: action='consent_requested'
6. Update pii_inventory: consent_status='pending'

RESPONSE HANDLING
─────────────────
Principal replies:
→ "1" / "Agree"   → consent_granted
→ "3" / "Delete"  → consent_denied + trigger erasure
→ "2" / "Details" → send detailed info, await next response

ON GRANT
────────
1. Create consent_artifact record
2. Write consent_log: action='consent_granted', with hash chain (server-side)
3. Update pii_inventory: consent_status='granted'
4. Emit compliance_event: consent.granted
5. Auto-generate evidence item for consent control

ON DENY / WITHDRAWAL
────────────────────
1. Write consent_log: action='consent_denied' or 'consent_withdrawn'
2. Queue erasure job
3. Update pii_inventory: consent_status='revoked'
4. Emit compliance_event: consent.withdrawn
5. Deliver webhook to tenant if configured

EXPIRY
──────
1. Scheduled job checks valid_until on consent_artifacts
2. Expired consents flagged: compliance_event: consent.expired
3. Dashboard surfaces expired consents as missing evidence
```

---

## Events Emitted

- `consent.requested`
- `consent.granted`
- `consent.denied`
- `consent.withdrawn`
- `consent.expired`

---

## Why This Workflow Exists

DPDP Section 6 requires consent before processing. Most organizations collect data first and never ask permission. This workflow makes consent the default, not the exception.

**Design constraint:** Consent request must work via WhatsApp. Sending a web form URL and expecting desktop access is not how India works.

---

## Related ADRs

- [ADR-0003](../adr/ADR-0003-server-side-consent-hash-chain.md) — hash chain is server-authoritative
- [ADR-0009](../adr/ADR-0009-minimum-pii-architecture.md) — phone stored only where required
