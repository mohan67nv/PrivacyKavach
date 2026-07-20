# PrivacyKavach — Complete Sprint Plan (v4)

**Date:** 2026-07-09
**Basis:** [AUDIT_REPORT_V4.md](AUDIT_REPORT_V4.md) (gap analysis) + [AUDIT_REPORT_V4_PATH_TO_A_PLUS.md](AUDIT_REPORT_V4_PATH_TO_A_PLUS.md) (grade-lift roadmap) + [PRODUCT_OS.md](../../PRODUCT_OS.md) (guiding principles)
**Planning horizon:** 13 sprints × 2 weeks = 26 weeks (~6 months)
**Founder decision incorporated:** Federated Learning and the Autonomous Compliance Agent — both flagged in the audit as candidates to *freeze* — are **kept in scope and scheduled as the final two sprints (11 and 12)**, per explicit direction. Everything else follows the audit's priority order unchanged.

---

## 0. How this plan is sequenced

The order is not arbitrary — it follows the dependency chain and risk order established in the two audit reports:

1. **Security first (Sprints 0–1).** Nothing else matters if the current secrets exposure isn't closed — it's a P0 that undercuts every trust claim in the product.
2. **Reliability and regulatory gaps next (Sprints 2–3).** You can't sell "continuous compliance" with no observability and a missing breach-notification workflow.
3. **The product wedge (Sprint 4).** The Consent SDK is the single highest-leverage missing piece — it's mostly exposing infrastructure you've already built.
4. **AI depth and the predictive layer (Sprints 5–6).** This is where "5 years ahead" gets earned — but only after the foundation is trustworthy.
5. **UX, scale, and trust-proofing (Sprints 7–9).** Getting from "works" to "provably works at scale, for everyone."
6. **Hygiene and platform maturity (Sprint 10).** Clears the decks before the two highest-risk builds.
7. **Federated Learning (Sprint 11) and the Autonomous Agent (Sprint 12) — last, and rebuilt, not just resumed.** Both currently exist in a form the audit flagged as insecure/ungated. This plan does not simply "unfreeze" them — it rebuilds each with the specific safeguards the audit found missing, so what ships in Sprints 11–12 is not the same code that was flagged, it's the hardened version.

One constraint carries through every sprint and is **non-negotiable regardless of scheduling**: per `PRODUCT_OS.md` §9 ("Autonomous rights fulfillment: ❌ Never... Human review required for erasure, correction, access"), the Autonomous Agent in Sprint 12 must never auto-execute an erasure/access/correction action without a human approval step. This isn't a sequencing question, it's a legal-liability and product-principle line. It's built into Sprint 12's acceptance criteria below, not left as an assumption.

---

## 1. Sprint Overview

| # | Weeks | Theme | Primary audit reference |
|---|---|---|---|
| 0 | 1–2 | Security Foundation — close the P0 | Report §4.1 |
| 1 | 3–4 | Security Hardening — auth/RLS/webhook consistency | Report §3.2, §4.2–4.3 |
| 2 | 5–6 | Reliability & Observability | Report §8; Addendum §6 |
| 3 | 7–8 | DPDP Compliance Gap Closure | Report §9; Addendum §4 |
| 4 | 9–10 | Consent SDK v1 (Product Wedge) | Report §10; Addendum §8 |
| 5 | 11–12 | AI/ML Foundation | Report §5; Addendum §3 |
| 6 | 13–14 | Predictive Compliance Risk Scoring | Addendum §3, §8 |
| 7 | 15–16 | Dashboard & Mobile UX Hardening | Report §7; Addendum §7 |
| 8 | 17–18 | Scale, Performance & Data Integrity | Report §6–7; Addendum §5–6 |
| 9 | 19–20 | Trust & Independent Verification | Addendum §2, §4 |
| 10 | 21–22 | Platform Hygiene & Developer Experience | Report §3.2 (A8); Addendum §5 |
| 11 | 23–24 | **Federated Learning — Secured & Scoped Rebuild** | Report §5.2; Addendum §8 (kept per founder decision) |
| 12 | 25–26 | **Autonomous Compliance Agent — Secured & Human-Gated Rebuild** | Report §5.3; Addendum §8 (kept per founder decision) |

**Team assumption:** a small team (2–4 engineers covering full-stack/dashboard, mobile, and one person able to flex into DevOps/ML). Effort estimates below are in person-days and are additive across whoever is available — adjust sprint length rather than scope if the team is smaller.

---

## 2. Sprint 0 (Weeks 1–2) — Security Foundation

**Goal:** Eliminate the single finding that undercuts every other trust claim in the product.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Rotate & purge committed secrets | Rotate Supabase service-role + anon keys, R2 access/secret keys, Vercel token, 2Factor key, DB password, Cohere key, DeepSeek key. Purge `CREDENTIALS.md` and the tracked `.backup.gz` from git history (`git filter-repo`/BFG) or at minimum untrack + rotate. Remove hardcoded fallback keys from `copilot-query/index.ts:138,141`. | 1 day | Zero secrets in any tracked file; `copilot-query` fails closed (throws) if env vars are absent, no fallback string literal |
| Secret-scanning CI gate | Add gitleaks/trufflehog as a merge-blocking GitHub Actions step across all 4 existing workflows. | 0.5 day | A test commit with a fake key fails CI |
| `.gitignore` audit | Ensure `.env*`, `CREDENTIALS.md`, `*.backup.gz` are ignored going forward. | 0.5 day | New instances of these patterns cannot be committed |
| Incident note | Document what was rotated and when in an internal (not public) ops log. | 0.5 day | Runbook entry exists |

**Deliverable:** repository and live credentials are clean. This sprint blocks all others — do not proceed to Sprint 1 with this incomplete.

---

## 3. Sprint 1 (Weeks 3–4) — Security Hardening

**Goal:** Close the RLS/auth/rate-limiting gaps identified in Report §3.2 (A1–A4) and §4.2–4.3.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Standardize auth across edge functions | Migrate all 46 functions to use `_shared/auth.ts` `requireAuth` for any user-triggered path; reserve service-role client for cron/background functions only | 4 days | `requireAuth` adoption goes from 6/46 to all user-facing functions |
| RLS least-privilege audit | Scope every `FOR ALL USING (true) WITH CHECK (true)` policy to `TO service_role` explicitly (currently only 8/~20 do this) | 2 days | Migration added; policy audit script confirms no unscoped permissive policy remains |
| Rate limiter fail-closed | Flip `_shared/rate_limiter.ts` behavior on RPC error from allow to deny for public-facing endpoints (`submit-rights-request`, `submit-grievance`, `send-otp`) | 1 day | Simulated RPC failure returns 429, not 200 |
| WhatsApp webhook HMAC verification | Add signature verification on inbound message payloads, not just the subscription handshake token | 1 day | Unsigned/forged payloads rejected with 401 |
| Per-tenant salt for phone hashing | Replace hardcoded `'kavach-default'` salt in `encryption_service.dart:133` with a per-tenant salt from the vault; migrate existing hashes | 1.5 days | No hardcoded salt in codebase; unit test confirms per-tenant uniqueness |
| Enable dashboard MFA | Enable Supabase TOTP MFA; add enrollment flow + recovery codes to dashboard settings | 1.5 days | MFA enrollable and enforced on login when active |

**Deliverable:** the security posture moves from C+ toward B+/A− per the Addendum's grade-lift matrix.

---

## 4. Sprint 2 (Weeks 5–6) — Reliability & Observability

**Goal:** Close the biggest self-inflicted scale risk and give the team eyes on production.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Cache the compliance score | Move `compute-compliance-score`'s rule fan-out off the dashboard-load request path onto the existing 6-hour cron; dashboard reads the latest `compliance_snapshot_history` row | 2 days | Dashboard load no longer triggers a live 5-table rule evaluation; P95 dashboard load improves measurably |
| Centralized observability | Extend Sentry from mobile-only to dashboard + all edge functions + FL server; wire `_shared/logger.ts` structured logs to a central sink | 3 days | Errors from every tier appear in one place |
| Alerting | Configure alerts: API error rate > 5%, P95 latency > 2s, backup failure, edge function error rate > 1% | 1.5 days | Test alert fires and is received |
| Automated backups + documented RPO/RTO | Enable Supabase PITR, define RPO 24h / RTO 4h, perform and document a test restore | 1.5 days | Test restore succeeds; runbook published |
| IaC groundwork (start) | Begin Terraform/Pulumi config for Supabase project settings (finishes in Sprint 10) | 2 days | Environment config partially reproducible from code |

**Deliverable:** the platform can be monitored, the biggest scale bottleneck is gone, and a disaster-recovery path is proven, not assumed.

---

## 5. Sprint 3 (Weeks 7–8) — DPDP Compliance Gap Closure

**Goal:** Close the one clear regulatory gap and replace the non-functional ZK stub with something real.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Breach notification workflow (DPDP S8(6)) | New workflow reusing the existing rights/grievance state-machine pattern: detect → assess → notify affected principals + Board (template-driven) → evidence item created | 4 days | A simulated breach event produces a notification draft + evidence trail |
| Strengthen guardian/children's-data verification (S9) | Extend `guardian_consent` schema usage with an actual age-verification step in the consent flow, not just schema support | 2 days | A minor's data cannot be vaulted without a linked, verified guardian consent record |
| Merkle-proof verifiable evidence bundles | Replace the `generate-zk-proof` stub (currently non-functional ZK scaffolding) with a Merkle tree over each evidence bundle; publish the root hash; support single-claim verification without exposing the full bundle | 3 days | An auditor can verify one evidence item against the published root without seeing the rest of the tenant's evidence |
| Legal review hook | Add a `legal_reviewed_at` / `reviewed_by` field to `dpdp_rules`; schedule (external, not engineering) a qualified legal sign-off pass | 0.5 day | Field exists; review is tracked, even if the actual legal review happens outside this sprint |

**Deliverable:** the last identified DPDP gap is closed, and the "verifiable compliance" claim becomes real cryptography instead of a stub.

---

## 6. Sprint 4 (Weeks 9–10) — Consent SDK v1 (the Product Wedge)

**Goal:** Expose the already-excellent consent backbone (hash chain, purpose catalog, templates, receipts) as an embeddable product, per Addendum §8 — the single highest-leverage missing capability.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Consent SDK core API | A thin, documented edge-function-backed API: create consent request, record grant/deny, fetch consent status, webhook on change | 3 days | API usable by a developer with no PrivacyKavach codebase context |
| JS Web Component / widget | Drop-in `<kavach-consent>` widget for a website, multilingual, posts to the SDK API | 3 days | Embeddable on a static HTML page in under 10 minutes |
| OpenAPI spec | Publish a generated, versioned OpenAPI spec on the `/developers` page (currently claims SDK support without a real spec) | 1.5 days | Spec validates; matches live endpoints |
| Flutter/mobile consent widget (stretch) | Lightweight package wrapping the same API for mobile-embedded consent capture | 2.5 days | Usable inside `kavach_app` and, in principle, a third-party Flutter app |

**Deliverable:** the wedge that PRODUCT_OS's 2036 vision and the Anjali (startup founder) persona both depend on is shippable.

---

## 7. Sprint 5 (Weeks 11–12) — AI/ML Foundation

**Goal:** Table-stakes AI hardening before building the predictive layer on top of it.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Ship the on-device model | Generate and bundle `pii_model.tflite` (currently referenced but absent) into the mobile app | 2 days | Classification no longer silently degrades to OCR+regex only |
| Expand PII pattern coverage | Add regex/model coverage for the remaining 14 of 16 `pii_document_type` values (passport, DL, voter ID, bank account, GSTIN, UPI, phone, email, etc.) | 3 days | All 16 types detectable with test cases |
| Calibrate confidence thresholds | Replace the arbitrary 0.6 constant with Platt/isotonic calibration against a labeled synthetic dataset | 2 days | Threshold backed by a calibration curve, not a guess |
| Copilot guardrails | Add prompt-injection filtering, response caching for repeated queries, and rate limiting to `copilot-query` | 2.5 days | Injection test suite passes; repeated queries served from cache; endpoint rate-limited |
| Explainability surfacing | Make every copilot answer traceable in the UI to the exact rule/document/OCR signal that produced it (data already exists, this is UI work) | 2.5 days | Every AI answer has a clickable source |

**Deliverable:** AI/ML moves from B− toward A− and is trustworthy enough to build the predictive layer on top of.

---

## 8. Sprint 6 (Weeks 13–14) — Predictive Compliance Risk Scoring

**Goal:** Build the one AI capability your own `PRODUCT_OS.md` §12 (2036 vision) describes and that doesn't exist yet — genuinely ahead of the category, not just AI-flavored.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Trend model over snapshot history | Time-series analysis over `compliance_snapshot_history` per tenant: consent-expiry rate, retention-overdue growth, SLA-breach trajectory | 4 days | Model produces a 30-day forward risk estimate per tenant |
| Rule-gated early warning | Forecast routes through a deterministic threshold rule (not a free-form AI decision) before triggering a notification — preserves "rules decide, AI explains" | 2 days | No notification fires without a rule-based trigger condition being met |
| Proactive nudge UX | Dashboard + mobile notification: "You're on track for N overdue items in 30 days at this rate — fix these M now," linking directly to the affected records | 3 days | A synthetic declining-trend tenant receives a correctly targeted nudge |
| Accuracy tracking | Log forecast-vs-actual outcomes to `compliance_snapshot_history` for later calibration | 1 day | Forecast accuracy is measurable over time, not just asserted |

**Deliverable:** the flagship "5 years ahead" capability — forecasting, not just detecting — ships without violating any AI principle in PRODUCT_OS.

---

## 9. Sprint 7 (Weeks 15–16) — Dashboard & Mobile UX Hardening

**Goal:** Close the accessibility, resilience, and parity gaps from Report §7 and Addendum §7.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Accessibility (WCAG AA) | ARIA labels, keyboard navigation, color contrast audit across all 75 dashboard pages | 4 days | Lighthouse accessibility score > 90 |
| Error boundaries | Global + per-section React error boundaries wired to Sentry | 1.5 days | A forced component failure degrades gracefully, not a blank screen |
| Offline parity audit | Confirm every mobile workflow (scan, classify, encrypt, queue) degrades correctly per PRODUCT_OS §6 offline rules; fix gaps | 2.5 days | No blank screens on poor connectivity; queued actions sync correctly on reconnect |
| Real-time multi-user presence | Use existing Supabase realtime to show live presence/updates for multi-user tenants (CA + client staff on the same vault) | 3 days | Two sessions in the same tenant see each other's updates without a manual refresh |

**Deliverable:** the product feels resilient and modern under real usage conditions, not just in the happy path.

---

## 10. Sprint 8 (Weeks 17–18) — Scale, Performance & Data Integrity

**Goal:** Prove — not assume — the product handles real concurrency, per Report §7 and Addendum §6.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Load testing | k6 scenarios: 1,000 concurrent dashboard opens, bulk consent send (1,200-parent school case), public rights-portal submission burst | 3 days | Documented P95 latency under each scenario; bottlenecks identified |
| Bulk consent batching | Extend the consent hash-chain flow to batch inserts instead of serializing one-by-one per tenant lock | 2.5 days | 1,200-recipient consent send completes without queuing collapse |
| Consent SDK versioning *(redirected from generic API versioning — see note below)* | SDK semantic versioning (widget file + `/sdk/v1/` path pinning); API compatibility policy for the 3 public `sdk-*` endpoints; `Deprecation`/`Sunset`/`Link` response headers + widget-side console warning; backward-compatibility commitment; documented path to a future v2 | 2 days | Public SDK responses carry a version header; deprecation mechanism is live (even with nothing deprecated yet); policy documented in `docs/api/CONSENT_SDK_VERSIONING.md` |
| Down-migrations + CI migration testing | Add rollback scripts for recent migrations; test migration up/down in CI | 2.5 days | A migration can be cleanly reverted in staging |
| Hot-path indexing | Index `pii_inventory` (tenant+status), `consent_logs` (tenant+created_at), rights requests (SLA date) | 1 day | Query plans confirm index usage on these paths |

**Deliverable:** a stated, tested concurrency profile replaces "we believe it scales."

**Note on the "API versioning" story redirect:** the original framing above
("Add `/v1/` namespace to all edge function routes; update dashboard +
mobile clients") was rejected in favor of scoping this to the public
Consent SDK only. Internal dashboard/mobile clients are deployed by us,
in lockstep with the backend — a breaking change ships to both sides of
that contract atomically, so there's no window where an old internal
client is stranded talking to a new backend, and no compatibility gap for
`/v1/`/`/v2/` namespacing to protect against. The public Consent SDK is
different in the one way that matters: it's a `<script>` tag embedded on
third-party businesses' own websites, on an update cadence we don't
control — the exact situation explicit versioning and deprecation
policy exists to handle. Full reasoning and the implemented policy:
`docs/api/CONSENT_SDK_VERSIONING.md`.

---

## 11. Sprint 9 (Weeks 19–20) — Trust & Independent Verification

**Goal:** Convert asserted trust into provable trust — the differentiator that matters most to the CA/lawyer distribution channel.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Trust Center — live wiring | Wire the Trust Center page to real data: processing locations, encryption standards, uptime history, third-party processors | 2.5 days | No placeholder claims remain on the page |
| Tenant-isolation fuzz testing | Property-based tests generating random cross-tenant queries, asserting RLS always blocks them; add to CI | 3 days | A deliberately broken RLS policy fails the fuzz suite |
| External pen test — kickoff | Scope and commission a third-party penetration test (external vendor, not engineering time) | 1 day (coordination) | Engagement scheduled |
| SOC 2 readiness gap assessment | Map current controls against SOC 2 Type II criteria; produce a gap list (the certification itself is a longer external process, tracked but not completed in this sprint) | 2.5 days | Gap list published; owner assigned per gap |
| Consent Manager (CM) registration scoping | Research what DPDP S6(7) Consent Manager registration would require of the current consent architecture; produce a scoping note (no registration filed yet) | 1.5 days | Scoping note exists; informs future roadmap |

**Deliverable:** trust claims move from marketing copy to something a skeptical CA or lawyer persona can independently verify.

---

## 12. Sprint 10 (Weeks 21–22) — Platform Hygiene & Developer Experience

**Goal:** Clear the decks and mature the platform's extensibility before the two highest-risk builds (FL, Agent) begin.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Repo cleanup | Delete ~20 `analysis_output_v*.txt`/`analyze_report_v*.txt` files, untrack any stray backup artifacts, prune abandoned demo/marketing dashboard pages | 1 day | `git ls-files` shows no clutter |
| Connector/plugin architecture | Mature `_shared/ConnectorInterface.ts` and `_shared/connectors/` into a documented plugin pattern (Tally, school ERP, hospital systems as future connectors) | 3 days | A new connector can be added following a documented interface without touching core code |
| IaC completion | Finish the Terraform/Pulumi config started in Sprint 2; verify a new environment can be created from code | 2.5 days | Staging environment reproducible from IaC |
| Widget/integration test coverage | Add Flutter widget tests, dashboard integration tests for the core five workflows | 3.5 days | Test coverage measurably improved on the workflows that matter most, not blanket 100% |

**Deliverable:** the platform is clean, documented, and extensible — ready for the two remaining, higher-risk sprints.

---

## 13. Sprint 11 (Weeks 23–24) — Federated Learning: Secured & Scoped Rebuild

**Founder decision:** kept in scope, scheduled last, per explicit direction — this is not the same code the audit flagged. The audit's concern was that the FL server (`fl-server/`) currently has permissive CORS and no client authentication, with no differential privacy or model-validation gate. This sprint fixes exactly those gaps before FL is switched on for real client participation, rather than shipping the version already found insecure.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Client authentication | API-key auth on all FastAPI/Flower training endpoints; per-device key issuance from the mobile app's existing auth flow | 2.5 days | Unauthenticated training requests receive 401 |
| CORS lockdown | Restrict `allow_origins` from `*` to known mobile/dashboard origins | 0.5 day | Cross-origin requests from unknown origins rejected |
| Rate limiting | Apply the same `_shared` rate-limiting pattern used elsewhere to FL endpoints | 1 day | Excess training-round requests from one client are throttled |
| Differential privacy | Implement DP-SGD-style gradient clipping + calibrated noise in the FL client; configurable (ε, δ) privacy budget, tracked per device | 4 days | Privacy budget enforced; budget exhaustion halts further participation for that device |
| Model validation gate | Before a new aggregated model is promoted, validate it against a held-out synthetic evaluation set; reject regressions | 2 days | A deliberately poisoned update does not get promoted to production |
| Model versioning + rollback | Version every aggregated model; keep the ability to roll back to the last validated version | 1.5 days | Rollback tested and works |
| Monitoring | FL-specific dashboard: participation rate, round success/failure, model accuracy trend | 1.5 days | Visible in the observability stack built in Sprint 2 |

**Deliverable:** Federated Learning ships as the audit originally envisioned it *could* work — privacy-preserving, authenticated, validated — rather than as the open, unauthenticated pipeline that existed at audit time.

---

## 14. Sprint 12 (Weeks 25–26) — Autonomous Compliance Agent: Secured & Human-Gated Rebuild

**Founder decision:** kept in scope, scheduled last, per explicit direction. **Hard constraint carried over from PRODUCT_OS §9, non-negotiable regardless of scheduling:** this agent must never autonomously execute an erasure, correction, or access fulfillment. The audit's concern with `autonomous-compliance-agent` was keyword-based intent parsing feeding directly toward rights fulfillment with no confirmed human-in-the-loop step. This sprint's acceptance criteria are written so that gap cannot ship again.

| Story | Tasks | Effort | Acceptance criteria |
|---|---|---|---|
| Intent parsing upgrade | Replace keyword-only matching with proper NLU/LLM-based intent classification, confidence-scored, consistent with the copilot's intent-gating pattern from Sprint 5 | 3 days | Ambiguous or low-confidence messages route to "I didn't understand" rather than a guessed intent |
| Human-approval queue | Every ERASURE/ACCESS/CORRECTION intent creates a pending item in a review queue (reusing the existing rights-request workflow and SLA tracking); **no automatic execution** | 3 days | 100% of destructive/rights-affecting intents require an explicit human approval action before execution; automated test confirms no code path bypasses this |
| Safe-intent auto-handling | Only non-destructive intents (status tracking, FAQ, appointment scheduling, consent-status lookup) may be answered without human review | 1.5 days | Reviewed list of auto-handleable intents is explicit and enforced, not implicit |
| Rate limiting + abuse protection on webhook | Apply rate limiting to the WhatsApp-facing entry point; add basic abuse/spam detection | 1.5 days | Repeated automated messages from one number are throttled |
| Full audit trail | Every agent interaction (message in, intent classified, action taken or queued, human decision) is logged immutably, tied into the existing evidence backbone | 2 days | An auditor can reconstruct any agent conversation's full decision trail |
| Supervised rollout | Launch to a small subset of tenants first, monitor human-override rate on the approval queue before wider rollout | 2 days | Rollout plan documented; override rate tracked as a quality signal |

**Deliverable:** the Autonomous Agent ships as a genuine capability — but one where "autonomous" describes intent *understanding*, not rights *fulfillment*. This satisfies the founder's decision to build it while keeping the product inside its own stated AI principles.

---

## 15. Cross-Cutting Definition of Done (every sprint)

- Code reviewed by at least one other engineer.
- No new secrets, hardcoded credentials, or `USING (true)` policies unscoped to `service_role` introduced.
- Sentry shows no new unhandled errors post-deploy.
- Relevant workflow doc (`docs/workflows/*`) or ADR updated if the sprint changes a core flow.
- Acceptance criteria in the table above verified in staging before merge to `main`.

---

## 16. What to update in `PRODUCT_OS.md`

`PRODUCT_OS.md` §8 ("Never-Build List") currently lists both **"Customer-facing autonomous agents"** and **"Federated learning as a product"** as things the team will not build. Per this session's direction, that decision has changed for these two items specifically — they're now scoped and scheduled (Sprints 11–12), not rejected. `PRODUCT_OS.md` §15 ("Document Governance") states the document should be updated "when a product principle is challenged by market evidence." Recommend updating the Never-Build List table to reflect the current decision (e.g., moving these two rows to a "Deferred — Scoped for Sprint 11/12" status rather than deleting them outright, so the reasoning trail isn't lost). This report does not make that edit — it's flagged here for the founder to action directly in `PRODUCT_OS.md`, consistent with the read-only mode this engagement started in.

---

*This sprint plan is read-only planning documentation. No source code was modified in producing it. Effort estimates assume a 2–4 person team and should be recalibrated against actual velocity after Sprint 0.*
