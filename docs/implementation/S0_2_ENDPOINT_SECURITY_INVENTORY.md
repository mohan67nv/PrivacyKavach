# S0.2 Endpoint Security Inventory

**Status:** ACTIVE BASELINE · **Owner:** Foundation / Compliance & Trust · **Date:** 2026-07-12

All 68 Edge Functions are classified before mechanical auth remediation. This inventory is a gate, not a claim that every legacy endpoint is already compliant. The count includes the S0.2 `newsletter-subscribe` replacement and authenticated S0.3 manifest/mutation/preference APIs.

## Authentication classes

| Class | Required mechanism | Examples | S0.2 disposition |
|---|---|---|---|
| User JWT | Shared `_shared/auth.ts`; tenant/role from profile, never body | org admin, secure links, billing, reports, AI | Convert all ad-hoc/no-token uses; static guard blocks new drift |
| Public intake | Strict validation, fail-closed rate limit, minimum PII, evidence event | rights/grievance, website scanner, OTP | No direct unrestricted table reads; abuse tests required |
| Provider webhook | Exact raw-body provider signature, event-id idempotency, replay policy | WhatsApp, Razorpay | Provider adapter/test vectors required before exposure |
| SDK key | Shared SDK-key verifier, scoped key/tenant/capability | consent SDK endpoints | Keep separate from user JWT |
| Cron/worker | Dedicated secret/service identity, no user-controlled tenant | expiry, retention, queues, snapshots | Explicit schedule and least privilege |
| Internal DB/event | Service-role/SECURITY DEFINER with fixed search path and narrow grants | event relay/projectors | Never public; service-role policies explicitly scoped |

## User-JWT convergence status

The eight no-argument `auth.getUser()` defects are closed. `copilot-query` and `generate-remediations` now use `_shared/auth.ts`; `compute-compliance-score`, `evaluate-rules`, and `get-vault-file` still use explicit-token validation with server-derived tenant checks. Converting those remaining equivalent implementations to the helper is consistency work unless their negative authorization tests reveal a defect.

## Exit checks

- No new protected function may call `auth.getUser()` directly.
- No protected function accepts authoritative tenant/workspace/role context from the request body.
- Public/provider/SDK/cron classes do not use the user-JWT helper incorrectly.
- Every function records its class, owner, tables/RPCs, rate/signature rule and target engine in the compatibility inventory before its port sprint.
