# ADR-0035: Consent Center + Bulk Consent

**Status:** Accepted  
**Sprint:** S2.3  
**Date:** 2026-07-13

## Context

The frozen plan (§11.2 S2.3) requires the consent center to be READY-grade: request/grant/deny/details/renew/withdraw/archive, status/history, multilingual versioned notices, guardian/minor age verification, WhatsApp/web/mobile capture, webhook evidence and school-scale bulk collection that works online/offline; the purpose gate must cover every processing path. S2.3 builds the feature surface atop A5 Consent Processing (S0.6), which owns the purpose gate, consent lifecycle, and processing evidence.

## Decision

1. **Consent Capture Channels (6):** mobile_app, web_portal, whatsapp, webhook, bulk_import, offline. The `consents` table gains `capture_channel` to track provenance. Offline capture queues via the S1.9 sync write queue and replays when connectivity returns.

2. **Multilingual Versioned Notices:** `consent_notices` (workspace-scoped, per purpose, versioned, draft→published→superseded→archived lifecycle). `consent_notice_translations` per locale (10 locales matching C3). Publishing a new version supersedes the previous. The `consents` table gains `notice_id` FK linking each consent to the exact notice version it was granted against.

3. **Guardian / Minor Age Verification:** `guardian_verifications` linked 1:1 to a consent. 4 verification methods: self_declaration, document_upload, guardian_attestation, digital_locker. DPDP minor age threshold = 18. Verified flag with timestamp. The existing `is_minor` and `guardian_subject_ref` columns on `consents` (S0.6) are supplemented by the formal verification record.

4. **Bulk Consent Collection:** `bulk_consent_jobs` with 8 statuses (draft→validating→validated→processing→completed/partial_failure/failed/cancelled). 3 import formats (csv/xlsx/json). Tracks total/processed/failed counts with error log. School-scale: a school admin uploads a CSV of student contacts → the system validates, creates notices, and creates consent requests for each. Uses the S0.7 durable job runtime.

5. **Webhook Evidence:** `consent_webhooks` (workspace-scoped, with hashed secret, purpose-code filtering). `consent_webhook_log` tracks received payloads with verification status (pending→verified→rejected→expired). Webhook payloads carry evidence hashes for tamper detection.

6. **Consent Timeline:** `consent_timeline` — append-only per-consent audit trail with 13 actions, status transitions, capture channel, and actor reference. Drives the history section of the consent center.

7. **Consent Statistics:** `consent_statistics` per workspace×purpose aggregates (total requested/active/denied/withdrawn/expired/renewed).

8. **Consent Center Sections (8):** active_consents, pending_requests, history, notices, bulk_operations, guardian_consents, analytics, settings.

9. **DB Impact:** 8 new tables (consent_notices, consent_notice_translations, guardian_verifications, bulk_consent_jobs, consent_webhooks, consent_webhook_log, consent_timeline, consent_statistics — all RLS-enabled). 5 new columns on `consents` (capture_channel, notice_id, evidence_hash, renewed_at, renewal_count). 4 preference keys, 10 events on domain/audit lanes.

## Consequences

- The consent center never bypasses A5's purpose gate — it is a feature surface, not an authority bypass.
- Multilingual notices are versioned so a subject can always see the exact notice they consented to, even after updates.
- Bulk import runs through the same per-consent lifecycle as individual grants — no shortcuts.
- Webhook evidence is hashed, not trusted — the verification step exists because external consent capture is an attack surface.
- Guardian verification is a formal record, not a checkbox — it links to evidence and can be audited.
