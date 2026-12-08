# SPRINT_PLAN_V4 Coverage Matrix

**Date:** 2026-07-10
**Purpose:** Verify that every concrete feature/requirement raised across the 9 audit-input "master prompt" documents (`docs/archive/audit_input_prompts/part1-9.md`), the Gemini consolidated checklist, and the DeepSeek sprint plan is actually accounted for — either in `SPRINT_PLAN_V4.md`, or already in the shipped codebase, or explicitly deferred with a reason. The founder's concern: a few things in those 9 parts may be missing from the sprint plan.
**Status:** v1 **not yet shipped.** Significant app-UI and dashboard work remains. This matrix is weighted toward *what actually blocks a trustworthy v1*, not a flat feature dump.

**Method:** Each row was checked against real code (edge functions, migrations, dashboard pages, mobile lib), not against the sprint plan's own claims. Where a claim from one of the reports turned out to be wrong or outdated, that's noted. Legend:

- ✅ **Done** — implemented and verified in code
- 🟡 **Partial** — exists but incomplete, mocked, or inconsistent
- ❌ **Missing** — no implementation found
- ⏸️ **Deferred (intentional)** — real decision to postpone, with reason
- 🔵 **Covered by plan, not built yet** — a sprint story exists but this is future work (most of these are v1 UI work)

---

## A. The headline finding

The 9 parts are **iterative CTO/founder review prompts**, not a feature spec — they overlap heavily and mostly ask "does X exist / is X the right call," across architecture, product strategy, positioning, and moat. Cross-referencing them against the code surfaced **five things that are genuinely not in `SPRINT_PLAN_V4.md` and matter for v1**, plus confirmation that most of the "missing" items the Gemini/DeepSeek reports flag are either already built or already planned.

**The five real gaps the sprint plan does not cover:**

1. **Firebase + Sentry in the mobile app directly contradict the Zero-PII / Zero-Trust positioning** (parts 2, 4, 7, 8 all lean on this as the core moat). This is the single most important pre-launch item — see §B.1.
2. **Dashboard has no internationalization** despite multilingual being a stated differentiator (parts 3, 4, 9). Mobile has `intl`; the dashboard has no i18n layer at all — see §B.2.
3. **The public rights portal routes DPDP rights requests into the grievance system**, bypassing the OTP-verified rights flow that actually exists (`submit-rights-request` → `verify-rights-request`). A real correctness/consistency gap — see §B.3.
4. **No shared input-validation layer** across the 62 edge functions (no Zod/schema validation library). DeepSeek flagged this (H2); the sprint plan never picked it up — see §B.4.
5. **Connectors are honestly mocked, not real** (`PostgresConnector` literally says `// Mocking the database connection for v1`). The sprint plan's Sprint 10 "connector plugin architecture" built the *interface*, not real data-source scanning — see §B.5.

Everything else raised across the 9 parts is either built, planned, or a deliberate strategic "don't build for v1." Details below.

---

## B. The five genuine gaps (detail + recommendation)

### B.1 — Firebase & Sentry in mobile break the Zero-PII claim ❌ (NOT in sprint plan)

**Verified:** `kavach_app/pubspec.yaml` lines 98-99, 120: `firebase_core`, `firebase_messaging`, `sentry_flutter` are all present.

**Why it matters:** Parts 2, 4, 7, and 8 repeatedly position Zero-PII / privacy-preserving architecture as PrivacyKavach's central moat. Firebase Cloud Messaging and Sentry both send device identifiers, IP addresses, and crash metadata to US-hosted servers. For a DPDP-compliance product whose whole pitch is "we don't leak your data," shipping third-party telemetry SDKs is a credibility contradiction a skeptical CA/lawyer (the exact buyer persona) could reasonably object to. Gemini flagged this as the #1 pre-launch item, and that assessment is correct.

**Nuance (don't over-rotate):** FCM is doing real work — it's the transport for the push-auth challenge login (`initiate-push-login`, `approve-push-challenge`) and the risk-alert notifications. "Rip it out" is easy to say; replacing the *push-notification transport* is a real piece of work (self-hosted push is hard on iOS especially). Sentry is more clearly removable — the codebase already has its own structured logging (`_shared/logger.ts` with optional Sentry forwarding) and could route crash reports to an internal `kavach-telemetry` edge function.

**Recommendation:** This is a **v1 blocker for the Zero-PII positioning specifically** — but scope it honestly. Sentry removal (mobile) is low-effort and high-symbolic-value. Firebase/FCM is a larger call: either (a) accept FCM as a pragmatic transport and *stop making an absolute Zero-PII claim*, softening the marketing copy to be truthful, or (b) commit to the real work of an alternative push channel. Do not ship the absolute claim and the SDK simultaneously. Needs a founder decision on which way to resolve the contradiction.

### B.2 — Dashboard has no i18n ❌ (NOT in sprint plan)

**Verified:** no i18n/locale library anywhere under `kavach-dashboard/src/lib/` or `src/`. Mobile app has `intl: ^0.18.1`; consent templates support 5 languages (`_shared/consent_templates.ts`). The dashboard itself is English-only.

**Why it matters:** Parts 3, 4, and 9 all name regional-language support (Hindi, Kannada, Tamil, Telugu, etc.) as a differentiator for the SMB/professional segment. The end-user-facing surfaces (consent widget, WhatsApp) are multilingual; the operator dashboard is not. For v1 this is lower-stakes than B.1 (the dashboard user is the CA/business owner, who is more likely English-comfortable than the data principal), but it's a stated goal with zero coverage.

**Recommendation:** ⏸️ **Reasonable to defer past v1** — but make it an *explicit* deferral, not an accidental gap. The data-principal-facing surfaces (consent, WhatsApp, rights portal) are the ones that genuinely need multilingual for DPDP's "in a language the principal understands" requirement, and those are further along. The operator dashboard being English-only for v1 is a defensible call. Log it as a decision.

### B.3 — Public rights portal routes into grievances, not the rights flow 🟡 (NOT in sprint plan)

**Verified:** `kavach-dashboard/src/app/rights/[tenantSlug]/page.tsx` defines `RightType = 'access' | 'correction' | 'erasure' | 'nomination'` but its `handleSubmit` calls `submit-grievance`, packing the right-type into a grievance subject/description string — it does *not* call `submit-rights-request` (which exists, creates a proper `rights_requests` row, and kicks off OTP verification via `verify-rights-request`).

**Why it matters:** Part 3 (DSAR as flagship), part 7 (§5 Consumer Rights & Grievance Portal), and part 9 (Phase 0 DSAR portal) all call for a real web rights portal. The backend for it is fully built and now human-gated (Sprint 12). But the actual public web page that a data principal would use bypasses it, filing rights requests as free-text grievance tickets — which means they don't get the OTP verification, the SLA tracking as rights requests, or the new human-approval queue. It's a wiring gap between a real frontend and a real backend that don't currently connect.

**Recommendation:** 🔵 **Real v1 item** — this is exactly the kind of "looks built but isn't wired" issue to fix before launch, and it's now more visible because Sprint 12 built the proper rights-approval backbone this page should feed. Wire the portal to `submit-rights-request` + OTP verification. Medium effort, high correctness value. Should be added to the v1 UI backlog.

### B.4 — No shared input-validation layer ❌ (DeepSeek H2, NOT in sprint plan)

**Verified:** no Zod (or any schema-validation lib) imported anywhere in `supabase/functions/`. No `_shared/validation/`. Each function hand-checks a few fields ad hoc (`if (!tenant_id || !message)`).

**Why it matters:** 62 edge functions, each doing its own partial input checking, is a real technical-debt and security surface — malformed or malicious payloads are caught inconsistently. The sprint plan hardened auth, RLS, and rate limiting but never standardized request-body validation. DeepSeek called this out (H2); it fell through.

**Recommendation:** 🔵 **Worth doing before v1, medium priority.** Not a launch-blocker the way B.1 is, but directly serves the "zero technical debt, no architectural drift" standard you asked for. A shared `_shared/validation.ts` (Zod schemas per request type + a wrapper) applied to the public-facing functions first (`submit-*`, `sdk-*`, webhooks) would close it incrementally without a big-bang refactor.

### B.5 — Connectors are mocked, not real data scanning 🟡 (partially acknowledged)

**Verified:** `_shared/connectors/PostgresConnector.ts` — `// Mocking the database connection for v1`, `listFiles()` returns hardcoded fake tables. Same pattern in the other connectors. Sprint 10 built the *plugin interface* (`ConnectorInterface.ts`, registry) and one honest worked example (`TallyConnector`), which is real and useful — but actual discovery across Google Drive / Postgres / email / S3 (parts 1, 6, 9 "Discover" phase) does not exist.

**Why it matters:** Parts 1, 6, and 9 all put automated data *discovery* as Phase 1 of the product. Today the product can classify documents a user uploads/scans, but it cannot autonomously discover PII sitting in a customer's Google Drive or database. This is arguably the biggest *product-scope* gap versus the long-term vision — but it's also genuinely hard and correctly deferred.

**Gemini's related point — "On-Premise Connector Relay (Docker)":** Gemini is right that enterprises won't expose their DBs to a cloud edge function, so real connectors need a downloadable local relay. This is a substantial Q4/post-v1 architecture piece, not a v1 item.

**Recommendation:** ⏸️ **Correctly deferred past v1**, but the current state should be labeled honestly in-product (don't show "Connectors" as a live feature if they return mock data). The interface work from Sprint 10 is the right foundation. The on-premise relay is a real future architecture decision, not a bug. Confirm no dashboard UI presents mock connector output as if it were real (similar to the fake-vault-data issue already in KNOWN_GAPS.md).

---

## C. Cross-reference: the 9 parts' features vs. reality

Consolidated across all 9 parts (they overlap heavily). Grouped by theme. "Where" cites the real code verified.

### C.1 Core DPDP workflows

| Capability (from parts) | Status | Where / note |
|---|---|---|
| Consent management + immutable hash-chain log | ✅ Done | `consent_logs`, hash chain, `trigger-consent-bot`, `bulk-consent-send` |
| Consent SDK (JS/web widget) | ✅ Done | `kavach-dashboard/public/sdk/v1/`, `sdk-*` edge functions, versioning policy (Sprint 8) |
| Mobile consent widget | 🟡 Partial | Sprint 4 stretch; consent bottom-sheet exists in app, not a reusable 3rd-party package |
| DSAR: access / correction / erasure / nomination | ✅ Done (backend) | `submit-rights-request`, `verify-rights-request`, `process-access-request`, `process-correction`, `process-erasure`, `process-nomination` |
| DSAR public web portal | 🟡 Partial | **Gap B.3** — page exists but routes to grievances |
| Grievance management | ✅ Done | `submit-grievance`, grievance tickets, dashboard page |
| WhatsApp rights agent (human-gated) | ✅ Done | `autonomous-compliance-agent` (Sprint 12), `approve-rights-request` |
| Breach notification workflow (DPDP S8(6)) | ✅ Done | `assess-breach`, `report-breach`, `notify-breach`, `close-breach` |
| Guardian/children's-data verification (S9) | ✅ Done | Sprint 3; guardian consent enforced on minor uploads |
| RoPA generation | ✅ Done | `generate-ropa` |
| Retention policies + auto-delete | ✅ Done | `enforce-retention`, `shred-expired-keys` |
| Evidence collection + verifiable bundles (Merkle) | ✅ Done | `generate-evidence-bundle`, `verify-evidence-proof` (Sprint 3 replaced ZK stub) |
| Compliance score | ✅ Done (backend) | `compute-compliance-score`, `evaluate-rules`; **dashboard surfaces are partly mock — see KNOWN_GAPS** |
| Vendor register + intelligence | ✅ Done | `vendors`, processing activities, `vendor-review-cron` |
| Privacy policy generator | ❌ Missing | Named in parts 1/9 (Phase 0). Only referenced on pricing page copy; no generator exists |
| DPDP readiness assessment | 🟡 Partial | `website-scanner` covers public-asset scanning; no self-assessment questionnaire flow |

### C.2 AI / intelligence

| Capability | Status | Where / note |
|---|---|---|
| AI Copilot (explain compliance, cited answers) | ✅ Done | `copilot-query` + citations (Sprint 5), prompt-injection guard, caching |
| On-device PII classification model (TFLite) | ⏸️ Deferred | Blocked on real labeled training data — see KNOWN_GAPS. Regex/keyword fallback ships |
| PII pattern coverage (16 doc types) | ✅ Done | Sprint 5; regex + keyword tiers across all 16 |
| Confidence calibration | 🟡 Partial | Provisional thresholds; real Platt/isotonic calibration still needs labeled data |
| Predictive compliance risk scoring | ✅ Done | Sprint 6; trend model + rule-gated nudges |
| DPDP Knowledge Graph | ✅ Done | **Built outside the sprint plan** — `knowledge_nodes`/`knowledge_edges` (migration `20260717...`), `graph-query` function. Parts 3/6 asked for it; it exists |
| Compliance Memory (org history) | ✅ Done (implicitly) | `compliance_events`, `compliance_snapshot_history`, audit ledger provide this |
| Specialized AI agents (discovery/risk/vendor/etc.) | ⏸️ Deferred | Parts 3/6 asked "should these exist?" — correctly answered "one Copilot is enough for now" |
| Multi-language AI answers | 🟡 Partial | Copilot can answer in-language via prompt; not systematically tested/surfaced |

### C.3 Security / privacy architecture

| Capability | Status | Where / note |
|---|---|---|
| Secrets rotation + no hardcoded keys | ✅ Done | Sprint 0 |
| Standardized auth (`requireAuth`) across functions | ✅ Done | Sprint 1 |
| RLS least-privilege + tenant isolation fuzz test | ✅ Done | Sprint 1 + Sprint 9 fuzz suite in CI |
| Rate limiting (fail-closed) | ✅ Done | `_shared/rate_limiter.ts`; extended to WhatsApp + FL |
| WhatsApp webhook auth | 🟡 Partial | Shared-secret header (not full HMAC signature). Sprint 1 acceptance said "HMAC"; implemented as shared secret. Minor — flag it |
| Per-tenant phone-hash salt | ✅ Done | Sprint 1; `_shared/phone_hash.ts` HMAC-derived per tenant |
| Dashboard MFA (TOTP) | ✅ Done | `settings/page.tsx` real `supabase.auth.mfa.enroll/challenge/verify` |
| Client-side / end-to-end encryption | 🟡 Partial | Vault encryption exists; the public upload page **claims** client-side crypto it doesn't do — see KNOWN_GAPS |
| Zero-PII architecture | 🟡 Partial | **Undercut by B.1 (Firebase/Sentry)** and the upload-page claim |
| Immutable audit ledger (hash chain) | ✅ Done | `audit_ledger`; Sprint 9/12 fixed real trigger + FK bugs |
| Input validation layer | ❌ Missing | **Gap B.4** |
| Virus scanning on uploads | ❌ Missing | Parts 2/8 list it; no ClamAV/scan anywhere. Reasonable v1 deferral but note it |
| Secure sharing (expiry/OTP/view limits/revocation) | ✅ Done | `create-secure-link`/`view-secure-link` — expiry, OTP, max_views all real |
| Secure upload links | ✅ Done | `generate-upload-link`, `process-web-upload` |

### C.4 Platform / infra / DX

| Capability | Status | Where / note |
|---|---|---|
| CI/CD pipelines | ✅ Done | GitHub Actions across dashboard/functions/mobile/FL |
| Observability (Sentry + structured logs) | 🟡 Partial | `_shared/logger.ts` + Sentry forwarding; central sink wiring partial |
| Automated backups / PITR | ⏸️ Deferred | Blocked on Supabase paid plan — KNOWN_GAPS |
| IaC (Terraform) | 🟡 Partial | Sprint 10; CLI-verified, `apply` needs real credentials — KNOWN_GAPS |
| Connector/plugin architecture | 🟡 Partial | Interface real; connectors mocked — **Gap B.5** |
| API/SDK versioning | ✅ Done | Consent SDK versioning (Sprint 8); internal API versioning intentionally scoped out (documented) |
| Webhooks | ✅ Done | `webhook-dispatcher`, SDK consent-change webhooks |
| Test coverage on core workflows | 🟡 Partial | FL (55 tests), Playwright E2E, Flutter widget tests, RLS fuzz, SQL gate tests — real but not comprehensive |
| Dashboard i18n | ❌ Missing | **Gap B.2** |
| Payments (Razorpay) | ✅ Done | `create-razorpay-order`, `verify-razorpay-payment` |

### C.5 Product strategy / positioning (parts 1,3,4,5,9)

These parts are largely strategic questions, not features. They're "covered" by having a clear answer, not code. Recorded for completeness:

| Question raised | Resolution in current product |
|---|---|
| "Zoho for DPDP, not OneTrust for India" positioning | ✅ Reflected — SMB/professional focus throughout |
| Compliance-in-15-minutes wedge | 🟡 Partial — consent SDK + scanner exist; no single guided onboarding wizard yet |
| Mobile-first, every workflow on mobile | 🟡 Partial — several mobile screens still stubs (KNOWN_GAPS) |
| Never-Build List discipline (no enterprise GRC bloat) | ✅ Held |
| Pricing tiers | 🟡 Partial — pricing page exists; billing partially wired |
| Product-led growth (free scanner, health score) | 🟡 Partial — `website-scanner` exists as a PLG hook |
| Living Legal Engine (central rules → propagate policy) | 🟡 Partial — `dpdp_rules` table + `evaluate-rules` engine exist; auto-propagation of *policy language* to tenants is not built (Gemini flagged this) |

---

## D. Gemini report — item-by-item verification

| Gemini claim | Verified? | Reality |
|---|---|---|
| Remove Firebase/Sentry (Zero-Trust leak) | ✅ Correct | Present in `pubspec.yaml`. **Gap B.1** — top pre-launch item. Nuance: FCM has a real job (push auth) |
| Audit edge functions never take `tenant_id` from client | 🟡 Mostly done | `requireAuth` derives tenant server-side; but this should be spot-checked across all 62, and ties to missing validation layer (B.4) |
| Harden secure sharing (crypto/OTP, not obscure URLs) | 🟡 Partly wrong | Secure links **already** enforce OTP + expiry + view limits. True client-side-crypto-to-recipient is a further step, not a from-scratch gap |
| On-Premise Connector Relay (Docker) | ✅ Correct (missing) | Real post-v1 architecture — **Gap B.5** context |
| Consumer Rights & Grievance Web Portal | 🟡 Partly wrong | Backend fully exists; the **portal page misroutes** — **Gap B.3**. Not "missing," mis-wired |
| Automated cross-platform erasure | 🟡 Partly wrong | `process-erasure` does real R2+DB deletion; cross-*connector* erasure is moot while connectors are mocked (B.5) |
| Consent Web SDK | ❌ Wrong (already built) | `public/sdk/v1/` + `sdk-*` functions exist and are versioned |
| Living Legal Engine | 🟡 Partial | Rules engine exists; auto-policy-propagation does not |

**Takeaway:** Gemini's #1 (Firebase/Sentry) is the real prize. Several of its "missing" items are already built or mis-stated — good that we verified against code rather than taking the report at face value.

---

## E. DeepSeek report — verification

DeepSeek's plan predates and largely **overlaps** `SPRINT_PLAN_V4.md` (both derive from the same July-9 audit). Its C1-C5 criticals and most H/M items map onto completed sprints. The one item it raised that the sprint plan dropped:

- **H2 Input validation middleware** → **Gap B.4** (the only net-new DeepSeek item not otherwise covered).

DeepSeek's post-launch list (Consent Manager registration, DPIA automation, cross-border transfer tracking, hardware-backed key attestation, WAF/DDoS, multi-region) all align with deferring past v1 — none are surprises, all are genuinely post-v1.

---

## F. Recommended v1 pre-launch priority (synthesis)

Given v1 isn't shipped and UI/dashboard work remains, here's the priority order weighting *launch-critical* over *nice-to-have*:

**Must resolve before v1 (trust/correctness):**
1. **B.1 — Firebase/Sentry vs. Zero-PII contradiction.** Founder decision: remove, or soften the absolute claim. Highest reputational stakes.
2. **B.3 — Wire the rights portal to the real OTP-verified rights flow.** A DSAR portal that files rights as grievances is a compliance-correctness gap, and the Sprint 12 backbone is now ready for it.
3. **Public upload page's false client-side-encryption claim** (already in KNOWN_GAPS) — same class of issue as B.1: a security claim the code doesn't back.
4. **Confirm no dashboard surfaces present mock data as real** (vault page, connectors — both in KNOWN_GAPS / B.5).

**Strongly recommended before v1 (debt/quality — your "zero technical debt" bar):**
5. **B.4 — Shared input-validation layer**, applied to public-facing functions first.
6. **Finish wiring the dashboard overview/vault/profile pages to live data** (KNOWN_GAPS) — the biggest chunk of remaining UI work.
7. **`npm run build` currently fails** (KNOWN_GAPS) — cannot ship a dashboard that doesn't build. This is a hard blocker whenever v1 dashboard ships.

**Explicitly defer past v1 (log the decision, don't leave it accidental):**
8. B.2 dashboard i18n (data-principal surfaces already multilingual).
9. B.5 real connectors + on-premise relay (large architecture; interface foundation is in place).
10. On-device TFLite model + calibration (blocked on training data).
11. Virus scanning, DPIA automation, cross-border tracking, Consent Manager registration, multi-region.

---

## G. How to use this document

This is a **snapshot**, not a live ledger — `docs/Audit/KNOWN_GAPS.md` remains the running record of granular issues, and several items above cross-reference it. When you decide what to action, the natural next step is to turn §F items 1-7 into a short "v1 launch-readiness" sprint (or fold them into the existing dashboard-UI pass), and to record items 8-11 as explicit deferrals in `PRODUCT_OS.md` or KNOWN_GAPS so they can't be mistaken for oversights later.

Nothing in this matrix was implemented — it is analysis only, produced by reading the 9 parts, both external reports, and the real codebase.
