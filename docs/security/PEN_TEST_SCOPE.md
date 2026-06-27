# External Penetration Test — Scoping Document

Sprint 9 Story 3. "Scope and commission a third-party penetration test
(external vendor, not engineering time)." This document does the
scoping; commissioning a real vendor is a founder/procurement action
this document prepares for but cannot execute (no vendor relationship or
budget authority exists in an engineering session).

## Why now

`docs/security/PRODUCTION_SECURITY_CHECKLIST.md` gates "Enterprise
Release" on "Independent penetration test passed." Sprint 8 and 9's work
found and fixed 22+ real, previously-unknown security bugs through
internal review alone (RLS policy gaps, an RLS infinite-recursion class
of bug, a silently-failing audit trigger) — strong evidence that
internal review is finding real issues, and equally strong evidence that
an independent, adversarial external review will find more that internal
review's blind spots miss by construction.

## Scope

### In scope

1. **Web application (`kavach-dashboard/`)**
   - Authentication & session management (Supabase Auth + custom
     middleware role gating)
   - Authorization / IDOR testing across tenant boundaries (the exact
     class of bug found and fixed internally this sprint cycle — an
     external tester validating this independently is the highest-value
     single line item in this scope)
   - The public-facing surfaces specifically: `/rights/[tenantSlug]`,
     `/u/[linkCode]` (upload links), `/onboard/[token]`, the embeddable
     Consent SDK widget (`kavach-dashboard/public/sdk/`)
   - API security: all `supabase/functions/sdk-*` public endpoints,
     `submit-rights-request`, `submit-grievance`, `initiate-push-login`
   - Session fixation, CSRF, XSS across all public forms
   - File upload handling (`process-web-upload` — MIME/extension
     validation, storage isolation)

2. **API / Backend (Supabase Edge Functions + Postgres)**
   - Row-Level Security bypass attempts (direct PostgREST calls with
     manipulated JWTs/roles, not just through the dashboard UI)
   - Rate limiter bypass (the `PostgresRateLimiter` fails closed by
     design — worth adversarial testing of that specific claim)
   - Webhook signature verification (HMAC-SHA256, `webhook-dispatcher`) —
     can a forged webhook be accepted, or a legitimate one replayed?
   - API key handling (`tenant_api_keys` — key leakage, scope escalation
     beyond the issuing tenant)

3. **Mobile application (`kavach_app/`)**
   - Local storage security (`FlutterSecureStorage` usage for keys,
     per `docs/security/SECURITY_ARCHITECTURE.md`'s documented key
     architecture — verify the implementation actually matches the
     documented design)
   - Certificate pinning (checklist item, unverified status --
     tester should confirm whether this is actually implemented)
   - Root/jailbreak detection posture
   - API communication security (does the app validate what it's talking
     to; can traffic be intercepted/modified via a proxy)

4. **Infrastructure**
   - Supabase project configuration (public bucket policies, exposed
     service-role usage patterns)
   - Cloudflare R2 bucket isolation between tenants

### Out of scope (for this engagement; may be a future, separate scope)

- Federated Learning server (`fl-server/`) — Sprint 11 is actively
  rebuilding its security posture (auth, CORS, DP); testing it before
  that work lands would just re-confirm already-known, already-scheduled
  gaps. Re-scope for pen testing *after* Sprint 11 ships.
- Autonomous Compliance Agent — same reasoning, Sprint 12.
- Physical security, social engineering, phishing simulations (separate
  engagement type, not bundled into an application/infra pen test by
  default).
- Denial-of-service testing against production (explicitly exclude —
  no destructive/DoS testing against the live environment; a rate-limit
  *bypass* test is fine, actually taking the service down is not).

## Methodology

- **Type:** Grey-box. Provide the tester a test tenant account, a
  `pk_test_` API key, and read access to this repository (or at minimum
  the architecture docs under `docs/security/` and `docs/architecture/`)
  — black-box-only testing of a pre-launch product mostly tests how good
  the tester is at reconnaissance, not how good the product's controls
  are. Grey-box gets more real findings per dollar for a team this size.
- **Environment:** Staging only, never production — same standing rule
  as this sprint's load-testing work (`load-tests/README.md`). Provision
  a dedicated pen-test tenant with synthetic data, not real customer
  data.
- **Duration:** Recommend 2 weeks engagement + 1 week report/retest
  window, typical for an application of this surface area (one web app,
  ~15 public edge functions, one mobile app).

## Deliverables expected from the vendor

- Findings report with CVSS-scored severity per finding
- Reproduction steps for every finding (not just a summary)
- A retest pass after remediation, confirming fixes actually close the
  finding (not just that a patch was deployed)

## Remediation commitment (to state in the vendor engagement)

Matching `PRODUCTION_SECURITY_CHECKLIST.md`'s release gates:
- Critical/High findings: fixed and retested before any further external
  claims of "penetration tested" are made publicly (e.g. on the Trust
  Center page, which as of Sprint 9 does not yet claim a completed pen
  test — see that story's commit).
- Medium/Low findings: triaged into `docs/Audit/KNOWN_GAPS.md` with an
  owner and target sprint, same discipline already used for internally
  found issues.

## Candidate vendor types (for the founder to evaluate, not a
recommendation of a specific company)

- Boutique SaaS/API security firms with prior fintech or healthtech
  experience (comparable data-sensitivity domain to DPDP-regulated PII)
- Indian firms with CERT-In empanelment are worth prioritizing given the
  regulatory context (DPDP Act enforcement is domestic) and potential
  future requirement for CERT-In-empanelled audits for certain
  regulated-sector customers.

## Status

**Scoped, not commissioned.** Engagement selection, contracting, and
budget approval are founder actions outside this document's authority.
This document is what should be sent to candidate vendors for a quote
once a founder selects one.
