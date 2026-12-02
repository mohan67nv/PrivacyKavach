# V1 Launch Readiness Plan

**Date:** 2026-07-10
**Sources:** `docs/Audit/KNOWN_GAPS.md` (running gap ledger, ~30 entries from Sprints 7-12) + `docs/Audit/SPRINT_PLAN_V4_COVERAGE_MATRIX.md` (9-part traceability review) + `SPRINT_PLAN_V4.md` (Sprints 0-12, all complete).
**Goal:** consolidate every real, unresolved gap from both source documents into one execution backlog, sequenced by risk, so v1 ships with zero known-and-ignored issues rather than a growing pile of "we'll get to it."

**How this document is organized:**

- **§1 — Decisions this plan bakes in.** A handful of items from the Coverage Matrix needed a call before they could become concrete stories (Firebase, which upload page is canonical, etc.). Per direction, I made the call that best serves the product and wrote it directly into the plan below — flagged here so it's visible and overridable before work starts, not buried in a story's acceptance criteria.
- **§2 — Phases 1-5.** The actual execution backlog — every important feature, partial, and missing item from both source documents that engineering can act on unblocked, in risk order (correctness/trust first, debt second, feature completion third, polish last). Frontend/dashboard work is not de-scoped — it's the majority of Phases 3-4.
- **§3 — Explicitly deferred (by choice, not by blocker).** Real items that are correctly out of v1 scope, recorded so they're a decision, not an oversight.
- **§4 — Blocked on you.** Everything that cannot be closed by engineering at all — needs credentials, a paid plan, external vendor engagement, labeled training data, or Dashboard access only you have. Kept as its own section specifically so you can work through it in parallel.
- **§5 — Definition of Done**, matching the "zero technical debt, no drift" bar from this plan's brief.

Nothing in this document has been implemented. It's a plan only.

---

## §1. Decisions this plan bakes in

| # | Decision | Reasoning | Where it shows up |
|---|---|---|---|
| 1 | **Sentry: remove from mobile app. FCM: keep** (it's the real transport for push-auth login and risk alerts, not decorative). | Removing FCM means rebuilding push notification delivery from scratch — a large, separate undertaking with real iOS constraints, not a v1-scope fix. Sentry has no equivalent load-bearing role; `_shared/logger.ts` already has an internal structured-logging path Sentry forwards through. | Phase 1, Story 1.1 |
| 2 | **Rewrite the Zero-PII/Zero-Trust marketing claim to be accurate given FCM stays.** Don't ship an absolute "we never leak telemetry" claim next to a Firebase dependency. | A false security claim is worse than a qualified true one — this is the same class of issue as the upload-page encryption claim below. | Phase 1, Story 1.1 |
| 3 | **Canonical public upload page: `u/[linkCode]`. Delete `surety/upload/[linkCode]`.** | `u/[linkCode]` is the real, wired implementation (calls `process-web-upload`, real hash, guardian-consent enforcement). `surety/upload` is incomplete, references a broken package, and would fail RLS even if it built. | Phase 1, Story 1.3 |
| 4 | **Public upload page: fix the copy, don't build real client-side E2E encryption for v1.** Describe what's actually true (TLS in transit + server-side encryption at rest) instead of the current false "ChaCha20-Poly1305 in your browser" claim. | Real client-side crypto with proper key management is a substantial feature in its own right; shipping accurate copy now is the correctness fix v1 needs, real E2E is a defensible v2 differentiator to build deliberately, not rush. | Phase 1, Story 1.2 |
| 5 | **Compliance score: the existing live Postgres trigger stays canonical/real-time. The rules-engine (`evaluate-rules`/`compute-compliance-score`) becomes the detailed breakdown surfaced in the dashboard, not a replacement.** | Avoids a scoring-system migration decision blocking dashboard wiring work. The trigger is simpler and already correct; the rules engine adds configurable depth on top once both are visible to the same UI. | Phase 3, Story 3.3 |
| 6 | **Connectors: no real data-source scanning (Postgres/GDrive/S3/Email) for v1.** Keep the interface + the one honest worked example (Tally). Fix the dishonesty risk (never present mocked connector output as if it were live data) instead. | Real connectors need the on-premise relay architecture (§4) — a genuine multi-week build, correctly out of v1. | Phase 2, Story 2.4; §3 |
| 7 | **Dashboard i18n: out of v1 scope.** | The data-principal-facing surfaces (consent widget, WhatsApp, rights portal) are already multilingual — that's the DPDP-mandated "principal's own language" requirement. The operator dashboard's audience (CA/business owner) is more likely English-comfortable, and full dashboard i18n is a real, separate effort. | §3 |
| 8 | **Privacy Policy Generator & DPDP Readiness Assessment: build v1-lite versions** (template/checklist-based against existing `dpdp_rules`/`compliance_controls` data), not full custom AI generation. | Both are named product-wedge features across parts 1/9 with zero current implementation — leaving them out entirely under-serves the "Compliance in 15 Minutes" positioning this product is built around. A lite version is real, shippable scope; a fully AI-generated legal-document engine is not v1-appropriate without the legal review pipeline in §4 already in place. | Phase 4, Stories 4.1-4.2 |

---

## §2. Execution Backlog

### Phase 1 — Build & Trust Blockers (must fix before anything ships)

**Goal:** nothing false, nothing broken, nothing fake presented as real. This phase is non-negotiable — every item here is either a build failure or an active misrepresentation to a real user.

| Story | Tasks | Effort | Acceptance Criteria |
|---|---|---|---|
| 1.1 Firebase/Sentry resolution | Remove `sentry_flutter` from `pubspec.yaml`; route mobile crash/error reporting through `_shared/logger.ts`'s existing pattern (or a new internal `kavach-telemetry` edge function if a dedicated sink is wanted). Keep `firebase_core`/`firebase_messaging`. Audit and rewrite any Zero-PII/Zero-Trust marketing copy (trust-center page, landing page) that currently makes an absolute no-third-party-telemetry claim. | 2 days | `sentry_flutter` not in `pubspec.yaml`; crash reports still reach an internal sink; no page claims zero third-party data transmission while FCM ships |
| 1.2 Fix false encryption claim on public upload page | Rewrite `u/[linkCode]/page.tsx` copy per Decision 4 (§1) — remove the ChaCha20-Poly1305/browser-encryption claim, describe TLS + server-side encryption at rest accurately. | 0.5 day | No unverified cryptographic claim remains on a page real data principals use |
| 1.3 Consolidate duplicate upload pages | Delete `kavach-dashboard/src/app/surety/upload/[linkCode]/page.tsx`. Confirm nothing links to it (`generate-upload-link`/`create-secure-link` output). | 0.5 day | Only one public upload implementation exists; confirmed no dead internal links to the deleted route |
| 1.4 Fix `npm run build` | Install missing `@aws-sdk/client-s3`/`@aws-sdk/s3-request-presigner` for `r2-upload/route.ts`; migrate the ~12 pages still on deprecated `@supabase/auth-helpers-nextjs` to `@supabase/ssr` (the pattern the rest of the app already uses); fix or remove `scanner`/`scanner/results` pages' broken imports (`@/lib/supabaseClient`, missing shadcn/ui components). | 3 days | `next build` exits 0; `tsc --noEmit` shows no new errors introduced by this fix |
| 1.5 Stop presenting mock data as real (dashboard) | Fix `dashboard/vault/page.tsx` (hardcoded document list + fake tab counts), `dashboard/layout.tsx` (fake 4-identity role switcher instead of the real signed-in profile), `dashboard/solo/page.tsx` and `dashboard/profile/page.tsx` (hardcoded compliance score, fake profile, mock activity feed). Wire all four to real Supabase queries, RLS-scoped, matching the pattern `vault_provider.dart` already uses correctly on mobile. | 5 days | Zero hardcoded arrays presenting as tenant data on any of these four pages; a real signed-in user sees their own name/role/documents, not a demo identity |
| 1.6 Wire the public rights portal to the real rights flow | `rights/[tenantSlug]/page.tsx` currently calls `submit-grievance` for DPDP rights requests. Change it to call `submit-rights-request`, then the existing OTP verification UI (new, since none currently exists client-side) against `verify-rights-request`. This is what feeds the Sprint 12 human-approval queue for real. | 3 days | A rights request submitted through this page creates a `rights_requests` row (not a grievance ticket), goes through OTP verification, and lands in `/dashboard/rights` for staff review |

**Phase 1 total: ~14 days.**

---

### Phase 2 — Security & Architecture Debt

**Goal:** close the standing technical-debt items that don't block launch outright but violate the "zero technical debt / no architectural drift" bar directly.

| Story | Tasks | Effort | Acceptance Criteria |
|---|---|---|---|
| 2.1 Shared input-validation layer | New `_shared/validation.ts`: Zod schemas per request-body shape + a thin wrapper. Apply first to every public/webhook-facing function (`submit-*`, `sdk-*`, `whatsapp-webhook`, `autonomous-compliance-agent`, `process-web-upload`), then the rest incrementally. | 4 days (public-facing first pass) | Malformed payloads to public endpoints return a structured 400, not a generic 500 or a silent bad-state write; schema file covers every public-facing function |
| 2.2 WhatsApp webhook: real HMAC signature verification | `whatsapp-webhook` and `autonomous-compliance-agent` currently check a static shared secret header. Add real HMAC-SHA256 signature verification on the payload body (per the BSP's — Gupshup/Meta — documented signing scheme), keeping the shared secret as the HMAC key. | 1.5 days | A payload with a valid shared secret but invalid/missing signature is rejected with 401; a genuinely-signed payload passes |
| 2.3 Audit ledger CHECK constraint gap | Add `'SLA_BREACH'` to `audit_ledger.action_type`'s CHECK constraint (currently missing — every `check-sla-deadlines` call to `log_to_audit_ledger` has silently failed). Add `.error` checking on that RPC call. | 0.5 day | `log_to_audit_ledger(..., 'SLA_BREACH', ...)` succeeds; the calling function surfaces a real error if it ever fails again |
| 2.4 Connector honesty | Confirm no dashboard UI presents `PostgresConnector`/`GDriveConnector`/etc. mock output as if it were a live scan result. Add an explicit "not yet connected — coming soon" state anywhere a connector's fake data could currently render as real. | 1 day | No UI surface shows fabricated file listings from a mocked connector without a clear "not live" label |
| 2.5 Virus/malware scanning on uploads | Integrate a scanning step (ClamAV via a sidecar container, or a cloud AV API) into `process-web-upload`/the secure-upload path before a file is marked vaulted. | 3 days | An EICAR test file is rejected; a clean file uploads normally; scan failures fail closed (file held, not silently vaulted) |
| 2.6 Commit the remaining untracked `supabase/functions/` directories | After confirming each is the intended deployed version (same verification the Sprint 8 migrations pass did): `_shared/ConnectorInterface.ts`, `_shared/connectors/*.ts`, `_shared/event_writer.ts`, `check-evidence-staleness/`, `generate-remediations/`, `redact-pii/`, `vendor-review-cron/`, `webhook-dispatcher/`, `website-scanner/`. | 1 day | `git ls-files supabase/functions/` matches what's actually deployed; `supabase-deploy.yml` can build every function from a fresh checkout |
| 2.7 Expand tenant-isolation fuzz suite coverage | Extend `tenant_isolation_fuzz.sql` from 10 to the remaining ~35 RLS-enabled tenant-scoped tables, prioritizing `scanner_findings`, `knowledge_nodes`/`knowledge_edges`, `secure_links`, `upload_links` first. | 3 days (first priority batch) | The 4 highest-priority additional tables pass the same seed-and-check pattern already established |
| 2.8 Consent SDK widget: fix visual-filter bug | `kavach-consent.js`'s phone input listener filters internal state but never re-renders the visible field. Add the missing `this._render()` call. | 0.25 day | Typing non-digits into the widget's phone field visually filters them, matching every other phone input in the codebase |

**Phase 2 total: ~14.25 days.**

---

### Phase 3 — Core Feature Completion (frontend-heavy)

**Goal:** the biggest remaining chunk of real product work — mobile screens that are still stubs, and dashboard surfaces that don't do what they visually claim to.

| Story | Tasks | Effort | Acceptance Criteria |
|---|---|---|---|
| 3.1 Mobile: real auth state in vault flows | `share_receiver_screen.dart`, `guided_discovery_screen.dart`, `quick_scan_result_screen.dart` hardcode `tenant_id: 'tenant_1'`/`userId: 'user_1'`. Thread the real `authStateProvider` (already used correctly in `vault_provider.dart`) through all three. | 2.5 days | Every vault write from these screens is attributed to the actual signed-in user, verified against a real device/emulator session |
| 3.2 Mobile: replace stub screens | `vault_explorer_screen.dart`, `secure_viewer_screen.dart`, and `alert_hub_screen.dart` are literal `Text('... Screen Stub')`. Build each for real: Vault Explorer (secondary vault browsing route), Secure Viewer (in-app document viewer for shared/vaulted files), Alert Hub (fetch `compliance_risk_alerts` for the signed-in tenant, matching the dashboard's `/dashboard/alerts` treatment). Add the missing `compliance_risk_alert` branch to `_handleFCMMessage` so Sprint 6's risk-alert pushes actually reach a screen instead of being silently dropped. | 6 days | All three screens render real data on a real route; a `compliance_risk_alert` FCM push is received and navigable to the Alert Hub |
| 3.3 Dashboard: consolidate compliance scoring per Decision 5 | Surface the rules-engine's detailed rule-by-rule breakdown (currently dead code, nothing calls `evaluate-rules`/`compute-compliance-score`) as an expandable detail view under the existing live trigger-based score, wherever the score is shown (`dashboard/solo`, `dashboard/profile`, `dashboard/ca/clients`). | 3 days | The dashboard shows one real-time score (trigger-based) plus a "why" breakdown (rules-engine) sourced from real evaluation, not two competing unreconciled numbers |
| 3.4 Dashboard: bulk/single consent-send UI | Neither the pre-existing single-recipient path (`trigger-consent-bot`) nor Sprint 8's bulk path (`bulk-consent-send`) has a dashboard trigger. Build a send page: recipient list via multi-select or CSV from `pii_inventory`, calls `bulk-consent-send`, polls `consent_send_batches` for progress; single-send action on the existing `/dashboard/consent` page for the guardian-consent-required case bulk doesn't support. | 4 days | A tenant admin can send a consent request (single or 1000+ recipient batch) from the UI without a direct API call |
| 3.5 Mobile: offline queue background/connectivity retry | `WorkManager`'s `callbackDispatcher` is a stub that returns `true` without processing the queue; nothing ever calls `registerPeriodicTask`; `connectivity_plus` is a declared but unused dependency. Wire the connectivity-change stream to call `retryQueuedUploads()`, and register a periodic WorkManager task reconstructing needed services inside the background isolate. | 3 days | A queued upload retries automatically both on connectivity regain (app open) and via periodic background task (app closed) — verified on a real device/emulator |
| 3.6 Marketing footer: extract shared component, fix dead links | The same footer is copy-pasted across ~18 pages with several `href="#"` social links and dead `Guides`/`Examples`/`Changelog`/Supabase-flavored `Product` column entries. Extract one `<Footer>` component; audit every link against real routes; remove or replace what has no backing page. | 2 days | One `<Footer>` component used by all ~18 pages; zero `href="#"` or dead-end links remain |
| 3.7 Cron scheduling for functions with a code-only path | `check-sla-deadlines`, `check-evidence-staleness`, `vendor-review-cron`, `check-consent-expiry` are real, correct, and never scheduled. Where a migration-expressible mechanism exists (`pg_cron`), use it; where it genuinely requires a Dashboard-configured Cron Trigger, hand off to §4 rather than guessing. | 1 day (for whichever are `pg_cron`-expressible) | Any function schedulable via `pg_cron` is scheduled and verified running; the rest are listed explicitly in §4 |

**Phase 3 total: ~21.5 days.**

---

### Phase 4 — Product Wedge Completion

**Goal:** close the two named-but-unbuilt "Compliance in 15 Minutes" wedge features (parts 1, 9), scoped to what's realistic for v1 per Decision 8.

| Story | Tasks | Effort | Acceptance Criteria |
|---|---|---|---|
| 4.1 Privacy Policy Generator (v1-lite) | Template-based generator: pull tenant's actual purpose catalog, retention settings, and vendor list from existing schema; assemble a DPDP-compliant privacy policy document (not free-form AI generation). Downloadable/embeddable output. | 4 days | A tenant with real purposes/vendors configured generates a policy document reflecting their actual data, not placeholder text |
| 4.2 DPDP Readiness Assessment (guided checklist) | A guided, plain-language checklist UI backed by `dpdp_obligations`/`compliance_controls`, producing a readiness score and a prioritized "fix these first" list — reusing the compliance-score/evidence backbone rather than a separate scoring system. | 3 days | A new tenant completes the assessment and gets a concrete, data-backed action list, not a generic questionnaire result |
| 4.3 Accessibility: remaining pages | Apply the already-established fix pattern (`color: colors.accentContrast` etc.) to the ~42 remaining files still using the failing `color: '#fff'`/`text-white` pattern on a semantic-color background (marketing pages + several more dashboard pages). | 3 days | Lighthouse accessibility score > 90 on a representative sample of the newly-fixed pages; `grep` for the failing pattern returns zero remaining hits |

**Phase 4 total: ~10 days.**

---

### Phase 5 — Stretch (nice-to-have for v1, fine to slip to v1.1)

| Story | Effort | Note |
|---|---|---|
| 5.1 Flutter/mobile consent widget as a reusable package | 2.5 days | Was already a "stretch" story in `SPRINT_PLAN_V4` Sprint 4; still reasonable to slip |
| 5.2 Response caching + hallucination-flagging on copilot | 2 days | Copilot already has prompt-injection guarding, rate limiting, and caching from Sprint 5; this is incremental hardening, not a gap |
| 5.3 Local Supabase role-grants captured for fresh local dev | 0.5 day | CI-specific version already fixed (Sprint 9); this is developer-experience only |

---

## §3. Explicitly deferred (by choice, not by blocker)

Recorded here so these read as decisions, not oversights, if raised again later.

- **Dashboard internationalization** (Decision 7). Data-principal-facing surfaces already multilingual.
- **Real data-source connectors + on-premise relay** (Decision 6). Correctly a post-v1 architecture project — needs a downloadable local agent design, not an edge-function feature.
- **Living Legal Engine auto-propagation** (parts 6, 7). The rules engine (`dpdp_rules`, `evaluate-rules`) exists; automatic policy-language propagation to every tenant on a regulatory change is a distinct, larger feature.
- **Specialized AI agents** (Discovery/Risk/Vendor/etc., parts 3, 6). One Copilot remains sufficient; revisit only if a specific agent's absence becomes a measured customer complaint.
- **Full custom AI-generated legal documents** (vs. the v1-lite template generator in 4.1). Needs the legal-review pipeline in §4 first.
- **Federated Learning** — already handled: built, gated behind `FL_ENABLED`, not part of this plan (see `docs/product/FL_LAUNCH_DECISION.md`).

---

## §4. Blocked on you

Nothing here can be closed by engineering alone. Each row states exactly what unblocks it.

| Item | What's needed | Source |
|---|---|---|
| Terraform `apply` against the real project | A real Supabase Personal Access Token + organization ID | KNOWN_GAPS — Terraform scaffold |
| Point-in-time recovery (PITR) + proven backup restore | Supabase plan upgrade to one that includes PITR | KNOWN_GAPS — No PITR |
| On-device PII classifier (TFLite) + real confidence calibration | A labeled Indian-document training dataset (Aadhaar/PAN/passport/etc. sample images, consented or synthetic) — commissioned or licensed | KNOWN_GAPS — No trained model; Coverage Matrix C.2 |
| `consent-notification-worker` + the cron-shaped functions that need a Dashboard Cron Trigger (not `pg_cron`-expressible) | Supabase Dashboard access to add a Cron Trigger calling the function URL with `x-cron-secret` | KNOWN_GAPS — consent-notification-worker cron |
| `supabase/config.toml` missing `[db]`/`[api]`/`project_id` | Either the original local setup this was generated from, or running `supabase init`/`supabase link` against the real Cloud project (needs your project ref/credentials) | KNOWN_GAPS — config.toml gap |
| `queue-consumer`: confirm whether it's invoked anywhere via a Dashboard-configured trigger, decide whether to add `CRON_SECRET` auth or delete it | Dashboard access to check for an existing trigger | KNOWN_GAPS — queue-consumer |
| External penetration test | Vendor engagement/budget approval | SPRINT_PLAN_V4 Sprint 9 (kickoff done — engagement itself is external) |
| SOC 2 Type II certification | External audit process (gap assessment already done, Sprint 9) | SPRINT_PLAN_V4 Sprint 9 |
| Consent Manager (DPDP S6(7)) registration | A founder/legal decision on whether to actually file, informed by the Sprint 9 scoping note | SPRINT_PLAN_V4 Sprint 9 |
| Real 2Factor.in SMS OTP template for the public rights portal | Confirm/register a DLT-approved `TWOFACTOR_OTP_TEMPLATE_NAME` on the existing 2Factor account (code defaults to `'OTP1'`, not guaranteed to exist on your account) | KNOWN_GAPS — Phase 1 Story 1.6 |
| Cloudflare Turnstile site for the public rights portal's captcha | Create a Turnstile site, set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (dashboard) + `TURNSTILE_SECRET_KEY` (edge function secret) — fails closed until set | KNOWN_GAPS — Phase 1 Story 1.6 |
| `dpdp_rules` qualified legal sign-off | A qualified legal reviewer's actual review pass (the `legal_reviewed_at`/`reviewed_by` tracking field already exists — Sprint 3) | SPRINT_PLAN_V4 Sprint 3 |

---

## §5. Definition of Done (this plan)

Matching the standard already used across Sprints 9-12, applied here explicitly given the "zero technical debt" brief:

- Every story verified against real running code/data before being marked done — not asserted from reading source.
- `next build` and `tsc --noEmit` clean after Phase 1 (no regressions introduced by later phases).
- No new hardcoded credentials, `USING (true)` unscoped policies, or mock-data-as-real UI states introduced anywhere in this plan's own work.
- Any new real bug found while implementing a story (this session's pattern held across every prior sprint) gets fixed at source and logged in `KNOWN_GAPS.md`, not silently patched over.
- Small, well-scoped commits per story, same discipline as Sprints 9-12 — not one giant commit per phase.
