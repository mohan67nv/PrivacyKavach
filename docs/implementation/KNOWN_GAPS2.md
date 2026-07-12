# Known Gaps 2 — Remaining S0.2 Exit Blockers

**Status:** DEPLOYMENT TRACK · ENGINEERING COMPLETE
**Updated:** 2026-07-12
**Scope:** Operational deployment validation only
**Rule:** These tasks do not block S0.3 engineering. They block only production deployment/sign-off of the affected integrations.

Completed engineering work was moved to `IMPLEMENTATION_LOG.md` and is not repeated here.

## Mandatory external blockers

These are not implementable or verifiable from repository code.

| Task | Classification | Exact missing evidence | Blocks S0.3 engineering? |
|---|---|---|---|
| Supabase key/password rotation | Founder/DevOps | Rotation and deployed-environment evidence | No |
| Cloudflare R2 rotation | Founder/DevOps | Rotation and deployed-secret evidence | No |
| Vercel, 2Factor, Cohere, Azure/DeepSeek rotation | Founder/DevOps | Rotation and deployed-secret evidence | No |
| WhatsApp provider configuration | Founder/DevOps/provider | Secret configuration and signed callback evidence | No |
| WhatsApp sandbox validation | Provider/QA | Signature, duplicate, and replay evidence | No |
| Razorpay sandbox validation | Provider/QA | Order/payment binding and idempotency evidence | No |

## Mandatory closure actions

- [ ] Founder updates `docs/security/SECRETS_ROTATION_LOG.md` using dates/owners/status only—never secret values.
- [ ] Attach or reference non-secret provider sandbox evidence.
- [ ] Re-run the full Deno and migration suites if provider testing causes code/config changes.
- [ ] Complete deployment sign-off for affected integrations after evidence review.

## Adjudicated as later work — does not independently block S0.3

- Full workspace-model function-port registry, live `.from()`/`.rpc()` extraction, shadow reads, and contract removal are **S0.4** deliverables.
- Replacing legacy raw R2-key downloads with inventory-ID-only callers is migration hardening for the storage/document owning sprint; current endpoint enforces tenant/user prefixes and new uploads are tenant-scoped.
- Full capability/MFA/purpose authorization for vault reads belongs to A1/A5/A6 owning sprints; current tenant/principal/active-CA checks remain in place.
- Provider timestamp is optional because not every BSP event supplies one; signature plus durable unique event ID is mandatory now.
- Double-opt-in newsletter lifecycle and durable website analytics-consent storage are future product decisions. S0.2 removed unrestricted persistence.

## Current verified engineering state

- Changed Edge Functions: `deno check` passes.
- Full Deno suite: **77/77 passed**.
- Full migration replay and expanded S0.2 SQL security test: **passed**.
- Public categorical-claim scan: **passed**.
- S0.2 engineering is complete; deployment validation remains parallel work.
