# IMPLEMENTATION_MASTER_PLAN.md

**Product:** Surety — Privacy Intelligence Operating System
**Document role:** The authoritative program plan for building Surety against the **frozen** platform architecture. It sequences the work, maps it to a team, defines the quality gates that make the platform-first launch honest, and names the milestones and risks. It does **not** redesign the architecture, add engines, or add features — the architecture is frozen (`PLATFORM_FOUNDATION_ARCHITECTURE.md` v1.1).
**Status:** 🔒 **FROZEN — SINGLE AUTHORITATIVE ENGINEERING EXECUTION GUIDE.** v1.2 finalizes §20.6 as the Post-V1 Roadmap (V1.5 / V2 / Platform Evolution, each with rationale + Architecture-Supported/Implementation-Later axes). All phases, milestones, sequencing, and engineering decisions are final. No further architecture redesign, no additional planning or review documents. Architecture changes are permitted **only** if implementation reveals a genuine architectural issue (ADR-governed). **Implementation is underway** — see the Execution Ledger (§21).
**Version:** 1.2 (frozen) · **Date:** 2026-07-11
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

**Conflict-resolution precedence (applied throughout):** 1) FOUNDER_DECISIONS → 2) PLATFORM_FOUNDATION_ARCHITECTURE → 3) PROJECT_UNDERSTANDING → 4) DESIGN → 5) PRICING. Where an unresolvable conflict were found, this plan would stop and ask; none was found (the resolved ones are logged in §9).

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
- **ADR-governed change.** Post-freeze, architecture changes only through ADRs (ADR-0012–0047 authored as engines are built), never by editing the frozen core.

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
- **Event Backbone (A2):** transactional outbox, event envelope, Event Catalog v1, Consumer Topology, at-least-once + idempotency, event log (partitioned), DLQ. *(ADR-0013)*
- **Capability Resolution (A1):** resolver, capability catalog, manifest, the frozen clarifications (event-projected membership + entitlements, free-tier default, permission-definition ownership). *(ADR-0012)*
- **Preference Resolution (A4):** cascade (platform→org→workspace→role→user→a11y), `locked` governance. *(ADR-0015)*
- **Document Lifecycle (A6):** state machine, D7 three-class key model + per-document/per-subject key wrapping, versioning, **crypto-shred erasure** (the erasure⟷audit resolution). *(ADR-0017)*
- **Consent Processing (A5) — purpose gate core:** purpose gate + lifecycle skeleton (existing consent machinery adapted). *(ADR-0016)*
- **Unified Ingestion (A3) — pipeline + adapter framework skeleton.** *(ADR-0014)*
- **Tenancy model (D6):** organizations→workspaces→memberships, RLS predicate pattern, `workspace_id` universal key. *(ADR-0020)*
- **Migration (A7):** expand/backfill/contract runner + integrity gates; **prove on the first live table** (e.g. `consent_artifacts`) with shadow-read equivalence + RLS fuzz. *(ADR-0018)*
- **Exit gate M0:** a thin slice works end-to-end on the new spine — a capability resolves (with free-tier default), an event fans out to a consumer, a document commits + emits + is erasable, one live table migrated and verified. The E2EE key spec (D7 detail: rotation, escrow, recovery) is written and externally reviewable.

### Phase 1 — Platform Spine & Experience Foundation
*Goal: a signed-in user is in a workspace, can switch workspaces, and sees a themed, navigable, customizable, offline-capable shell.*
- **Organization Lifecycle (B2):** orgs/workspaces/memberships/groups; **identity** (auth, sessions, devices), invitations (all channels) + isolation-preserving linking; **Template Descriptor** schema + registry + instantiation (terminology map, defaults into A4 layers); workspace switcher (<300 ms, no reload). *(ADR-0024, +0020)*
- **Design system:** token pipeline (`tokens.json`) → Flutter theme engine + CSS variables; **3 READY themes** (Executive Paper default, Cyber Midnight, High Contrast — D11) with WCAG-validated token values; component library per Part 1 DNA (buttons/cards/chips/sheets/inputs/states).
- **Navigation (B1):** grouped drawer (Core/Intelligence/Governance/Platform — D12), command registry, Cmd-K palette, maturity chips. *(ADR-0023)*
- **Widget Engine (B3):** manifest, lifecycle, **error isolation**, data batching, gallery (first-party), realtime subscription + ARIA live announcements. *(ADR-0025)*
- **Sync (B9) foundations:** offline queue, per-device/workspace cursor, conflict policy (§0.4), per-workspace key-cache. *(ADR-0021)*
- **Shells:** mobile app shell (bottom nav + drawer + switcher) and dashboard shell on the new model.
- **Exit gate M1:** sign-in → workspace context → switch workspace → themed, navigable shell with an empty customizable Mission Control; offline read works; invitations create linked identities.

### Phase 2 — Core Value Loop & Flagship Journey *(obsessive polish)*
*Goal: the scan→vault→consent→score loop is real and beautiful; the CA journey is the demo.*
- **Scanner + Ingestion end-to-end:** camera/gallery/file adapters → on-device OCR/classify/PII (D8 on-device-first) → dedup → recommendation → **approval-gated** vault → encrypt → R2 → events. *(Part 2 scan flow superseded by approval-gated A3/A6 per precedence.)*
- **Vault + Document page** (READY): categories, versions, timeline, OCR preview, relationships, actions.
- **Consent Center** (READY): collect/track/renew/withdraw, multilingual notices, guardian/minor, the purpose gate live across processing.
- **Privacy Score (B8)** + **Mission Control dashboard**: hero (score+greeting+AI-summary+CTA), **My Day** work queue, Recent Activity, Quick Actions, role widget — event-driven live updates. *(ADR-0030)*
- **Inbox + Notifications (B5)** (READY): workflow center + multi-channel delivery, digests, preference matrix. *(ADR-0027)*
- **Flagship CA journey** polished to the D0 guardrail-3 bar.
- **Exit gate M2:** a CA invites a client; the client scans/uploads; documents classify, consent is captured, the vault fills, the score moves live — end to end, on device, offline-capable, at flagship polish.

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
- **Exit gate M4:** a CA and client collaborate end-to-end; compliance obligations are generated, tracked, and evidenced; sync is device-proven.

### Phase 5 — Monetization & Platform Completeness
*Goal: the full platform-first sitemap is present at target maturities; revenue is live.*
- **Billing & Entitlement (C1):** Razorpay subscriptions + e-mandates, **web-first checkout** (no app-store IAP), **GST invoicing** (accountant-signed config), entitlements wired to A1 via events (D10). *(ADR-0031)*
- **Entitlement mapping** (§7): plans → capability gates + AI/connector/workspace meters (D4/D13).
- **Connectors:** Google Drive (READY), Gmail (BETA); connector framework live; OneDrive/Dropbox/SharePoint/Outlook as **PREVIEW (Labs)** adapters.
- **Org templates to D2 maturity:** Lawyer/Advisor/SME (BETA), Hospital/School (PREVIEW), Enterprise/Government (EA contact); Family "coming soon" card.
- **Themes:** Terracotta (BETA, CA-vertical), Forest/Ocean/Royal Purple (PREVIEW/Labs); co-branding (org layer, A4/A9).
- **Advanced AI automation (EARLY ACCESS):** policy-driven auto-actions (D8 formula), human-approval-gated.
- **E-sign (EARLY ACCESS waitlist)** seeded via the existing `surety_sign` module.
- **Exit gate M5:** every capability + template is present at its D2 maturity; a customer can pay; Labs + waitlist cards render honestly.

### Phase 6 — GA Hardening & Launch
*Goal: production-grade quality across the whole surface; launch.*
- **Platform Services hardening:** Observability & SLOs (C6), Error & Resilience framework + degradation contracts (C5), Localization engine (C3) with all V1 strings externalized, privacy-preserving Telemetry (C4, D15).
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

---

## 6. Milestones & gates (summary)

| Milestone | Phase | Exit criterion (headline) |
|---|---|---|
| **M0** Foundations | 0 | Spine works end-to-end on a thin slice; first live table migrated + verified; E2EE key spec written |
| **M1** Spine | 1 | Themed, navigable, customizable, offline-capable multi-workspace shell |
| **M2** Flagship loop | 2 | CA→client scan→consent→vault→score loop, at flagship polish |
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
| S0.2 Capability + Preference engines | Gating and cascade exist | `resolve()` composes all 5 dimensions with free-tier default; manifest served + invalidated by events; cascade resolves 6 layers with `locked` + a11y-wins | Capability catalog, resolver, manifest API; `preferences` store + cascade (ADR-0012, ADR-0015) |
| S0.3 Tenancy + Migration runner | The workspace model is real on live data | Orgs/workspaces/memberships schema live; first live table (consent_artifacts) migrated with shadow-read RLS-equivalence + checksum gates passing | D6 schema, RLS predicate pattern, expand/backfill/contract runner + integrity gates (ADR-0018, ADR-0020) |
| S0.4 Document Lifecycle + Consent gate | The spine entity and purpose gate exist | Document commits emit events; versioning immutable; crypto-shred erasure verified (key destroyed → content unrecoverable, audit intact); purpose gate blocks unconsented processing | Document state machine, key wrapping, shred engine; PurposeGate + consent lifecycle core (ADR-0016, ADR-0017) |
| S0.5 Ingestion skeleton + thin slice | M0 gate | The M0 thin slice runs end-to-end (capability→event→document→erasure, one migrated table); E2EE key spec written & review-ready | Pipeline skeleton + camera adapter stub; `MIGRATION_ARCHITECTURE` runbook v1; D7 key spec (ADR-0014) |

**Phase 1 — Platform Spine & Experience Foundation → M1**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S1.1 Identity | One identity, secured | Auth (OTP + passkey), sessions, device registry, remote-wipe hook; identity events flow to A1 read model | Identity bounded context inside B2 (frozen ownership) |
| S1.2 Org/Workspace/Invitations | Multi-workspace is real | Org+default workspace auto-created; invitations (email/SMS/WhatsApp/QR/link) create isolation-preserving linked identities; Template Descriptor instantiates CA + Individual | B2 core, template registry, invitation flows (ADR-0024) |
| S1.3 Design system | The 2031 look exists | `tokens.json` → Flutter + CSS codegen; 3 READY themes WCAG-validated; component library states complete | Token pipeline, Executive Paper/Cyber Midnight/High Contrast, Part-1 component set |
| S1.4 Navigation + shells | The skeleton is navigable | Grouped drawer + bottom nav + Cmd-K render capability-filtered with maturity chips on both surfaces | B1 + mobile/dashboard shells (ADR-0023) |
| S1.5 Widget engine | Mission Control scaffold | Widget contract + lifecycle + error isolation + batched hydration; layout persists via A4; gallery lists first-party manifests | B3 host + registry + gallery (ADR-0025) |
| S1.6 Sync foundations | Offline is real | Offline queue + cursor + §0.4 conflict policies enforced; workspace key-cache; capability re-validation on sync | B9 core (ADR-0021); **M1 demo** |

**Phase 2 — Core Value Loop & Flagship Journey → M2**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S2.1 Scanner + on-device pipeline | Scan classifies locally | Camera/gallery/file adapters → on-device OCR/classify/PII < 3 s mid-device; dedup stage; recommendation cards with confidence | A3 adapters + stages live |
| S2.2 Vault + Document page | The vault is READY-grade | Approval-gated vaulting; encrypt→R2→events; document page complete (preview, versions, timeline, actions) | A6 surfaces |
| S2.3 Consent Center | Consent is READY-grade | Collect/track/renew/withdraw; multilingual notices; guardian flow; purpose gate live on all processing paths | A5 surfaces (existing machinery, workspace-scoped) |
| S2.4 Score + Mission Control | The dashboard is alive | Score with attribution breakdown recomputes on events; hero + My Day + Recent Activity + Quick Actions + role widget live-update | B8 + dashboard assembly (ADR-0030) |
| S2.5 Inbox + Notifications | The workflow center works | Inbox tabs actionable; preference matrix routes categories; digests batch; branded+localized templates | B5 (ADR-0027) |
| S2.6 Flagship polish | M2 gate | The CA→client loop passes the D0 guardrail-3 polish bar in review; **M2 demo** end-to-end offline-capable | Flagship journey hardening |

**Phase 3 — Intelligence Layer → M3**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S3.1 AI Gateway + KG | AI is governed | All AI calls route through gateway (purpose-gated, permission-scoped, metered, cached); KG projected from events, rebuildable via replay | B6 + KG projections (ADR-0028) |
| S3.2 Copilot + Insights | AI explains WHY | Copilot (BETA) answers with citations + confidence; insight feed with Fix/Ignore/Learn-more; eval harness gates in CI | Copilot, reasoning surfaces |
| S3.3 Federated Search | Search is honest | Server metadata search (READY) + on-device content search federated with provenance labels; semantic metadata search BETA | B4 (ADR-0026) |
| S3.4 Policy + Discovery | Rules drive action | Policies evaluate on events/schedule; obligations drive A6 retention + score + recommendations; on-device Discovery BETA | B7 + discovery adapters (ADR-0029); **M3 demo** |

**Phase 4 — Collaboration & Compliance → M4**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S4.1 CA firm console | The flagship template is READY | Client management, document requests, staff/approvals, tax categories, deadlines on the dashboard | CA console (Experience-Dashboard) |
| S4.2 Sharing + Rights | Data moves accountably | Shares carry purpose/expiry/audit, consent-gated, revocable; rights portal intake → DSAR flows | Sharing + rights surfaces |
| S4.3 Compliance Center | The moat is READY | Grievance, breach, RoPA, privacy-policy generator, WhatsApp consent, guardian consent — workspace-scoped, re-skinned | D3 port complete |
| S4.4 Reports & Evidence | Compliance is deliverable | Core reports generate async; evidence bundles hash-sealed against the audit chain | C2 core (ADR-0032) |
| S4.5 Sync hardening | Devices are proven | Offline×realtime×keys matrix passes on real devices; legal-artifact conflicts surface explicitly; remote-wipe evicts keys | B9 hardening; **M4 demo** |

**Phase 5 — Monetization & Platform Completeness → M5**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S5.1 Billing + Entitlements | Revenue is live | Razorpay subscriptions + e-mandates; web checkout; GST invoices (accountant-signed); `plan.changed` → A1 projections; meters enforce D13 | C1 (ADR-0031) |
| S5.2 Connectors | Sources at honest maturity | Google Drive READY, Gmail BETA through the one pipeline; OneDrive/Dropbox/SharePoint/Outlook PREVIEW in Labs | A3 adapters |
| S5.3 Templates + Themes to D2 maturity | The platform sitemap is complete | Lawyer/Advisor/SME BETA; Hospital/School PREVIEW; Enterprise/Gov EA cards; Family "coming soon"; Terracotta BETA + 3 PREVIEW themes; co-branding | Template/theme rollout |
| S5.4 EA surfaces | Ambition is visible, honestly | Advanced-automation EA (policy-gated, human-approval); e-sign waitlist card; desktop/extension/relay waitlist cards | EA program; **M5 demo** |

**Phase 6 — GA Hardening & Launch → M6**

| Sprint | Objective | Exit criteria | Deliverables |
|---|---|---|---|
| S6.1 Observability + Perf | Budgets are enforced | SLOs + tracing live; perf budgets green in CI on low-end Android tier | C6 |
| S6.2 Resilience | Failure is graceful | Degradation contracts verified per dependency (AI/R2/realtime/connector down drills) | C5 |
| S6.3 i18n + Telemetry | Global-ready, privacy-clean | All strings externalized; locale cascade works; D15 telemetry live with published policy | C3, C4 |
| S6.4 Security completion | Non-waivable gate | Security review signed for every capability; external E2EE crypto review passed; pen test remediated; RLS fuzz green on all tables | Security program close-out |
| S6.5 A11y + Launch | GA | WCAG 2.2 AA audit passed; release waves executed per §19; **M6 = GA** | Launch |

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
| B2 Org Lifecycle | `organization/` (incl. `identity/`) | `organization/`, `identity/` | `organization/` (switcher, invites) | `organization/` (org admin, SCIM) | `identities`, `organizations`, `workspaces`, `memberships`, `groups`, `invitations`, `template_descriptors` | `/organizations/*`, `/workspaces/*`, `/invitations/*`, `/me/*` | Identity & Tenancy — isolation-preserving linking + template tests |
| B3 Widget | `widgets/` | `widgets/` (hydration batcher) | `widgets/` (host, error boundaries) | `widgets/` (host) | `widget_registry` (+layout via A4) | `/dashboard/hydrate` | Experience — lifecycle, isolation, batching tests |
| B4 Search | `search/` | `search/` (metadata index, query) | `search/` (device index, federator) | `search/` (server search UI) | `search_index` | `/search` | Intelligence — relevance + permission-filter tests |
| B5 Notification | `notifications/` | `notifications/` (router, adapters, digests) | `notifications/` (in-app, push) | `notifications/` (in-app, prefs UI) | `notifications`, `notification_preferences`, `delivery_log` | `/notifications*`, `/notification-preferences` | Data & Sync — routing/dedup/digest tests |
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
| B2 Org/Identity | `POST /organizations`, `POST /workspaces`, `POST /invitations`, `POST /invitations/{token}/accept`, `GET /me/workspaces`, `POST /me/active-workspace`; auth endpoints (OTP/passkey/session/device) | `IdentityResolver.linkOrCreate`; `TemplateInstantiator.instantiate` | create org/workspace, invite, accept, switch, register device, revoke session | switcher list, members, groups, templates | `workspace.created`, `member.*`, `workspace.switched`, identity events |
| B3 Widget | `POST /dashboard/hydrate` | widget manifest registration; host lifecycle hooks | install/remove/reorder (via A4 layout) | batched widget data | `widget.opened/interacted` (telemetry) |
| B4 Search | `GET /search?q=&facets=` | `DeviceIndexer` API; `Federator.merge` | (re)index — event-driven | federated results, facets, suggestions | `search.performed` (telemetry) |
| B5 Notification | `GET /notifications`, `GET/PUT /notification-preferences` | `NotificationRouter.route(event)`; channel adapter interface | mark/archive/mute/pin; set matrix | inbox feed, prefs | `notification.dispatched/delivered/failed` |
| B6 AI Gateway | `POST /copilot/query` | `AIGateway.invoke(task, ctx)`; `ContextAssembler`; KG query views | (none public beyond copilot) | copilot answers (cited), KG traversals, insights | `ai.generated`, `ai.cost_metered` (+`processing.performed` via A5) |
| B7 Policy | `GET/POST /policies`, `GET /policies/evaluations` | `RuleEvaluator.evaluate(doc/ctx)`; exemption lookup for A5 | create/update/retire policy, legal-hold | policies, evaluations, obligations | `policy.evaluated/violated`, `retention.warning` |
| B8 Score | `GET /score`, `GET /score/trend` | signal interface `signal(workspaceState) → (subscore, reason)` | — (event-driven recompute) | score + attribution + trend | `score.recomputed` |
| B9 Sync | `POST /sync/push`, `GET /sync/pull` | `Reconciler.resolve(entityClass, local, server)`; key-cache API | push mutations | pull deltas | (forwards queued domain events into outbox) |
| C1 Billing | `GET /plans`, `POST /billing/checkout`, `GET /billing/invoices`, provider webhooks | entitlement projector (`plan.changed` → A1) | subscribe/change/cancel, record usage | plan status, invoices, usage | `plan.changed`, `invoice.issued`, `payment.failed` |
| C2 Reports | `POST /reports/generate`, `GET /reports/{id}`, `GET /evidence/{id}` | template registry; renderer interface; sealer | generate, schedule, seal | report status/downloads, evidence verification | `report.generated`, `evidence.sealed` |
| C3–C6 | — (cross-cutting) | catalog/relay/breaker/tracing interfaces | — | — | telemetry lane events (C4) |

---

## 14. Database Evolution Roadmap

**Schema ownership.** Every table has exactly one owning engine (the §12 "DB ownership" column is canonical). No engine writes another engine's tables — cross-engine effects travel as events (INV-2). All data tables carry `workspace_id` (INV-3) except explicitly org-level tables (`organizations`, `subscriptions`, `brand_bundles`, `identities`).

**Migration sequence** (each = one or more expand/backfill/contract cycles under the A7 runner; numbered by dependency order, mapped to phases):

| # | Migration | Contents | Phase |
|---|---|---|---|
| 1 | Event substrate (expand) | `outbox`, `event_log` (monthly partitions), `dead_letter`, `consumer_cursors` | 0 |
| 2 | Tenancy (expand) | `organizations`, `workspaces`, `memberships`, `groups`, `invitations`, `template_descriptors`; nullable `workspace_id` on all tenant tables | 0 |
| 3 | Tenancy (backfill) | tenant → org + default workspace; `workspace_id` populated; **integrity-gated** (counts, checksums, shadow-read RLS equivalence) | 0 |
| 4 | Gating & preferences | `capability_catalog`, `capability_maturity`, `feature_flags`, `preferences`, `brand_bundles` | 0 |
| 5 | Document/keys/consent | `documents` evolution, `document_versions`, `document_keys`, `deletion_*`; `consents`, `consent_notices`, `processing_log`; per-subject pseudonym keys | 0 |
| 6 | Audit pseudonymization (backfill) | historical audit subjects → pseudonymous keys (crypto-shred readiness on legacy data) | 0–1 |
| 7 | Identity & sessions | `identities`, devices, sessions, verified contacts, isolation-preserving links | 1 |
| 8 | RLS switch (dual-predicate → workspace) | workspace predicates alongside tenant predicates; module-by-module read-switch behind flags | 1 |
| 9 | Experience & sync | `widget_registry`, `ingestion_items`, `connectors`, `dedup_index`, sync version columns/tombstones | 1–2 |
| 10 | Intelligence | `knowledge_nodes/edges` (workspace-scoped evolution), `search_index`, `policies`, `policy_evaluations`, `obligations`, `ai_usage`, `model_registry`, `ai_cache`, `score_snapshots` | 2–3 |
| 11 | Notifications/Reports | `notifications`, `notification_preferences`, `delivery_log`, `reports`, `evidence_bundles` | 2–4 |
| 12 | Billing | `subscriptions`, `entitlements`, `usage_counters`, `invoices`, `payment_events`, `mandates` | 5 |
| 13 | **Contract** | drop `tenant_id`, legacy RLS policies, legacy functions — only after verified dual-write bake per module | 5–6 |

**Strategy & guarantees.** Online, zero-downtime, additive-first (expand) → verified backfill → dual-write/dual-read window → contract. **Backward compatibility:** during any dual window the schema serves both old (tenant) and new (workspace) code paths; clients are N-1 compatible (an old app version keeps working through a migration window); no destructive change ships before its module's read-switch has baked. **Rollback:** every step reversible until its contract step; `migration.integrity_failed` halts the runner (never silent progress); backups precede every contract; projections (KG/search/score) are excluded from rollback complexity — they rebuild from the event log by design.

---

## 15. Testing Matrix (by phase; cumulative — each phase keeps all prior gates)

| Phase | New test classes introduced | Gate (blocks the milestone) |
|---|---|---|
| 0 | Engine unit tests (resolver, cascade, outbox, state machines); **migration tests** (expand/backfill/contract on CI Postgres); **RLS-equivalence fuzz** (old vs new predicates); erasure-verification test (shred → unrecoverable, audit intact); event replay tests | M0: thin slice green + first-table migration verified |
| 1 | Integration tests (engine-to-engine via events); contract tests against `packages/contracts` (backend ↔ generated clients); golden/theme tests (3 themes × component states); capability-manifest security tests (never-widen, fail-closed); invitation-isolation tests (cross-workspace linkage never leaks); offline queue tests | M1: platform spine integration suite green |
| 2 | **End-to-end tests** (flagship CA journey, Playwright + Flutter integration); on-device pipeline accuracy tests (CA taxonomy eval set); purpose-gate enforcement tests (unconsented processing blocked on every path); widget error-isolation tests; realtime fan-out tests (event → widgets < 2 s) | M2: flagship E2E green, on-device accuracy baseline met |
| 3 | **AI eval harness in CI** (classification/reasoning/copilot regression gates); scoped-retrieval security tests (copilot cannot exceed §A1); search relevance + permission-filter tests; policy conflict-resolution tests | M3: eval harness green; no scoped-retrieval escape |
| 4 | Real-device sync matrix (offline×realtime×keys, low-end Android tier); legal-artifact conflict-surfacing tests; compliance workflow E2E (grievance/breach/RoPA/rights); evidence-seal verification (tamper detection); remote-wipe key-eviction tests | M4: device matrix green; evidence verifiable |
| 5 | Billing webhook idempotency + entitlement-gate tests (free-tier default, live plan changes); connector contract tests per adapter; template instantiation tests (all 11 descriptors); meter-enforcement tests (D13: AI/connectors/workspaces — never documents) | M5: entitlement matrix green |
| 6 | **Performance budgets in CI** (cold-start/frame/payload/model-size per device tier); **WCAG 2.2 AA audit** (+ live-region announcements); degradation drills (kill AI/R2/realtime/connector — platform stays calm); load tests (event fan-out, hydration batching at scale); pen test + external crypto review remediation verification | M6/GA: every gate green, security sign-off complete |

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

---

## 17. Feature → Engine Traceability Matrix

*(Used at sprint planning to enforce "engines before surfaces." Every engine named must be at least internal-BETA before the feature enters a sprint.)*

| Feature / Capability | Dependent platform engines |
|---|---|
| Vault | A1 · A6 · A2 · B9 · A4 (prefs) · D7 keys |
| Scanner | A3 · B6 (on-device models) · A6 · A5 (cloud-fallback gate) · A2 |
| Discovery (on-device) | A3 · A1 (maturity gate) · A2 · B6 |
| Connectors / Integrations | A3 (adapters) · A1 · A2 · B5 (sync notices) |
| Mission Control Dashboard | B3 · A1 · A2 · A4 · B8 · B9 (offline) |
| Hero + My Day | B3 · B8 · B6 (AI summary) · B7 (obligations feed) · A2 |
| Privacy Score | B8 · A2 · B7 · A5 · A6 |
| Inbox | B5 · A2 · A1 · B9 |
| Notifications (channels) | B5 · A4 (matrix) · C3 (localized) · A9-branding via A4 |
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
| Onboarding | B2 · A4 (template seed) · A1 · B1 |
| Billing & Plans | C1 · A1 (projections) · A2 |
| Command Palette | B1 (registry) · A1 · B6 (AI commands) |
| Rights Portal (public) | A5 · A6 · C2 · dashboard SSR surface |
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
| D5 platforms + token pipeline | S1.3, §12 packages/design-tokens |
| D6 Org→Workspaces + template registry | S0.3, S1.2, B2, §14 migrations 2–3 |
| D7 three-class E2EE + visibility | S0.4 key spec, A6/B4/B6 class handling, Security Center, S6.4 external review |
| D8 on-device-first AI, posture never tiered | S2.1, B6 routing, §16-DoR item 9 |
| D9 KG on Postgres projections | S3.1 (frozen ownership: AI Gateway) |
| D10 Razorpay web-first + GST | S5.1, C1 |
| D11 themes 3 READY +1 BETA +3 PREVIEW; a11y never gated | S1.3, S5.3 |
| D12 grouped drawer + 5-widget default | S1.4, S1.5, B1/B3 |
| D13 meter AI/connectors/workspaces, never documents; invited clients free | §7, S5.1 meter tests (§15 P5) |
| D14 e-sign **V1.5** · Family **V2** · Emergency access **V2** | Marked deferred (§20.6); waitlist/"coming soon" surfaces in S5.4 |
| D15 privacy-preserving telemetry | C4 (S6.3), §16 DoR item 6 |
| D16 doc hygiene / ADR governance | §1 ADR-governed change; ADR index in PFA |

### 20.2 PROJECT_UNDERSTANDING — 19 capabilities × 11 templates
All 19 capabilities have phase homes (Dashboard S2.4 · Vault S2.2 · Scanner S2.1 · Discovery S3.4 · Privacy Center S2.4/S3.x · Security Center S0.4+S4.5 surfaces · Consent S2.3 · Reports S4.4 · Copilot S3.2 · Organizations/Workspaces/RBAC S1.1–S1.2 · Integrations S5.2 · Policies S3.4 · Audit S0.1 (audit lane) · Evidence S4.4 · Notifications S2.5 · Search S3.3 · Settings S1.3–S1.5 · Marketplace-widget-gallery S1.5 first-party). All 11 templates instantiate from descriptors (S1.2) and reach their D2 maturity in S5.3.

### 20.3 Mobile design (Part 1/2/3 + scan workflow)
Design DNA/tokens/themes → S1.3; navigation/drawer/FAB → S1.4; Hero/dashboard/widgets → S2.4; scan module (approval-gated, local-first — per precedence) → S2.1; vault/document page → S2.2; inbox → S2.5; consent/sharing/deletion → S2.3/S4.2; reports → S4.4; copilot → S3.2; connected systems → S5.2; profile/settings/customization → S1.3–S1.5 + A4; organizations/switching → S1.2; loading/empty/error/success states → §16 DoR item 4 + C5; offline-first → B9 (S1.6/S4.5); role-based experiences → template descriptors.

### 20.4 Dashboard design (Master Prompt + Workspace Architecture)
Mission Control structure → S2.4; role dashboards → templates + role widgets; widget engine/customization/gallery → B3+A4; workspace switcher → S1.2; member management + SCIM → B2 (SCIM at Enterprise-EA maturity); command palette → S1.4; global search → S3.3; realtime everywhere → A2+B9; AI everywhere → B6 clients; **Dashboard Marketplace (third-party)** → Future (§20.6); analytics line superseded by D15 (precedence).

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
| **Full white-label + custom domains** | ✓ Already Supported — branding is the org-default layer of the Preference cascade (A4/A9); co-branding ships in V1 | ✗ Planned Later — Post-GA | Co-branding (org logo/accent, "Secured by Surety") ships in V1; full white-label (custom domain, no Surety mention) adds domain routing + template overrides + email-domain setup that belong with the Enterprise segment (EA at launch). | A4 org layer (V1 co-brand) → Enterprise white-label |
| **International** (GDPR/CCPA packs, data-residency) · **Government air-gapped** | ✓ Already Supported — jurisdiction is a Policy attribute (B7); locales are a C3 concern; residency binds to `workspace`/region | ✗ Planned Later — Phase-3 market | V1 is India-first (DPDP); international is an explicit market phase. The architecture is jurisdiction- and locale-parameterized so new countries are policy packs + locales + a region binding, not a redesign; air-gapped/government is per-deal infra engineering. | B7 jurisdiction attribute + C3 locales + workspace-region seam |
| **DB / NAS / S3-class connectors** | ✓ Already Supported — additional **Source Adapters** on A3 | ✗ Planned Later — Post-GA | V1 ships Google Drive (READY) + Gmail (BETA) + PREVIEW cloud connectors; deeper enterprise sources follow the same adapter interface — "add connector #N" is a new adapter, never new plumbing. | A3 adapter slots |

**The architectural point (why this list is safe):** not one item on this roadmap requires touching a frozen engine. Every future capability was *architected for* on day one — the seams (adapters, registries, event consumers, the D7 key hierarchy, the policy/locale parameters, the preference/branding cascade) are built into V1. This is the payoff of platform-first: the roadmap is a schedule of *implementation*, never a queue of *redesign*.

**Validation verdict:** every requirement in the approved specification is either scheduled in Phases 0–6 with an owning squad, sprint, and test gate — or scheduled in the Post-V1 Roadmap above with its release, rationale, and existing architectural seam named. No requirement is silently dropped; no implementation path is missing; no future capability needs a redesign.

---

---

# §21 — Execution Ledger

*A running record of implemented sprints. Appended as each sprint completes its Definition of Done. This is the only section that changes during implementation; the plan above is frozen.*

| Sprint | Status | Completed deliverables | Verification | Notes |
|---|---|---|---|---|
| **S0.1 Event Backbone core** | ✅ Complete | Migration `20260816000000_platform_s0_1_event_backbone.sql` (`platform` schema: outbox, month-partitioned event_log, dead_letter, consumer_cursors/failures, event_types catalog; `emit_event`/`relay_outbox`/`read_events`/`advance_cursor`/`reset_cursor`/`consume` + app-tier helper RPCs; RLS service_role-only; guarded pg_cron relay). Contract package `packages/platform/events/` (envelope, catalog v1, topology v1). Backend helpers `supabase/functions/_platform/events/` (emit, runConsumer). `ADR-0013`. CI wired (SQL test step + deno glob). | SQL suite `platform_event_backbone.sql` — **9/9** (atomicity ✓, relay at-least-once ✓, idempotency ✓, consumer+cursor ✓, replay rebuild ✓, DLQ isolation ✓) standalone **and** on the full migration chain; deno contract suite **10/10**; full deno suite **61/61**; full migration chain applies clean; tenant-isolation fuzz still 90/90. | Phase 0 / M0. Exit criteria met. DoD met (implemented, tested, ADR + README documented, self-reviewed). Next: **S0.2 Capability + Preference engines**. |

---

*IMPLEMENTATION_MASTER_PLAN.md v1.2 — FROZEN. The single authoritative engineering execution guide for Surety. Parts I & II are final; only the §21 Execution Ledger is appended during implementation. Architecture changes only via ADR upon a genuine implementation-revealed issue. Implementation is underway from Phase 0 / Sprint S0.1.*
