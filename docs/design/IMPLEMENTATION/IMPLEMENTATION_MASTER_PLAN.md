# IMPLEMENTATION_MASTER_PLAN.md

**Product:** Surety — Privacy Intelligence Operating System
**Document role:** The authoritative program plan for building Surety against the **frozen** platform architecture. It sequences the work, maps it to a team, defines the quality gates that make the platform-first launch honest, and names the milestones and risks. It does **not** redesign the architecture, add engines, or add features — the architecture is frozen (`PLATFORM_FOUNDATION_ARCHITECTURE.md` v1.1).
**Status:** 🔒 **FROZEN — SINGLE AUTHORITATIVE ENGINEERING EXECUTION GUIDE.** v2.0 closes the implementation-validation findings without redesigning the frozen architecture: governance is ratified, V1 scope is canonical, dependencies are corrected, every V1 surface has an owned sprint and acceptance path, and cross-cutting gates run incrementally. No additional planning documents are permitted. Architecture changes are permitted **only** when implementation reveals a genuine architectural issue and only through an ADR. Founder Decisions remain product/business governance and are not duplicated mechanically as ADRs. **Implementation is underway** — see the Execution Ledger (§21).
**Version:** 2.0 (production freeze) · **Date:** 2026-07-11
**Precedence honored (in order):** FOUNDER_DECISIONS → PLATFORM_FOUNDATION_ARCHITECTURE (frozen) → PROJECT_UNDERSTANDING → 00/01/02 product docs → Mobile design → Dashboard design → DESIGN_REVIEW → PRICING (entitlements/billing/plans/gating only). Retired architecture-review artifacts are not inputs.

---

## 0. Charter

### 0.1 What we are building, and to what bar

Surety launches as a **complete, production-quality Privacy Intelligence Operating System** — not an MVP (D0). Every major capability is present at launch at a declared maturity (D0: READY / BETA / PREVIEW / EARLY ACCESS); nothing valuable is cut, only staged. The product is a **daily driver** built to a **2031 bar — five years ahead of the market** — and that lead is delivered by *depth of execution and breadth of a coherent platform*, not by inventing scope beyond the frozen specification. No compromise on quality. No compromise on features. This plan is executed by a **team** organized into squads (§2), not a solo effort.

### 0.2 Authoritative inputs and precedence

This plan is generated **only** from the approved specification. Architecture-review artifacts (`ARCHITECTURE_REVIEW`, `ARCHITECTURE_COMPLETION_REVIEW`, `ARCHITECTURE_FREEZE_REVIEW`) are retired and are **not** inputs.

| Layer | Documents |
|---|---|
| **Founder decisions (authoritative)** | `FOUNDER_DECISIONS.md` (D0–D16) |
| **Engineering (frozen)** | `PLATFORM_FOUNDATION_ARCHITECTURE.md` v1.1 |
| **Product / business spec** | `PROJECT_UNDERSTANDING.md`, `00_PROJECT_OVERVIEW`, `01_PRODUCT_VISION`, `02_PRODUCT_PRINCIPLES` |
| **Design** | `docs/design/Mobile/*`, `docs/design/Dashboard/*`, `DESIGN_REVIEW.md` |
| **Business** | `PRICING.md` |

**Conflict-resolution precedence (applied throughout):** 1) `FOUNDER_DECISIONS` → 2) `PLATFORM_FOUNDATION_ARCHITECTURE` → 3) `PROJECT_UNDERSTANDING` → 4) `00_PROJECT_OVERVIEW` → 5) `01_PRODUCT_VISION` → 6) `02_PRODUCT_PRINCIPLES` → 7) Mobile design → 8) Dashboard design → 9) `DESIGN_REVIEW` → 10) `PRICING`. Retired architecture-review files are historical only and never implementation sources. Resolved conflicts are logged in §9 and §20.7.

### 0.3 The non-negotiables (bind every phase, every squad)

1. **Platform-first, honestly.** All 19 capabilities + all 11 org templates present at launch at their D2 maturity. The *default* surface a user sees is READY+BETA; PREVIEW lives behind **Labs**; EARLY ACCESS is a waitlist card. The pressure valve under schedule stress is **maturity downgrade or cohort gating — never architecture compromise, never silent deletion** (D0 guardrail 4).
2. **Security & privacy are non-waivable by maturity.** Every capability — READY or EA — passes the same security/privacy review before any user reaches it (D0 guardrail 2). Same DPDP bar everywhere.
3. **One flagship journey at obsessive polish.** The CA document-collection journey (invite → request → client scans/uploads → classify → consent → vault → report) is held to Apple-grade quality as the impression-carrier (D0 guardrail 3).
4. **Engines before surfaces.** No capability is built on a foundation engine that does not yet exist; the frozen dependency order is the sequencing law (§3).
5. **The four platform invariants** (PFA §0.3) hold in every module: capability-gated (INV-1), event-sourced at the seams (INV-2), tenancy-scoped (INV-3), purpose-limited (INV-4).
6. **Evolve, never rewrite.** Strangler-fig migration of the live Kavach codebase (D1); the migration program (A7) runs as a first-class parallel workstream (§4). Existing shipped capabilities (consent SDK, compliance machinery, vault, copilot) are launch-day maturity inventory, not backlog.

---

## 1. Execution model

- **Modular monolith, one deployment** (D1, ADR-0001). The 30 engines are modules/bounded-contexts in one codebase (Flutter mobile + Next.js dashboard + Supabase backend), one CI, one deploy. Module boundaries are future team seams, not deployment units. No microservices.
- **Platform surfaces (D5):** Flutter for mobile (and later desktop agent); the existing Next.js dashboard for web; unified by a shared **design-token pipeline** (`tokens.json` → Flutter theme codegen + CSS variables). One design system, two client codebases — no Flutter-Web rewrite.
- **Maturity-driven delivery.** Every capability moves PREVIEW → BETA → READY through the maturity gates (§5). The roadmap is a *maturity-promotion schedule*, not only a feature-addition list.
- **Cohort-gated early waves.** Design-partner CA firms use the real platform pre-launch to recover feedback speed under the platform-first (longer) runway (D0 §9).
- **ADR-governed architecture change.** ADRs record architectural decisions with genuine alternatives (for example modular monolith, event backbone, capability resolution, sync, KG, tenancy, storage and E2EE). Founder Decisions remain product/business governance; ordinary implementation decomposition and acceptance criteria do not require ADRs.

---

## 2. Team topology (squads ↔ engine ownership)

Engines map to squads by bounded context. Squads scale with the team: merge for a smaller team, split along the noted seams for a larger one. Each squad owns its engines end-to-end (spec → schema → API → client → tests → security review → maturity promotion).

| Squad | Owns (engines) | Primary deliverables |
|---|---|---|
| **Foundation** | Capability Resolution (A1), Event Backbone (A2), Preference Resolution (A4), Document Lifecycle (A6) | The platform substrate: capability gating, event backbone/outbox, preference cascade, document state machine + E2EE key model + crypto-shred erasure |
| **Migration** *(may be part of Foundation early)* | Migration (A7) | Expand/backfill/contract of the live Kavach schema; tenant→org+workspace; the standing safe-migration pattern |
| **Identity & Tenancy** *(B2's future split: Identity ‖ Tenancy)* | Organization Lifecycle (B2) — Identity, Orgs, Workspaces, Memberships, Invitations, Switching, Template Registry | Identity/auth/sessions/devices; org/workspace/RBAC; invitations + isolation-preserving linking; template descriptors |
| **Experience — Mobile** | Navigation (B1), Widget (B3), design system consumption | Design-token → Flutter theme engine; component library; grouped drawer + command palette; Mission Control widgets; mobile shell + screens |
| **Experience — Dashboard** | Navigation/Widget (web rendering) | Token → CSS; CA firm console (flagship); web screens; Mission Control on web |
| **Intelligence** | Unified Ingestion (A3), AI Gateway (B6) + Knowledge Graph, Search (B4), Policy (B7) | Ingestion pipeline + source adapters; AI orchestration + KG + copilot; federated search; policy/retention engine |
| **Compliance & Trust** | Consent (A5), Reports & Evidence (C2), Security review pipeline | Consent + purpose gate; Compliance Center (grievance/breach/RoPA/rights/policy-gen — D3); sealed evidence/reports; the cross-cutting security-review gate |
| **Data & Sync** | Sync (B9), Privacy Score (B8), Notification (B5) | Offline×realtime×E2EE-keys; conflict resolution; score engine; notification engine |
| **Platform Services** | Billing (C1), Localization (C3), Telemetry (C4), Error/Resilience (C5), Observability (C6), Connector adapters | Razorpay/entitlements/GST; i18n; privacy-preserving telemetry; degradation framework; SLOs/perf budgets; Google Drive/Gmail connectors |

**Cross-squad shared assets:** the design-token pipeline (Experience), the Event Catalog (Foundation), the Capability Catalog (Foundation), the security-review gate (Compliance & Trust). These are owned but contributed-to by all squads.

---

## 3. Build phases (the spine of the plan)

Phases build **toward the platform-first launch state** — by launch, all capabilities are present at their D2 maturity. Phases are layered by the frozen dependency order (engines before surfaces); squads run **in parallel** within the dependency constraints. Each phase has an **exit gate** (entry criteria for the next).

### Phase 0 — Foundation Rails & Migration Spine
*Goal: the substrate exists and the migration is proven. Nothing user-facing beyond a thin vertical slice.*
- **Governance and canonical registries:** founder approval recorded; D16 document hygiene complete; capability, maturity, template, permission and purpose catalogs are machine-valid.
- **Event Backbone (A2):** transactional outbox, event envelope, Event Catalog v1, Consumer Topology, at-least-once + idempotency, event log (partitioned), DLQ. *(ADR-0013)*
- **Capability Resolution (A1):** resolver, capability catalog, manifest, the frozen clarifications (event-projected membership + entitlements, free-tier default, permission-definition ownership). *(ADR-0012)*
- **Preference Resolution (A4):** cascade (platform→org→workspace→role→user→a11y), `locked` governance. *(ADR-0015)*
- **E2EE architecture before implementation:** review-ready D7 key hierarchy and ceremonies precede A6 key code; then Document Lifecycle implements state, wrapping, rotation/recovery, versioning and **crypto-shred erasure**. *(ADR-0017)*
- **Consent Processing (A5) — purpose gate core:** purpose gate + lifecycle skeleton (existing consent machinery adapted). *(ADR-0016)*
- **Unified Ingestion (A3) — pipeline + adapter framework skeleton.** *(ADR-0014)*
- **Tenancy model (D6):** organizations→workspaces→memberships, RLS predicate pattern, `workspace_id` universal key. *(ADR-0020)*
- **Migration (A7):** expand/backfill/contract runner + integrity gates; **prove on the first live table** (e.g. `consent_artifacts`) with shadow-read equivalence + RLS fuzz. *(ADR-0018)*
- **Durable Jobs + C3 foundation:** long-running work and localization exist before any dependent surface.
- **B6/B7 internal foundations:** on-device OCR/classification and minimum policy rules exist before Scanner, Score and Mission Control.
- **Exit gate M0:** governance catalogs validate; a thin slice resolves authorization, emits and consumes an event, runs a recoverable job, ingests/commits/erases a document, proves purpose evidence, rebuilds a projection and verifies one migrated live table. The D7 specification is approved before key implementation.

### Phase 1 — Platform Spine & Experience Foundation
*Goal: a signed-in user is in a workspace, can switch workspaces, and sees a themed, navigable, customizable, offline-capable shell.*
- **Organization Lifecycle (B2):** orgs/workspaces/memberships/groups; **identity** (auth, sessions, devices), invitations (all channels) + isolation-preserving linking; **Template Descriptor** schema + registry + instantiation (terminology map, defaults into A4 layers); workspace switcher (<300 ms, no reload). *(ADR-0024, +0020)*
- **Design system:** token pipeline (`tokens.json`) → Flutter theme engine + CSS variables; **3 READY themes** (Executive Paper default, Cyber Midnight, High Contrast — D11) with WCAG-validated token values; component library per Part 1 DNA (buttons/cards/chips/sheets/inputs/states).
- **Navigation (B1):** grouped drawer (Core/Intelligence/Governance/Platform — D12), command registry, Cmd-K palette, maturity chips. *(ADR-0023)*
- **Widget Engine (B3):** manifest, lifecycle, **error isolation**, data batching, gallery (first-party), realtime subscription + ARIA live announcements. *(ADR-0025)*
- **Sync (B9) foundations:** offline queue, per-device/workspace cursor, conflict policy (§0.4), per-workspace key-cache. *(ADR-0021)*
- **Shells:** mobile app shell (bottom nav + drawer + switcher) and dashboard shell on the new model.
- **Exit gate M1:** sign-in/biometric → onboarding → workspace/RBAC context → linked invitation/private vault → safe switch → themed, responsive shell → complete widget customization → Settings/Labs/Profile; offline read and original-workspace replay work without context leakage.

### Phase 2 — Core Value Loop & Flagship Journey *(obsessive polish)*
*Goal: the scan→vault→consent→score loop is real and beautiful; the CA journey is the demo.*
- **Scanner + Ingestion end-to-end:** camera/gallery/file adapters → on-device OCR/classify/PII (D8 on-device-first) → dedup → recommendation → **approval-gated** vault → encrypt → R2 → events. *(Part 2 scan flow superseded by approval-gated A3/A6 per precedence.)*
- **Vault + Document page** (READY): categories, versions, timeline, OCR preview, relationships, actions.
- **Consent Center** (READY): collect/track/renew/withdraw, multilingual notices, guardian/minor, the purpose gate live across processing.
- **Privacy Score (B8)** + **Mission Control dashboard**: hero (score+greeting+AI-summary+CTA), **My Day** work queue, Recent Activity, Quick Actions, role widget — event-driven live updates. *(ADR-0030)*
- **Inbox + Notifications (B5)** (READY): workflow center + multi-channel delivery, digests, preference matrix. *(ADR-0027)*
- **Flagship CA journey** polished to the D0 guardrail-3 bar.
- **Exit gate M2:** the complete D0 flagship passes: CA invites → requests → client scans/uploads → classifies → consent is captured → vault fills → report is generated; score/activity/inbox update live; the journey is offline/reconnect-capable, accessible, secure and at flagship polish.

### Phase 3 — Intelligence Layer
*Goal: the "Intelligence" capabilities live at their D2 maturities.*
- **AI Gateway (B6) + Knowledge Graph:** permission-scoped retrieval, on-device/cloud routing (D8), guardrails + confidence + hallucination flags, cost metering (D13), CI eval harness; KG as a rebuildable read model projected from events (frozen ownership). *(ADR-0028)*
- **Reasoning / Insights:** WHY + confidence on every recommendation (PU §15); insight feed with Fix/Ignore/Learn-more.
- **Copilot (BETA):** scoped conversation, cited reasons, cost-metered.
- **Search (B4) (metadata READY, semantic BETA):** federated — server lexical+semantic over Class-2 metadata + on-device index over Class-1 content; permission-filtered. *(ADR-0026)*
- **Policy Engine (B7) (BETA):** structured retention/consent/sharing rules → obligations driving A6 retention + recommendations + score. *(ADR-0029)*
- **Discovery (BETA):** on-device discovery over user-selected folders/gallery via the ingestion adapters.
- **Exit gate M3:** copilot answers scoped questions with citations and cost-metering; search federates device+cloud; policies drive retention and score; insights explain WHY.

### Phase 4 — Collaboration & Compliance Completeness
*Goal: the compliance moat is first-class and the CA↔client collaboration loop is complete.*
- **Invitations end-to-end** + **CA firm console** (flagship template, READY): client management, document requests, staff, approvals, tax categories, deadlines.
- **Sharing** (purpose/expiry/audit, consent-gated, revocable).
- **Compliance Center (D3) — READY:** grievance workflows, breach assessment/notification, RoPA generation, rights portal, privacy-policy generator, WhatsApp consent capture, guardian consent, multilingual templates. *(the shipped moat, re-skinned + workspace-scoped)*
- **Reports & Evidence (C2) (core READY, engine BETA):** Privacy/DPDP/Client/Audit reports; **sealed evidence bundles** (hash+signature tied to the audit chain). *(ADR-0032)*
- **Sync (B9) hardening:** the offline×realtime×E2EE triangle proven on **real devices**; conflict surfacing for legal artifacts; remote-wipe key eviction.
- **Exit gate M4:** a CA and client collaborate end-to-end; sharing, DSAR, compliance obligations, reports, evidence, Audit Center and Security Center are complete at target maturity; E2EE ceremonies and sync are device-proven.

### Phase 5 — Monetization & Platform Completeness
*Goal: the full platform-first sitemap is present at target maturities; revenue is live.*
- **Billing & Entitlement (C1):** Razorpay subscriptions + e-mandates, **web-first checkout** (no app-store IAP), **GST invoicing** (accountant-signed config), entitlements wired to A1 via events (D10). *(ADR-0031)*
- **Entitlement mapping** (§7): plans → capability gates + AI/connector/workspace meters (D4/D13).
- **Connectors:** Google Drive (READY), Gmail (BETA); connector framework live; OneDrive/Dropbox/SharePoint/Outlook as **PREVIEW (Labs)** adapters.
- **Org templates to D2 maturity:** Lawyer/Advisor/SME (BETA), Hospital/School (PREVIEW), Enterprise/Government (EA contact); Family "coming soon" card.
- **Themes:** Terracotta (BETA, CA-vertical), Forest/Ocean/Royal Purple (PREVIEW/Labs); co-branding through the organization layer of A4.
- **Advanced AI automation (EARLY ACCESS):** policy-driven auto-actions (D8 formula), human-approval-gated.
- **E-sign (EARLY ACCESS waitlist)** seeded via the existing `surety_sign` module.
- **Exit gate M5:** every capability + template is present at its D2 maturity; a customer can pay; Labs + waitlist cards render honestly.

### Phase 6 — GA Hardening & Launch
*Goal: production-grade quality across the whole surface; launch.*
- **Platform Services completion:** Observability/SLOs (C6), Error/Resilience (C5), backup/restore/DR, completed Localization (C3; foundation existed since S0.7), and privacy-preserving Telemetry (C4, D15).
- **Security-review pipeline** completed across **every** launched capability (D0 guardrail 2); threat model; E2EE external crypto review; RLS fuzz across every tenant table.
- **Performance budgets** enforced in CI (cold-start, frame, payload, on-device model-size, bundle-size) on low-end Android tiers.
- **Accessibility audit** to WCAG 2.2 AA (AAA where feasible); realtime a11y announcements.
- **Cohort-gated design-partner waves** → public launch.
- **Exit gate M6 (GA):** all gates green; flagship journey flawless; platform-first sitemap honest; DPDP moat live.

### Post-GA (P3, ADR-tracked — not this plan's build scope)
AI Memory, Workflow Builder, Feature/Module/Settings Registries, Marketplace SDK (+ third-party sandbox security model), Desktop/Extension/Relay agent framework, Autonomous Agent framework, international (GDPR/CCPA packs, data-residency). Each realized post-launch via its own ADR, riding the extension seams built in P0–P2.

---

## 4. Migration program (A7 — first-class parallel workstream)

The Kavach→Surety migration runs **alongside** Phases 0–2, not as a phase-end event.
- **Pattern:** expand → backfill (idempotent, resumable, **verified**: row-count + checksum + shadow-read RLS-equivalence) → dual-write window → contract. Online, zero-downtime; every step reversible until contract.
- **Transform:** each `tenant` → `organization` + default `workspace`; every tenant-scoped table gains `workspace_id`; RLS migrates to the workspace predicate; audit subjects pseudonymized (enabling future crypto-shred erasure on historical data); D7 keys wrapped without plaintext-at-rest.
- **Order:** highest-value + lowest-risk tables first (consent, documents), gated by the existing migration-CI harness extended with integrity gates + the 90-check RLS fuzz suite.
- **Brand flip:** Kavach→Surety identifiers/app-metadata as a late, reversible step gated on the new shell being READY (D2).
- **This becomes the standing pattern** for all future schema changes (ADR-governed).

---

## 5. Quality, security & compliance gates (what makes platform-first honest)

### 5.1 Definition of Done per maturity state (D0)
| State | DoD (all must hold before a user reaches it) |
|---|---|
| **READY** | Feature-complete · stable · perf-budget-passing · WCAG 2.2 AA · documented · **security-reviewed** · full support · in default UI |
| **BETA** | Feature-complete · minor known gaps listed in-product · security-reviewed · supported (gaps triaged weekly) · default UI, labeled |
| **PREVIEW** | Core works · known limitations · **security-reviewed** · Labs opt-in only · best-effort support |
| **EARLY ACCESS** | Limited cohort/waitlist · security-reviewed before any access · free while in EA · direct-channel support · visible as a waitlist card, not shipped software |

**Security review is required at every maturity** (D0 guardrail 2) — it is the one gate maturity cannot waive.

### 5.2 Cross-cutting CI/quality gates (green before merge / before promotion)
- Migration-chain tests + RLS fuzz (every tenant table) + integrity gates (A7).
- Deno unit tests + contract tests for every API domain.
- Flutter analyze (`--fatal-warnings`) + widget/golden tests (theme matrix) + dashboard lint/tsc/jest/build + Playwright e2e.
- **AI eval harness** gating any AI-capability promotion (B6) — classification/reasoning regressions block promotion.
- **Performance budgets** enforced per device tier (C6).
- **Accessibility** checks (contrast, focus, live-region announcements).
- **Security-review sign-off** recorded per capability before user exposure.

### 5.3 Privacy & compliance gates
- INV-4 purpose gate enforced on every personal-data processing path (A5).
- DPDP moat (Compliance Center, D3) live at launch; Surety operates its own RoPA (we are a Data Fiduciary too).
- Telemetry obeys D15 (pseudonymous, aggregate, no content-derived events, published policy); the "every interaction tracked" line is struck.
- E2EE class model (D7) with visible "who can read this" indicators; external crypto review before GA.

### 5.4 Incremental cross-cutting feature gate

Phase 6 independently audits and closes the system; it does not postpone quality. **Every user-facing Feature must pass this matrix in its own sprint before its declared maturity is exposed:** security/privacy sign-off; loading/empty/error/offline/success plus denied/locked/upgrade/known-limitation states; keyboard/focus/screen-reader/dynamic-type/reduced-motion/touch-target checks; mobile and web performance budgets; original-workspace offline replay and conflict behavior; realtime subscription/unsubscription and stale-state behavior; locale externalization; D15 telemetry schema review; documentation/support content. A feature that has not passed is internal-only regardless of the label shown in planning.

| Concern | Per-feature acceptance requirement |
|---|---|
| Security | Server-side A1/RLS enforcement; input validation; rate/abuse limits; least-privilege service access; sensitive mutation audit; reauthentication for destructive/privileged actions |
| Privacy | Declared purpose/lawful basis; D7 class boundary; metadata minimization; no content in event/log/telemetry; erasure propagation; visible readership/processing status |
| Accessibility | WCAG 2.2 AA; semantic names/order; keyboard and screen reader; 44×44 touch target; dynamic text/zoom; reduced motion; chart/table alternative |
| Performance | Device/browser-tier latency, frame/Core Web Vitals, payload/bundle/memory; pagination/streaming/chunking where applicable; no unbounded query |
| Offline | Explicit read/write support level; stale indicator; durable queue; original workspace binding; retry/cancel; legal-artifact conflict surfaced |
| Realtime | Event→projection→surface SLO; duplicate/out-of-order idempotency; unsubscribe on switch/offboard; accessible announcement without focus theft |
| UX states | Loading, empty with next action, recoverable error, offline, success, permission denied, entitlement upgrade, governance locked, maturity limitation |
| Operations | Logs/traces/metrics without content; SLO/error budget; job progress/retry if asynchronous; runbook and support ownership |

---

## 6. Milestones & gates (summary)

| Milestone | Phase | Exit criterion (headline) |
|---|---|---|
| **M0** Foundations | 0 | Governance/security baseline, dependency foundations and thin slice green; first live table migrated; D7 spec precedes key code |
| **M1** Spine | 1 | Onboarded, RBAC-governed, themed, responsive, customizable, offline-capable multi-workspace shell |
| **M2** Complete flagship | 2 | Invite→request→scan/classify→consent→vault→report, at flagship polish |
| **M3** Intelligence | 3 | Copilot (cited, metered), federated search, policy-driven retention, WHY-explained insights |
| **M4** Compliance & collab | 4 | Compliance Center READY; CA↔client collaboration; sync device-proven |
| **M5** Monetization & completeness | 5 | Full platform-first sitemap at target maturities; billing live |
| **M6** GA | 6 | All quality/security/a11y/perf gates green; public launch |

*(No calendar dates are asserted — the founder/PM sets dates against team capacity. The plan fixes sequence, dependencies, and exit criteria, not durations.)*

---

## 7. Entitlement & pricing implementation mapping (PRICING × D4/D13 → Capability Engine)

Pricing is enforced through the **Capability Resolution Engine (A1)** via **entitlement projections** (never synchronous Billing — frozen clarification). Metering is **AI-analyses + connectors + workspaces**, never documents (D13, which supersedes PRICING.md's document/storage gating per precedence). Launch plans per D4/D13:

| Plan | Gates (illustrative, via A1 entitlements) |
|---|---|
| **Free** | Unlimited documents (fair-use storage) · 25 AI analyses/mo · 1 connector · 1 personal workspace · 1 device · community support |
| **Surety Plus / Pro** | Higher AI allowance · more connectors/workspaces · advanced features (timeline, versions, reports, semantic search) |
| **Solo CA ₹1,499 / CA Firm ₹2,999** *(D4, provisional; supersedes PRICING.md's ₹299/₹2,999 contradiction)* | Client management, staff seats, approvals/audit (Firm), API (Firm) · professional ≥ Pro rule · invited clients **free** inside the org workspace |
| **Enterprise (EA / contact)** | SSO/SCIM, private deployment, white-label — EA at launch |

**Rules wired into A1:** privacy posture never varies by tier (D8); EA features free while in EA (D0); a11y never gated; invited clients never metered inside the inviting org (D13).

---

## 8. Top risks & mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| **Live-data migration (A7)** | Very High | Expand/backfill/contract, verified backfills, RLS-equivalence fuzz, reversible steps, staged rollout; runs as its own workstream |
| **E2EE key management (D7)** | Very High | Written crypto spec + external review before GA; reuse ChaCha20-Poly1305/HKDF heritage; no home-rolled primitives; visible class indicators |
| **Sync triangle (B9)** | High | Conflict policy pre-settled (PFA §0.4); earliest tests; real-device proof in Phase 4; legal artifacts never auto-merged |
| **AI cost per DAU (B6)** | High | On-device-first (D8) → zero marginal cost common path; AI meter (D13); cache; **track AI-cost-per-DAU from day one** |
| **On-device model accuracy (Indic docs)** | High | CA-taxonomy-narrow models first; consented cloud fallback; Learning-Engine corrections |
| **Security-review capacity** (every capability, every maturity) | High | Review pipeline is a planned, staffed resource (Compliance & Trust squad), not assumed; a capability without sign-off does not ship |
| **Platform-first runway length** | Medium | Cohort-gated design-partner waves recover feedback speed; strict engines-before-surfaces + P0→P6 sequencing prevents parallel sprawl |
| **Dashboard E2EE Class-1 access on web** | Medium | Known cost; WebCrypto client decryption or Class-3 opt-in; sequenced after mobile |

---

## 9. Precedence-resolved conflicts (transparency log)

Conflicts between approved documents, resolved by the §0.2 precedence — **none required stopping to ask**:

1. **CA pricing:** PRICING.md contradicts itself (₹299 body vs ₹2,999 launch). **Resolved by FOUNDER_DECISIONS D4** (Solo CA ₹1,499 / CA Firm ₹2,999, provisional; professional ≥ Pro). *(D4 > PRICING.)*
2. **Free-tier metering:** PRICING.md meters documents (10/100 MB); **D13 meters AI/connectors/workspaces, never documents.** *(D13 > PRICING.)*
3. **Scan flow:** Part 2 depicts automatic scan→upload; **A3/A6 + scan-workflow mandate approval-gated, metadata-first vaulting.** *(PFA/FOUNDER_DECISIONS > DESIGN.)*
4. **Org model:** design docs treat Organization==Workspace; **D6/PFA fix Organization→Workspaces (auto-default).** *(FOUNDER_DECISIONS/PFA > DESIGN.)*
5. **Build order / scope:** PROJECT_UNDERSTANDING §39 was a wedge-cut phasing; **D0/D2 platform-first (all capabilities at maturity, no cuts) governs.** *(FOUNDER_DECISIONS > PROJECT_UNDERSTANDING.)*
6. **Drawer/widget/theme canon:** design-doc variants; **D11/D12/PFA §B1/B3 govern.** *(FOUNDER_DECISIONS/PFA > DESIGN.)*
7. **Telemetry:** Dashboard prompt's "every interaction tracked"; **D15 privacy-preserving policy governs** (that line struck). *(FOUNDER_DECISIONS > DESIGN.)*

No conflict was unresolvable; no assumption was substituted for a decision.

---

## 10. What this plan is not

- It is **not** a redesign — the architecture is frozen (PFA v1.1).
- It adds **no** engines and **no** features beyond the frozen specification.
- It asserts **no** calendar dates — it fixes sequence, dependencies, quality gates, and exit criteria; the PM sets dates to team capacity.
- It does **not** schedule P3 (post-GA) build work — those ride the extension seams built in P0–P2 and are ADR-tracked later.

---

---

# PART II — EXECUTION LAYERS (v1.1 additions)

*Sections §11–§20 add the execution machinery on top of the unchanged Part I plan. Nothing above this line was modified, removed, or resequenced. All content below derives from the same approved specification under the same precedence order; no calendar dates are asserted anywhere.*

---

## 11. Sprint Planning Framework

### 11.1 Execution hierarchy

```
Phase          strategic layer (0–6), bounded by an exit gate
  ↓
Milestone      the phase exit gate (M0–M6) — binary, demo-able criteria (§6)
  ↓
Sprint         fixed-scope increment inside one phase (team-chosen fixed cadence; never spans phases)
  ↓
Epic           an engine or a capability slice, spanning 1–N sprints (e.g., "Event Backbone", "Flagship CA journey")
  ↓
Feature        a user- or engine-visible unit inside an epic; carries acceptance criteria, capability ID(s),
               declared maturity target, and event-catalog entries; must pass DoR (§16) before sprint entry
  ↓
Task           single-owner unit of work, a few days maximum
  ↓
Subtask        atomic, individually reviewable step (≤ ~1 day)
```

**Framework rules.** (1) *Engines before surfaces* is enforced at sprint planning: a Feature whose dependent engines (per §17) are not at least BETA-internal cannot enter a sprint. (2) Every sprint ends with a working demo evaluated against its exit criteria — no "90% done" carryover without re-planning. (3) Every Feature is registered in the Capability Catalog (§A1) and the Event Catalog (§A2) as part of DoR, not after. (4) Sprint scope is cut by *maturity downgrade*, never by architecture compromise (D0 guardrail 4). (5) A sprint's exit criteria are a subset of its phase's milestone criteria — sprints roll up to milestones by construction.

### 11.2 Sprint decomposition by phase (objectives · exit criteria · deliverables)

**Phase 0 — Foundation Rails & Migration Spine → M0**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S0.1 Event Backbone core | The nervous system exists | Outbox write is transactional with state change; relay delivers at-least-once; replay rebuilds a test projection; DLQ traps poison events | `outbox`, `event_log`, envelope, Event Catalog v1, Consumer Topology v1, relay, DLQ (ADR-0013) |
| S0.2 Governance + production security baseline | Execution is authorized and no known P0 remains | D0–D16 approval is recorded; D16 hygiene complete; all committed credentials are rotated/purged by an authorized human, secret scanning blocks recurrence, protected APIs use shared auth/tenant resolution, permissive RLS is removed, public rate limits fail closed, inbound/provider webhooks verify signatures and marketing claims match maturity | Governance release; security remediation evidence; schema/function compatibility and legacy-module inventory; canonical registries; `CANONICAL.md`; architecture-only ADR policy |
| S0.3 Capability + Preference + RBAC core | Authorization and governance resolve fail-closed | `resolve()` composes permission, entitlement, maturity, flag and template gates; free-tier default and never-widen semantics pass; six-layer preference cascade honors locks and a11y-wins; custom roles/permission sets can be created, assigned and invalidated | A1/A4 contracts; RBAC definitions and assignments within B2 ownership; manifest API; preference store; authorization audit events |
| S0.4 Tenancy + Migration runner | The workspace model is real on live data | Orgs/workspaces/memberships/groups/roles schema live; first live table migrated with counts, checksum and shadow-read RLS equivalence; all legacy functions enter the port registry | D6 schema; RLS pattern; expand/backfill/contract runner; function-port registry; integrity gates (ADR-0018, ADR-0020) |
| S0.5 E2EE architecture + key ceremonies | Cryptographic behavior is specified before implementation | External-review-ready D7 specification covers strict/recoverable personal modes, org recovery, enrollment, rotation, escrow, lost device, membership removal, cross-workspace grants, revocation, signed URLs and class visibility; threat model approved | D7 implementation contract and test vectors; KeyBinder/ShredEngine contracts; recovery and rotation runbooks (ADR-0017) |
| S0.6 Document Lifecycle + Consent gate | The spine entity and purpose gate exist | Document commits emit events; immutable versions; key wrapping and crypto-shred pass test vectors; class boundary and metadata-minimization tests pass; purpose gate blocks unconsented processing and records lawful basis | A6 state machine, key implementation, deletion certificates; A5 PurposeGate/lifecycle core (ADR-0016, ADR-0017) |
| S0.7 Durable jobs + localization/report foundations | Later asynchronous/localized/report surfaces have real dependencies | Durable jobs support lease, retry/backoff, idempotency, scheduling, progress, cancellation, DLQ and replay; locale catalogs/cascade and template rendering work; C2 internal contract renders one permission-scoped queued report | Shared A2-backed job runtime; C3 core; C2 internal-BETA renderer/sealer contract; worker/job observability |
| S0.8 AI/model + policy/usage foundations | Scanner, score, Mission Control and onboarding have internal-BETA dependencies | B6 routes on-device OCR/classify/PII with registry/calibration and purpose-gated fallback; B7 evaluates minimum rules; D13 usage counter, free-tier defaults and C1 trial-eligibility contract work without synchronous Billing | Internal-BETA B6/B7 slices; usage/trial projection contract; model/cost contracts; AI eval baseline |
| S0.9 Ingestion skeleton + thin slice | M0 gate | Capability→event→ingestion→document→purpose evidence→erasure works; one live table is verified; one queued job recovers after failure; one projection rebuilds identically | A3 pipeline/adapter skeleton; M0 runbook; projection equivalence proof |

**Phase 1 — Platform Spine & Experience Foundation → M1**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S1.1 Identity + biometric security | One identity, secured | OTP, passkey and biometric enrollment/unlock work with secure fallback; sessions/devices, reauthentication, revoke and remote-wipe hooks pass abuse tests; events update A1 | Identity bounded context inside B2; profile seed; biometric/key-store integration |
| S1.2 Organization, workspace + RBAC administration | Multi-workspace authorization is usable | Org/default workspace auto-created; custom roles, permission sets, members, groups/departments/teams and scoped assignments are CRUD-capable; admin cannot self-promote; last-owner and offboarding safeguards pass | B2 administration APIs/UI; role editor; effective-permission inspector; template role seeds |
| S1.3 Invitations + private-vault linking | Every invited identity joins without leakage | Email/SMS/WhatsApp/QR/link/CSV invitations track lifecycle; existing/new identities link without cross-workspace disclosure; client receives or links a private personal workspace/vault; resend/cancel/expiry pass | B2 invitation flows; B5 channel adapter contract; private-vault provisioning |
| S1.4 Onboarding | Individual and CA reach first value | First-run, personal workspace, CA setup, template choice, invite acceptance, privacy/E2EE explanation, role/permission explanation, accessibility choice, trial eligibility and resume/failure paths pass E2E | Onboarding feature on both surfaces; activation events respecting D15 |
| S1.5 Design system + incremental a11y | The 2031 look is usable by everyone | Tokens generate Flutter/CSS; three READY themes pass contrast; High Contrast meets its declared AAA token target; dynamic type, reduced motion, 44×44 targets, screen-reader semantics and keyboard/focus pass component tests | Token pipeline; component/state/motion library; no-hardcoded-color check |
| S1.6 Navigation, shells + responsive web | The skeleton is navigable everywhere | Grouped drawer, top/bottom bars, contextual FAB and non-AI Cmd-K commands render capability/maturity filtered; responsive dashboard viewport/browser matrix and workspace switch under 300 ms pass | B1 mobile/dashboard shells; responsive grid; deep-link/context safeguards |
| S1.7 Widget engine + full customization | Mission Control is safely customizable | Formal widget manifest covers permissions/API/realtime/cache/refresh/theme/a11y/states; users move/resize/hide/pin/favorite, create sections/layouts, import/export/restore; keyboard alternatives and invalid-layout recovery pass; canonical first-party catalog is complete | B3 host/registry/gallery; A4 layout UX; organization locks and personal overrides |
| S1.8 Settings, Labs, Profile + Trust Center | Platform controls and trust are user-facing | Settings covers appearance, Labs, privacy/AI, security, notifications, storage, connectors, billing, members, audit, support/about; PREVIEW appears only after opt-in; Profile covers identity, role/plan, devices, API keys, export/account deletion; public Trust Center shows real processing locations, encryption, uptime, processors, retention and incident history | READY Settings/Labs/Profile; public Trust Center backed by C6/C4/security registries |
| S1.9 Sync foundations + M1 | Offline and switching are safe | Queue/cursor/conflict policies, workspace key cache, original-workspace replay and capability revalidation pass; switch clears subscriptions, caches, AI/search/widget context; M1 onboarding→switch→customize→offline-read demo passes | B9 core (ADR-0021); confused-deputy test suite; M1 demo |

**Phase 2 — Core Value Loop & Flagship Journey → M2**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S2.1 Scanner + on-device pipeline | Scan classifies locally and efficiently | Camera/gallery/file/PDF adapters perform preprocessing, deskew, language detection, OCR/classify/PII, metadata/person matching and dedup under device-tier budgets; calibrated confidence and Protect/Delete/Ignore/Move/Encrypt/Archive decisions pass | A3 adapters/stages; B6 on-device client; battery/thermal/memory tests |
| S2.2 Vault + Document page | The vault is READY-grade | Approval-gated encrypt→R2→event; folders/tags/categories/smart collections, duplicates, versions, OCR, relationships, owner/source, consent, retention, sharing/deletion/audit history and all actions pass; who-can-read/class indicators are visible | A6 mobile/web surfaces; metadata taxonomy mapping; signed-URL controls |
| S2.3 Consent Center + bulk consent | Consent is READY-grade | Request/grant/deny/details/renew/withdraw/archive, status/history, multilingual versioned notices, guardian/minor age verification, WhatsApp/web/mobile capture, webhook evidence and school-scale bulk collection pass online/offline; purpose gate covers every processing path | A5 surfaces; bulk jobs; expiry jobs; B5 notice hooks |
| S2.4 Privacy Score + Privacy Center | Privacy posture is explainable | Personal/workspace/org score, attribution, previous/trend views, methodology, risks, consent/retention/sharing/system exposure and recommendations recompute from events; detailed analytics is accessible | B8 + B7/A5/A6 Privacy Center surfaces (ADR-0030) |
| S2.5 Mission Control + Activity | The dashboard is alive | Five-widget D12 default, complete first-party gallery, Hero/My Day/Recent Activity/Quick Actions/role widget, trend drill-down, Activity Center search/filter/export and role-sensitive organization status live-update without refresh | B3/B8/B6/B7 dashboard assembly; mobile/web parity |
| S2.6 Inbox, client messaging + Notifications | Collaboration has a workflow center | Activity/Requests/Approvals/AI Alerts/Organizations/Clients/Messages tabs; secure workspace-scoped messaging, assignment/mentions/labels/search/bulk actions; in-app/push/email/SMS/WhatsApp routing, fallback, digests and prefs pass | B5 surfaces/adapters; messaging tables/API under B5 ownership |
| S2.7 Document requests + minimal reports | The complete flagship dependencies exist | CA creates purpose/due-date request; client receives and fulfills it; minimal permission-scoped Privacy/Client report generation through C2 internal-BETA path completes asynchronously and is downloadable | Request workflow; C2 internal-BETA renderer/job slice |
| S2.8 Flagship polish + M2 | Full D0 journey passes | Invite→request→scan/upload→classify→consent→vault→report passes on mobile+dashboard, online/offline/reconnect, with no dead action, WCAG/perf/security/privacy gates and Apple-grade review | Complete flagship E2E; M2 demo |

**Phase 3 — Intelligence Layer → M3**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S3.1 AI Gateway + KG completion | AI is governed | All AI calls route through gateway; purpose/scoping/meter/cache/guardrails pass; confidence is calibrated by language/class/device route; cloud artifacts are deletion-attested; KG rebuild equivalence and sensitive-edge controls pass | B6 + KG projections (ADR-0028) |
| S3.2 Copilot + Insights | AI explains WHY | Copilot (BETA) answers with citations + confidence; insight feed with Fix/Ignore/Learn-more; eval harness gates in CI | Copilot, reasoning surfaces |
| S3.3 Federated Search | Search is honest | Server metadata search (READY) + on-device content search federated with provenance labels; semantic metadata search BETA | B4 (ADR-0026) |
| S3.4 Policy + Discovery | Rules drive action | Retention/consent/encryption/sharing/deletion/storage/audit/classification policies evaluate with cited provenance/version; obligations drive A6/score/recommendations; Discovery covers selected local sources with cadence, permission, battery and pause/resume controls | B7 completion + discovery adapters (ADR-0029); M3 demo |

**Phase 4 — Collaboration & Compliance → M4**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S4.1 CA firm console | The flagship template is READY | Client management, assignments, requests, reusable approvals, staff/custom roles, tax categories, deadlines and private-vault boundaries pass | CA console; request/approval APIs and role tests |
| S4.2 Sharing + E2EE lifecycle | Data moves accountably | Incoming/outgoing/requested views; purpose/expiry/access audit/revoke; explicit cross-workspace re-encryption grants; rotation, recovery, escrow, member removal and cached-download limitations pass external-review vectors | A6 sharing/key ceremonies; A5/B2 integration |
| S4.3 Rights + complete DSAR | Rights are fulfilled end-to-end | Intake→identity verification→locate→review→package→export→delete/reject→respond→certificate passes; legal holds/exemptions explain; erasure propagates to search/KG/AI/report/connector/device projections | Rights portal/mobile workflow; A6/B7/C2 jobs and evidence |
| S4.4 Compliance Center | The moat is READY | Grievance, breach assessment/notification, RoPA, privacy-policy generation/versioning, statutory timers, WhatsApp/guardian consent and multilingual templates pass legal provenance, human-approval, RLS and evidence tests | D3 port complete; breach workflow; policy-content registry |
| S4.5 Reports & Evidence | Compliance is deliverable | Privacy/DPDP/Client/Audit reports × PDF/CSV pass; supported Excel/JSON renderers, versioning, scheduling, permission/purpose scoping and reproducibility pass; evidence bundles/certificates seal, verify and detect tampering | C2 completion (ADR-0032); report/evidence matrix |
| S4.6 Audit Center | Immutable history is READY | Timeline/query/detail/filter/export/replay administration, actor/role/device/IP/time/workspace/action/result/reason/evidence fields, tamper detection and role-scoped mobile/web views pass | Audit projector/API/UI on A2; export via C2 |
| S4.7 Security Center | Security visibility is BETA-complete | Devices/sessions/revoke/remote wipe, key/recovery/class/encryption indicators, who-can-read, security history and recommendations pass cross-workspace and offline states | B2/B9/A2/D7 Security Center surfaces |
| S4.8 Sync hardening + M4 | Devices are proven | Offline×realtime×keys matrix passes on real devices; legal conflicts surface; offboarding evicts access/keys; full event propagation reaches vault/score/activity/search/AI/reports/notifications within SLOs | B9 hardening; M4 demo |

**Phase 5 — Monetization & Platform Completeness → M5**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S5.1 Billing + Entitlements | Revenue is live and predictable | Razorpay/e-mandates/web checkout/GST; 14-day no-card Pro trial and org trial request; monthly/annual, upgrade/downgrade/proration/cancel/reactivate/refund/dunning/grace/suspension pass; D13 AI/connector/workspace meters and fair-use warnings enforce without document metering | C1 completion (ADR-0031); billing state machine and UX |
| S5.2 Connected Systems management | Sources are operable at honest maturity | Google Drive READY, Gmail BETA, OneDrive/Dropbox/SharePoint/Outlook PREVIEW; management page covers permission, credentials, vendor/DPA/residency, processing activities/data flows, health, sync history/frequency, items/errors/logs, reconnect/remove and recovery; Labs gating passes | A3 adapters + mobile/web management, vendor/processing registries |
| S5.3 Templates + Themes to D2 maturity | The canonical platform matrix is complete | Every canonical §20.7.1 descriptor passes roles, permissions, terminology, nav, widgets, workflows, reports, onboarding, theme and known-limitations contract; all seven themes pass their maturity-specific a11y/visual matrix; co-branding passes contrast | Canonical template/theme rollout |
| S5.4 EA surfaces | Ambition is visible, honestly | Advanced-automation EA (policy-gated, human-approval); e-sign waitlist card; desktop/extension/relay waitlist cards | EA program; **M5 demo** |

**Phase 6 — GA Hardening & Launch → M6**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S6.1 Observability + capacity | Budgets are enforced | SLOs/tracing/crash reporting live; mobile and web budgets, event/job lag, search, hydration, RLS and projected load profiles pass; AI-cost-per-DAU observable | C6 completion |
| S6.2 Resilience + disaster recovery | Failure and loss are survivable | AI/R2/realtime/connector/job degradation drills pass; Postgres/R2/event-log/key-boundary backup policy meets approved RPO/RTO; full restore and every rebuildable projection equivalence drill pass | C5; backup/restore/DR runbooks and evidence |
| S6.3 Localization + Telemetry completion | Global-ready, privacy-clean | All strings externalized from inception remain complete; locale/RTL cascade passes; D15 schema proves no content, pseudonym rotation, retention/opt-out and published policy | C3 completion, C4 |
| S6.4 Security + privacy completion | Non-waivable gate | Per-capability reviews signed before exposure; external E2EE review and pen test remediated; RLS/privilege/offboarding/class-boundary/metadata-leakage/rate-limit/secret/signed-URL/upload-malware/webhook-SSRF/signature/idempotency/MFA/supply-chain tests green; India hosting/cross-border legal determination recorded; Surety-incident tabletop complete | Security/privacy program close-out; SBOM/dependency/secret scan evidence |
| S6.5 Independent a11y + launch | GA | Independent WCAG 2.2 AA audit passes both clients; High Contrast token system meets AAA target; screen-reader/keyboard/zoom/reduced-motion/real-device matrices pass; release and rollback waves execute; M6=GA | Launch |

---

## 12. Repository Mapping (canonical structure)

One modular-monolith repository (D1 strangler; current root `PrivacyKavach/`, brand-flip rename late per §4). Canonical layout:

```
<repo root>/
├── packages/
│   ├── contracts/                 # OpenAPI specs, Event Catalog, error envelope, generated clients (source of truth)
│   ├── design-tokens/             # tokens.json + codegen → Flutter themes & CSS variables
│   └── platform/<engine>/         # per-engine spec, schemas, ADR links, capability & event registrations
├── supabase/
│   ├── migrations/                # owned per-table by engines (§14); expand/backfill/contract discipline
│   ├── functions/_platform/<engine>/   # shared backend engine modules (Deno)
│   └── functions/<domain>/        # API endpoints composed from _platform modules
├── kavach_app/                    # Flutter (→ apps/mobile at brand flip)
│   └── lib/platform/<engine>/ + lib/features/<capability>/ (feature-first, consumes platform modules)
├── kavach-dashboard/              # Next.js (→ apps/web at brand flip)
│   └── src/platform/<engine>/ + src/features/<capability>/
└── docs/ (frozen specs, ADRs)
```

**Rule:** an engine's *contract* lives once in `packages/platform/<engine>/`; each surface *implements* against it. No surface defines platform behavior locally.

**Feature placement rule:** user-facing capabilities live under each client's `features/<capability>/` and compose the existing engines below. The required V1 feature modules are: `onboarding`, `profile`, `settings-labs`, `privacy-center`, `audit-center`, `security-center`, `activity-center`, `client-messaging`, `rights-dsar`, `connected-systems`, `billing`, and each canonical template console. None is a new engine. Shared durable-job contracts live under `packages/platform/events/jobs/` and execute through the Event Backbone; RBAC definitions/assignments live under B2 and are resolved by A1.

| Engine | Contract home (`packages/platform/…`) | Backend (`supabase/functions/_platform/…`) | Flutter (`kavach_app/lib/platform/…`) | Dashboard (`kavach-dashboard/src/platform/…`) | DB ownership (tables) | API ownership | Test ownership |
|---|---|---|---|---|---|---|---|
| A1 Capability | `capability/` | `capability/` | `capability/` (manifest cache, optimistic gate) | `capability/` | `capability_catalog`, `capability_maturity`, `feature_flags` | `/capabilities/*` + `requireCapability` middleware | Foundation squad — resolver unit + manifest contract tests |
| A2 Event Backbone | `events/` | `events/` (outbox helper, relay, dispatcher) | `events/` (client event queue via B9) | `events/` (realtime bridge) | `outbox`, `event_log`, `dead_letter`, `consumer_cursors` | internal `publish/subscribe/replay` | Foundation — outbox atomicity, replay, DLQ tests |
| A3 Ingestion | `ingestion/` | `ingestion/` (cloud stages, connector sync) | `ingestion/` (on-device stages + adapters) | `ingestion/` (web upload adapter) | `ingestion_items`, `connectors`, `dedup_index` | `/ingest/*`, `/connectors/*` | Intelligence — pipeline stage + adapter contract tests |
| A4 Preference | `preferences/` | `preferences/` | `preferences/` | `preferences/` | `preferences`, `brand_bundles` | `/preferences/*` | Foundation — cascade + lock + import/export tests |
| A5 Consent | `consent/` | `consent/` (PurposeGate, lifecycle) | `consent/` (collection UIs) | `consent/` (org consent mgmt) | `consents`, `consent_notices`, `processing_log` | `/consents/*` + internal `PurposeGate.check` | Compliance & Trust — gate + lifecycle + evidence tests |
| A6 Document | `documents/` | `documents/` (state machine, keys, shred) | `documents/` (local encrypt/queue, vault UI) | `documents/` (document page, WebCrypto path) | `documents`, `document_versions`, `document_keys`, `deletion_requests`, `deletion_certificates` | `/documents/*`, `/subjects/{id}/erase` | Foundation — state machine, erasure-verification, R2 tests |
| A7 Migration | `migration/` | migration runner + `supabase/migrations/` | — | — | (transforms all) | internal runner CLI | Migration — integrity gates, shadow-read, RLS-equivalence |
| B1 Navigation | `navigation/` | — (client-resolved) | `navigation/` (drawer/bottom-nav/palette) | `navigation/` (sidebar/Cmd-K) | (prefs via A4) | — | Experience squads — nav resolution + palette tests |
| B2 Org Lifecycle | `organization/` (incl. `identity/`, `rbac/`) | `organization/`, `identity/`, `rbac/` | `organization/` (onboarding, switcher, invites, profile, role admin) | `organization/` (onboarding, org/RBAC admin, SCIM-EA) | `identities`, `devices`, `sessions`, `organizations`, `workspaces`, `memberships`, `groups`, `roles`, `permission_definitions`, `role_permissions`, `membership_role_assignments`, `invitations`, `template_descriptors` | `/organizations/*`, `/workspaces/*`, `/roles/*`, `/permissions/*`, `/members/*`, `/invitations/*`, `/me/*` | Identity & Tenancy — auth/biometric, dynamic RBAC, isolation, offboarding, onboarding/templates |
| B3 Widget | `widgets/` | `widgets/` (hydration batcher) | `widgets/` (host, error boundaries) | `widgets/` (host) | `widget_registry` (+layout via A4) | `/dashboard/hydrate` | Experience — lifecycle, isolation, batching tests |
| B4 Search | `search/` | `search/` (metadata index, query) | `search/` (device index, federator) | `search/` (server search UI) | `search_index` | `/search` | Intelligence — relevance + permission-filter tests |
| B5 Notification | `notifications/` (incl. `messaging/`) | `notifications/` (router, adapters, digests, secure messaging) | `notifications/` (inbox, messaging, push) | `notifications/` (inbox, messaging, prefs UI) | `notifications`, `notification_preferences`, `delivery_log`, `message_threads`, `messages`, `message_receipts`, `assignments` | `/notifications*`, `/notification-preferences`, `/message-threads/*`, `/messages/*` | Data & Sync — routing/dedup/digest, message isolation/retention/offline tests |
| B6 AI Gateway | `ai/` (incl. `knowledge-graph/`) | `ai/` (gateway, KG projectors, evals) | `ai/` (on-device models, copilot UI) | `ai/` (copilot UI) | `knowledge_nodes/edges`, `ai_usage`, `model_registry`, `ai_cache` | `/copilot/query` + internal `AIGateway.invoke` | Intelligence — eval harness, scoped-retrieval security tests |
| B7 Policy | `policy/` | `policy/` | `policy/` (recommendation surfaces) | `policy/` (authoring UI) | `policies`, `policy_evaluations`, `obligations` | `/policies/*` | Intelligence — rule/conflict/lifecycle tests |
| B8 Privacy Score | `score/` | `score/` (signals, computer) | `score/` (hero/widgets) | `score/` | `score_snapshots` | `/score*` | Data & Sync — signal + attribution tests |
| B9 Sync | `sync/` | `sync/` (push/pull, reconciler) | `sync/` (queue, cursor, key-cache) | `sync/` (light client) | client stores + server version columns | `/sync/push`, `/sync/pull` | Data & Sync — conflict-matrix + device tests |
| C1 Billing | `billing/` | `billing/` (provider abstraction, webhooks) | `billing/` (plan status) | `billing/` (checkout, invoices) | `subscriptions`, `entitlements`, `usage_counters`, `invoices`, `payment_events`, `mandates` | `/billing/*` + provider webhooks | Platform Services — webhook idempotency + entitlement tests |
| C2 Reports & Evidence | `reports/` | `reports/` (templates, renderers, sealing) | `reports/` (viewer) | `reports/` (generation UI) | `reports`, `evidence_bundles` | `/reports/*`, `/evidence/*` | Compliance & Trust — sealing verification + reproducibility |
| C3 Localization | `i18n/` | `i18n/` (catalog service) | `i18n/` (ARB catalogs) | `i18n/` (message catalogs) | `string_catalogs` (or repo-resource) | — | Platform Services — locale cascade + RTL tests |
| C4 Telemetry | `telemetry/` | `telemetry/` (relay, schema registry) | `telemetry/` (opt-out client) | `telemetry/` | analytics store (segregated) | internal relay | Platform Services — no-content-schema gate tests |
| C5 Error/Resilience | `resilience/` | `resilience/` (error envelope, breakers) | `resilience/` (boundaries, states) | `resilience/` | — | error envelope contract | Platform Services — degradation drills |
| C6 Observability | `observability/` | `observability/` (tracing, SLOs) | `observability/` (perf beacons) | `observability/` | — | health endpoints | Platform Services — budget gates in CI |
| D1–D8 (P3) | `packages/platform/<engine>/` reserved | — | — | — | — | — | Future (ADR-gated) |

### 12.1 Feature composition mapping (mandatory V1 surfaces)

| Feature module | Engines composed | Client homes | Backend/API owner | Database owner | Sprint |
|---|---|---|---|---|---|
| Onboarding | B2 · A1 · A4 · B1 · C1(trial eligibility) | both `features/onboarding/` | B2 | B2/C1 | S1.4 |
| Profile/account lifecycle | B2 · A6 · C2 · C1 | both `features/profile/` | B2 with A6/C2 commands | B2/A6/C2 | S1.8, S4.3 |
| Settings & Labs | A4 · A1 · B1 · B3 · C3/C4 | both `features/settings-labs/` | A4 | A4 | S1.8 |
| Privacy Center | B8 · B7 · A5 · A6 · B6 | both `features/privacy-center/` | B8 aggregate query | owning engines only | S2.4 |
| Activity/Audit Center | A2 · C2 · A1 | both `features/activity-center/`, `audit-center/` | A2/C2 | event/audit projection | S2.5, S4.6 |
| Security Center | B2 · B9 · A2 · A6/D7 | both `features/security-center/` | B2 aggregate query | B2/A6 | S4.7 |
| Client messaging | B5 · B2 · A1 · A2 | both `features/messaging/` | B5 | B5 | S2.6 |
| Rights/DSAR | A6 · A5 · B7 · C2 · B2 | mobile + public/dashboard portal | A6/C2 workflow | A6/C2 | S4.3 |
| Connected Systems | A3 · A1 · A2 · B5 | both `features/connected-systems/` | A3 | A3 | S5.2 |
| Template consoles | B2 descriptor + capability-specific engines | `features/templates/<id>/` | composed APIs only | owning engines only | S4.1/S5.3 |

---

## 13. API Contract Strategy (implementation contract only — no implementations here)

**Contract rules (all engines).** OpenAPI-first in `packages/contracts/`; versioned (`/v1`); cursor pagination; one canonical error envelope (C5); every mutating endpoint wrapped by `requireCapability` (A1) and, where personal data is processed, the PurposeGate (A5); commands are state-changing and event-emitting, queries are side-effect-free; events are the only cross-engine *reaction* mechanism (INV-2); generated typed clients for Flutter/TypeScript from the specs.

| Engine | Public APIs | Internal APIs | Commands | Queries | Events (produced) |
|---|---|---|---|---|---|
| A1 Capability | `GET /capabilities/manifest` | `resolve(capabilityId, ctx)`; `requireCapability` middleware | — (derives from Billing/RBAC/flags) | manifest, verdict | `capability.denied`, `capability.upgrade_prompt_shown` |
| A2 Events | — (webhooks-out = P3/D6) | `publish`, `subscribe`, `replay(projection, cursor)` | publish (via outbox helper only) | log/cursor reads | (the catalog itself) |
| A3 Ingestion | `POST /ingest/session`, `POST /ingest/items`, `GET /ingest/recommendations`, `POST /ingest/items/{id}/decision`, `POST/GET /connectors*` | `SourceAdapter` interface; pipeline stage contracts | start session, submit items, decide, connect/sync connector | recommendations, connector status | `document.ingested`, `ingestion.duplicate_detected`, `connector.synced`, `discovery.item_found` |
| A4 Preferences | `GET/PUT /preferences/*`, `POST /preferences/import`, `GET /preferences/export`, `POST /preferences/restore` | `resolvePref(key, ctx)` | set(layer,key), import, restore, brand-update | resolved map (+source, locked) | `preference.changed`, `branding.updated` |
| A5 Consent | `POST /consents/request`, `POST /consents/{id}/decision`, `POST /consents/{id}/withdraw`, `GET /consents` | `PurposeGate.check(purpose, subject, dataClass, ctx)` | request, decide, withdraw | consent lists/status, gate verdict | `consent.*`, `processing.performed` |
| A6 Documents | `POST /documents`, `GET /documents/{id}`, `GET /documents/{id}/content` (signed URL), `POST …/versions`, `POST …/share`, `POST …/deletion-request`, `POST /subjects/{id}/erase` | state-machine transitions; `KeyBinder`; `ShredEngine` | vault, add-version, share/unshare, request-deletion, erase, legal-hold | metadata, versions, timeline | `document.*`, `retention.warning` |
| A7 Migration | — | runner CLI: plan/expand/backfill/verify/dual-write/contract/rollback | migration steps | integrity reports | `migration.step_completed`, `migration.integrity_failed` |
| B1 Navigation | — (client-side over manifest) | `NavResolver.resolve(ctx)`; `CommandRegistry.register/execute` | execute command | nav tree, palette set | `navigation.item_opened` (telemetry) |
| B2 Org/Identity | `POST /organizations`, `POST /workspaces`, `/roles*`, `/permissions*`, `/members*`, `POST /invitations`, `POST /invitations/{token}/accept`, `GET /me/workspaces`, `POST /me/active-workspace`; OTP/passkey/biometric/session/device/profile endpoints | `IdentityResolver.linkOrCreate`; `TemplateInstantiator.instantiate`; `EffectivePermissionResolver`; `OffboardingCoordinator` | create org/workspace/role, assign permission/role, invite/accept/switch, enroll biometric/device, revoke/offboard | switcher, effective permissions, members/groups/roles/templates/profile/security posture | `workspace.created`, `role.*`, `permission.*`, `member.*`, `workspace.switched`, `session.*`, `device.*` |
| B3 Widget | `POST /dashboard/hydrate` | widget manifest registration; host lifecycle hooks | install/remove/reorder (via A4 layout) | batched widget data | `widget.opened/interacted` (telemetry) |
| B4 Search | `GET /search?q=&facets=` | `DeviceIndexer` API; `Federator.merge` | (re)index — event-driven | federated results, facets, suggestions | `search.performed` (telemetry) |
| B5 Notification | `GET /notifications`, `GET/PUT /notification-preferences`, `/message-threads*`, `/messages*` | `NotificationRouter.route(event)`; channel adapter; message authorization/retention | mark/archive/mute/pin; set matrix; create thread/send/edit-with-audit/archive message; assign/mention | inbox feed, prefs, threads/messages/receipts | `notification.dispatched/delivered/failed`, `message.sent/read/archived` |
| B6 AI Gateway | `POST /copilot/query` | `AIGateway.invoke(task, ctx)`; `ContextAssembler`; KG query views | (none public beyond copilot) | copilot answers (cited), KG traversals, insights | `ai.generated`, `ai.cost_metered` (+`processing.performed` via A5) |
| B7 Policy | `GET/POST /policies`, `GET /policies/evaluations` | `RuleEvaluator.evaluate(doc/ctx)`; exemption lookup for A5 | create/update/retire policy, legal-hold | policies, evaluations, obligations | `policy.evaluated/violated`, `retention.warning` |
| B8 Score | `GET /score`, `GET /score/trend` | signal interface `signal(workspaceState) → (subscore, reason)` | — (event-driven recompute) | score + attribution + trend | `score.recomputed` |
| B9 Sync | `POST /sync/push`, `GET /sync/pull` | `Reconciler.resolve(entityClass, local, server)`; key-cache API | push mutations | pull deltas | (forwards queued domain events into outbox) |
| C1 Billing | `GET /plans`, `POST /billing/checkout`, `GET /billing/invoices`, provider webhooks | entitlement projector (`plan.changed` → A1) | subscribe/change/cancel, record usage | plan status, invoices, usage | `plan.changed`, `invoice.issued`, `payment.failed` |
| C2 Reports | `POST /reports/generate`, `GET /reports/{id}`, `GET /evidence/{id}` | template registry; renderer interface; sealer | generate, schedule, seal | report status/downloads, evidence verification | `report.generated`, `evidence.sealed` |
| C3–C6 | — (cross-cutting) | catalog/relay/breaker/tracing interfaces | — | — | telemetry lane events (C4) |

**API completeness gate:** every V1 feature in §12.1 must have reviewed OpenAPI (or explicitly internal typed contract), generated Dart/TypeScript clients, canonical errors, cursor pagination where applicable, A1 enforcement on mutations and reads, A5 purpose enforcement where personal data is processed, event registrations, and contract tests before its sprint exits. No traceability row alone counts as implementation.

---

## 14. Database Evolution Roadmap

**Schema ownership.** Every table has exactly one owning engine (the §12 "DB ownership" column is canonical). No engine writes another engine's tables — cross-engine effects travel as events (INV-2). All data tables carry `workspace_id` (INV-3) except explicitly org-level tables (`organizations`, `subscriptions`, `brand_bundles`, `identities`).

**Migration sequence** (each = one or more expand/backfill/contract cycles under the A7 runner; numbered by dependency order, mapped to phases):

| # | Migration | Contents | Phase |
|---|---|---|---|
| 1 | Event substrate (expand) | `outbox`, `event_log` (monthly partitions), `dead_letter`, `consumer_cursors` | 0 |
| 2 | Tenancy + RBAC (expand) | `organizations`, `workspaces`, `memberships`, `groups`, `roles`, `permission_definitions`, `role_permissions`, `membership_role_assignments`, `invitations`, `template_descriptors`; nullable `workspace_id` on all tenant tables | 0 |
| 3 | Tenancy (backfill) | tenant → org + default workspace; `workspace_id` populated; **integrity-gated** (counts, checksums, shadow-read RLS equivalence) | 0 |
| 4 | Gating & preferences | `capability_catalog`, `capability_maturity`, `feature_flags`, `preferences`, `brand_bundles` | 0 |
| 5 | Document/keys/consent | `documents` evolution, `document_versions`, `document_keys`, `deletion_*`; `consents`, `consent_notices`, `processing_log`; per-subject pseudonym keys | 0 |
| 6 | Audit pseudonymization (backfill) | historical audit subjects → pseudonymous keys (crypto-shred readiness on legacy data) | 0–1 |
| 7 | Identity & sessions | `identities`, devices, biometric enrollment metadata (never biometric secrets), sessions, verified contacts, isolation-preserving links | 1 |
| 8 | RLS switch (dual-predicate → workspace) | workspace predicates alongside tenant predicates; module-by-module read-switch behind flags | 1 |
| 9 | Experience & sync | `widget_registry`, `ingestion_items`, `connectors`, `dedup_index`, sync version columns/tombstones | 1–2 |
| 10 | Intelligence | `knowledge_nodes/edges` (workspace-scoped evolution), `search_index`, `policies`, `policy_evaluations`, `obligations`, `ai_usage`, `model_registry`, `ai_cache`, `score_snapshots` | 2–3 |
| 11 | Notifications/Messaging/Reports | `notifications`, `notification_preferences`, `delivery_log`, `message_threads`, `messages`, `message_receipts`, `assignments`, `reports`, `evidence_bundles`, durable job records | 0–4 |
| 12 | Billing | `subscriptions`, `entitlements`, `usage_counters`, `invoices`, `payment_events`, `mandates` | 5 |
| 13 | **Contract** | drop `tenant_id`, legacy RLS policies, legacy functions — only after verified dual-write bake per module | 5–6 |

**Strategy & guarantees.** Online, zero-downtime, additive-first (expand) → verified backfill → dual-write/dual-read window → contract. **Backward compatibility:** during any dual window the schema serves both old (tenant) and new (workspace) code paths; clients are N-1 compatible (an old app version keeps working through a migration window); no destructive change ships before its module's read-switch has baked. **Rollback:** every step reversible until its contract step; `migration.integrity_failed` halts the runner (never silent progress); backups precede every contract; projections (KG/search/score) are excluded from rollback complexity — they rebuild from the event log by design.

---

## 15. Testing Matrix (by phase; cumulative — each phase keeps all prior gates)

| Phase | New test classes introduced | Gate (blocks the milestone) |
|---|---|---|
| 0 | Governance/catalog validation; resolver/cascade/RBAC/outbox/state-machine units; migration and RLS-equivalence fuzz; D7 vectors and class-boundary/metadata-leakage tests; durable-job failure recovery; locale contracts; B6 calibration baseline; erasure and projection-rebuild equivalence | M0: catalogs consistent, dependency foundations internal-BETA, thin slice and first-table migration verified |
| 1 | Engine integration/contracts/generated clients; custom-role/effective-permission/privilege abuse/offboarding; biometric/session/device; onboarding and invitation/private-vault E2E; theme/state/a11y/responsive matrices; full widget customization; Settings/Labs/Profile; workspace-switch confused-deputy and offline queue tests | M1: platform spine, onboarding and experience foundation green |
| 2 | **Complete flagship E2E** (invite→request→scan→classify→consent→vault→report; Playwright + Flutter); scanner accuracy/calibration/battery/thermal; Vault action matrix; Consent lifecycle; Privacy Center methodology/trends; dashboard/widget/activity; Inbox/messaging/channel matrix; per-feature §5.4 gates; realtime propagation | M2: complete flagship and all READY core surfaces green |
| 3 | **AI eval harness in CI** (classification/reasoning/copilot regression gates); scoped-retrieval security tests (copilot cannot exceed §A1); search relevance + permission-filter tests; policy conflict-resolution tests | M3: eval harness green; no scoped-retrieval escape |
| 4 | E2EE share/recovery/rotation matrix; complete DSAR/erasure propagation; compliance legal-state E2E; Reports/Evidence matrix; Audit tamper/export; Security Center; real-device offline×realtime×keys; offboarding and remote wipe | M4: compliance, evidence, audit, security and device matrices green |
| 5 | Full billing lifecycle/trial/dunning/fair-use matrix; connector management and adapter contracts; all canonical descriptor/seed-pack contracts; seven-theme maturity matrix; EA truthfulness/security/support tests | M5: entitlement, connector, template and maturity matrices green |
| 6 | Independent mobile/web performance and WCAG audits; capacity/load profiles; degradation and Surety-incident drills; Postgres/R2/event/key-boundary restore and RPO/RTO proof; all projection rebuilds; pen test/external crypto remediation; migration/function-port/brand rollback | M6/GA: every gate green, security/privacy sign-off and recovery evidence complete |

---

## 16. Definition of Ready (DoR)

A Feature may enter a sprint **only** when all of the following hold (DoR complements the Definition of Done per maturity, §5.1):

1. **Architecture exists** — the owning engine section in the frozen PFA covers it; no architectural invention required (else: stop, raise an ADR).
2. **Dependencies satisfied** — every engine in its §17 row is implemented to at least internal-BETA, or an approved stub with a contract exists.
3. **API contract approved** — endpoints/commands/queries/events specified in `packages/contracts` and reviewed (§13 rules).
4. **UX approved** — screens/states specified against the design system (Part 1 DNA + Part 2/Dashboard docs); all five states designed (loading/empty/error/offline/success).
5. **Acceptance criteria written** — testable, including the event-catalog entries it must emit and the capability ID(s) it registers.
6. **Security & privacy reviewed (pre-build)** — threat sketch done; data classes (D7) identified; purpose(s) declared for any personal-data processing (INV-4); telemetry events pass the D15 no-content rule.
7. **Testing strategy defined** — which §15 classes cover it; eval-set additions named if AI-touching.
8. **Maturity target declared** — READY/BETA/PREVIEW/EA per D2, with its §5.1 DoD understood.
9. **Entitlement mapping declared** — which plans gate it (§7), or "ungated"; never gates privacy posture or a11y (D8/D11 rules).
10. **Localization ready** — all user-facing strings externalized from the first commit (C3 discipline).
11. **Implementation mapping complete** — owning squad, sprint, platform engines, repository modules on both applicable clients/backend, OpenAPI/internal contract, database owner/tables and event consumers are linked; a traceability-only row is insufficient.
12. **Cross-cutting acceptance attached** — the applicable §5.4 security, privacy, accessibility, performance, offline, realtime, UX-state and operational cases are executable and have owners.
13. **No dead path** — every visible CTA, command, `View All`, notification deep link and maturity card has a working destination or an explicitly truthful waitlist/contact behavior.

---

## 17. Feature → Engine Traceability Matrix

*(Used at sprint planning to enforce "engines before surfaces." Every engine named must be at least internal-BETA before the feature enters a sprint.)*

| Feature / Capability | Dependent platform engines |
|---|---|
| Onboarding | B2 · A1 · A4 · B1 · C1 trial-eligibility contract |
| Profile / Account Export / Account Closure | B2 · A6 · C2 · C1 |
| Vault | A1 · A6 · A2 · B9 · A4 (prefs) · D7 keys |
| Scanner | A3 · B6 (on-device models) · A6 · A5 (cloud-fallback gate) · A2 |
| Discovery (on-device) | A3 · A1 (maturity gate) · A2 · B6 |
| Connectors / Integrations | A3 (adapters) · A1 · A2 · B5 (sync notices) |
| Mission Control Dashboard | B3 · A1 · A2 · A4 · B8 · B9 (offline) |
| Hero + My Day | B3 · B8 · B6 (AI summary) · B7 (obligations feed) · A2 |
| Privacy Score | B8 · A2 · B7 · A5 · A6 |
| Inbox | B5 · A2 · A1 · B9 |
| Client Messaging | B5 · B2 · A1 · A2 · B9 · C3 |
| Notifications (channels) | B5 · A4 (matrix and branding) · C3 (localized) |
| Universal Search | B4 · A2 · A1 · B6 (NL/semantic) · D7 boundary |
| AI Copilot | B6 · A5 (purpose gate) · A1 (scoped retrieval) · KG · C1 meters |
| Insights / Recommendations | B6 · B7 · B8 · A2 |
| Consent Center | A5 · A2 · A1 · C3 (multilingual) · B5 (expiry notices) |
| Data Sharing | A6 (share lifecycle) · A5 · A1 · A2 |
| Deletion / DSAR / Erasure | A6 (incl. crypto-shred) · B7 (legal-hold/retention validation) · A5 · C2 (certificates) |
| Compliance Center (grievance/breach/RoPA/rights/policy-gen) | A5 · A6 · B7 · C2 · A2 · A1 |
| Reports & Evidence | C2 · A2 (audit lane) · A6 · A1 · C3 |
| Organizations & Workspaces | B2 · A1 · A4 (template defaults) · A2 |
| Client Invitations | B2 (identity linking) · A1 · B5 (channels) · A2 |
| Workspace Switcher | B2 · A1 (manifest swap) · A4 (theme swap) · B9 (channel resub) |
| CA Firm Console | B2 · A6 · A5 · C2 · B7 · B3 (role widgets) |
| Settings & Customization | A4 · A1 (locked enforcement) · B1 · B3 |
| Themes / Branding / Co-brand | A4 · design-token pipeline · A1 (plan tier) |
| Privacy Center | B8 · B7 · A5 · B6 · A6 |
| Security Center | D7 surfaces · B2 (devices/sessions) · B9 (key-cache) · A2 (audit) |
| Audit Center / Activity Center | A2 · A1 · C2 (exports) · B9 |
| Billing & Plans | C1 · A1 (projections) · A2 |
| Command Palette | B1 (registry) · A1 · B6 (AI commands) |
| Rights Portal (public) | A5 · A6 · C2 · dashboard SSR surface |
| Connected Systems Management | A3 · A1 · A2 · B5 · C3 |
| E-sign *(V1.5)* | A6 (evidence version) · A5 · external ESP · C2 |
| Family *(V2)* | B2 (template) · D7 shared keys · A5 (guardian) |
| Emergency Access *(V2)* | D7 escrow · B2 · A2 (audit) |
| Desktop Agent / Extension / Relay *(post-GA, D7-framework)* | A3 adapters · A1 · security ADRs |
| Marketplace *(Future)* | D3–D6 registries/SDK · A1 sandbox model |

---

## 18. Engineering Ownership Matrix

*(Roles, not names — the founder assigns people. "Reviewer" = mandatory cross-squad review; Compliance & Trust additionally reviews **every** engine's security-relevant changes, per D0 guardrail 2.)*

| Engine | Owning squad | Primary maintainer (role) | Reviewer (cross-squad) | Testing responsibility | Documentation responsibility |
|---|---|---|---|---|---|
| A1 Capability | Foundation | Foundation lead | Identity & Tenancy | Foundation (unit/contract/security) | Foundation (ADR-0012 + contract docs) |
| A2 Event Backbone | Foundation | Foundation platform eng | Data & Sync | Foundation (atomicity/replay/DLQ) | Foundation (Event Catalog is a living doc) |
| A3 Ingestion | Intelligence | Intelligence pipeline eng | Foundation | Intelligence (stages/adapters/accuracy) | Intelligence (adapter authoring guide) |
| A4 Preference | Foundation | Foundation eng | Experience-Mobile | Foundation (cascade/lock) | Foundation (preference-key registry) |
| A5 Consent | Compliance & Trust | Compliance lead | Foundation | Compliance (gate/lifecycle/evidence) | Compliance (purpose catalog) |
| A6 Document | Foundation | Foundation senior eng | Compliance & Trust | Foundation (state/erasure/keys) | Foundation (lifecycle + erasure spec) |
| A7 Migration | Migration | Migration lead | Foundation + Compliance | Migration (integrity/RLS-equivalence) | Migration (runbook per step) |
| B1 Navigation | Experience (both) | Mobile UX eng | Experience-Dashboard | Experience (nav/palette) | Experience (command registry docs) |
| B2 Org Lifecycle | Identity & Tenancy | Identity lead | Foundation | Identity (linking/isolation/templates) | Identity (template descriptor schema) |
| B3 Widget | Experience | Dashboard eng | Experience-Mobile | Experience (lifecycle/isolation) | Experience (widget manifest guide) |
| B4 Search | Intelligence | Search eng | Foundation (RLS) | Intelligence (relevance/permission) | Intelligence (federation spec) |
| B5 Notification | Data & Sync | Notifications eng | Compliance (content-min) | Data & Sync (routing/digest) | Data & Sync (category catalog) |
| B6 AI Gateway | Intelligence | AI lead | Compliance & Trust | Intelligence (evals/scoped retrieval) | Intelligence (model registry + eval docs) |
| B7 Policy | Intelligence | Policy eng | Compliance & Trust | Intelligence (rules/conflicts) | Compliance co-owns policy templates |
| B8 Score | Data & Sync | Score eng | Intelligence | Data & Sync (signals/attribution) | Data & Sync (signal registry) |
| B9 Sync | Data & Sync | Sync lead | Foundation | Data & Sync (conflict matrix/devices) | Data & Sync (reconnection spec) |
| C1 Billing | Platform Services | Billing eng | Foundation (A1 seam) | Platform Services (webhooks/entitlements) | Platform Services (+accountant-signed GST config) |
| C2 Reports | Compliance & Trust | Reports eng | Platform Services | Compliance (sealing/reproducibility) | Compliance (template catalog) |
| C3 i18n | Platform Services | i18n eng | Experience | Platform Services (locale/RTL) | Platform Services (language playbook) |
| C4 Telemetry | Platform Services | Telemetry eng | Compliance & Trust (D15) | Platform Services (schema gate) | Platform Services (published policy page) |
| C5 Resilience | Platform Services | Resilience eng | All squads (contracts) | Platform Services (drills) | Platform Services (degradation matrix) |
| C6 Observability | Platform Services | SRE-role eng | Foundation | Platform Services (budgets/SLOs) | Platform Services (SLO catalog) |
| D1–D8 (P3) | assigned at ADR time | — | — | — | ADR authors |

---

## 19. Release Strategy

```
Internal Engineering → Alpha → Design Partners → Private Beta → Public Beta → General Availability
```

| Stage | Audience | Entry (promotion) criteria | Notes |
|---|---|---|---|
| **Internal Engineering** | Squads, CI environments | M0 reached; continuous from then on | Trunk-based; feature flags (A1) gate everything unfinished |
| **Alpha** | Whole company as daily-driver users | M2: flagship loop works end-to-end; migration verified on staging copy of live data | "Surety is our own daily driver" starts here — the team lives in it |
| **Design Partners** | Cohort CA firms (D0 §9 waves), NDA, real data with explicit consent | M4: compliance moat READY; sync device-proven; security review current for every exposed capability; support channel staffed | Feedback loop that platform-first traded away is recovered here |
| **Private Beta** | Invited waves beyond partners | M5: billing live (sandbox or live); entitlements enforced; all capabilities/templates at D2 maturity; error budgets defined | Waitlist-driven; cohort gating is the D0 pressure valve |
| **Public Beta** | Open signup | All M6 security gates green (pen test remediated, external crypto review passed, WCAG AA audit passed); perf budgets green on low-end tier; telemetry policy published | GA-candidate build; only stability bake remains |
| **GA** | Everyone | SLO bake period met with error budgets intact; support/runbooks/docs complete; brand flip done; rollback drill executed | M6. Post-GA changes ride ADRs + flags |

**Cross-stage rules.** Promotion is one-way per build (rollback = flag-off or cohort halt, never silent downgrade of a shipped capability); every stage widens the audience only — never the untested surface; maturity labels (READY/BETA/PREVIEW/EA) are orthogonal to stages and visible at every stage; a security regression at any stage freezes promotion until remediated (D0 guardrail 2).

---

## 20. Requirement-Coverage Validation (final check)

Every significant requirement from the approved specification, traced to its implementation path. **Result: nothing lacks a path.** Deferred items are explicitly marked.

### 20.1 Founder Decisions (D0–D16) — all covered
| Decision | Implementation path |
|---|---|
| D0 platform-first + guardrails | §0.3, §5.1 maturity DoD, §11 rules, §19 stages |
| D1 evolve/strangler | §4 migration program, §12 repo (one monolith), §14 |
| D2 launch maturity map (capabilities + templates + exclusions) | Phases 2–5, §11 sprints S5.3/S5.4, EA waitlist cards |
| D3 Compliance Center READY | S4.3, §17 row, C2 |
| D4 CA pricing + rules | §7, S5.1, C1 |
| D5 platforms + token pipeline | S1.5–S1.6, §12 packages/design-tokens |
| D6 Org→Workspaces + template registry | S0.4, S1.2–S1.4, B2, §14 migrations 2–3 |
| D7 three-class E2EE + visibility | S0.5 specification, S0.6 implementation, S4.2 lifecycle, A6/B4/B6 class handling, S4.7 Security Center, S6.4 external review |
| D8 on-device-first AI, posture never tiered | S2.1, B6 routing, §16-DoR item 9 |
| D9 KG on Postgres projections | S3.1 (frozen ownership: AI Gateway) |
| D10 Razorpay web-first + GST | S5.1, C1 |
| D11 themes 3 READY +1 BETA +3 PREVIEW; a11y never gated | S1.5, S5.3 |
| D12 grouped drawer + 5-widget default | S1.6, S1.7, S2.5, B1/B3 |
| D13 meter AI/connectors/workspaces, never documents; invited clients free | §7, S5.1 meter tests (§15 P5) |
| D14 e-sign **V1.5** · Family **V2** · Emergency access **V2** | Marked deferred (§20.6); waitlist/"coming soon" surfaces in S5.4 |
| D15 privacy-preserving telemetry | C4 (S6.3), §5.4, §16 DoR item 6 |
| D16 doc hygiene / ADR governance | S0.2 governance/canonical registries; §1 architecture-only ADR policy |

### 20.2 PROJECT_UNDERSTANDING — 19 capabilities × 11 templates
All 19 capabilities have concrete paths in §20.7.2. In particular, Audit is a user-facing READY center in S4.6 rather than only an event lane; Security Center is S4.7; Settings/Labs/Profile is S1.8; Privacy Center is S2.4; custom RBAC is S0.3/S1.2; and the first-party gallery/customization is S1.7. The canonical 11-entry template matrix is §20.7.1 and every selectable descriptor reaches its D2 maturity through S5.3.

### 20.3 Mobile design (Part 1/2/3 + scan workflow)
Design DNA/tokens/themes → S1.5/S5.3; navigation/drawer/FAB/responsive shell → S1.6; onboarding → S1.4; widgets/customization → S1.7; Profile/Settings/Labs → S1.8; Scanner → S2.1; Vault/document → S2.2; Consent → S2.3; Privacy Center → S2.4; Mission Control/Activity → S2.5; Inbox/messaging → S2.6; sharing/E2EE → S4.2; deletion/DSAR/account closure → S4.3; reports/evidence → S2.7/S4.5; Copilot → S3.2; Connected Systems → S5.2. All surface states and accessibility/offline/realtime behavior are enforced by §5.4, §15 and §16.

### 20.4 Dashboard design (Master Prompt + Workspace Architecture)
Mission Control/analytics/activity → S2.4–S2.5; role dashboards → S4.1/S5.3 template contracts; widget engine/customization/gallery → S1.7; workspace switcher/responsive shell → S1.6/S1.9; member/custom-role management → S1.2 (SCIM remains Enterprise-EA); command palette → S1.6 with AI commands activated after B6 completion; global search → S3.3; realtime matrix → A2+B9/§5.4; screen-level governed AI → B6 clients/S3.2; **third-party Marketplace** → §20.6; indiscriminate interaction tracking is superseded by D15.

### 20.5 PRICING (entitlements/billing/gating only)
Plans/trial/annual → S5.1 + §7; feature gating → A1 entitlement projections; AI/connector/workspace meters → D13 enforcement tests; storage as generous fair-use → A6/§7; add-ons & AI credits → V1.5 (C1 extension point); CA/vertical plans beyond launch set → with their template promotions.

### 20.6 Post-V1 Roadmap (planned beyond V1 — scheduled, not removed)

These capabilities are **intentionally scheduled for future releases**, not dropped. The **frozen platform architecture already supports every one of them** — each rides an extension seam that exists from day one (source adapters, registries, event consumers, the key hierarchy, policy jurisdiction attributes, the preference/branding cascade). What is deferred is **implementation effort**, never architectural capability. Each entry states its **rationale** and marks the two axes explicitly:

- **Architecture ✓ Already Supported** — the frozen engines and seams accommodate it with no redesign.
- **Implementation ✗ Planned Later** — the build work is scheduled for the named release.

#### V1.5

| Capability | Architecture | Implementation | Rationale (why later) | Vehicle / seam |
|---|---|---|---|---|
| **E-sign** (signature-request workflow via licensed ESP) | ✓ Already Supported — a signed document is an evidence version on the Document Lifecycle (A6) + an evidence bundle (C2); the `surety_sign` module is the seed | ✗ Planned Later — V1.5 | Legally-valid e-sign requires integrating a *licensed* ESP (Aadhaar eSign/DSC chain), KYC ceremonies, and audit-grade signing flows — too heavy to reach a shippable bar inside the V1 window without robbing the flagship journey. Shipping it shallow would breach the "never feel unfinished" bar at a legally-sensitive point. | EA waitlist card at launch (S5.4); D14; ESP diligence starts during V1 so V1.5 is an integration, not a scramble |
| **Billing add-ons & AI credits** | ✓ Already Supported — the entitlement/meter model (A1 + C1 + D13 counters) already prices AI analyses; add-ons are additional entitlement rows | ✗ Planned Later — V1.5 | Core plans must be validated first (D4 provisional pricing pending CA interviews); add-ons layer cleanly onto a proven meter without new architecture. | C1 extension point (§7) |

#### V2

| Capability | Architecture | Implementation | Rationale (why later) | Vehicle / seam |
|---|---|---|---|---|
| **Family template** (shared vault, parental controls) | ✓ Already Supported — a family is a workspace Template Descriptor (B2) + a shared-key policy on the D7 hierarchy + guardian consent (A5, already shipped) | ✗ Planned Later — V2 | Shared-vault cryptography (shared workspace keys, member key-rotation on family changes) and children's-data obligations (DPDP verifiable parental consent, sensitive UX for a teen's vault) demand deliberate design that must follow proof of the D7 key model in org workspaces. Rushing it is a privacy landmine. | "Coming soon" template card at launch; D14; ships after D7 escrow/rotation is device-proven |
| **Emergency access** (break-glass to an E2EE vault) | ✓ Already Supported — builds on the D7 *recoverable* escrow shares + audit lane (A2) | ✗ Planned Later — V2 | Break-glass to encrypted data is the recovery/escrow problem *plus* dead-man-switch semantics *plus* severe abuse potential (domestic-abuse scenarios need delay timers, notifications, revocation). Maturity labels cannot excuse a safety-critical gap — a PREVIEW break-glass is a weapon. Invisible until its safety design review completes. | D14; built on D7 escrow once battle-tested |

#### Platform Evolution (Post-GA)

| Capability | Architecture | Implementation | Rationale (why later) | Vehicle / seam |
|---|---|---|---|---|
| **Desktop agent · Browser extension · On-prem relay** | ✓ Already Supported — each is a **Source Adapter** on the Unified Ingestion Pipeline (A3); the pipeline accepts them with zero change | ✗ Planned Later — Post-GA (P3) | Each is a *separate platform program* (native packaging, auto-update, AV/EDR reputation for "silent" agents, extension-store review, tunnel protocol + auth) with its own mandatory security review — none can reach even a PREVIEW bar inside the launch window without robbing the flagship journey. | EA waitlist cards; §D7 agent framework + per-vehicle security ADRs |
| **Third-party Marketplace + SDK** (widgets/connectors/modules) | ✓ Already Supported — every V1 extension seam is marketplace-shaped (Widget Manifest B3, Source Adapter A3, Command Registry B1, Feature/Module/Settings Registries §D3–D5) | ✗ Planned Later — Post-GA (P3) | Third-party *code execution* requires a sandbox + review + permission-governance model that must not be shortcut in a privacy product (a widget is a data-exfiltration vector). First-party gallery ships at launch; third-party follows the security model. | §D3–D6 registries + SDK; sandbox security ADR mandatory first |
| **Autonomous agents** (Discovery/Compliance/Consent/Retention/Audit/Policy/Security agents) | ✓ Already Supported — agents are Event Backbone consumers (A2) + AI Gateway clients (B6) + Command executors (B1); the seam exists from V1 | ✗ Planned Later — Post-GA (P3) | Autonomy over privacy decisions requires a mandatory approval-matrix + kill-switch enforced in the event bus (human approval for high-impact actions, D8/PU §15) — governance that must be designed before any agent acts. | §D8; approval-matrix + kill-switch ADR |
| **AI Memory / Learning Engine · Workflow Builder** | ✓ Already Supported — AI Memory plugs in behind the AI Gateway (B6) as a consented context source; Workflow Builder composes existing events (A2) + commands (B1) | ✗ Planned Later — Post-GA (P3) | These generalize existing seams (RAG source; event→command automation) and add most value once real usage data and correction streams exist post-launch. | §D1/§D2 over existing seams |
| **Full white-label + custom domains** | ✓ Already Supported — branding is the org-default layer of the A4 Preference cascade; co-branding ships in V1 | ✗ Planned Later — Post-GA | Co-branding (org logo/accent, "Secured by Surety") ships in V1; full white-label (custom domain, no Surety mention) adds domain routing + template overrides + email-domain setup that belong with the Enterprise segment (EA at launch). | A4 org layer (V1 co-brand) → Enterprise white-label |
| **International** (GDPR/CCPA packs, data-residency) · **Government air-gapped** | ✓ Already Supported — jurisdiction is a Policy attribute (B7); locales are a C3 concern; residency binds to `workspace`/region | ✗ Planned Later — Phase-3 market | V1 is India-first (DPDP); international is an explicit market phase. The architecture is jurisdiction- and locale-parameterized so new countries are policy packs + locales + a region binding, not a redesign; air-gapped/government is per-deal infra engineering. | B7 jurisdiction attribute + C3 locales + workspace-region seam |
| **DB / NAS / S3-class connectors** | ✓ Already Supported — additional **Source Adapters** on A3 | ✗ Planned Later — Post-GA | V1 ships Google Drive (READY) + Gmail (BETA) + PREVIEW cloud connectors; deeper enterprise sources follow the same adapter interface — "add connector #N" is a new adapter, never new plumbing. | A3 adapter slots |

**The architectural point (why this list is safe):** not one item on this roadmap requires touching a frozen engine. Every future capability was *architected for* on day one — the seams (adapters, registries, event consumers, the D7 key hierarchy, the policy/locale parameters, the preference/branding cascade) are built into V1. This is the payoff of platform-first: the roadmap is a schedule of *implementation*, never a queue of *redesign*.

**Validation verdict:** every requirement in the approved specification is either scheduled in Phases 0–6 with an owning squad, sprint, and test gate — or scheduled in the Post-V1 Roadmap above with its release, rationale, and existing architectural seam named. No requirement is silently dropped; no implementation path is missing; no future capability needs a redesign.

---

## 20.7 Production-freeze completeness matrices

### 20.7.1 Canonical Organization Template Matrix

The D2 launch canon contains **11 launch entries**: ten selectable/contact templates plus the non-selectable Family roadmap entry. Lower-precedence synonyms are normalized rather than silently dropped: SME includes MSME/Startup; Hospital includes Clinic; School includes College/University; Enterprise covers NGO/Trust, Real Estate and Insurance through **Custom Organization** configuration until a dedicated descriptor is promoted. These configurations receive template fixtures and role packs in V1; they are not separate engines or codebases.

| # | Canonical entry | V1 maturity/selectability | Required V1 descriptor contract |
|---:|---|---|---|
| 1 | Individual | READY/selectable | personal vault, privacy/security/settings, personal role, default five widgets, onboarding |
| 2 | Chartered Accountant | READY/selectable | owner/admin/staff/assistant/client roles, assignments, requests/approvals, tax deadlines, client reports, flagship onboarding |
| 3 | Lawyer | BETA/selectable | cases/clients/evidence/contracts/deadlines; e-sign is clearly labeled EA waitlist per D14 |
| 4 | Financial Advisor | BETA/selectable | clients/KYC/investment/tax/insurance/reminders and scoped advisor roles |
| 5 | SME | BETA/selectable | SME/MSME/Startup terminology packs; employees/HR/finance/vendors/policies/compliance |
| 6 | Hospital | PREVIEW/Labs | Hospital/Clinic terminology; patient/doctor/nurse/reception/billing/lab roles; medical consent/retention; sector-content limitations shown |
| 7 | School | PREVIEW/Labs | School/College/University terminology; admin/teacher/parent/student roles; certificates/consent; sector-content limitations shown |
| 8 | Enterprise | EARLY ACCESS/contact | departments/teams/DPO/security/compliance roles; policies/incidents/heatmap; SSO/SCIM/private deployment honestly unavailable until cohort implementation |
| 9 | Government | EARLY ACCESS/contact | security-review and procurement intake; air-gapped/private deployment remains explicit post-GA external-dependency work |
| 10 | Custom Organization | BETA/selectable | configurable terminology, roles, permissions, widgets, navigation, reports and workflows; V1 seed packs for NGO/Trust, Real Estate and Insurance |
| 11 | Family | Coming-soon/not selectable | demand card only; no hollow shared-vault software; V2 per D14 after shared-key/child-safety work |

Every selectable descriptor must declare: capability/maturity map, roles/permissions/scopes, terminology, onboarding, nav, default widgets/layout, quick actions, workflows, reports, policy defaults, theme/branding, localization and known limitations. Contract tests instantiate all 11 entries, and functional tests exercise every selectable seed pack. Family/contact-only entries test truthful non-access behavior.

### 20.7.2 V1 capability implementation and acceptance matrix

| Capability | Maturity | User-facing completion | Sprint | Core acceptance proof |
|---|---|---|---|---|
| Dashboard/Mission Control | READY | mobile+web dashboard, detailed analytics, activity, full first-party gallery/customization | S1.7, S2.4–S2.5 | five-widget default, role/template layouts, realtime/offline/a11y/perf |
| Vault | READY | vault/document/folder/tag/collection/action surfaces | S2.2 | encryption/class/readership, complete action/timeline matrix |
| Scanner | READY | camera/gallery/file/PDF and decision workflow | S2.1 | local-first accuracy/calibration, device energy/thermal budgets |
| Discovery | BETA | permissioned selected-source discovery/status | S3.4 | cadence, pause/resume, minimization, battery, limitations shown |
| Privacy Center | READY | score/risks/recommendations/methodology/trends | S2.4 | explainable recompute and detailed analytics |
| Security Center | BETA | devices/sessions/keys/classes/recovery/history | S4.7 | revoke/wipe/cross-workspace/security-state matrix |
| Consent Center | READY | lifecycle/history/notices/guardian/channels | S2.3 | purpose gate and evidence on every processing path |
| Compliance Center | READY | grievance/breach/RoPA/rights/policy generation | S4.4 | legal provenance, timers, RLS, multilingual evidence |
| Reports | READY | Privacy/DPDP/Client/Audit reports | S2.7, S4.5 | PDF/CSV matrix, permission/purpose/reproducibility |
| Copilot | BETA | cited scoped chat and safe actions | S3.2 | eval/calibration/cost/security/abstention |
| Organizations/Workspaces/RBAC | READY | org/workspace/member/group/role/permission/switching admin | S0.3–S1.3 | dynamic RBAC, custom roles, offboarding, isolation |
| Integrations | mixed D2 | connected-system widget and management page | S5.2 | adapter contract, health/permission/sync/recovery/Labs |
| Policies | BETA | rule authoring/evaluation/obligations | S3.4 | all policy families, provenance/version/conflict tests |
| Audit | READY | Activity/Audit Center, detail/filter/export/replay admin | S2.5, S4.6 | append-only/tamper/permission/export tests |
| Evidence | BETA | bundles/certificates/verification UX | S4.5 | seal/reproduce/tamper/large-job tests |
| Notifications/Inbox/Messaging | READY | workflow inbox, secure messages, all launch channels | S2.6 | isolation, routing/fallback/digest/offline/read-state |
| Search | metadata READY/semantic BETA | federated entity/content search | S3.3 | class boundary, permission, erasure, provenance/relevance |
| Settings/Labs/Profile | READY | complete settings/profile/account lifecycle | S1.8, S4.3 | locks/a11y override/Labs/export/delete-account |
| First-party Widget Gallery | READY | complete install/customize gallery | S1.7 | catalog completeness, permissions, states, keyboard customization |

**Supporting V1 product workflows:** Onboarding (S1.4), document requests/approvals (S2.7/S4.1), client messaging (S2.6), sharing (S4.2), DSAR/account export/closure (S4.3), billing/trial (S5.1), and connected-system management (S5.2) are mandatory product paths even though they compose the capability list rather than add engines.

### 20.7.3 Acceptance matrices that block maturity promotion

**E2EE matrix:** strict/recoverable personal mode; org recovery/escrow; device enroll/remove/loss; rotation resume; membership offboarding; share grant/revoke/re-encryption; signed URL; crypto-shred; class-1/2/3 boundary; temporary cloud artifact deletion attestation; who-can-read UI; search/KG/cache/device erasure propagation.

**RBAC/security matrix:** custom-role CRUD; every permission family; organization/workspace/entity scope; API/RLS/nav/widget/search/AI enforcement; no self-promotion; last-owner protection; reauthentication; session/manifest/offline invalidation; invitation abuse/rate limits; service-role least privilege; immutable privilege audit.

**Reports/evidence matrix:** Privacy/DPDP/Client/Audit × PDF/CSV mandatory; Excel/JSON renderer compatibility; online/queued/scheduled; permission/purpose/locale/version; retry/idempotency/cancel; reproducibility; seal/certificate/verification/tamper; large dataset and erasure behavior.

**Billing matrix:** free/Plus/Pro/Solo CA/CA Firm/Enterprise-contact catalog; 14-day no-card Pro trial and org-request trial; monthly/annual; subscribe/change/prorate/downgrade/cancel/reactivate/refund; e-mandate/webhook replay/dunning/grace/suspend; GST; invited-client/EA-free; 25-analysis reset/configuration; connector/workspace/device limits; fair-use warning/abuse; documents never hard-metered.

**Operational matrix:** job lease/retry/backoff/idempotency/schedule/progress/cancel/DLQ/replay; backup encryption/cadence/retention; Postgres PITR and R2/event/key-boundary restore; approved RPO/RTO; projection rebuild equivalence; dependency degradation; incident tabletop; migration/function-port/brand-flip rollback.

**Surface-state matrix:** every feature supplies the §5.4 states on mobile and web as applicable; every CTA/`View All`/swipe/menu/command is route-tested; list destinations support required search/filter/sort/export/select/bulk actions; realtime updates announce accessibly and never steal focus.

### 20.7.4 Dependency-correctness proof

The corrected order is binding: governance/catalogs → A2 → A1/A4/RBAC → tenancy/migration → D7 specification → A6/A5 → jobs/C3 → B6/B7 internal foundations → A3 thin slice → identity/org/onboarding/experience/B9 → Scanner/Vault/Consent/Score/Dashboard/B5 → intelligence completion → collaboration/C2/Audit/Security → C1/connectors/templates → independent GA closure. Earlier surfaces may consume only a versioned internal-BETA contract delivered by a named prior sprint; placeholders and dead actions do not satisfy a dependency.

### 20.7.5 Audit recommendation disposition

All valid recommendations that completed, clarified, sequenced, tested or exposed a missing path for an approved capability were incorporated in §§5.4, 11–17 and 20.7. The following were not pulled into V1 software because an explicit higher-precedence decision or major external/new-domain dependency governs them: licensed e-sign execution (V1.5; waitlist in V1), selectable Family/shared vault and Emergency Access (V2), third-party Marketplace/SDK, Workflow Builder, generalized AI Memory, Autonomous Agents, full white-label platform, international GDPR/CCPA packs, government air-gapped deployment, desktop/browser/relay programs and deep DB/NAS/S3 connectors. Retired architecture reviews contributed no requirements. No other validated implementation finding was excluded.

### 20.7.6 Freeze checklist

- Founder approval and governance state: **PASS**.
- Canonical capability and 11-entry template matrices: **PASS**.
- Engine-before-surface sprint ordering: **PASS**, subject to the explicit internal-BETA contract rule.
- READY/BETA user-facing paths: **PASS**.
- Complete invite→request→scan→classify→consent→vault→report flagship at M2: **PASS**.
- Repository/API/database/sprint/engine ownership for every V1 feature: **PASS** through §§12–14 and §20.7.2.
- Incremental security/privacy/a11y/performance/offline/realtime/observability: **PASS** through §5.4 and per-sprint exits.
- Durable jobs, backup/restore/DR and operational acceptance: **PASS** through S0.7, S6.2 and §20.7.3.
- Explicit reason for every post-V1 exclusion: **PASS** through §20.6 and §20.7.5.

**Production-freeze verdict:** the approved specification has a complete, testable and dependency-correct implementation path without changing the frozen architecture. §21 is the only section that changes during execution, except a formally approved founder-governance amendment or an implementation-revealed architectural ADR that requires a versioned plan amendment.

---

---

# §21 — Execution Ledger

*A running record of implemented sprints. Appended as each sprint completes its Definition of Done. This is the only section that changes during implementation; the plan above is frozen.*

| Sprint | Status | Completed deliverables | Verification | Notes |
|---|---|---|---|---|
| **S0.1 Event Backbone core** | ✅ Complete | Migration `20260816000000_platform_s0_1_event_backbone.sql` (`platform` schema: outbox, month-partitioned event_log, dead_letter, consumer_cursors/failures, event_types catalog; `emit_event`/`relay_outbox`/`read_events`/`advance_cursor`/`reset_cursor`/`consume` + app-tier helper RPCs; RLS service_role-only; guarded pg_cron relay). Contract package `packages/platform/events/` (envelope, catalog v1, topology v1). Backend helpers `supabase/functions/_platform/events/` (emit, runConsumer). `ADR-0013`. CI wired (SQL test step + deno glob). | SQL suite `platform_event_backbone.sql` — **9/9** (atomicity ✓, relay at-least-once ✓, idempotency ✓, consumer+cursor ✓, replay rebuild ✓, DLQ isolation ✓) standalone **and** on the full migration chain; deno contract suite **10/10**; full deno suite **61/61**; full migration chain applies clean; tenant-isolation fuzz still 90/90. | Phase 0 / M0. Exit criteria met. DoD met. Next: **S0.2 Governance + production security baseline**. |
| **S0.2 Governance + production security baseline** | ✅ Engineering complete · 🟡 Deployment pending Founder/DevOps/QA | Governance/canonical registries and inventories complete; secret-scan controls active; credential literals removed; protected auth converged. Closed non-allowlisted anonymous RLS/direct writes; added safe newsletter intake and hardened website scanner; fixed remote-wipe tenant audit integrity and Copilot/remediation identity propagation; persisted and bound Razorpay orders with provider-state/idempotency checks; added inbound webhook event idempotency/replay ledger; remediated prohibited public claims and added claim inventory. | Changed Edge Functions pass `deno check`; complete Deno suite **77/77**; public claim scan green; disposable Supabase Postgres full migration replay and expanded `platform_s0_2_security_baseline.sql` pass. | Engineering may proceed to **S0.3**. Credential rotation, provider-secret configuration, and real WhatsApp/Razorpay sandbox validation continue as parallel deployment gates and must close before production exposure of affected integrations. Full workspace port registry/live contract migration remains S0.4. |
| **S0.3 Capability + Preference + RBAC core** | ✅ Complete | A1/A4 contract core; five-gate fail-closed resolver; explicit free-tier never-widen defaults; six-layer persisted preference cascade with locks and accessibility-wins; custom permission sets/roles, links and assignments; revision invalidation; transactional mutation RPC with S0.1 outbox events; authenticated manifest and preference APIs; authorization audit records; recent AAL2 required for sensitive administration. | Manifest/mutation/preference APIs pass `deno check`; focused S0.3 contracts **9/9**; disposable full migration replay plus persistence/mutation/RLS/outbox/cross-tenant test passes; full Deno suite **86/86**; editor diagnostics clean. | Exit criteria and DoD met. S0.2 deployment validation continues independently. Next engineering sprint: **S0.4 Tenancy + Migration runner**. |
| **S0.4 Tenancy + Migration runner** | ✅ Complete | D6 organizations/workspaces/memberships/groups/canonical roles schema with deterministic tenant→organization/default-workspace/profile→membership backfill; additive dual-write and scope-validation bridges; canonical workspace resolver/RLS predicate; S0.3 APIs ported explicitly without widening legacy auth; `consent_artifacts` first-table workspace migration; A7 ordered fail-stop runner/checkpoints/events; mechanical **68/68** Edge Function port registry. | Focused S0.4 contracts **4/4** and dependent S0.3 **9/9**; changed functions pass `deno check`; full Deno **90/90**; full disposable migration chain, S0.1 **9/9**, tenant fuzz **90/90**, S0.2/S0.3/S0.4 SQL contracts and migration down/up round-trip pass; dashboard lint/typecheck/Jest **4/4**/build pass; Flutter analyzer and **53/53** tests pass. | Exit criteria and DoD met. Migration remains additive: legacy tenant columns/functions stay until their verified port and bake windows. No implementation blocker recorded. Next engineering sprint: **S0.5 E2EE architecture + key ceremonies**. |
| **S0.5 E2EE architecture + key ceremonies** | ✅ Complete | **ADR-0019** — the externally-reviewable three-class E2EE spec (D7) required by the M0 gate. Migration `20260822000000_platform_s0_5_key_ceremonies.sql`: key hierarchy (device→workspace→subject→document), `workspace_privacy_policy` (Class-3 opt-in + recovery mode), escrow shares, and 9 ceremonies (`enroll_device_key`, `create_workspace_key`, `grant_workspace_key_access`, `revoke_device_key`, `rotate_workspace_key`, `register_subject_key`, `register_document_key`, **`shred_subject_key`**, `set_workspace_privacy_policy`), all emitting through the S0.1 outbox. Contract package `packages/platform/crypto/` (data classes, key hierarchy, ceremony contracts, approved primitive suite). Event catalog +10 key events (DB↔`catalog.ts` lockstep 54=54). **Security fix:** revoked the default `PUBLIC` EXECUTE on all `platform.*` functions — granting members the schema `USAGE` they need would otherwise have exposed `platform.emit_event`, permitting **event forgery**. | SQL suite `platform_s0_5_key_ceremonies.sql` — **18/18**: SK-1 (no plaintext key material, schema-guarded), SK-2 (server never mints access), SK-3 (revoke destroys copies + demands rotation), strict-forbids/recoverable-requires escrow, Class-3 opt-in gate, RLS isolation, escrow unreadable by members (hard denial), **event-forgery blocked**, **crypto-shred with cascade**, **A4: the immutable audit survives erasure**, shred irreversible. Full regression: all 5 platform SQL suites + tenant fuzz (90/90) + rights gate pass on the full chain; **deno 100/100**; migration down/up round-trip clean. | Phase 0 / M0. Exit criteria and DoD met. The M0 crypto-spec gate is satisfied (ADR-0019 §10 lists the open items for the external reviewer; **escrow-key KMS/HSM custody remains a pre-GA requirement**). Next: **S0.6 Document Lifecycle + Consent gate** (A6/A5), which consumes this key substrate. |
| **S0.6 Document Lifecycle + Consent gate** | ✅ Complete | **ADR-0016** (purpose gate) + **ADR-0017** (document lifecycle + crypto-shred erasure). Migration `20260823000000_platform_s0_6_consent_purpose_gate.sql`: purpose catalog, append-only `consents` (trigger-enforced terminal states), recorded `lawful_basis_records` (a non-consent basis must be *recorded*, never asserted), append-only `processing_log` evidence, **`platform.purpose_gate`** (fails closed) and **`public.enforce_purpose`** (the INV-4 enforcement point: raises on deny, writes evidence + emits `processing.performed` on allow, `processing.denied` on refusal). Migration `20260823000001_platform_s0_6_document_lifecycle.sql`: the frozen 13-state document machine, **immutable-after-commit `document_versions`** (trigger-enforced), purpose-gated shares linked to their evidence, legal hold, deletion requests, **sealed deletion/erasure certificates**, and **`public.erase_subject`** (crypto-shreds the S0.5 subject key, cascading to all document keys). Vaulting requires an active S0.5 subject key — content that cannot be shredded is not allowed in. Contract packages `packages/platform/consent/` + `packages/platform/documents/`. Event catalog +5 (DB↔`catalog.ts` lockstep 59=59). | SQL suite `platform_s0_6_document_consent.sql` — **19/19**: gate fails closed on unknown purpose; deny with no basis; **INV-4 refuses vaulting AND sharing without a lawful basis**; consent grant→allow; recorded contract basis honoured; a purpose refuses a basis it forbids; versions immutable; withdrawal denies immediately; terminal consents cannot be resurrected; **legal hold overrides deletion and erasure**; deletion crypto-shreds + seals a certificate; **end-to-end right-to-erasure**; **the immutable audit chain SURVIVES erasure**; evidence is append-only. Full regression on the full chain: **8/8 SQL suites** (incl. tenant fuzz 90/90) and **deno 110/110**. | Phase 0 / M0. Exit criteria and DoD met. The spine entity and the purpose gate exist; erasure⟷immutable-audit is structurally resolved. Legacy `consent_artifacts` remains until its verified port (strangler). Next: **S0.7 Unified Ingestion skeleton + M0 thin slice**. |
| **S0.7 Durable jobs + localization/report foundations** | ✅ Complete | **ADR-0015** (durable job runtime) · **ADR-0033** (localization) · **ADR-0032** (reports & evidence). Migration `20260825000000_platform_s0_7_jobs_i18n_reports.sql`. **(a) The A2-backed job runtime** — `job_types`/`jobs`/`job_schedules`; claiming via `FOR UPDATE SKIP LOCKED` on a predicate whose second disjunct *is* the crash-recovery story (`state='leased' AND lease_expires_at < now()`), so a worker killed `-9` mid-job loses it back to the queue **without any worker code participating in its own recovery**; idempotency as a unique index `(workspace_id, type, idempotency_key)`; exponential bounded backoff → **dead** → the S0.1 DLQ + an **audit-lane** `job.dead_lettered` → `replay_dead_job`; **cooperative** cancellation (`heartbeat_job` returns false; we never kill a worker mid-write); scheduling that reduces to idempotent enqueueing; `job_queue_health` (depth · in-flight · dead · **oldest-queued age**). **(b) C3 localization core** — `locales` (7 Indian languages + a seeded-but-disabled RTL Arabic so the layout tokens are RTL-*ready*, not RTL-retrofitted), `string_catalog`, `platform.t()` with a fallback chain (a missing string degrades to the key: **visible, never blank, never fatal**), and `resolve_locale` implementing the §A4 cascade **including lock semantics** (a locked org/workspace layer beats the user's own preference). **(c) C2 internal-BETA reports** — `report_templates`/`reports`, `request_report` (capability-gated → **enqueues**, returns immediately), `render_report` (**the scope is re-derived from the REQUESTER at render time, never inherited from the privileged worker**), `seal_report` (`sha256(prev_seal ‖ sha256(content) ‖ id)`, chained per workspace), `verify_report_seal`. Contract packages `packages/platform/{jobs,i18n,reports}/`. Event catalog +12 (DB↔`catalog.ts` lockstep **71 = 71**). | `platform_s0_7_jobs_i18n_reports.sql` — **16/16**, one check per phrase of the frozen exit criteria: idempotency · lease exclusivity · **crash recovery (a dead worker's job returns to the queue and a healthy worker finishes it)** · backoff grows · DLQ + audit event + replay · progress · cooperative cancellation · queued-cancel · scheduling fires once per window · localization fallback + interpolation · **locale cascade with a locked layer overriding the user** · **the C2 contract: the same template, the same workspace, the same privileged worker — the owner sees 2 documents (`scope=workspace`), the member sees only their own 1 (`scope=requester`)** · a viewer's request is REFUSED (not silently emptied) · seal verifies / **tampered seal does not** · INV-3 on enqueue and on request_report · queue observability. Deno contract suite **10/10**. Full regression on the full chain: **11/11 SQL suites** (tenant fuzz 90/90) · **deno 125/125**. CI wired. | Exit criteria (§11.2) met in full: durable jobs support lease, retry/backoff, idempotency, scheduling, progress, cancellation, DLQ and replay ✅; locale catalogs/cascade and template rendering work ✅; the C2 internal contract renders one permission-scoped queued report ✅. **This also unblocks M0 criterion ③** (*one queued job recovers after failure*), which was impossible before this sprint. Next: **S0.8 AI/model + policy/usage foundations**. |
| **S0.8 AI/model + policy/usage foundations** | ✅ Complete | **ADR-0028** (AI Gateway) · **ADR-0029** (Policy Engine) · **ADR-0031** (entitlements/usage as event projections). Migration `20260826000000_platform_s0_8_ai_policy_usage.sql`. **(a) B6 internal-BETA** — `model_registry` (one active version per `(model_key, execution)`, enforced by a partial unique index), `model_evals`, `ai_usage`; **`route_ai_task` is ON-DEVICE FIRST (D8)** — ocr/classify/pii never leave the device and the purpose gate isn't even consulted, because nothing is leaving; **cloud must be EARNED twice** (a Class-3 opt-in *and* the INV-4 purpose gate) and is otherwise **REFUSED, never silently downgraded**; `calibrate_confidence` (per-model Platt) so a 0.9 means the same thing across models — which is what makes S0.9's 0.90 `protect` threshold a *product decision* rather than an accident of whichever model is loaded; **`promote_model` is eval-gated** (a regressing *or unevaluated* model cannot ship; a blocked attempt emits on the **audit** lane). **(b) B7 minimum rules** — `policies` (data, not code: a jurisdiction pack is rows), `obligations`, `policy_evaluations`; conflicts resolve **MOST-RESTRICTIVE** (the shorter retention wins; booleans latch on); an **unmatched document is FLAGGED, never silently compliant**; the retention machine walks `active → warn → grace → deletion_requested` and **B7 REQUESTS deletion but never performs it** — A6 does, still honouring legal hold. **(c) D13/C1 without synchronous Billing** — `entitlements_projection` written **only** by a cursored idempotent consumer of `plan.changed` (out-of-order-safe), `plan_limits`, `usage_counters`, `trial_state`; **absence of a projection row is not an error, it is the FREE TIER** (fail-closed = fail to the *smallest* entitlement); the meter fails closed and a refusal consumes nothing; **`documents` is not a meterable metric — enforced by a CHECK constraint, so a future engineer cannot casually start metering documents (D13)**; a trial **lends** pro limits without changing the plan, and eligibility is consumed once. Contract packages `packages/platform/{ai,policy,entitlements}/`. | `platform_s0_8_ai_policy_usage.sql` — **15/15**, one per phrase of the frozen exit criteria: on-device-first at zero marginal cost · cloud refused without a Class-3 opt-in · **cloud still refused without a lawful basis (INV-4 is not routable-around)** · consented cloud allowed and priced · calibration moves a calibrated score and is a no-op for identity · **a regressing model is BLOCKED and the incumbent survives** · an unevaluated model cannot ship · a better model promotes atomically · **free-tier default for an unprojected workspace** · **`plan.changed` → relay → projector → resolve, with provenance and NO Billing call** · the meter refuses the 21st of 20 and consumes nothing · **`documents` metric rejected by the database** · trial lends pro limits once · most-restrictive conflict resolution (1825 beats 2555) · an unmatched document is flagged · the retention machine ends at `deletion_requested` with the document **still vaulted**. Deno contract suite **9/9**. **A real DB↔catalog divergence was caught and closed**: S0.1's frozen §A2 catalog already forward-declares `policy.violated`/`plan.changed`/etc. on the `domain` lane, and the migration's `ON CONFLICT DO NOTHING` would have let a re-declaration silently no-op. Deferred to the frozen declaration; the open lane question is logged in `KNOWN_GAPS.md` for an ADR rather than settled by a silent edit. Lockstep now verified by **diff** (type *and* lane): **80 = 80**. Full regression: **12/12 SQL suites** (tenant fuzz 90/90) · **deno 134/134**. CI wired; `scripts/platform_{local_chain,regression}.sh` added. | Exit criteria (§11.2) met in full. Deferred to B6's own sprint, deliberately: permission-scoped retrieval (ContextAssembler), injection/hallucination guardrails, response cache — **retrieval is an ACL surface** and must not ship before its scoping is tested as rigorously as C2's report scoping was in S0.7. Next: **S0.9 part 2 — the two missing M0 proofs**. |
| **S1.1 Identity + biometric security** | ✅ Complete | **ADR-0022**. Migration `20260827000000_platform_s1_1_identity.sql` — Identity as a bounded context **inside B2** (frozen §B2: B2 owns users/roles/memberships but **never defines permissions**; A1 is fed by *events*, never called synchronously — asserted by a test that `packages/platform/identity` cannot import `packages/platform/capabilities`). **THE SECURE-FALLBACK INVARIANT, made structural:** **SF-1** an active identity always has ≥1 active factor (the DB refuses to let you remove your last one); **SF-2** a biometric is device-bound and **never standalone** — it requires a non-biometric fallback, and that fallback cannot then be removed. *SF-2 is the one people get wrong: a biometric is not a credential, it is a gate in front of the device key store, and a biometric-only account in an E2EE product means a cracked screen is a permanently unrecoverable vault.* **Contacts are stored as a PEPPERED HASH, never a value** — invitation linking needs "does this exact contact match?" and nothing more; storing the address builds an **enumeration oracle** that tells an attacker who has a Surety account. Normalised before hashing, so `+91 98765 43210` and `+919876543210` are one person. **Sessions are server-side FACTS with revocable rows** (`session_is_live` is the authority) — the difference between "sign out everywhere" *working* and *appearing to* work. **AAL2 step-up** for destructive actions, which **expires** (120s for the irreversible ones) and **fails closed on an unregistered action**. **Passkey `sign_count` clone detection** → revoke + audit. **Remote wipe DESTROYS KEYS, NOT FILES**: it destroys the wrapped workspace keys only that device could unwrap, revokes the device key and its biometric, and kills its sessions — *the phone in the thief's hand becomes a brick full of ciphertext, with or without its cooperation.* This is why S0.5 had to precede S1.1. **Profile seed:** a migrated user's already-verified phone/email become contacts + OTP factors (strangler, D1). Contract package `packages/platform/identity/`; Flutter `IdentityService` (biometric → key store → device key; every dangerous action back through `require_reauth` on the **server**). Event catalog +12 (DB↔`catalog.ts` lockstep verified by diff on type *and* lane: **92 = 92**). | `platform_s1_1_identity.sql` — **15/15, of which NINE ARE ATTACKS:** OTP brute force (5 wrong guesses lock it; the **correct** code then fails; audit event fires) · expired OTP · **replayed OTP is dead forever** · **cloned passkey** (counter goes backwards → refused, **factor revoked**, audit event) · session revocation is immediate and precise (sign-out-everywhere keeps only the one you asked for) · **Mallory can neither revoke nor even SEE Rahul's sessions** (ownership *and* RLS) · reauth: aal1 refused, step-up allows, **the elevation expires**, an unknown action **fails closed** · **confused deputy: Mallory's own valid factor cannot elevate Rahul's session** · **remote wipe destroys the wrapped keys** (reauth-gated) and **a revoked device cannot resurrect with a new session** · and **a stale event replay cannot resurrect a REMOVED member's access** — the bug that ends a privacy company. Deno contract **10/10**; Flutter **7/7**. Full regression: **13/13 SQL suites** (tenant fuzz 90/90, M0 gate still green) · **deno 144/144**. CI wired. | Exit criteria (§11.2) met in full: OTP/passkey/biometric enrollment + unlock with secure fallback ✅ · sessions/devices/reauth/revoke/remote-wipe pass abuse tests ✅ · events update A1 ✅. **Two items logged to `KNOWN_GAPS.md` rather than quietly shipped:** the pre-existing untracked `zero_trust_security_service.dart` geo-fences via a **plaintext `http://ip-api.com` call that fails open** and treats a local boolean as the security boundary — security theater; **nothing in S1.1 builds on it and it must not ship**. And WebAuthn **attestation** is not yet verified (clone detection works; authenticator-policy enforcement belongs with the Security Center, S4.7). Next: **S1.2 Organization, workspace + RBAC administration**. |
| **CORRECTION (2026-07-12)** | ⚠️ Ledger correction | A prior entry recorded *"S0.7 Unified Ingestion + M0 thin slice — MILESTONE M0 CLOSED"*. **That entry was wrong and is retracted.** The work it describes is real and passing, but it is **S0.9** in this frozen plan (§11.2), not S0.7. The genuine **S0.7 (Durable jobs + localization/report foundations)** and **S0.8 (AI/model + policy/usage foundations)** had not been started, and two of the four M0 exit criteria (*one queued job recovers after failure*; *one projection rebuilds identically*) were unproven — the first is not even possible without S0.7's job runtime. **M0 was therefore not met and Phase 0 was not complete.** Root cause: the sprint was begun from working memory instead of re-reading §11.2. Corrective control: **every sprint now begins by re-reading its §11.2 row, and its ledger entry quotes that row's exit criteria verbatim and answers each one.** Artifacts relabelled `s0_7`→`s0_9` (migration timestamps unchanged — they key Supabase's version history and reflect authoring order, not sprint order). | — | Phase 0 reopened at **S0.7**. |
| **S0.9 Ingestion skeleton + thin slice** | ✅ Complete · 🏁 **MILESTONE M0 MET — PHASE 0 CLOSED** | **ADR-0014** (unified ingestion + source adapters) · **`MIGRATION_ARCHITECTURE.md`** (A7 runbook) · **`M0_RUNBOOK.md`** (the gate, its four proofs, and — explicitly — what it does *not* claim). Migration `20260824000000_platform_s0_9_ingestion_pipeline.sql`: **one pipeline, many source adapters** — `source_adapters` makes the **D2 maturity map data, not code** (camera/gallery/file/web_upload/gdrive READY · gmail BETA · onedrive/dropbox/sharepoint/outlook PREVIEW · desktop_agent/browser_extension/onprem_relay **EARLY_ACCESS, which cannot ingest**); **cross-source `dedup_index`** (the same PAN from camera *and* Gmail collapses to ONE document — the property that is impossible without unification); `connectors` with **wrapped** credentials; `recommend_action` (**recommends only — confidence alone never acts**, D8, and now acting on a *calibrated* confidence thanks to S0.8); the **approval gate** handing off to A6 `vault_document`, inheriting INV-4 and the S0.5 key requirement. Contract package `packages/platform/ingestion/`. | `platform_s0_9_ingestion.sql` **10/10**. **`platform_m0_thin_slice.sql` — THE M0 EXIT GATE — 11/11 steps, all four §11.2 criteria proven, each answered by an executable step rather than an assertion in prose:** ① *capability→event→ingestion→document→purpose evidence→erasure* (steps 1–8: tenancy → keys (SK-1, ciphertext only) → consent (gate denies, then allows) → ingestion (recommends, vaults nothing) → document (key-bound, version immutable) → events (the full causal chain) → **crypto-shred erasure** → **and the immutable AUDIT SURVIVES**, 9 → 12 events) · ② *one live table verified* (step 9: `public.consent_artifacts` is at checkpoint phase **`verified`** — counts, checksums and **RLS shadow-read equivalence** on real data; asserted, not taken on trust) · ③ *one queued job recovers after failure* (step 10: a worker is **killed holding the lease** — it never heartbeats, never fails, it is simply gone — the substrate returns the job to the queue by itself and a healthy worker **completes** it) · ④ *one projection rebuilds identically* (step 11: **two** ordered `plan.changed` events, projection built, then **DELETED**, cursor rewound, replayed **from the immutable log alone** → **byte-identical**. Checked adversarially: *without* the rewind the rebuild produces nothing, so it is a real replay and not an artifact). Full regression on a fresh chain: **12/12 SQL suites** (tenant fuzz 90/90) · **deno 134/134**. CI wired — the M0 gate is a **stop-ship** check. | **🏁 PHASE 0 COMPLETE. M0 MET, HONESTLY — all four criteria proven, none assumed.** The hardest requirement in the product (erasure ⟷ immutable audit) is structurally satisfied and continuously verified. `M0_RUNBOOK.md` §5 states plainly what M0 does **not** claim: it is not a security sign-off (**escrow-key KMS/HSM custody remains a pre-GA requirement**, ADR-0019 §10), not a claim about scale, and **B6's permission-scoped retrieval is deliberately absent** — retrieval is an ACL surface and does not ship before its scoping is tested as rigorously as C2's was. Next: **Phase 1 → M1**, starting with **S1.1 Identity**. |

---

*IMPLEMENTATION_MASTER_PLAN.md v2.0 — PRODUCTION FROZEN. The single authoritative engineering execution guide for Surety. Only §21 is appended during normal implementation. Founder-governance amendments remain founder decisions; architecture changes require an implementation-revealed issue and ADR. Implementation continues from Phase 0 — see the Execution Ledger (§21) for authoritative sprint status.*
