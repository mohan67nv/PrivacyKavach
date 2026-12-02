# Surety Frontend Recovery & Completion Plan

**Status:** DRAFT — USER REVIEW REQUIRED. **Do not modify, copy, rename, or delete either client until this plan is approved.**  
**Date:** 2026-07-15  
**Goal:** 100% user-visible and integrated completion across Phases 0–6.  
**Mobile (confirmed):** Preserve required native identity/configuration and backend/security behavior, then delete `kavach_app` and create a clean `surety_app`.  
**Dashboard (confirmed):** Preserve `kavach-dashboard` as both a Git checkpoint and ignored local `kavach-dashboard.old`; evolve the active existing dashboard; remove the backup only after explicit approval.  
**Home:** Build a single production home layout — Aurora Mission Control (Venruk v10; see `docs/design/DESIGN_REFERENCE.md`). Customers choose a visual theme/color palette on top of this one layout; themes never change composition or information architecture.

---

## 1. Authority and boundaries

Re-audited against `FOUNDER_DECISIONS.md`, `PLATFORM_FOUNDATION_ARCHITECTURE.md`, the full `IMPLEMENTATION_MASTER_PLAN.md` (including §21), `privacykavach_full_audit.md`, all files under `docs/design/Mobile`, both Dashboard design documents, and all nine images under `docs/design/images`.

The frozen master plan remains authoritative for capabilities, contracts, security, privacy, maturity, and milestone gates. This document is a frontend/integration recovery overlay, not a replacement roadmap.

### Confirmed mobile exception to D1

The Flutter presentation client may be rebuilt from scratch. This does **not** authorize rewriting or bypassing the verified backend, migrations, contracts, tenancy, RLS, capability engine, event backbone, purpose gate, E2EE model, R2 behavior, or sync rules.

Before approval, do not:

- Delete/rename `kavach_app` or create `surety_app`.
- Copy or modify `kavach-dashboard`.
- Change branding, package IDs, routes, or themes.

---

## 2. Audit baseline

| Phase | Backend | Mobile UI | Dashboard UI | Integrated |
|---|---:|---:|---:|---:|
| 0 | 95% ✅ | N/A | N/A | 90% ✅ |
| 1 | 95% ✅ | 18% 🔴 | 10% 🔴 | 12% 🔴 |
| 2 | 65% ⚠️ | 10% 🔴 | 6% 🔴 | 5% 🔴 |
| 3 | 46% ⚠️ | 0% 🔴 | 3% 🔴 | 0% 🔴 |
| 4 | 30% ⚠️ | 0% 🔴 | 8% 🔴 | 0% 🔴 |
| 5 | 20% ⚠️ | 0% 🔴 | 3% 🔴 | 0% 🔴 |
| 6 | 13% ⚠️ | 0% 🔴 | 0% 🔴 | 0% 🔴 |
| **Overall** | **~52%** | **~5%** | **~4%** | **~15%** |

The §21 ledger often proves backend/contracts/models, not reachable UI. Each sprint must report five independent states: **Backend, Mobile UI, Dashboard UI, Integrated, Promotion/quality**.

“100%” requires every approved capability at its D2 maturity, real contracts, no dead CTA/route, the complete flagship journey, all UX states, and M6 security/privacy/a11y/performance/operations gates.

### 2.1 Capability coverage

The plan covers all **19 canonical V1 capabilities**:

1. Dashboard / Mission Control
2. Vault
3. Scanner
4. Discovery
5. Privacy Center
6. Security Center
7. Consent Center
8. Compliance Center
9. Reports
10. AI Copilot
11. Organizations / Workspaces / RBAC
12. Integrations / Connected Systems
13. Policies
14. Audit
15. Evidence
16. Notifications / Inbox / Messaging
17. Search
18. Settings / Labs / Profile
19. First-party Widget Gallery

Supporting workflows are included but are not counted as separate canonical capabilities: authentication/passkeys/biometrics, onboarding, workspace switching, invitations/private-vault linking, Document page, document requests, sharing, Rights/DSAR and public Rights Portal, CA Firm Console, billing/trials/entitlements, themes/templates/co-branding, Activity Center, Trust Center, quick-action FAB, EA/waitlist surfaces, and the flagship CA-to-client journey.

### 2.2 Five-state execution tracker

The five dimensions are the required live execution model, but the automated/evidence-backed tracker does not exist yet. FR-0 creates and revalidates it with dated denominators and evidence links.

| Dimension | Meaning | Audit baseline | Completion target |
|---|---|---:|---:|
| Backend | Domain contracts, migrations, functions, and behavior | ~52% | 100% |
| Mobile UI | Reachable and usable behavior in `surety_app` | ~5% | 100% |
| Dashboard UI | Reachable and usable behavior in the active Next.js dashboard | ~4% | 100% |
| Integrated | Real contracts, events, projections, realtime, offline, and workflows | ~15% | 100% |
| Promotion/quality | Security, privacy, accessibility, performance, maturity, docs, operations | Not consistently measured | 100% |

The baseline remains provisional until FR-0 revalidation. A backend/model-only result cannot increase the Mobile UI, Dashboard UI, Integrated, or Promotion/quality percentages. After all applicable recovery sprints and milestone gates pass, all five dimensions must reach 100% for the approved V1 launch scope at its declared READY/BETA/PREVIEW/EA maturity. Post-GA capabilities and truthful waitlist cards are outside that 100% denominator unless the frozen launch scope explicitly includes their implementation.

---

## 3. Design contract

### Canonical reference

`docs/design/DESIGN_REFERENCE.md` is the source of truth for the production visual direction — **Aurora Mission Control** (Venruk v10, `docs/design/homescreen/surety_homescreen_venruk_v10_aurora.html`). One layout, one widget tree, ships for every customer; themes (§4) restyle color tokens on top of it and never change composition, section order, or information architecture. `homescreen1.png`, `Homescreen2.png`, and `ligh_homescreen1.png` are earlier concept renderings kept for history only — they are not build targets.

### Inventory (IA references for screens without an HTML mockup)

- `Inbox.png`: summary cards, workflow filters/rows, status chips, upload banner.
- `vault.png`: protected-items hero, stats, categories, documents, security overview.
- `More_Button.png`: profile card, shortcuts, organization/preferences/support groups.
- `search_document.png`: voice/search, quick/recent queries, filters, sorting, results, pagination.
- `security.png`: Overview/Permissions/Activity, hero, actions, alerts/checklist, devices/accounts/events.
- `sidebar_tyoe_navigation.png`: profile header, grouped routes, badges, upgrade CTA.

These screenshots govern composition, hierarchy, and card treatment for their respective screens, rendered in the same glass-card visual language as Home. Because these screens surface more data per view than Home, build their card density tighter (smaller row heights, denser stat tiles) as compact variants of the Home patterns — not new patterns — and refine density iteratively rather than in one pass.

### Canonical shell

- Bottom: `Home | Inbox | + FAB | Vault | More`.
- Top: `Drawer | Surety | Search | Notifications | Avatar`.
- Confirmed expanded FAB action set: **Scan, Upload, Consent, Share, Request**. Primary action, ordering, and visibility are contextual by route, role, capability, maturity, and connectivity.
- Use the sidebar screenshot's visual composition, but authoritative D12 capability/maturity-aware groups: Core, Intelligence, Governance, Platform.

### Home — Aurora Mission Control

Search/Scan; hero with greeting + daily AI summary + Privacy Health/score trend + active top recommendation; primary Privacy Center/My Day CTA; Quick Actions; At-a-Glance metrics; Recent Activity; Privacy Trend chart; Top Categories donut; Compliance rings. The hero must answer “what should I do today?” Charts require accessible tables.

Score/health color bands apply wherever a score is rendered (hero, trend, widgets):

- 0–39 red
- 40–69 orange
- 70–100 green

Tests: 39 red, 40 orange, 69 orange, 70 green.

Screenshot names/counts/scores are fixtures, never production constants.

---

## 4. Theme correction — additive only

Retain intact:

`light`, `dark`, `wiseGreen`, `highContrast`, `obsidian`.

Add alongside them:

`executivePaper`, `cyberMidnight`, `forestProfessional`, `terracottaExecutive`, `oceanBlue`, `royalPurple`.

`highContrast` remains the official Surety High Contrast ID; do not duplicate it. Result: **11 stable stored IDs**, but only the seven official Surety themes are normal product-picker entries. `light`, `dark`, `wiseGreen`, and `obsidian` remain compatibility selections until a separately approved preference migration.

Maturity: Executive Paper/Cyber Midnight/High Contrast READY; Terracotta BETA; Forest/Ocean/Royal Purple PREVIEW/Labs; compatibility IDs remain resolvable without silent remapping. Cyber Midnight includes the AMOLED-mode preference rather than creating another theme ID.

One token source generates Flutter tokens and CSS variables. Include semantic colors/score bands, 8-point spacing, typography, shadows, 150/250/350ms motion with reduced-motion override, 44×44 targets, and radii: card 24, hero 28, sheet 30, button 18, FAB 32, search 20.

---

## 5. Delivery rules

Recovery sprints use `FR-*` IDs and map to authoritative `S*` sprints. Every sprint records independent **Mobile (`M`)** and **Dashboard (`D`)** workstream status and exit evidence; shared integration/milestone gates close only when both applicable lanes pass.

Every feature is a vertical slice:

`contract → generated client → repository/provider → all UI states → mutation → event/projection → realtime/offline → tests`.

No late “integration sprint” may be the first real backend connection. Every feature must pass capability/RLS, purpose gate where applicable, workspace-switch/offboarding safety, loading/empty/error/offline/success/denied/upgrade/locked/maturity states, realtime ordering/staleness, localization, D15, a11y, performance, and route/action tests.

### 5.1 Dependency-controlled parallel delivery

Backend/domain, Mobile UI, Dashboard UI, and integration work proceed in parallel where stable contracts and engine dependencies permit. Promotion/quality runs continuously across all lanes rather than being postponed to FR-12.

```text
Stable reviewed contract
    ├── Backend/domain implementation
    ├── Mobile implementation
    └── Dashboard implementation
		↓
	Integration verification
		↓
	Promotion/quality gate
```

Safe parallel examples include mobile/dashboard token work, mobile/dashboard Vault after A6 verification, and both Mission Control clients after widget/score/activity contracts are ready. Unsafe parallelism includes completing Scanner before ingestion/document/AI contracts, Copilot before scoped retrieval/purpose/citation controls, Billing before payment/entitlement behavior, or Security Center claims before device/key/wipe behavior. A feature reaches 100% only when every applicable lane and its shared integration/promotion gates are green.

---

# 6. Sprint plan

## FR-0 — Approval, preservation, and rebaseline

**Maps:** D1/D5, A7, S0.2.

**Entry gate:** The user approves this plan. Before that approval, no FR-0 repository operation is permitted.

**Mobile:** Inventory Android/iOS identity, signing hooks, permissions, deep links, biometric/key store, scanner/camera, notifications; document Supabase auth/session, workspace/capability context, R2, E2EE ceremonies, purpose gate, offline/sync/realtime, and workspace cleanup. Create a preserve/reimplement/verify ledger and route/action matrix. Confirm new path `surety_app`.

**Dashboard:** Create Git tag/branch; define rollback; create ignored local `kavach-dashboard.old`, excluding dependencies, builds, caches, and secrets; record current build/tests/routes. A reproducible clean dashboard build must pass before evolution begins; otherwise record and resolve the exact failure as an active blocker before FR-1-D.

**Rebaseline artifact:** Reproduce the Phase 0–6 table with dated denominators and evidence links for Backend, Mobile UI, Dashboard UI, Integrated, and Promotion/quality.

**Exit:** reviewed ledgers, clean backup scope, reproducible rollback, clean dashboard build, and percentages revalidated. A separate user checkpoint approves the evidence. Only then may mobile deletion/rebuild proceed; the dashboard backup is an FR-0 preservation action performed after entry approval.

## FR-1 — Fresh mobile foundation + shared design system

**Maps:** S1.5, D5/D11.

**Mobile:** Delete old app after FR-0; generate `surety_app`; restore approved native configuration; establish Riverpod/GoRouter/Clean Architecture; use canonical generated contracts; implement auth/workspace/capability/error/job/event/sync/storage/key adapters and full component library. Add Surety branding, seven official themes, and compatibility resolution for four retained legacy IDs.

**Dashboard:** Introduce generated CSS tokens and compatibility layer; preserve existing preferences; add themes; establish visual baselines without route redesign.

**Exit:** fresh app reaches existing backend securely; themes persist with correct maturity; component contrast, focus, text scale, reduced motion, and touch tests pass; no dashboard regression.

## FR-2 — Identity, onboarding, organizations, workspaces

**Maps:** S1.1–S1.4.

**Mobile:** OTP/passkey/biometric/fallback; devices/sessions/revoke/remote wipe; reauth; complete Individual/CA onboarding; template/E2EE/role/a11y/trial/resume flows; workspace switcher; org/member/group/role/permission/invitation/private-vault surfaces.

**Dashboard:** Evolve existing org/team pages; add workspace switching, role editor, permission inspector, invitation channels, owner/offboarding safeguards.

### FR-2 identity additions / required TODOs

**Surety mobile push authentication (Google-style number matching):**

- Firebase project/app configuration for the preserved Android identity and future iOS identity.
- FCM device-token registration, refresh, revocation, and device/session binding.
- Push challenge notification reception in foreground/background/terminated states.
- Number-matching approval screen with challenge context and expiry.
- Biometric confirmation before approval; never treat a local biometric flag as server authorization.
- Challenge expiry, one-time use, replay protection, mismatch/deny behavior, and audit events.
- Dashboard polling and real Supabase session creation after approval.
- Device revoke, offboarding, lost-device, and remote-wipe handling.

**Google account login through Supabase OAuth (approved identity enhancement; distinct from Gmail/Drive connectors):**

- Google Cloud OAuth consent screen and approved scopes.
- Web OAuth client.
- Android OAuth client with production signing fingerprints.
- iOS OAuth client when iOS signing/bundle support is enabled.
- Supabase Google provider configuration.
- Exact dashboard and mobile redirect URL configuration.
- Dashboard callback and safe return-route handling.
- Mobile deep-link callback and PKCE handling.
- Secure identity linking so an existing phone account is not duplicated or taken over.
- Cross-workspace isolation, recovery, unlink/relink, provider-revocation, and abuse tests.

**Provider checkpoints:** Firebase/Google console configuration, OAuth client secrets, production signing fingerprints, and live provider validation are authorized-human actions. Engineering stops at those checkpoints; no secret may enter chat or source control.

**Exit:** phone OTP, passkey/biometric fallback, push number matching, and Google OAuth each create the same canonical identity/session without duplicate accounts or workspace leakage; sign-in→onboard→join/create→switch passes; real revoke/wipe and provider-unlink behavior is shown.

## FR-3 — Shells, navigation, More, Settings/Profile/Labs/Trust

**Maps:** S1.6/S1.8/S1.9.

Build canonical mobile shell, contextual five-action FAB set, screenshot-derived More page, complete Profile/Settings/Labs/account lifecycle, help/feedback/about, public Trust Center, deep-link aliases and tests. Complete S1.9 client sync foundations: durable queue/cursor, legal-artifact conflict surfacing, stale/offline UI, original-workspace replay, capability revalidation, per-workspace key cache, and subscription/preference/capability/widget/search/AI/sync/key cleanup on switch/offboarding. Evolve dashboard grouped sidebar, responsive shell, Cmd-K, Settings/Profile/Labs/Trust while old/new shell rollback remains possible.

**Exit:** every destination, contextual FAB action (including denied/locked/offline cases), notification link, and `View all` works or is truthfully gated; deep links preserve workspace/authorization; the M1 offline-read/original-workspace-replay proof passes.

## FR-4 — Widget engine + Home

**Maps:** S1.7 foundation, then S2.4–S2.5 Mission Control.

Connect real score/trend/My Day/activity/actions/role/org/category/recommendation projections. Implement widget batching, isolation, realtime/stale/offline, gallery, move/resize/hide/pin/favorite/sections/layouts/import/export/restore/locks/keyboard.

Build the single mobile home exactly as §3 (Aurora Mission Control). Build dashboard Mission Control from the Dashboard Master Prompt: hero+AI summary, My Day, actions, activity, insights, connected systems, org status, trends, reports, role/template layouts.

**Two gates:** (1) S1.7/M1 widget foundation closes when host/gallery/customization/error isolation work with contract fixtures and the S1.9 offline shell; it does not claim the real S2 dashboard. (2) S2.4–S2.5 closes when Home passes real-provider, theme, golden, a11y, performance, active-recommendation/CTA, and 39/40/69/70 tests across every shipped theme.

## FR-5 — Scanner, Vault, Document

**Maps:** S2.1–S2.2.

Mobile camera/gallery/file/PDF/batch; preprocess→deskew→language→OCR→classify→PII→metadata/person→dedup→recommend; confidence/explanation; Protect/Delete/Ignore/Move/Encrypt/Archive; approval gate; consented cloud fallback; offline/retry/thermal/memory states. Build screenshot Vault plus folders/tags/collections/favorites/duplicates and full Document page (preview, OCR, versions, relationships, consent, retention, sharing/deletion/audit, class/readership, all actions).

Evolve dashboard Vault/document without regressing secure viewer, signed URLs, or Class-1 boundaries.

**Exit:** local process→explicit approval→encrypt→R2→event→Vault passes; no content leakage; action matrix passes.

## FR-6 — Consent, Privacy Center, Inbox, messaging, requests

**Maps:** S2.3–S2.7.

Complete consent lifecycle, multilingual notices, guardian/minor, WhatsApp/web/mobile/offline, bulk/evidence; score methodology/risks/recommendations; screenshot Inbox expanded to seven authoritative tabs, search/labels/priority/mentions/assignment/bulk; messaging; multichannel notifications/fallback/digests; purpose/due-date document requests and minimal reports. Implement on both clients.

**Exit:** consent changes purpose gating; score/Home/Inbox/Activity/Vault update through events; CA request→client fulfillment passes online/offline.

## FR-6A — Phase 2 flagship proof

**Maps:** S2.8. This gate runs immediately after FR-6, before Phase 3 feature work is promoted.

Prove on both clients: `CA sign-in → invite → client onboarding/private vault → request → notification → scan/upload → local classify → consent → approved encrypted vault → score/Home/Activity/Inbox update → scoped report`. Run online/offline/reconnect, role isolation, no-dead-action, accessibility, performance, security, and privacy matrices.

**Exit M2:** The authoritative flagship journey passes at obsessive polish. FR-11 repeats and extends it as final cross-phase regression; it is not the first flagship proof.

## FR-7 — Search, Copilot, Insights, Policy, Discovery

**Maps:** S3.1–S3.4.

Build screenshot Search expanded to federated authorized entities, facets/cursors, device/server provenance and semantic BETA. Add scoped Copilot with citations/confidence/abstention/guardrail/purpose/cost states; Fix/Ignore/Learn insights; policy authoring/evaluation/obligations; selected-source Discovery controls. Upgrade dashboard equivalents and Cmd-K integration.

**Exit:** permission/class/provenance/relevance/erasure tests and AI eval gates pass; policy drives obligations; discovery remains local-first.

## FR-8 — CA console, Sharing, Rights/DSAR, Compliance

**Maps:** S4.1–S4.4.

Mobile role-appropriate clients/assignments/requests/approvals/deadlines; sharing incoming/outgoing/requested with purpose/expiry/audit/revoke/re-encryption; complete DSAR to certificate with holds/exemptions; mobile compliance flows. Evolve working dashboard CA pages and complete grievance, breach, RoPA, policy generation, statutory timers, multilingual/guardian/WhatsApp workflows. Deliver the public Rights portal with abuse-protected intake, identity verification, status tracking, secure response/download, accessibility, and workspace-safe handoff into the internal DSAR workflow.

**Exit:** CA/client collaboration, sharing lifecycle, erasure propagation, legal provenance/RLS/evidence pass.

## FR-9 — Reports/Evidence, Audit, Security

**Maps:** S4.5–S4.8.

Build async reports/scheduling/downloads; evidence sealing/verification/tamper; Audit timeline/detail/filter/export/replay; Security page from screenshot plus real devices/sessions/revoke/wipe, keys/recovery/classes/readership/history/recommendations. Complete both clients.

**Exit:** reports reproducible and scoped; evidence tamper detection; audit immutable; real-device offline×realtime×keys/offboarding matrix passes.

## FR-10 — Billing, Connected Systems, templates/themes, EA

**Maps:** S5.1–S5.4.

Complete trial, web checkout, GST invoices, plan lifecycle, dunning/grace/suspension, AI/connector/workspace meters (never documents). Build connector permissions/vendor/DPA/residency/health/sync/log/recovery with approved maturities. Complete template-specific terminology/nav/widgets/workflows/reports, additive theme maturity/co-branding, automation/e-sign/agent waitlists, Family coming-soon and Enterprise/Government contact states.

**Exit:** customer can pay; entitlement events update capabilities; every capability/template has its truthful approved surface.

## FR-11 — Flagship integration + backup retirement review

**Maps:** S2.8 and cross-phase integration.

Prove on both clients:

`CA sign-in → invite → client onboarding/private vault → request → notification → scan/upload → local classify → consent → approved encrypted vault → score/Home/Activity/Search/Inbox update → scoped report/evidence`.

Run online/offline/reconnect, duplicate/out-of-order event, conflict, workspace switch, offboarding, and remote-wipe matrices. Crawl all routes/CTAs/deep links.

Do not delete `kavach-dashboard.old` until user design acceptance, parity, bake period, flagship pass, quality gates, and Git rollback drill; then request explicit approval.

## FR-12 — GA hardening and 100% closure

**Maps:** S6.1–S6.5.

Enforce SLO/performance/capacity; run AI/R2/realtime/connector/job/payment degradation; approve RPO/RTO and restore Postgres/R2/event/key boundaries; verify projection rebuilds and release rollback; finish localization/RTL and D15; complete per-capability security review, external crypto review, pen test, RLS/privilege/offboarding/metadata/signed-URL/malware/rate/webhook/MFA/secret/supply-chain tests; independent WCAG 2.2 AA and High Contrast AAA-token audit; cohort release/runbooks/support.

**Exit M6:** Backend, Mobile UI, Dashboard UI, Integrated, and Promotion each reach 100% for approved launch scope; user signs off final home, dashboard, and release candidate.

---

## 7. Phase closure map

| Phase | Recovery closure |
|---|---|
| 0 | FR-0 revalidation; preserve foundation |
| 1 | FR-1–FR-3 + FR-4 widget-foundation gate |
| 2 | FR-4 Mission Control gate + FR-5–FR-6A |
| 3 | FR-7 |
| 4 | FR-8–FR-9 + FR-11 |
| 5 | FR-10 |
| 6 | FR-12 |

No unsupported calendar estimate is asserted. Dates/team assignment follow FR-0 capacity rebaseline. Mobile and dashboard workstreams may run in parallel only when their engine/contracts are ready; no mock-first/late-integration sequence is allowed.

---

## 8. Decision register

### Confirmed

- New mobile folder: `surety_app`.
- Preserve native identity/config and backend/security integration behavior before deletion.
- Dashboard: ignored local `.old` + Git checkpoint; active copy evolves.
- Existing themes retained; new themes additive.
- FAB: Scan, Upload, Consent, Share, Request.
- Home: single Aurora Mission Control layout for all customers; themes are color-only customization on top of it (supersedes the earlier dual-draft/Option A/B approach).
- Privacy score color bands (wherever a score is shown): red 0–39, orange 40–69, green 70–100.

### Pending blockers/checkpoints

- Final logo asset: FR-1 visual acceptance.
- Hero/shield art and animation: FR-4; reduced-motion compliant.
- Dashboard home reference screenshot: canonical docs guide work; final visual sign-off waits if a reference is later supplied.
- Dashboard backup deletion: FR-11 explicit approval.
- Dates/staffing: after FR-0.
- Authorized human secret rotation/configuration and sandbox/provider validation remain deployment gates for affected integrations. WhatsApp and Razorpay production claims, callbacks, and payment exits cannot be promoted until their real sandbox evidence passes; secrets must be entered directly through approved secret-management channels, never chat or source files.
- Firebase/FCM push authentication and Google OAuth require provider-console configuration, production signing fingerprints, redirect allowlists, and live-device validation in FR-2.

---

## 9. Approval guardrails

1. Plan approval is the FR-0 entry gate and authorizes preservation/rebaseline only, not immediate mobile deletion.
2. Do not delete mobile until FR-0 evidence passes.
3. Do not touch dashboard until Git checkpoint and ignored backup procedure pass.
4. Never remove/replace the five existing themes.
5. Never finalize a home without user review.
6. Never hardcode screenshot fixture data.
7. Never claim completion from a migration/model/screen alone.
8. Never defer integration, security, privacy, accessibility, offline, or realtime to FR-12.
9. Never display operational encryption/backup/uptime/security claims without verified controls.
10. Never remove the dashboard backup without explicit user approval.
