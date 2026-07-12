# Implementation Log

## 2026-07-12 — S0.2 blocker adjudication and engineering closure tranche

### Implemented and verified

- Closed non-allowlisted anonymous RLS paths for `tenant_settings`, `scanner_leads`, `grievance_tickets`, `newsletter_subscriptions`, and `consent_logs` through additive migration `20260818000000_platform_s0_2_close_public_rls.sql`.
- Added authenticated tenant-member reads for `tenant_settings`; public webhook configuration is no longer exposed.
- Replaced direct newsletter table writes with validated, fail-closed rate-limited `newsletter-subscribe` Edge Function.
- Removed website cookie-preference writes from the immutable product `consent_logs` ledger.
- Hardened `website-scanner` with fail-closed rate limiting, URL validation, DNS/private-address blocking, redirect revalidation, timeout, HTML content checks, and a 1 MB response limit.
- Replaced the remote-wipe local/global audit hash implementation with canonical tenant-scoped `log_to_audit_ledger` RPC usage.
- Fixed `generate-remediations` to use shared auth and canonical profile-derived tenant context; removed the nonexistent `public.users` lookup and tenant-scoped service-role updates.
- Fixed `copilot-query` nested identity propagation to `evaluate-rules` and `graph-query`; migrated top-level identity resolution to shared auth.
- Added durable `payment_orders` state. Razorpay order creation now persists authenticated owner, tenant, server-selected plan, amount, and currency.
- Razorpay verification no longer accepts the plan from the client. It binds payment to the persisted order, checks ownership, verifies provider payment order/amount/currency/status, uses constant-time signature comparison, and claims the order idempotently.
- Added durable `inbound_webhook_events` idempotency ledger. WhatsApp callbacks now require provider event IDs, enforce an optional 10-minute provider timestamp replay window, hash exact signed bytes, and ignore duplicate deliveries.
- Removed or qualified prohibited categorical claims from public mobile/dashboard source and added `S0_2_CLAIM_INVENTORY.md` with owners, maturity, evidence, review date, and expiry.
- Confirmed the previously listed `generate-evidence-bundle` helper issue was stale/non-blocking and removed it from active blockers.
- Updated endpoint count from 64 to 65 after adding the newsletter endpoint.

### Verification

- Changed Edge Functions pass `deno check`.
- Full Deno suite: **77/77 passed**.
- Full disposable Supabase Postgres migration replay passed, including the expanded `platform_s0_2_security_baseline.sql` transaction.
- Public-source prohibited-claim scan passes.
- Final schema contains payment-order and inbound-webhook idempotency tables and no listed non-allowlisted public policy.

### Sprint status

- **Engineering Status:** ✅ Complete
- **Deployment Status:** 🟡 Pending Founder / DevOps / QA

Deployment-only work continues in parallel and does not block S0.3 engineering:

- Rotate Supabase keys and DB password; deploy replacements.
- Rotate Cloudflare R2 credentials and token; deploy replacements.
- Rotate Vercel, 2Factor, Cohere, and Azure/DeepSeek credentials.
- Configure `WHATSAPP_WEBHOOK_SECRET`, `HASH_SALT_SECRET`, and provider callback signature behavior.
- Run a real WhatsApp provider callback validation for signature, duplicate delivery, and replay behavior.
- Run a Razorpay sandbox order/payment validation for ownership, amount/currency/plan binding, provider state, signature failure, and idempotency.
- Record dates, owners, and non-secret evidence in `docs/security/SECRETS_ROTATION_LOG.md`.

## 2026-07-12 — S0.3 capability, preference, and RBAC core started

Implemented the first dependency-free contract tranche under `packages/platform/capabilities/`:

- Five-gate capability resolver: permission, entitlement, maturity, flag, and organization-template gates compose conjunctively and fail closed.
- Explicit free-tier capability baseline with never-widen behavior.
- Six-layer preference cascade: platform → template → organization → workspace → role → user.
- Locked preferences prevent narrower overrides; accessibility policy always wins.
- Custom role/permission-set union with revision fingerprint for authorization cache invalidation.
- Capability manifest builder covering all 19 canonical capabilities; unresolved decisions remain disabled.
- Focused S0.3 contract suite: **6/6 passed**.

S0.3 remains in progress. Persistence, assignments, authorization audit events, and manifest API are the next tranche.

### S0.3 persistence and manifest tranche

- Added additive persistence migration `20260819000000_platform_s0_3_capability_rbac_preferences.sql`.
- Added tenant-scoped capability overrides, permission sets, custom roles, role-to-set links, user role assignments, six-layer preference values, and authorization audit records.
- Enabled RLS on every new table; service-role mutation is explicit and authenticated reads are tenant/subject scoped.
- Added plan entitlement defaults and legacy-role permission defaults in `packages/platform/capabilities/defaults.ts`.
- Added authenticated `capability-manifest` API. It composes legacy and custom permissions, plan entitlement, maturity, flag, and template gates; unresolved/missing state fails closed.
- Manifest resolution records allowed/denied decisions and denial reasons in `authorization_audit_events` with an authorization revision fingerprint.
- Added focused SQL persistence/RLS contract and wired it into migration CI.

Verification:

- Manifest endpoint passes `deno check`.
- Focused S0.3 contracts: **6/6 passed**.
- S0.3 disposable migration/RLS persistence contract: **passed**.
- Full Deno regression suite: **83/83 passed**.

S0.3 remains in progress: mutation APIs for permission sets, custom roles, assignments, preferences and capability overrides are still required before the sprint exit criteria are met.

### S0.3 transactional mutation tranche

- Added authenticated `governance-mutate` API with catalog validation and permission-gated actions for permission sets, custom roles, role/set links, role assignments, preferences, and capability overrides.
- Added transactional `mutate_governance` RPC. It derives no tenant/user authority from request payloads, rejects cross-tenant actors and references, and atomically emits manifest-invalidation events through the S0.1 outbox.
- Permission-set changes increment every linked role revision; role/set changes increment role revision; preference and capability override updates increment their revisions.
- Missing permission sets, roles, users, or cross-tenant objects fail closed.
- Added static contract coverage and expanded SQL tests for mutation persistence, cross-tenant rejection, revision invalidation, and outbox event emission.

Verification:

- `governance-mutate` passes `deno check`.
- Focused S0.3 Deno contracts: **7/7 passed**.
- Disposable full migration replay plus S0.3 mutation/RLS test: **passed**.
- Full Deno regression suite: **84/84 passed**.

S0.3 remains in progress: preference-resolution API/persistence hydration and stronger mutation reauthentication for sensitive administrative actions remain before exit-gate closure.

### S0.3 final tranche and closure

- Added authenticated `preference-resolve` API that hydrates platform, template, organization, compatibility-workspace, role and user layers from persistence, applies locks, and applies accessibility overrides last.
- Arbitrary workspace IDs fail closed until S0.4 introduces the canonical workspace model.
- Added recent AAL2 enforcement for role, permission-set, assignment and capability-security mutations. Stale or AAL1 tokens receive reauthentication-required responses.
- Added focused tests for valid recent AAL2, stale AAL2 rejection, AAL1 rejection, and preference hydration/accessibility behavior.

Final S0.3 verification:

- Manifest, mutation and preference APIs pass `deno check`.
- Focused S0.3 contracts: **9/9 passed**.
- Full Deno suite: **86/86 passed**.
- Disposable full migration replay and S0.3 persistence/mutation/RLS/outbox/cross-tenant contract: **passed**.
- Editor diagnostics: clean for changed S0.3 TypeScript files.

**S0.3 exit criteria met:** five-gate fail-closed resolution; explicit free-tier/never-widen behavior; six-layer preference cascade with locks and accessibility-wins; custom permission sets and roles can be created, linked, assigned, removed and invalidated; manifest API and authorization audit records are live.

## 2026-07-12 — S0.4 tenancy and migration runner complete

- Added the D6 organization → workspace schema: organizations, deterministic default workspaces, memberships, groups, canonical roles, and membership-role assignments.
- Backfilled every legacy tenant/profile into an organization/default-workspace/membership without removing legacy identifiers.
- Added compatibility triggers so legacy tenant, profile, role, role-assignment, preference, capability, and consent writes dual-write or validate workspace scope during the migration window.
- Added the canonical workspace RLS predicate and authenticated workspace-context resolver; legacy `requireAuth` remains unchanged unless a ported endpoint explicitly opts into workspace resolution.
- Ported capability manifest, preference resolution, and governance mutation APIs to workspace scope while retaining the legacy RPC compatibility wrapper.
- Migrated `consent_artifacts` as the first live table: `workspace_id` is populated and required, legacy writes are bridged, tenant/workspace mismatches fail closed, and member reads use workspace RLS while existing delegated/super-admin policies remain intact.
- Added row-count, checksum, missing-scope, mismatched-scope, and positive shadow-read RLS integrity gates plus a verified migration checkpoint and `migration.step_completed` event.
- Added the A7 runner contract with ordered phases, checkpointing, fail-stop integrity behavior, and migration events.
- Added a mechanical function-port registry covering all **68/68** current Edge Functions, extracting table/RPC dependencies and preserving pending versus workspace-native status.

Final S0.4 verification:

- Targeted S0.4 contracts: **4/4 passed**; dependent S0.3 contracts: **9/9 passed**.
- Workspace-aware Edge Functions pass `deno check`; changed TypeScript passes `deno fmt` and `deno lint` (repository URL-import convention excluded).
- Full Deno suite: **90/90 passed**.
- Disposable Postgres full migration replay passed; S0.1 event suite **9/9**, tenant-isolation fuzz **90/90**, S0.2 baseline, S0.3 persistence, and S0.4 tenancy/integrity/shadow-RLS contracts all passed.
- Existing migration down/up round-trip passed.
- Dashboard: lint and TypeScript check passed; Jest **4/4** with coverage; production build passed.
- Flutter: code generation and analyzer passed; unit/widget suite **53/53 passed** with the CI-required SQLite library available.

**S0.4 exit criteria met:** organizations/workspaces/memberships/groups/roles are live; `consent_artifacts` is workspace-migrated with counts, checksum, dual-write, mismatch rejection, and shadow-read RLS equivalence; every current Edge Function is represented in the function-port registry.
