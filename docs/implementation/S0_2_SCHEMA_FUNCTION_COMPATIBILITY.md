# S0.2 Schema–Function Compatibility Baseline

**Status:** ACTIVE INVENTORY · **Owner:** Migration / Foundation · **Date:** 2026-07-12

The repository currently contains **69** Supabase Edge Function entry points, including the S0.2 `newsletter-subscribe` replacement and S0.3 manifest/mutation/preference APIs. S0.2 establishes the security/dependency baseline and fail-closed admission rule; S0.4 owns full dependency-ordered workspace porting and live contract removal.

| Domain | Representative functions | Primary current data/RPC dependencies | Auth class | Frozen engine | Status |
|---|---|---|---|---|---|
| Identity/security | OTP, push login, remote wipe, registration | profiles, sessions/devices, verification records | public + JWT | B2 | ADAPT |
| Rights/compliance | rights submit/verify/approve/process, grievance, breach | rights_requests, verification_sessions, grievances, breach records | public + JWT | A5/A6/C2/B2 | ADAPT |
| Documents/storage | upload/download/link/view/redact/retention/shred | pii_inventory/legacy vault tables, R2, key metadata | JWT/public/worker | A3/A6 | STRANGLE |
| Consent | trigger, WhatsApp, bulk, expiry, SDK | purpose_catalog, consent_templates, consent logs/artifacts | JWT/webhook/SDK/worker | A5/B5 | ADAPT |
| Intelligence | classify/rules/graph/copilot/score/remediation | rules, KG, snapshots, AI cache | JWT/worker | B6/B7/B8 | ADAPT |
| Reports/evidence | RoPA, policy, evidence bundle/proof/certificates | reports/evidence/audit projections | JWT/worker | C2 | ADAPT |
| Billing | create/verify Razorpay | orders/subscriptions/payment events | JWT/webhook | C1 | ADAPT |
| Connectors/jobs | connector worker, queues, vendor cron | connectors, jobs/queues, vendors | worker | A2/A3 | ADAPT |
| Platform eventing | `_platform/events` | `platform.*` RPCs/tables | internal | A2 | KEEP |

## Per-function record required before modification

`endpoint · auth class · public/protected · tables/columns read · tables/columns written · RPCs · tenant source · service-role justification · rate/signature/idempotency policy · owning engine · keep/adapt/strangle/retire · target sprint · tests`.

## Automated extraction gate

S0.2 contract tests enumerate every `supabase/functions/*/index.ts` and assert it is represented by an authentication class. S0.4 extends this into live disposable-database validation of `.from()`/`.rpc()` references before contract removal.

## Known drift requiring remediation

- Three protected functions retain equivalent explicit-token validation instead of the shared helper; no no-argument `getUser()` call remains.
- `generate-evidence-bundle` extra-argument cleanup is non-blocking because JavaScript ignores it; remove during normal touch.
- New upload paths use tenant identity; legacy raw-key download compatibility remains read-only until the resource-ID caller migration.
- Legacy tenant-centric tables/functions require the S0.4 workspace port registry.
- Public scanner results return synchronously from the validated endpoint; direct anonymous scanner reads and writes are revoked by S0.2 migrations.
