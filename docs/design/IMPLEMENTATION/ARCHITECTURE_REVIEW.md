# ARCHITECTURE_REVIEW.md

**Product:** Surety — Privacy Intelligence Operating System
**Reviewer role:** Founding executive team (per DESIGN_REVIEW.md — challenge everything, protect no bad ideas, never give easy 10/10)
**Basis:** `docs/design/` corpus + `IMPLEMENTATION/PROJECT_UNDERSTANDING.md`
**Status:** Review only. Nothing implemented. Awaiting founder approval.
**Date:** 2026-07-11

Scoring key: score reflects the *documented state today* — vision quality **and** buildability. A brilliant idea with no spec scores mid-range because engineers cannot build it consistently yet.

---

## 0. Verdict in one paragraph

The product thinking is genuinely top-1%: the Discovery→Intelligence→Action lifecycle, local-first "intelligence moves to the data" inversion, confidence-scored explainable AI, and the multi-workspace trust platform are a coherent, differentiated, decade-scale vision — better positioned than most funded privacy startups. The documentation, however, is ~80% *intent* and ~20% *specification*, contains real conflicts (pricing 10× discrepancy, org-model fork, scan-flow contradiction, E2EE-vs-cloud-AI tension), omits the hardest engineering problems (migration from the live Kavach schema, key management, sync algorithm, V1 scope), and — most dangerously — silently drops the existing product's DPDP regulatory moat. **Overall: 6.9/10 today, with a clear, achievable path to 9+ because the gaps are specification gaps, not vision gaps.** Fix the ~10 decisions in PROJECT_UNDERSTANDING §37, convert the six most load-bearing prompts into specs, and this becomes one of the best-documented pre-build products I've reviewed.

---

## 1. Product Vision & Positioning — **9/10**

**Excellent:** Anti-positioning ("NOT a vault/scanner/checklist") is repeated with discipline in every doc; the five continuously-answered questions are a crisp north star; "own Privacy like Stripe owns payments" gives the team a decade of direction; the emotional spec (calm/confident/never overwhelmed) is unusually concrete for a vision doc.
**Challenge:** (a) "Privacy Intelligence Operating System" is internally galvanizing but unproven as buyer language — a CA buys "collect client documents painlessly and stay DPDP-safe," not an OS; the GTM narrative per persona is missing. (b) The vision never names the wedge: which single persona's pain do we win *first*? Everything-for-everyone visions die in execution; the docs gesture at CA-first (pricing calls it "one of Surety's biggest markets") but never commit. (c) Success metrics list lacks targets or instrumentation plan.
**Remove:** nothing. **Add:** a one-page wedge statement (recommend: CA-first) and per-persona value narratives.

## 2. Product Principles — **9/10**

**Excellent:** 02_PRODUCT_PRINCIPLES is the strongest file in the corpus — testable, non-negotiable, and unusually complete (never hardcode roles/orgs/colors; confidence+policy+risk+role drives automation; audit everything; offline-first). The "Apple/Linear/Stripe/Notion/Anthropic would approve" bar is a real cultural artifact.
**Challenge:** (a) Principles conflict in practice and no tie-break order exists — e.g., "Everything customizable" vs "Never overwhelm users" (a marketplace of 16+ widgets × S/M/L × sections is itself cognitive load); "Every interaction tracked" vs data minimization. State a precedence: Privacy > Trust > Simplicity > Customization > Delight. (b) "Never build monoliths" is dogma — at V1 scale, a well-modularized monolith (which ADR-0001 already chose!) beats premature microservices; the principle should say "modular boundaries," not imply distribution.

## 3. Workspace & Organization Model — **7/10**

**Excellent:** One-identity/many-workspaces with strict inter-workspace boundaries is the single best product decision in the corpus — it creates the B2B2C network loop (CA invites client → client gets personal vault → client becomes a user → user's employer adopts…). Per-type templates keep one codebase serving 20 industries. Client-invitation flow is fully thought through, including SCIM/AzureAD/GWS for enterprise.
**Challenge:** (a) **The org-model fork (§35.8) is unresolved and blocks the schema.** Organization→Workspaces→Departments→Teams (Part 3) vs Organization==Workspace (RBAC doc). Recommendation: Organization→Workspaces with an auto-created default workspace; simple orgs never see the layer; enterprises get isolation (e.g., a hospital's departments legally separating patient data). (b) Cross-workspace UX for the *individual* is underspecified: when Rahul's CA requests his PAN that lives in his *personal* workspace, what is the consent/copy/link flow? This is the product's most important interaction and no doc describes it. (c) Workspace switcher spec lists 12 data points per workspace — that's a dashboard, not a switcher; trim to logo/name/role/badge + health dot. (d) No offboarding story: client leaves CA, employee leaves company — what happens to data, shares, audit trails? Legally critical, undocumented.

## 4. RBAC & Permission Engine — **7.5/10**

**Excellent:** "Roles are data, never code" stated in three docs; granular permission vocabulary; the 8-step enforcement chain ending in RLS + audit is exactly right; per-industry hierarchies in dashboard_RBAC are thorough (hospital's 8 roles incl. Lab/Billing show real domain thinking).
**Challenge:** (a) Four docs give four role lists with no canonical seed set or permission matrix — an engineer cannot build this today. (b) Custom roles + RLS is hard: RLS policies can't enumerate dynamic roles, so the design needs a permission-resolution layer (e.g., membership→role→permission_set resolved to row predicates) — nobody has specified it. (c) No separation-of-duties rules (can an Admin grant themselves Owner? who approves privilege escalation?), no break-glass, no session-elevation for destructive ops. (d) ABAC needs (department-scoped, client-assigned-only access for Assistants) are implied by the personas but the engine is described purely as RBAC. (e) **[codebase reality]** the live enum-based role system is incompatible; migration unaddressed.

## 5. Discovery Layer (agents, connectors, relay) — **6/10**

**Excellent:** Local-first discovery is the philosophical moat and the docs never waver on it; the connector breadth matches enterprise reality; `Surety Relay.exe` (one executable, outbound tunnel, zero IT) is a genuinely great SMB insight most competitors miss.
**Challenge:** (a) **Feasibility unvalidated where it matters most:** Android 11+ scoped storage and iOS sandboxing make "scan WhatsApp/Telegram/Signal" range from restricted to impossible; the browser extension intercepting GST/Income-Tax portals invites store-review and security scrutiny. These headline features need platform-by-platform feasibility notes before they're promised. (b) 20+ connectors listed with zero prioritization — each is weeks of work; V1 needs exactly two (Gmail, Drive). (c) Desktop agent "Flutter Desktop + native C++ scanner, runs silently" — "silently" is a red flag for AV/EDR flagging and user trust; needs a visible-agent design. (d) No incremental-scan/cursor spec, no dedupe-across-sources spec, no battery/thermal budget for mobile scans. (e) Relay has no protocol/auth/update spec.
**Remove from V1:** desktop agent, extension, relay, all DB/NAS connectors. They're V2 — the docs' own "focused V1" demands it.

## 6. Intelligence Layer (OCR, classification, KG, reasoning, confidence) — **6.5/10**

**Excellent:** Confidence Engine on every output + "explain WHY" + automation formula (confidence×policy×risk×role×org rules) is the right anti-hallucination governance and is stated identically in three docs — this is a real differentiator vs. black-box DLP. Knowledge Graph as "organizational privacy memory" is the correct long-term abstraction. Learning Engine (corrections improve org-specific models) closes the loop.
**Challenge:** (a) **No model plan** — which OCR handles Kannada/Tamil/Hindi identity docs on-device? which classifier? which LLM reasons? at what cost per document × billions of documents? The economics of "AI everywhere" are unmodeled; AI-credit pricing exists but no unit-cost model. (b) The Reasoning Engine is described only by two examples; it needs a rule/inference spec (is it the policy engine + heuristics, an LLM, or datalog-style rules? each has wildly different guarantees). (c) Confidence math is fictional as written ("96.8% final confidence" from multiplying stage scores is not calibrated probability) — fine as vision, but the real spec needs calibration methodology or the numbers will train users to ignore them (the existing copilot's hallucination-guard philosophy **[codebase reality]** — never flag legitimate outputs, or users ignore flags — applies directly). (d) KG physical design undecided in docs though ADR-0007 already chose Postgres projections — adopt it. (e) OCR local-vs-cloud contradiction (§35.7) blocks pipeline design.

## 7. Action Layer (vault, consent, deletion, DSAR, sharing, evidence) — **7/10**

**Excellent:** Approval-gated vaulting ("never automatic by default") is the correct trust posture and cleanly separates Surety from auto-hoovering competitors; Deletion Engine with verification + certificate, and Evidence Engine with hash/certificate on every action, are audit-grade thinking; DSAR lifecycle is complete at the concept level.
**Challenge:** (a) **The Surety docs regress the shipped compliance surface [codebase reality]:** grievance workflow, breach assessment/notification, RoPA generation, privacy-policy generator, WhatsApp consent bot, guardian consent for minors, rights portal — all live today, none appear in the Surety module map. If the transformation ships without them, we delete our own moat and our DPDP story. This is my single loudest finding. (b) Sharing spec lists attributes (purpose, expiry, encryption, access count, location) but no mechanism — link-based? recipient-account-based? E2EE re-encryption to recipient keys? (c) Legal-retention validation on deletion is mentioned in one line yet is the difference between a compliance tool and a liability engine — needs a real rules source per document class per jurisdiction. (d) Consent lifecycle lacks versioned consent-notice templates and multilingual capture (which the existing product already solved — port it).

## 8. Dashboard & Widget Architecture — **7.5/10**

**Excellent:** "Mission Control, 3-second comprehension" is the right bar; widget-as-independent-module with declared API/permissions/realtime/states is a solid framework spec; role-based dashboards prevent the classic enterprise-dashboard junk drawer; My Day as a prioritized work queue is the best retention feature in the corpus.
**Challenge:** (a) "Today's Priorities" and "My Day" are the same concept listed twice — merge. (b) The canonical stack is 14 sections deep on mobile; that *is* the overwhelm the principles forbid. Default should be Hero + My Day + Recent Activity + 2 role widgets, everything else opt-in from the marketplace. (c) Widget marketplace for *third parties* implies sandboxing/review/versioning governance — unspecified and dangerous for a privacy product (a widget is a data exfiltration vector); keep first-party-only until a security model exists. (d) Three widget inventories disagree (§35.13). (e) No layout-sync spec (per-device? per-user? per-workspace? conflicts?).

## 9. Theme Engine & Design System — **8/10**

**Excellent:** Token-only theming with instant switching, a named 7-theme portfolio mapped to verticals (Terracotta→law/CA, Ocean→hospitals), full component-state matrix, 8-pt grid, radius/shadow/motion ladders, WCAG 2.2 AA + reduce-motion — this is the most spec-complete area of the corpus and directly buildable.
**Challenge:** (a) Zero actual token *values* exist (no hex, no scale numbers beyond radii/spacing) — the themes are adjectives; someone must produce the token JSON before any UI work. (b) Seven themes × light/dark variants × AMOLED is a QA matrix explosion; ship 3 (Executive Paper, Cyber Midnight, High Contrast), keep the rest as post-V1 packs. (c) SF Pro licensing on Android/web is not free-and-clear — Inter should be primary cross-platform, SF Pro iOS-only. (d) Glassmorphism + blur on low-end Android (the Indian market's median device) is a jank risk; the perf budget (120 FPS claim) needs device-tier targets.

## 10. Mobile App Architecture (Flutter) — **7.5/10**

**Excellent:** Feature-first Clean Architecture + Riverpod-only + go_router + per-feature test/l10n structure is exactly the right Flutter shape at this scale; offline-first and background isolates are called out; **[codebase reality]** the existing app already follows most of this, so the docs describe an evolution, not a rewrite.
**Challenge:** (a) "Desktop/Tablet/Mobile/Web share one design system" quietly implies Flutter Web for the dashboard — but tflite on-device AI has no web path **[codebase reality]**, and the existing dashboard is a mature Next.js app; the docs never decide the web strategy (§37 Q5). (b) No navigation-state spec for workspace switching (deep links per workspace? state restoration?). (c) No app-size/startup budget despite listing cold-start optimization; on-device OCR+models can balloon APK size — needs deferred-components plan. (d) 24 existing feature dirs **[codebase reality]** must be mapped old→new (several, like `nudge`/`discover`/`quick_scan`, have no Surety-doc counterpart — decide keep/kill).

## 11. Backend & Data Architecture (Supabase, R2, events) — **7/10**

**Excellent:** Supabase-for-metadata / R2-for-objects with a hard "no business metadata in R2" rule is clean; event-driven with versioning/rollback/audit matches the evidence-first product; job-queue requirements (idempotency, DLQ, backoff) are stated like someone who has been burned before; **[codebase reality]** the platform is proven in production with green CI.
**Challenge:** (a) **The migration is the project** and no doc mentions it: evolving a live tenant-centric schema (60+ migrations, 64 functions, real data) to workspace-scoped multi-tenancy is a months-long, high-risk program needing expand/backfill/contract discipline — this belongs in Phase 0/1 planning as a first-class workstream. (b) Postgres-as-queue vs real queue undecided (existing pgmq attempt failed in CI **[codebase reality]**). (c) "Billions of documents" on single-Postgres Supabase needs a sharding/partitioning story eventually — fine to defer, but say so (ADR-0011 partitioning exists — reconcile). (d) Edge Functions (Deno) for CPU-heavy OCR/AI is wrong-tool territory; the compute plan for heavy jobs (external workers?) is unspecified. (e) Supabase Storage buckets currently in use **[codebase reality]** vs "R2 only" target — consolidation decision needed.

## 12. Security Architecture — **6.5/10**

**Excellent:** Zero-trust enforcement chain, RLS-everywhere, signed URLs, hardware-backed keys, signed events, immutable audit, no-secrets-on-client, key rotation, passkeys — the checklist is comprehensive and the *culture* (audit everything, never trust client) is right. **[codebase reality]** strong foundations exist (ChaCha20-Poly1305 + HKDF per-tenant keys, hash-chained consent ledger, RLS fuzz suite).
**Challenge:** (a) **The E2EE story is asserted, not designed** — "end-to-end encryption" + "cloud AI summaries" + "server-side semantic search" are mutually exclusive without a documented boundary (which data classes are E2EE, which are server-readable, how sharing re-encrypts, how recovery works without a server escrow that breaks E2EE). This is the deepest unresolved technical question in the product (§37 Q7) and it gates storage, search, AI, and sharing designs. (b) No threat model document despite DESIGN_REVIEW demanding one. (c) Multi-workspace adds cross-tenant attack surface (invitation hijacking, workspace-switch confused-deputy, client-data leakage into org AI context) — none analyzed. (d) No incident-response/breach-notification runbook — ironic for a product that sells breach workflows. (e) Key rotation named but not designed (envelope encryption? re-wrap cadence?).

## 13. Sync, Offline & Realtime — **6/10**

**Excellent:** Offline-first as a pillar with queue/retry/background-sync; realtime fan-out map (upload → score → activity → search → AI → reports) shows systemic thinking; per-widget realtime declarations avoid a global firehose.
**Challenge:** (a) "Conflict resolution" appears five times and is specified zero times — for a multi-device, multi-actor product this is a core algorithm (recommend: server-authoritative with per-field LWW + explicit user-visible conflict states for consent/deletion, never silent merge for legal artifacts). (b) No sync-scope budget: syncing "everything" × 500K orgs × realtime is a cost/perf cliff; needs per-widget subscription scoping and digest fallbacks. (c) Offline + E2EE + multi-workspace key contexts interact (which keys are cached on device per workspace?) — unaddressed. (d) **[codebase reality]** ADR-0005 exists for offline sync — reconcile rather than reinvent.

## 14. Search — **6/10**

**Excellent:** Universal, permission-filtered, natural-language, facets — the product-level spec is clear and the NL examples set a good bar.
**Challenge:** No index technology, no embedding pipeline, no ranking spec, no "search must respect RLS" mechanism (embedding leakage across permission boundaries is a classic privacy-product failure), no OCR-text-vs-E2EE tension resolution (can the server index what it cannot read? on-device index for E2EE content?). Recommend: V1 = Postgres FTS on server-readable metadata + on-device index for vault content; semantic search V1.5 behind the E2EE boundary decision.

## 15. AI Copilot & Future Agents — **7/10**

**Excellent:** "Not a chatbot — scoped to authorized context, cites WHY, never bypasses permissions" is the right constitution; agent list communicates via events (no direct coupling) is correct future-proofing; **[codebase reality]** shipped copilot already implements caching, rate limiting, prompt-injection guarding, and grounding/hallucination flags — a genuinely strong seed the docs don't know about.
**Challenge:** (a) "AI everywhere / every screen" without a cost model will bankrupt the free tier — needs per-plan AI budgets wired to the entitlement system from day one. (b) Copilot over E2EE content is impossible server-side — the boundary decision again. (c) No evaluation harness (the existing eval scripts **[codebase reality]** are a seed) — regressions in classification/reasoning must be CI-gated like code. (d) Agent autonomy needs a kill-switch/approval-matrix spec before any agent ships; "human approval for high-impact actions" must be enforced in the event bus, not in agent politeness.

## 16. Pricing & Business Model — **5.5/10**

**Excellent:** Value-based (never storage), India-first psychological price points, launch-with-five-plans discipline, 14-day no-card trial, partner/marketplace future revenue — the strategy prompt's principles are sound.
**Challenge:** (a) **Internal 10× contradiction** (CA ₹299 body vs ₹2,999 launch line) makes the doc unusable as-is. (b) Inversions (CA<Plus, SME ₹20/user, Lawyer 2×Hospital) break the value narrative — professional multi-client plans must price above consumer plans. (c) Storage-gating contradicts its own principles. (d) 10-document free tier will strangle the viral loop the workspace model creates (an invited client who hits a 10-doc wall churns before the CA sees value) — invited-client documents should be free/unlimited within the inviting org's workspace; monetize the org, not the invitee. (e) No entitlement-enforcement architecture, no payments provider, no GST invoicing — pricing is currently un-implementable. (f) No competitive price anchoring vs DigiLocker (free), Google One, Zoho.

## 17. Compliance & Regulatory Coverage — **5/10**

**Excellent:** DSAR, deletion certificates, evidence engine, retention validation, DPDP/GDPR/ISO/SOC2 evidence named; the *machinery* for compliance-as-product is conceptually present.
**Challenge:** This is the area where the new docs are weakest relative to what the company already has: **[codebase reality]** grievance officer workflows, breach reporting, RoPA, rights portal, consent templates in 5 Indian languages, guardian consent, WhatsApp consent capture — all shipped, all absent from Surety docs (§35.23). Also missing: data-residency commitments (DPDP + government segment demand India region), DPO tooling for the enterprise persona the docs court, records-of-processing for Surety itself (we are a Data Fiduciary too), and any legal review gate in the build order. The transformation must be additive over the compliance moat, not amnesiac.

## 18. Documentation Quality & Governance — **5/10**

**Excellent:** Reading order enforced from 00; consistent voice and philosophy across 14 files; DESIGN_REVIEW institutionalizes challenge culture; the corpus is genuinely inspiring to build from.
**Challenge:** (a) 9/14 files are prompts, not specs (§35.2). (b) One file is a stray python-docx script (§35.1). (c) No versioning/status/ownership front-matter; no precedence rules; conflicts therefore accumulate silently. (d) A parallel, partially-contradictory doc universe exists (`docs/architecture`, 11 ADRs, `2031_VISION.md`, `PRODUCT_OS.md`) with no reconciliation. (e) No decision log — §37's answers need a durable home (ADRs).

## 19. Delivery Feasibility & Risk — **5.5/10**

**Excellent:** "Optimize for focused V1 without compromising architecture" and "never demo architecture" set the right tension; phased vertical expansion (India→verticals→international) is sober; **[codebase reality]** a working production platform + green CI massively de-risks the backend spine.
**Challenge:** (a) No V1 definition exists — the corpus describes the 10-year product only; without the cut, this is a 3-year build before first feedback. (b) The riskiest workstream (live-schema multi-tenancy migration) is unacknowledged. (c) Feasibility-unknowns (WhatsApp scanning, portal extension, silent desktop agent) sit on the marketing-critical path. (d) Team size/skills unstated anywhere — the plan must be shaped to the actual team. (e) No rebrand/app-store migration plan despite the name change being total.

---

## Score Summary

| # | Section | Score /10 |
|---|---|---|
| 1 | Product Vision & Positioning | **9.0** |
| 2 | Product Principles | **9.0** |
| 3 | Workspace & Organization Model | **7.0** |
| 4 | RBAC & Permission Engine | **7.5** |
| 5 | Discovery Layer | **6.0** |
| 6 | Intelligence Layer | **6.5** |
| 7 | Action Layer | **7.0** |
| 8 | Dashboard & Widget Architecture | **7.5** |
| 9 | Theme Engine & Design System | **8.0** |
| 10 | Mobile App Architecture | **7.5** |
| 11 | Backend & Data Architecture | **7.0** |
| 12 | Security Architecture | **6.5** |
| 13 | Sync, Offline & Realtime | **6.0** |
| 14 | Search | **6.0** |
| 15 | AI Copilot & Agents | **7.0** |
| 16 | Pricing & Business Model | **5.5** |
| 17 | Compliance & Regulatory Coverage | **5.0** |
| 18 | Documentation Quality & Governance | **5.0** |
| 19 | Delivery Feasibility & Risk | **5.5** |
| | **Overall (weighted toward buildability)** | **6.9** |

DESIGN_REVIEW-mandated dimension scores: UI 8 · UX 7.5 · Architecture 7 · Security 6.5 · Privacy 7.5 · Scalability 6.5 · Performance 6 (unbudgeted) · Accessibility 8 · Business 6 · Innovation 9 · Long-term Vision 9.5 · **Overall Product 6.9**.

---

## Recommended changes (only after the review, as instructed — all pending founder approval)

**Tier 1 — decisions that unblock everything (this week, docs only):**
1. Answer the 16 founder questions (PROJECT_UNDERSTANDING §37); record each as an ADR.
2. Declare the org model: Organization→Workspaces with auto-default workspace.
3. Write the E2EE boundary spec (vault content E2EE; metadata/derived server-side; per-workspace opt-in for server content-AI) — it gates storage, search, AI, sharing.
4. Define V1 in one page: CA + Individual, mobile + existing web dashboard, scan/vault/consent/deletion/score/inbox/copilot, Gmail+Drive only, 3 themes, first-party widgets only. Explicit non-goals: desktop agent, extension, relay, marketplace, other verticals.
5. Fix PRICING.md (resolve ₹299/₹2,999; reprice CA above Pro; un-gate storage; free invited-clients inside org workspaces).
6. Restore the DPDP moat: add Grievance, Breach, RoPA, Rights Portal, multilingual consent to the Surety module map as first-class citizens.

**Tier 2 — convert prompts to specs (next 2–3 weeks, docs only):**
7. CANONICAL.md precedence page; archive the stray python-docx file; add version front-matter everywhere.
8. ERD + RLS pattern + migration strategy (expand/backfill/contract) from the live schema — treat migration as its own reviewed workstream.
9. OpenAPI skeleton for §33 domains; role-permission matrix; canonical widget registry (merge Today's-Priorities/My-Day); unified document taxonomy; token JSON for the 3 V1 themes.
10. Sync/conflict-resolution spec; AI model & cost plan with per-plan budgets; threat model; privacy-preserving telemetry policy; feasibility notes for WhatsApp-scan/extension/desktop-agent (with honest platform limits).

**Tier 3 — then, and only then, build** per PROJECT_UNDERSTANDING §39 phases.

---

*Review complete. Per instructions: nothing implemented, no tasks created. Both documents stop here and wait for your approval — the strongest move available right now is answering §37, because every one of those answers converts a mid-score section into a 8–9.*
