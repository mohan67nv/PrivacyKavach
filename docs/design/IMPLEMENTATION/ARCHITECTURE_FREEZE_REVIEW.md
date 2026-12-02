# ARCHITECTURE_FREEZE_REVIEW.md

**Product:** Surety — Privacy Intelligence Operating System
**Reviewer lens:** Principal/Staff Engineer, final architecture review before a production engineering program (the "would this pass a Stripe/Google/Amazon/Microsoft bar-raiser?" gate).
**Reviewed as one specification:** `PROJECT_UNDERSTANDING.md` + `FOUNDER_DECISIONS.md` + `PLATFORM_FOUNDATION_ARCHITECTURE.md`.
**Mandate honored:** validate, don't expand. No new engines, no new features, no redesign, no doc rewrites. Prefer simplicity. Determine freeze-readiness.
**Date:** 2026-07-11 · **Version:** 1.0

---

## VERDICT (up front)

**B — FREEZE AFTER MINOR CHANGES.**

The architecture is **coherent, correctly layered, extensible, failure-isolated, and implementation-ready in substance.** It is not over-engineered: it is a **modular monolith** (one deployment, module boundaries), event-sourced only at the seams, with abstraction placed exactly where the 10-year evolution needs it and nowhere else. I found **no critical blockers** (no Option C) and **no engine that must be split, merged, or removed** to proceed.

I did find **five minor, essential clarifications** — all one-paragraph ownership/dependency statements to *existing* engines, none of which add engines, features, or redesign. They matter because they close genuine single-source-of-truth and dependency-cycle ambiguities that would otherwise cause avoidable rework during implementation. They are naturally captured while authoring the P0 ADRs (ADR-0012–0021). Make those five clarifications; then freeze.

The bar-raiser summary: *this is a strong, disciplined architecture. It earns the freeze once Identity and the Knowledge Graph are given explicit owners and three read-model dependencies are stated as event-projected rather than synchronous.*

---

## 1. ENGINE BOUNDARIES

Reviewed all 30 engines for excess responsibility, cohesion, hidden coupling, cycles, duplication.

**Clean, well-bounded (no action):** Capability Resolution (A1), Event Backbone (A2), Preference Resolution (A4), Consent Processing (A5), Navigation (B1), Widget (B3), Search (B4), Notification (B5), Policy (B7), Privacy Score (B8), Sync (B9), and all P2/P3 engines. Each has one reason to change.

**Large but cohesive (no split — the mandate's "only if absolutely necessary" is not met):**
- **Unified Ingestion (A3)** carries the pipeline *and* the Connector Framework. This is acceptable: connectors are *source adapters* of the same pipeline; splitting them would create a new engine for no cohesion gain. **Keep.** (Watch: keep the internal seam between "source adapters" and "the processing stages" clean so a future connector team can lift adapters out without touching the pipeline.)
- **Document Lifecycle (A6)** owns the state machine, content/metadata storage, versioning, key-binding, retention *execution*, deletion, and crypto-shredding. Large, but all cohesive around the spine entity, and it correctly *delegates* retention *rules* to Policy (B7) and classification to AI Gateway (B6). **Keep.** Do **not** split storage into its own engine — that would be premature abstraction the mandate warns against.

**The one genuine boundary finding — Identity is conflated into Organization Lifecycle (B2).** B2 currently owns two distinct bounded contexts: **Identity** (the global person, authentication, sessions, devices, invitation-to-identity linking with cross-workspace isolation) and **Organization/Tenancy** (orgs, workspaces, memberships, groups, templates, switcher). These are classically separate contexts (identity-provider vs application-tenancy). For a solo founder they may be *co-located in one module* initially — that is fine and simpler — but Identity has **no explicitly named owner**, which surfaces directly in §3 (Single Source of Truth) and §4 (the A1↔B2 dependency). **This is Minor Change #1: name Identity as a distinct owner (co-located implementation permitted).** Not a new engine — a named bounded context.

**No duplicate responsibilities found.** The definition/execution splits (Policy rules B7 vs retention execution A6; permission *definition* A1 vs role *assignment* B2) are deliberate and correct, not duplication — see §3 for the one clarification they need.

## 2. ENGINE OWNERSHIP (independent-team test)

Every engine can be owned by an independent team **once the org grows** — boundaries are clean enough. The natural eventual team map: Foundation team (A1/A2/A4/A6), Identity team + Tenancy team (the B2 split line — reinforcing Minor Change #1), Intelligence team (A3/B4/B6 + KG), Experience team (B1/B3/B5/B8), Platform-services team (B9/C1–C6).

**Solo-founder reality (the actual near-term):** all one owner, one modular-monolith codebase. The boundaries are the *future* team seams, not present deployment units. This is correct — see §10. The only ownership ambiguity today is Identity (Minor #1) and the Knowledge Graph (Minor #2).

## 3. SINGLE SOURCE OF TRUTH

Mapping every major concept to exactly one owner:

| Concept | Owner | Status |
|---|---|---|
| Workspace, Organization, Membership, Groups, Templates, Terminology, Invitations | Organization Lifecycle (B2) | ✅ |
| **Identity (person, auth, sessions, devices, invitation-linking)** | *(implicit in B2 — unnamed)* | ⚠ **Minor #1** |
| Capabilities; permission *definitions* & role→permission map | Capability Resolution (A1) | ✅ |
| Role *assignment* to users (membership) | Organization Lifecycle (B2) | ✅ (see clarification below) |
| Preferences, Branding | Preference Resolution (A4) | ✅ |
| Consent, Purpose gate | Consent Processing (A5) | ✅ |
| Policies, Retention rules | Policy (B7) | ✅ |
| Documents, Versions, Content, Retention execution, Erasure | Document Lifecycle (A6) | ✅ |
| Events, Audit lane, Event catalog | Event Backbone (A2) | ✅ |
| Navigation, Commands | Navigation (B1) | ✅ |
| Widgets, Layouts | Widget (B3) + A4 (layout values) | ✅ |
| Search index (metadata + device) | Search (B4) | ✅ |
| Notifications | Notification (B5) | ✅ |
| Privacy Score | Privacy Score (B8) | ✅ |
| Sync, Offline queue, Conflict policy, Key-cache | Sync (B9) | ✅ |
| AI routing, Context assembly, Confidence, Cost | AI Gateway (B6) | ✅ |
| **Knowledge Graph** | *(orphan projection — no named owner)* | ⚠ **Minor #2** |
| Migration | Migration (A7) | ✅ |
| Billing, Entitlements (data) | Billing (C1); *resolution* in A1 | ✅ |

**Two SSOT gaps, both real, both minor:**
- **Minor #1 — Identity** (as above).
- **Minor #2 — Knowledge Graph** has no named owner. It is written by A2 consumers and read by A3/B4/B6, but no engine owns its schema-governance, projection, and query surface. **Recommendation: the AI Gateway (B6) owns the Knowledge Graph as a read model** (its primary consumer is reasoning/copilot; "the brain" is fundamentally an AI concern), projected by A2 consumers like every projection, queryable by Search. This is a *named ownership*, not a new engine — the KG storage decision (D9, Postgres projections) already exists; only the owner is unstated.

**One SSOT clarification (Minor #5):** permission *definitions* (what permissions exist, role→permission-set) are owned by A1; role *assignment to users* is owned by B2. This is the correct definition/assignment split, but state it explicitly so no one builds a second permission catalog inside B2.

## 4. DEPENDENCY VALIDATION

Dependency graph (→ = "depends on"; **event** = mediated by the Event Backbone, not synchronous):

```
Foundation:
  A1 Capability ──reads(data)──> Identity/Membership (B2), Entitlements (C1), Preferences.locked (A4)
  A2 Event Backbone ──> (database only)
  A3 Ingestion ──> A6 (handoff), B6 (AI), B7 (policy), A5 (consent gate), A2
  A4 Preference ──> A2 ; (A1 reads A4's locked data)
  A5 Consent ──sync-query──> B7 (exemption) ; ──> A2, A6
  A6 Document ──event──> B7 (retention) ; ──> D7 keys, R2, A2, A5
  A7 Migration ──> D6/A6/D7 (one-time)
Platform:
  B1 Nav ──> A1, A4, B2
  B2 Org/Identity ──> A1 (gate its ops), A4 (seed defaults), A2, C1 (seats)
  B3 Widget ──> A1, A2, A4, (backing engines)
  B4 Search ──> A2, A3, D7, A1, B6
  B5 Notification ──> A2, A4, i18n(C3)
  B6 AI Gateway ──> A5 (gate), A1 (scope), A2, KG
  B7 Policy ──event──> A6 ; ──> A5, A2, B8
  B8 Score ──event──> (consumes many) ; ──> A2
  B9 Sync ──> A2, D7, A1, A6
```

**Layering:** Foundation → Platform → Feature → Extension is respected. The one apparent inversion — **A1 (Foundation) depends on C1 Billing (P2 Platform)** — is not a real inversion because A1 consumes *entitlement data* (via `plan.changed` events / a read model), never Billing behavior, and **A1 defaults to free-tier entitlements when Billing does not yet exist**. This correctly makes Billing additive and confirms its P2 placement. **State this explicitly (Minor #3).**

**Cycles — one apparent, already resolved by design, must be stated:**
- **A1 ↔ B2.** A1 needs membership/role facts (from B2); B2 needs A1 to gate its admin operations. Read literally, that is a cycle. **It is already broken by the event-driven design**: A1's spec consumes `membership.changed` events and holds membership as a *projected read model* — it does **not** synchronously call B2. So the true edges are `B2 —(events)→ A1's read model` and `B2 —(sync)→ A1 evaluator`, which is acyclic. **This resolution is implicit and must be made explicit (Minor #4)**, or an implementer may wire A1→B2 synchronously and reintroduce the cycle.
- **A6 ↔ B7 (retention):** not a cycle — fully event-mediated (A6 emits `document.ingested`; B7 evaluates and emits `retention.warning`; A6 consumes it). Validated clean. No change.
- **A1 ↔ A4 (locked):** not a cycle — `locked` is A4-owned *data*; A1 *reads and enforces* it. One direction (A1→A4 data). The PFA phrasing "A4 depends on A1 for lock enforcement" is imprecise; it is A1 that enforces using A4's data. Covered by Minor #4's clarification.

**No hidden dependencies found.** The purpose gate (A5→B7) as a **synchronous query** is correct (the gate must return allow/deny now) — good judgment, not everything is an event.

## 5. EVENT VALIDATION

Events are used correctly and **not** everywhere:
- **Correctly event-driven:** all cross-module *reactions* / fan-out (document.vaulted → KG/search/score/inbox), retention (A6↔B7), score/KG/search projections, capability-manifest invalidation. ✅
- **Correctly synchronous:** the consent purpose-gate query (A5→B7), capability resolution (A1, in-process over cached data), reads in general. ✅ — the architecture explicitly avoids event-sourcing reads.
- **Correctly selective event-sourcing:** history/rollback for high-value entities via the outbox log; simple `updated_at` for low-value entities (ACR B14). Not full CQRS everywhere. ✅ — this is the mature call.
- **The transactional outbox is the minimum, not over-engineering:** it is the only pattern that guarantees projection consistency; without it the KG/audit/score can silently disagree with source truth. Keep. ✅

**One simplification opportunity (optional, Minor #4-adjacent):** the Event Backbone defines **four lanes** (domain/integration/audit/analytics). The **integration lane** has no V1 consumer (outbound customer webhooks are P3, §D6). For V1, **three lanes suffice** (domain/audit/analytics); add the integration lane when webhooks-out ship. This trims one unused concept for the solo founder without architectural loss. Optional, not essential.

## 6. DATA OWNERSHIP

| Entity | Owner | Read models | Produces | Consumes | Source of truth |
|---|---|---|---|---|---|
| Document | A6 | search index (B4), KG (B6), vault views | document.* | policy.evaluated, consent.withdrawn | `documents` + `document_versions` (event-sourced history) |
| Consent | A5 | consent widget, evidence | consent.* , processing.performed | processing triggers, expiry ticks | `consents` (append-only) |
| Policy | B7 | recommendations, obligations | policy.* , retention.warning | document.* , consent.* | `policies` |
| Membership/Workspace/Org | B2 | A1 capability read model, switcher | member.* , workspace.* | plan.changed | `organizations/workspaces/memberships` |
| **Identity** | **B2 (name it — Minor #1)** | A1, sessions/devices | (identity events) | invitations | `identities` (needs named owner) |
| Preference | A4 | resolved settings, branding | preference.changed | workspace.created, plan.changed | `preferences` |
| Capability verdict | A1 | client manifest | capability.denied | plan/maturity/flag/membership changes | *derived* (no stored truth — computed) |
| Event/Audit | A2 | audit projection, all projections | (all) | (producers) | `event_log` (immutable) — **the platform's ultimate source of truth for history** |
| Privacy Score | B8 | hero, widgets | score.recomputed | many domain events | `score_snapshots` (rebuildable) |
| **Knowledge Graph** | **B6 (name it — Minor #2)** | reasoning, search, copilot | (none — projection) | document.* , consent.* , etc. | projection (rebuildable from `event_log`) |
| Notification | B5 | inbox feed | notification.* | many domain events | `notifications` |
| Billing/Entitlement | C1 | A1 entitlement read model | plan.changed | provider webhooks | `subscriptions/entitlements` |

**Ambiguity found:** only the two already flagged (Identity, KG). Everything else has exactly one unambiguous owner and a clear source of truth. Note the elegant property: **every projection (KG, search, score, audit) is rebuildable from the `event_log`** — the outbox makes data loss in derived stores a non-event.

## 7. EXTENSIBILITY (Open/Closed)

| Add a new… | Mechanism | OCP-clean? |
|---|---|---|
| Organization template | Template Descriptor (data) — B2 | ✅ no code change |
| AI model | Model registry — B6 | ✅ |
| Widget | Widget manifest registration — B3 | ✅ |
| Module | Fixed in V1; dynamic via Module Registry (D4, P3) | ✅ (V1 modules are code; extensibility deferred cleanly) |
| Connector | Source Adapter — A3 | ✅ this is the whole point of A3 |
| Compliance framework | Policy set (B7) + report type (C2) | ✅ |
| Workflow | Workflow Builder (D2, P3) over events+commands | ✅ seam exists (events + command registry) |
| Country | Policy jurisdiction attribute (B7) + locale (C3) | ✅ for logic; **data-residency** (physical region per country) is a P3 infra design, not precluded (workspace can carry a region), correctly deferred to the international phase |

**No Open/Closed violations that block freeze.** The registry through-line (static P0 catalogs → dynamic P3 registries) is genuine, correct OCP design: extension seams built in from day one, generalized later without rewrite. This is the strongest part of the architecture.

## 8. FAILURE ISOLATION

Assuming one engine fails, the rest operate gracefully:

| Engine down | Platform behavior |
|---|---|
| Dashboard/Widget | Per-widget error boundary (B3) — one widget fails, shell + siblings live ✅ |
| Scanner/Ingestion | On-device path works offline; cloud-AI down → on-device fallback or manual-review queue ✅ |
| Vault/Document | R2 down → queue uploads + serve cached; writes degrade, don't fail ✅ |
| Search | Semantic down → lexical fallback; device index down → metadata-only ✅ |
| AI Gateway | Down → deterministic data shown, AI panels hidden with a calm notice (C5) ✅ |
| Sync | Realtime down → poll; offline queue durable (no loss) ✅ |
| Notifications | Channel down → fallback channel; async off the bus (no user-blocking) ✅ |
| Privacy Score | Down → last cached score shown ✅ |

**Two tier-0 engines correctly identified and correctly designed to degrade safely:**
- **Event Backbone (A2)** is the nervous system. If the relay stalls, events accumulate durably in the outbox (no loss); projections go *stale but readable*; sync-critical audit is inline at commit so *writes still work*. Graceful. A2 needs the strongest availability + monitoring (tier-0) — an operational note, not an architectural flaw.
- **Capability Engine (A1)** fails **closed** (deny) and is a pure evaluator over cached data (no external calls at eval time) → inherently highly available. Correct fail-safe direction.

**Failure isolation is a strength.** No engine failure cascades into total outage; the outbox guarantees no derived-data loss.

## 9. SCALABILITY (10M users · 100M documents · 1B events)

No architectural bottleneck blocks freeze. The two decisions that make this true are already made:
1. **`workspace_id` is the universal partition/shard key** (D6, A2, aligns ADR-0011). Postgres partitioning → eventual sharding follows this key. Documents (100M) partition cleanly; RLS predicates are uniform.
2. **Transport, search-index, and blob store are swappable behind engine abstractions.** The Event Backbone's **Relay** abstracts the transport — V1 uses Postgres `LISTEN/NOTIFY` + outbox (right for launch scale), swappable to a streaming log (Kafka/Redpanda/pgmq) at 1B-event scale **without touching producers/consumers**. Search index tech can evolve behind B4. R2 scales blobs independently.

**The mature call here is what is *deliberately deferred*:** no sharding, no streaming bus, no dedicated search cluster at launch — Postgres + R2 carry launch-through-early-scale, and the swap points are named. Building any of that now would be the premature scaling the mandate forbids. **Correct.** The one operational watch: monitor `event_log` growth and `LISTEN/NOTIFY` throughput as the swap trigger.

## 10. SOLO-FOUNDER MAINTAINABILITY

**The decisive validation: this is a modular monolith, not microservices.** Nowhere does the architecture require separate deployments — the 30 "engines" are modules/bounded-contexts in one codebase (Flutter + Next.js + Supabase), one deployment, one CI. This is the *only* shape a solo founder can sustain, and it is what the architecture specifies (ADR-0001, D1 evolve-in-place). ✅

**Practical for a solo founder — with two disciplines:**
1. **Strict P0→P1→P2 sequencing.** Only 7 P0 engines block freeze; the launch platform is P0+P1 = 16 modules; P2/P3 (14) must not be touched early. The failure mode for a solo founder is gold-plating P2/P3 or building in parallel. Enforce: P2/P3 stay untouched until P1 is real.
2. **Respect the "static registry now, dynamic later" line.** The P3 registries (Feature/Module/Settings/Marketplace) are *not* solo-founder work — they are deferred generalizations of simple static catalogs. Do not build them early.

**Highest-effort / highest-risk engine for solo execution: Sync (B9).** The offline × realtime × E2EE-keys × conflict-resolution quadrangle is where one person will spend disproportionate time and make the subtlest bugs. It is correctly **P1 (not a freeze blocker)** and its conflict-*policy* is already settled (§0.4), which de-risks it — but it deserves the most care and the earliest tests.

**Simplifications for the solo founder (both already noted, both optional/minor):**
- Collapse the 4 event lanes → 3 for V1 (defer the integration lane, §5).
- Treat Migration (A7) as an operational runbook executed once, not a standing service to maintain.

**No microservices recommended. No over-abstraction found that burdens the solo founder.** The abstractions that exist (Relay, Source Adapter, Widget Manifest, Preference Cascade, Capability Resolver) each earn their place by removing *more* future work than they cost now.

## 11. IMPLEMENTATION READINESS — true blockers only

Strict test: what, if unresolved, causes rework or blocks writing schema/code?

**True critical blockers (Option C): NONE.** The schema is derivable from the engines' Database Impact sections; the tenancy model (D6), document/erasure model (A6/A4-crypto-shred), consent (A5), events (A2), preferences (A4), capability (A1), and migration transform (A7) are all decided. API domains are enumerated (§33). The E2EE class model + key hierarchy (D7) is decided at the level needed to design the vault/document schema (the detailed key-rotation/escrow crypto spec is a correctly-scoped *pre-Vault-module* P1 deliverable, not a pre-freeze architecture gap).

**Essential-before-freeze minor changes (Option B) — the only list:**
1. **Name Identity as an explicit owner** (bounded context; co-located in the B2 module is fine). Closes the Identity SSOT gap (§3) and the A1 dependency clarity (§4).
2. **Name the Knowledge Graph's owner** — recommend **AI Gateway (B6)** owns it as a read model (projected by A2 consumers, queryable by Search). Closes the KG SSOT gap (§3/§6).
3. **State that A1 consumes entitlements as event-projected data and defaults to free-tier when Billing is absent** — confirms Billing is additive and its P2 placement is safe (§4).
4. **State that A1 consumes membership/role as an event-projected read model, never a synchronous call to B2** — removes the apparent A1↔B2 cycle and prevents an implementer from wiring it as one (§4). (Also fold in the A1/A4 `locked` direction: A4 owns the data, A1 reads and enforces.)
5. **State the permission definition (A1) vs assignment (B2) split explicitly** — prevents a second permission catalog forming inside B2 (§3).

Every item is a one-paragraph clarification to an *existing* engine, naturally recorded while authoring **ADR-0012 (Capability), ADR-0013 (Events), ADR-0020 (Tenancy)** and a new **ADR for Identity ownership**. None adds an engine, feature, or redesign. There is nothing here to *build* before freeze — only to *state*.

*(Optional, non-blocking: collapse event lanes 4→3 for V1, §5.)*

## 12. ARCHITECTURE FREEZE DECISION

### ▶ B — FREEZE AFTER MINOR CHANGES

**Essential changes (all five are one-paragraph ownership/dependency statements — no engines, no features, no redesign):**
1. Name **Identity** as a distinct owner (co-located in the Organization Lifecycle module permitted).
2. Assign the **Knowledge Graph** an owner — the **AI Gateway (B6)** as a rebuildable read model.
3. Declare **A1 → Entitlements** as event-projected data with a **free-tier default when Billing is absent**.
4. Declare **A1 → Membership** (and the A4 `locked` read) as **event-projected read models, never synchronous** — removing the apparent A1↔B2 cycle.
5. Declare the **permission definition (A1) vs role assignment (B2)** split.

**Then freeze and proceed to `IMPLEMENTATION_MASTER_PLAN.md`.**

Rationale for B over A: the architecture is substantively ready and I am recommending *no* structural change — but rubber-stamping "A" while Identity and the Knowledge Graph lack named owners, and while one dependency cycle is only implicitly resolved, would leave real single-source-of-truth ambiguities for implementers to resolve inconsistently. These are exactly the cheap-to-fix, expensive-to-discover-later gaps a final review exists to catch. Five sentences of clarification convert this from "very good" to "freeze-grade."

Rationale for B over C: nothing here blocks writing schema or code. There is no missing engine, no unresolved core decision, no incoherence, no scaling wall, no failure-isolation hole. The five items are clarifications, not construction.

**One-line bar-raiser verdict:** *Approve to freeze, contingent on five ownership/dependency clarifications. The architecture is complete, coherent, extensible, appropriately simple for a solo founder as a modular monolith, and ready for a production engineering program.*

---

*End of ARCHITECTURE_FREEZE_REVIEW.md v1.0. No engines added, no features proposed, no documentation rewritten, no code or tasks generated. Recommendation: apply the five clarifications while authoring ADR-0012–0021 (+ an Identity-ownership ADR), then freeze and begin `IMPLEMENTATION_MASTER_PLAN.md`. Awaiting founder decision.*
