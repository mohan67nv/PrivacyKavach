# ADR-0040: Flagship Journey + M2 Gate (S2.8)

**Status:** Accepted  
**Date:** 2026-07-13  
**Sprint:** S2.8  
**Milestone:** M2 — Phase 2 Complete

## Context

Phase 2 built seven sprint deliverables (S2.1–S2.7) that compose the D0 flagship journey: Invite → Request → Scan/Upload → Classify → Consent → Vault → Report. M2 proves these compose into one coherent end-to-end flow with no dead actions and passing quality gates.

## Decision

### D0 Journey (10 steps)

The flagship path is a 10-step chain where each step is a proven bounded-context capability:

1. `invite_client` (S1.3) — CA invites client to workspace
2. `client_accepts_invitation` (S1.3) — Client onboards, private vault linked
3. `create_document_request` (S2.7) — CA creates purpose/due-date request
4. `client_receives_request` (S2.6) — Notification delivered via inbox
5. `scan_or_upload_document` (S2.1) — Client scans or uploads document
6. `classify_document` (S2.1) — Pipeline classifies with calibrated confidence
7. `establish_consent` (S2.3) — Client grants consent for purpose
8. `vault_document` (S2.2) — Document enters vault with E2EE
9. `generate_report` (S0.7) — Permission-scoped report generated asynchronously
10. `download_report` (S2.7) — CA downloads sealed report

### M2 Demo (12 steps)

Extends the D0 journey with CA sign-in, client onboarding, and offline resilience verification. The demo proves the journey works not just in isolation but as one continuous flow.

### Quality Gates (8)

1. No dead actions — every UI element leads to a real action
2. WCAG AA contrast — accessibility minimum
3. Performance — first paint under 3s
4. Security — RLS on all tables
5. Privacy — D15 no PII in events
6. Offline read works
7. Reconnect replays
8. Report permission-scoped

### M2 Gate Test

`platform_m2_flagship.sql` proves the D0 journey composes: 14 steps verify that invitation, request, scanner, classification, consent, vault, report, score, dashboard, inbox, sync, RLS, and event lockstep all exist and interoperate. M0 and M1 invariants are re-verified.

## Consequences

- Phase 2 (Core Value Loop) is provably complete
- The flagship journey is tested as a composition, not just individual sprints
- Quality gates establish the bar for production readiness
- M2 gate joins M0 and M1 as a CI stop-ship check
