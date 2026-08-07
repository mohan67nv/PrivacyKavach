# PLATFORM_FOUNDATION_ARCHITECTURE.md

**Product:** Surety — Privacy Intelligence Operating System
**Document role:** The **definitive engineering architecture reference**. Where `PROJECT_UNDERSTANDING.md` is the *product & business* specification and `FOUNDER_DECISIONS.md` is the *decision log*, this document is the *engineering* specification — the stable architecture implementation teams build against.
**Companion documents (referenced, not duplicated):** `PROJECT_UNDERSTANDING.md` (§ references below), `ARCHITECTURE_REVIEW.md`, `ARCHITECTURE_COMPLETION_REVIEW.md` (finding IDs A1–A11, B1–B16, referenced), `FOUNDER_DECISIONS.md` (D0–D16).
**Status:** ✅ **FINAL — ARCHITECTURE FROZEN** (2026-07-11). The five founder-approved ownership/dependency clarifications are incorporated (§A1, §B2, §B6). No engines added, no boundaries changed, no scope expanded. Post-freeze changes are ADR-governed only, not edits to this core document.
**Version:** 1.1 (freeze) · **Date:** 2026-07-11

---

## 0. How to read this document

### 0.1 Category vs Priority — two orthogonal axes

The founder's instruction is explicit and correct: **Engine Category ≠ Priority.**

- **Engine Category** = the engine's *role* in the platform. One of:
  - **Foundation** — cross-cutting substrate every capability depends on (events, capability resolution, consent gating). If it's wrong, everything is wrong.
  - **Platform** — horizontal service many features consume (search, notifications, AI gateway, policy).
  - **Feature** — serves a specific product capability (reports/evidence, privacy score as a user-facing surface).
  - **Extension** — the seams that let the platform grow without core changes (registries, marketplace SDK, workflow builder).
- **Priority** = *when* it is implemented: **P0** (blocks architecture freeze) · **P1** (defined before its owning module is built) · **P2** (exists before GA) · **P3** (post-launch, ADR-tracked).

A Foundation engine can be P2 (the Error & Resilience Framework is foundational in role but hardens progressively before GA). An Extension engine is usually P3. Do not collapse the axes.

Every engine below carries a header line: **`Category: … · Priority: …`**

### 0.2 Priority reconciliations (where I moved an engine, with reasoning)

Per instruction, changes to the priority model from `ARCHITECTURE_COMPLETION_REVIEW` are justified here before being applied:

1. **Document Lifecycle Engine → elevated to P0** (was folded into "entity lifecycles" F7/P1). *Reason:* the Document is the spine entity of a document-privacy OS. Its state machine constrains Ingestion, Consent gating, Policy/Retention, Vault, Sharing, and Erasure — six engines cannot be schema-designed until the Document states and transitions are fixed. It is correctly a freeze blocker. **Endorsed.**

2. **Sync Engine → P1, but its *conflict-resolution policy* is a P0 constraint.** *Reason:* the founder placed Sync at P1; the full sync/queue/cursor machinery is indeed a P1 build. **However**, the *choice of conflict-resolution strategy per entity class* (§0.4) is schema-shaping and therefore P0 — you cannot design the Document, Consent, or Preference tables without knowing whether they are last-writer-wins, append-only, or immutable-versioned. Resolution: the **policy table lives in P0** (§0.4); the **Sync Engine that enforces it lives in P1** (§B9). No conflict — a settled constraint vs its later implementation.

3. **Search Engine → P1, but its *index-placement/federation architecture* is a P0 constraint.** *Reason:* same pattern. Whether content is indexed on-device (E2EE Class-1) vs server-side (Class-2 metadata) is fixed by the D7 boundary and the Ingestion Pipeline (both P0), so the constraint is settled at freeze; the Search Engine *build* is P1 (§B4).

4. **Erasure model → not a standalone engine; it is the terminal behaviour of the Document Lifecycle Engine** (crypto-shredding, §A6) plus the audit lane of the Event Backbone (§A2). Kept P0 inside those engines.

5. **Consumer Topology (A3) → not a standalone engine; it is a first-class artifact *of* the Event Backbone** (§A2.Consumer-Topology).

6. **Registry through-line (why Feature/Module/Settings Registries are P3 while Capability/Preference Engines are P0).** Several P0 Foundation engines ship with a **static internal registry** (the Capability Engine owns a static capability catalog; the Preference Engine owns a static preference-key registry; the app ships fixed feature modules). Their **P3 counterparts generalize those static registries into dynamic, externally-extensible ones** for the marketplace era (Feature Registry, Settings Registry, Module Registry, Marketplace SDK). This is deliberate: the platform is *extensible by design from day one* (the static registries are the seam), and the dynamic registries are a non-breaking evolution, not a rewrite. This is why the P0 engine and its P3 registry can coexist without contradiction.

### 0.3 The four architectural invariants (bind every engine)

Every engine in this document obeys these, stated once:

- **INV-1 · Capability-gated.** No engine exposes an action or datum without resolving it through the Capability Resolution Engine (§A1). Client-side gating is advisory; the server re-resolves authoritatively on every mutation (`PROJECT_UNDERSTANDING §9`).
- **INV-2 · Event-sourced at the seams.** Every state change that another engine may care about is emitted through the Event Backbone (§A2) via the transactional outbox. Direct cross-engine calls for *reactions* are forbidden; direct calls for *queries* are allowed.
- **INV-3 · Tenancy-scoped.** Every datum is scoped to a `workspace_id` (tenancy boundary, D6/ADR-0020) and protected by RLS. Org-level data is the explicit exception and is named per-table.
- **INV-4 · Purpose-limited.** Any processing of personal data passes the Consent Processing Engine's purpose gate (§A5) or a recorded lawful basis/policy exemption, and emits a `processing.performed` evidence event.

### 0.4 P0 cross-cutting constraint — conflict-resolution policy per entity class

Settled now (constrains schema; enforced later by the Sync Engine §B9):

| Entity class | Strategy | Rationale |
|---|---|---|
| Mutable low-stakes metadata (tags, layout, preferences, display name) | **Server-authoritative Last-Writer-Wins** (per-field version) | Cheap, safe; a lost tag edit is recoverable |
| Legal/compliance artifacts (consents, deletion requests, audit, policy decisions) | **Append-only, no silent merge** — divergence surfaces an explicit user-visible conflict | These must never be silently reconciled; the law cares which one is true |
| Vaulted document content & versions | **Immutable-after-commit** — a change is a new version, never in-place | Integrity, audit, and E2EE all require this |
| Derived projections (KG, search index, score) | **Rebuildable from the event log** — never a merge target | Projections have a single source of truth: events |

### 0.5 Reference map (this doc expands engineering; product concepts live in PROJECT_UNDERSTANDING)

| Concept | Product spec | Engineering spec (this doc) |
|---|---|---|
| Permissions / RBAC | PU §9 | §A1 Capability Resolution |
| "Everything updates automatically" | PU §21/§23/§28 | §A2 Event Backbone |
| Scan / Discovery / Connectors | PU §17–20, §31 | §A3 Unified Ingestion |
| Customization | PU §25 | §A4 Preference Resolution |
| Consent | PU §22 | §A5 Consent Processing |
| Vault / documents | PU §19, §22 | §A6 Document Lifecycle |
| Kavach→Surety transition | D1, PU §39 | §A7 Migration Architecture |
| Navigation / command palette | PU §10 | §B1 Navigation |
| Workspaces / org / invitations | PU §7, §24, D6 | §B2 Organization Lifecycle |
| Dashboard widgets | PU §11, §23 | §B3 Widget |
| Search | PU §14-equiv | §B4 Search |
| Notifications | PU §21, §28 | §B5 Notification |
| AI / copilot / reasoning | PU §15 | §B6 AI Gateway |
| Policy / retention | PU §15/§19 | §B7 Policy |
| Privacy score | PU §11/§29 | §B8 Privacy Score |
| Sync / offline / realtime | PU §26–28 | §B9 Sync |

---

# SECTION A — P0 FOUNDATION ENGINES

*Complete engineering specifications. These block architecture freeze. All are **Category: Foundation** unless noted.*

---

## §A1 — Capability Resolution Engine

**Category: Foundation · Priority: P0 · Proposed ADR-0012**

**Purpose.** The single authority that answers "may this actor perform/see this capability in this context?" by composing the five gating dimensions (permissions, entitlements, maturity, feature flags, template capabilities) into one deterministic result. It is the platform's immune system (ARCHITECTURE_COMPLETION_REVIEW A1).

**Responsibilities.**
- Compose RBAC permissions (role→permission set), plan entitlements (D4), maturity state (D0: READY/BETA/PREVIEW/EA), feature flags (ops rollout), and workspace-template capabilities (D6) into one verdict.
- Produce a per-session, per-workspace **capability manifest** for clients to render against (advisory).
- Re-resolve authoritatively server-side on every mutation (INV-1).
- Emit reasons (why denied / why upgrade-required) for honest UX ("Unlock with Pro", "Available in Labs", "Early access — join waitlist").
- Enforce the `locked` preference-governance flag (§A4) where an org locks a setting.

**Scope.** In: gating resolution, manifest generation, reason codes. Out: it does *not* authenticate (that is Identity, §B2), does not persist preferences (§A4), does not enforce purpose (§A5).

**Components.** `CapabilityCatalog` (static registry of all capability IDs + metadata: owning module, category, default maturity, required-permission, plan-tier); `Resolver` (pure function composing dimensions); `ManifestBuilder` (batch-resolves the catalog for a context); `PolicyBinder` (turns verdicts into RLS predicates + API-middleware guards); `MaturityRegistry` (capability→maturity map, changelogged promotions).

**Internal Architecture.** Pure, side-effect-free evaluator. `resolve(capabilityId, ctx) → Verdict`. Composition rule = logical AND across dimensions, with a precedence for the *reason* returned (denied > early_access > upgrade_required > labs_preview > enabled) so the UX shows the most actionable message. The catalog and maturity/flag/entitlement inputs are cached per session with event-driven invalidation (a `plan.changed`, `maturity.promoted`, `flag.toggled`, or `membership.changed` event invalidates the affected manifest).

**State Machine.** The engine is stateless; a **Verdict** is one of: `enabled · upgrade_required · labs_preview · early_access · hidden · denied`. (`hidden` = template doesn't include it; `denied` = permission failure; distinction matters for UX and telemetry.)

**Inputs.** `capabilityId`; `context {identity, workspaceId, membership/role, planEntitlements, maturityFlags, featureFlags, templateCapabilities}`.
**Outputs.** `Verdict {state, reason, requiredPlan?, requiredPermission?}`; `CapabilityManifest {capabilityId → Verdict}`.

**Events Produced.** `capability.denied` (analytics lane, no content — feeds D15 to detect friction), `capability.upgrade_prompt_shown`.
**Events Consumed.** `plan.changed`, `maturity.promoted/demoted`, `feature_flag.toggled`, `membership.changed`, `workspace.template_updated` → manifest cache invalidation.

**API Contracts.** `GET /capabilities/manifest?workspaceId=` → manifest (client render source). Server middleware `requireCapability(capabilityId)` wraps every mutating endpoint. No dedicated mutation API — capability changes flow from Billing/RBAC/Flags.

**Database Impact.** `capability_catalog` (seed data, code-owned); `capability_maturity` (capabilityId, state, changed_by, changed_at); `feature_flags` (flag, scope, value); entitlement mapping lives with Billing (§C). RLS predicate helpers generated from `role_permissions`.

**Security.** The keystone of authZ: **never trust the client manifest** — it is a rendering hint; every mutation re-resolves. AND-composition means adding a dimension can only *restrict*, never widen (fail-safe). Reason codes must not leak the existence of capabilities the actor may not know about across workspace boundaries (INV-3).

**Privacy.** `capability.denied` telemetry carries capabilityId + reason only, never content (D15). No PII in the catalog.

**Failure Modes.** Catalog/entitlement source unavailable → **fail-closed** (deny with `retryable` reason), never fail-open. Stale manifest after a plan downgrade → server re-resolution catches it (client may briefly show a button that 402s — acceptable, handled by the Error framework §C).
**Recovery.** Manifest is cheap to rebuild; on any invalidation event, rebuild lazily on next request.

**Performance.** Resolution is O(dimensions), microseconds; manifest is one batched pass cached per session. Target: manifest < 50 ms cold, served from cache thereafter; per-mutation re-resolution < 1 ms.

**Offline Behaviour.** The last manifest is cached on-device; offline actions are gated against it optimistically and **re-validated on sync** (a queued action that fails re-resolution surfaces as a sync conflict, §B9).
**Realtime Behaviour.** Plan/maturity/membership change events push a manifest invalidation to connected clients (live unlock/lock without reload — the "instant" promise, PU §7).

**Platform Support.** Mobile ✓ (cached manifest + optimistic gate) · Dashboard ✓ · Desktop ✓ (future) · Tablet ✓ · API ✓ (middleware + `/manifest`).

**Dependencies.** Identity/Membership read model (projected from §B2 via §A2 — see clarifications), Entitlement projection (from Billing §C via §A2 — see clarifications), Event Backbone (§A2, invalidation), Preference Engine (§A4, for `locked` data).

**Ownership & dependency clarifications (frozen).**
- **Capability ← Billing (never synchronous).** Capability Resolution never depends synchronously on Billing. It consumes **entitlement projections generated from Billing events** (`plan.changed`). If Billing is unavailable or not yet implemented, Capability Resolution **defaults to Free-tier entitlements**. Billing *enhances* Capability Resolution; Billing never *blocks* it. (This is why Billing is correctly P2 and additive: the platform resolves capabilities on free-tier entitlements without it.)
- **Capability ← Membership (event-projected, never synchronous).** Capability Resolution never queries the Organization Lifecycle Engine synchronously. Membership and role information are consumed through **event-projected read models populated from the Event Backbone** (`membership.changed`, `workspace.template_updated`). The Resolver evaluates **only local projected data**. This removes any dependency cycle between Capability Resolution and Organization Lifecycle.
- **Permission definition vs assignment (ownership split).** Capability Resolution **owns Permission Definitions, Capabilities, and Permission Sets** (including the role→permission-set mapping). Organization Lifecycle **owns Users, Groups, Roles, Workspace Memberships, and Role Assignments**. Capability Resolution never assigns users or roles; Organization Lifecycle never defines permissions.

**Extension Points.** New capabilities register in the catalog (P0 static); the **Feature Registry (§D)** generalizes this to dynamic third-party registration. New gating dimensions plug into the Resolver's AND-composition.

**Sequence (mutation guard).**
```
Client → API: POST /documents/{id}/share  (has cached manifest, optimistic)
API → CapabilityEngine: resolve("document.share", ctx)
CapabilityEngine → API: Verdict{enabled}
API → ConsentGate(§A5): purpose="share" allowed?
ConsentGate → API: ok
API → DocumentLifecycle(§A6): perform share  (emits events via outbox §A2)
API → Client: 200
--- alternative ---
CapabilityEngine → API: Verdict{upgrade_required, requiredPlan: Pro}
API → Client: 402 {reason, requiredPlan}
Client: renders "Upgrade to Pro to share externally"
```

**Practical Examples.**
1. A Solo-CA staff member opens a client workspace: manifest hides `policy.automation` (EA), shows `consent.collect` (READY), marks `search.semantic` (BETA chip), gates `reports.custom` behind Firm plan → drawer + widgets render exactly right, no server round-trips per item.
2. Founder promotes `discovery` BETA→READY: `maturity.promoted` event invalidates manifests; connected clients drop the BETA chip live.

---

## §A2 — Event Backbone

**Category: Foundation · Priority: P0 · Proposed ADR-0013**

**Purpose.** The platform's nervous system: a single, ordered, at-least-once, transactionally-consistent event substrate that carries every state change to every interested consumer, so "everything updates automatically" is a mechanism, not an arrow (ARCHITECTURE_COMPLETION_REVIEW A2/A3).

**Responsibilities.** Capture domain events atomically with their state change (transactional outbox); publish reliably to consumers; guarantee at-least-once delivery with idempotency; provide the **event log as the rebuild source** for all projections (KG, search, score); host the four event lanes (domain / integration / audit / analytics) with lane-specific guarantees; expose the **Consumer Topology** and the **Event Catalog** as contracts; be the seam for future autonomous agents (Part 3).

**Scope.** In: envelope, outbox, relay/publish, consumer registration, ordering/idempotency, catalog, replay. Out: it does not *decide* business logic (producers do); it does not store business state (only events).

**Components.** `Outbox` (events written in the producer's DB transaction); `Relay` (polls/streams the outbox → publishes; the only component that marks events published); `Dispatcher` (routes to registered consumers per topology); `EventCatalog` (typed, versioned event definitions); `ConsumerRegistry` (who consumes what, in which mode); `AuditProjector`, `AnalyticsProjector` (lane-specific sinks); `Replayer` (rebuild a projection from a point in the log).

**Internal Architecture — the transactional outbox (why this and not raw pub/sub).** A producer writes its state change **and** the event to an `outbox` table in **one transaction**. The Relay publishes asynchronously and marks the row published. This guarantees the event exists **iff** the state change committed — which is what makes the KG, audit, and score provably consistent with source truth (resolving the D9 consistency concern platform-wide). Consumers are **idempotent** (dedupe on `event_id`/`idempotency_key`), so at-least-once is safe. **[codebase reality]** the failed pgmq attempt is superseded by this pattern; transport can be Postgres `LISTEN/NOTIFY` + outbox table for V1, swappable behind the Relay without touching producers/consumers.

**Event envelope (the contract).**
```
{ event_id, type, version, occurred_at, actor{id,type},
  workspace_id, org_id, subject_ref{kind,id},
  lane: domain|integration|audit|analytics,
  payload, idempotency_key, causation_id, correlation_id }
```

**State Machine (an outbox row).** `pending → publishing → published → (consumed by N idempotent consumers)`; on relay failure → back to `pending` with backoff; poison events → `dead_letter` after max attempts (DLQ, Part 3).

**Inputs.** Domain events from every producer (via outbox writes).
**Outputs.** Delivered events to registered consumers; the queryable event log; DLQ entries.

**Events Produced / Consumed.** This engine *is* production/consumption. It ships the **Event Catalog** — the enumerated V1 domain events, e.g.: `document.ingested · document.classified · document.vaulted · document.version_added · document.shared · document.deletion_requested · document.deleted · document.erased · consent.requested · consent.granted · consent.denied · consent.withdrawn · consent.expired · policy.evaluated · policy.violated · retention.warning · member.invited · member.joined · member.removed · workspace.created · plan.changed · maturity.promoted · score.recomputed · processing.performed · connector.synced · notification.dispatched`. Each has a schema + version in the catalog.

**Consumer Topology (the fan-out contract, resolving A3).** Per event, consumers + mode (**sync-critical** = completes before the user action returns; **async-eventual** = fire-and-forget with a UI "updating" affordance). Default rule: **only the audit lane + the direct state change are synchronous; all else is eventual.** Example for `document.vaulted`:
| Consumer | Mode |
|---|---|
| Audit projector | sync-critical |
| Knowledge Graph projector | async-eventual |
| Search indexer (metadata) | async-eventual |
| Privacy Score engine | async-eventual |
| Inbox / notifications | async-eventual |
| Reports cache invalidation | async-eventual |
This one table removes a thousand per-feature "sync or async?" decisions.

**API Contracts.** Internal: `publish(event)` (via outbox helper, never direct), `subscribe(consumerId, eventTypes[], mode)`, `replay(projection, fromCursor)`. External (P3): customer-facing outbound webhooks are projections of the catalog (§D Developer Platform).

**Database Impact.** `outbox` (append + published flag); `event_log` (immutable, partitioned by month — aligns ADR-0011); `dead_letter`; `consumer_cursors` (per consumer, for replay/lag). Audit is a filtered, pseudonymized (A4) projection of the log.

**Security.** Events carry `actor` + `workspace_id`; consumers enforce INV-3 (never cross-workspace). Audit lane is append-only, tamper-evident (hash-chained — existing ledger heritage). Analytics lane obeys D15 (no content-derived payloads).
**Privacy.** Payloads minimize PII; personal data in events referenced by pseudonymous subject key (A4), enabling crypto-shredding erasure without breaking the log.

**Failure Modes.** Relay down → events accumulate in outbox (durable), delivered on recovery (no loss). Consumer down → its cursor lags, catches up on restart (at-least-once). Poison event → DLQ + alert. Ordering: guaranteed per `subject_ref` (per-document ordering), not globally (acceptable and cheaper).
**Recovery.** Any projection is **rebuildable** by replaying the log from a cursor — the single most valuable property here (a corrupted KG/search/score is *never* a data-loss event, only a rebuild).

**Performance.** Outbox write is a same-transaction insert (negligible). Relay batches. Consumers scale horizontally. Target: p95 event visible to eventual consumers < 2 s; sync-critical consumers inline (audit < 10 ms).

**Offline Behaviour.** Client-produced events (offline actions) queue in the Sync Engine (§B9) and enter the outbox on sync. **Realtime Behaviour.** Supabase Realtime is a *thin push over* selected event types to warm client caches (INV-2); a missed realtime push is always recoverable via the next sync/log read (§B9) — realtime is optimization, never truth.

**Platform Support.** Mobile ✓ (produces via sync) · Dashboard ✓ · Desktop ✓ · Tablet ✓ · API ✓.

**Dependencies.** The database (outbox atomicity). Consumed by essentially every other engine.
**Extension Points.** New event types register in the Event Catalog (versioned); new consumers register in the topology; future **AI agents** subscribe as consumers (Part 3) with zero producer changes; **outbound webhooks** (§D) are a consumer.

**Sequence (canonical fan-out).**
```
User → API: "Protect" (vault document)
API (tx): DocumentLifecycle.commit(vaulted) + Outbox.write(document.vaulted)   [one transaction]
API → User: 200 (fast — only audit is sync)
Relay → Dispatcher: publish(document.vaulted)
Dispatcher → AuditProjector: append (already sync at commit)
Dispatcher → KGProjector: upsert nodes/edges       (eventual)
Dispatcher → SearchIndexer: index metadata          (eventual)
Dispatcher → ScoreEngine: recompute                 (eventual → emits score.recomputed)
Dispatcher → Inbox/Notifications: notify            (eventual)
Realtime → Client: push(document.vaulted, score.recomputed) → widgets refresh
```

**Practical Examples.**
1. Scan → vault: the dashboard's Vault-Summary, Privacy-Score, and Recent-Activity widgets all update within ~2 s with **no code in the scan path calling them** — they are topology consumers.
2. KG projection bug shipped, graph diverges: fix + `replay('knowledge_graph', fromCursor)` rebuilds it from the immutable log; zero user data lost.

---

## §A3 — Unified Ingestion Pipeline

**Category: Foundation · Priority: P0 · Proposed ADR-0014**

**Purpose.** One pipeline that turns *any* source (camera, gallery, file, cloud connector, desktop agent, browser extension) into classified, deduplicated, risk-scored, recommendation-bearing documents — so Scanner/Discovery/Connectors are three *adapters*, not three features (ARCHITECTURE_COMPLETION_REVIEW A7).

**Responsibilities.** Normalize heterogeneous sources into a common `IngestionItem`; run the intelligence stages once (dedup → OCR → classify → PII → KG-link → risk → confidence → recommendation); gate storage on user approval (or enterprise policy, D8); emit ingestion events; host the **Connector Framework** (source adapters) with per-provider auth/sync/rate-limit.

**Scope.** In: source adaptation, the processing stages, approval handoff. Out: it does not *store* the vaulted doc (hands off to Document Lifecycle §A6), does not *decide* policy (calls Policy §B7), does not run the model itself (calls AI Gateway §B6).

**Components.** `SourceAdapter` interface (`authenticate · listChanges(cursor) · fetch · healthCheck`) with implementations {Camera, Gallery, File, Connector·GDrive, Connector·Gmail, DesktopAgent, Extension}; `Normalizer` (→ IngestionItem); `DedupStage` (cross-source, perceptual + content hash); `Pipeline` (orchestrates stages); `RecommendationBuilder`; `ApprovalGate`; `ConnectorRegistry` (tokens, schedules, health).

**Internal Architecture.** A staged pipeline; each stage is pure-ish and independently testable; stages call platform engines (OCR/classify/PII via §B6 AI Gateway with D8 on-device-first routing; risk via §B7; KG-link via §A2 events). **Source adapters carry maturity labels (D2) — the pipeline is always READY; a PREVIEW connector is a PREVIEW adapter, not a shaky pipeline.** Dedup is a first-class stage so "same PAN in gallery and Gmail" collapses to one document (impossible without unification).

**State Machine (an IngestionItem).** `discovered → normalized → deduped(unique|duplicate) → processed → recommended → (user) approved|rejected|ignored → [approved ⇒ handoff to Document Lifecycle] `.

**Inputs.** Raw items from adapters (bytes/refs + source metadata).
**Outputs.** `IngestionItem` with classification, PII map, risk, confidence, recommendation; on approval, a handoff to §A6.

**Events Produced.** `document.ingested` (on approval → §A6 emits `document.vaulted`), `ingestion.duplicate_detected`, `connector.synced`, `discovery.item_found`.
**Events Consumed.** `connector.reconnect_requested`, `policy.updated` (re-evaluate recommendations).

**API Contracts.** `POST /ingest/session` (start a scan/import); `POST /ingest/items` (submit adapter items); `GET /ingest/recommendations`; `POST /ingest/items/{id}/decision {protect|delete|ignore|move|encrypt|archive}`; `POST /connectors` / `GET /connectors/{id}/status` / `POST /connectors/{id}/sync`.

**Database Impact.** `ingestion_items` (transient, workspace-scoped), `connectors` (encrypted tokens, cursor, schedule, health), `dedup_index` (content/perceptual hashes per workspace).

**Security.** Connector OAuth tokens encrypted at rest, refreshed, least-scope. Adapter inputs untrusted (validate, virus-scan — existing EICAR/cloud-scan heritage). On-device path never uploads content (D8/D7 Class-1).
**Privacy.** Local-first (PU §18): the mobile/desktop adapters process on-device; only metadata + (consented) content leave. Dedup hashes are non-reversible.

**Failure Modes.** OCR/model failure → item flagged low-confidence, routed to manual review (never dropped). Connector auth expiry → `error` status + reconnect prompt. Partial batch → per-item status, no all-or-nothing.
**Recovery.** `listChanges(cursor)` is resumable; a failed sync retries from the last cursor (no reprocessing).

**Performance.** On-device stages budgeted per device tier (§C Performance); batch scans stream (chunked); dedup index is workspace-partitioned. Target: single scan classified < 3 s on mid device (D8 taxonomy-narrow model).

**Offline Behaviour.** Camera/gallery/file adapters fully offline (on-device OCR+classify); recommendations computed locally; approvals queue and vault-on-reconnect (§B9). **Realtime Behaviour.** Connector sync results stream into the dashboard Discovery-Status widget via events.

**Platform Support.** Mobile ✓ (camera/gallery/file + local pipeline) · Dashboard ✓ (file upload → cloud path under D7 Class-3) · Desktop ✓ (agent adapter, EA/D2) · Tablet ✓ · API ✓ (ingest endpoints).

**Dependencies.** AI Gateway §B6 (OCR/classify/PII), Policy §B7 (retention/consent recommendations), Document Lifecycle §A6 (approved handoff), Consent §A5 (purpose gate on cloud processing), Event Backbone §A2.
**Extension Points.** New `SourceAdapter` = new source with zero pipeline change (this is the mechanism that answers "add connector #21" without rework). Future adapters: WhatsApp, NAS, DB connectors, on-prem relay (D2 EA).

**Sequence (mobile scan).**
```
User → CameraAdapter: capture
CameraAdapter → Normalizer: IngestionItem(bytes, source=camera)
Normalizer → DedupStage: hash → unique
DedupStage → Pipeline → AIGateway(§B6, on-device): OCR+classify+PII  → confidence 0.97
Pipeline → Policy(§B7): retention/consent check → "consent missing → recommend collect consent"
Pipeline → User: recommendation card {classified: PAN, risk: medium, action: Protect}
User → ApprovalGate: Protect
ApprovalGate → DocumentLifecycle(§A6): create+encrypt+store  (tx + outbox: document.vaulted)
```

**Practical Examples.**
1. A CA connects Gmail (BETA adapter); the pipeline discovers 42 tax attachments, dedups 6 against already-vaulted gallery scans, recommends vaulting 30 and deleting 6 duplicates — all through the same stages a camera scan uses.
2. Desktop agent (EA) added later: a new adapter; nothing in the pipeline changes.

---

## §A4 — Preference Resolution Engine

**Category: Foundation · Priority: P0 · Proposed ADR-0015**

**Purpose.** The unified personalization substrate: one cascade that resolves every customizable setting (layout, theme, quick actions, nav, table/chart config, density, motion, a11y, AI prefs, branding, terminology) across platform/org/workspace/role/user/accessibility layers — making "everything customizable" (founder focus) an *engine*, not a pile of special cases (ARCHITECTURE_COMPLETION_REVIEW A8).

**Responsibilities.** Resolve a preference key to its effective value **and its source layer**; enforce the cascade order; support import/export (serialize the user layer); "restore defaults" (drop the user layer); enforce org **`locked`** settings (governance); host branding/white-label as the org layer (A9); serve the Template Descriptor's defaults into new workspaces (§B2).

**Scope.** In: preference storage, cascade resolution, lock enforcement, import/export. Out: it does not *render* (consumers do), does not define *what* a widget is (§B3), does not gate capabilities (§A1 — but a `locked` value is enforced via A1).

**Components.** `PreferenceKeyRegistry` (typed catalog: key, type, validation, default, layer-eligibility); `Cascade` (resolver); `PreferenceStore` (per-layer values); `LockEvaluator`; `Serializer` (import/export); `BrandBundleStore` (logo/palette/name/templates/domain).

**Internal Architecture.** The cascade is a fixed, ordered fold:
```
platform_default → org_default → workspace_default → role_default → user_override → a11y_override
```
Resolution returns `{value, sourceLayer, locked}`. `a11y_override` **always wins** where it improves access (reduced-motion, contrast, text-scale). A `locked` org/workspace layer **wins over user_override** (enforced through §A1). Every customizable dimension is a **typed key** in one registry — adding a customizable thing = registering a key, never new plumbing.

**State Machine.** Stateless resolver; a preference value's lifecycle at the user layer: `inherited → overridden → (restore) inherited`.

**Inputs.** `resolve(key, ctx)`; `set(key, layer, value)`; `import(bundle)`; `export()`; `restore(keys[])`.
**Outputs.** `{value, sourceLayer, locked}`; serialized preference bundle.

**Events Produced.** `preference.changed` (invalidates dependent UI + §A1 manifest if `locked` affects capability), `branding.updated`.
**Events Consumed.** `workspace.created` (seed template defaults), `plan.changed` (branding tier may change).

**API Contracts.** `GET /preferences?workspaceId=&keys=` → resolved map with sources; `PUT /preferences/{layer}/{key}`; `POST /preferences/import`; `GET /preferences/export`; `POST /preferences/restore`.

**Database Impact.** `preferences` (subject_layer, subject_id, key, value, locked) — one table, all dimensions; `brand_bundles` (org_id, assets, tier); Template Descriptor defaults (§B2) populate the org/workspace layers on creation.

**Security.** `set` on org/workspace/role layers is capability-gated (§A1 — only admins with `customize.workspace`/`manage.branding`). `locked` cannot be bypassed client-side (server enforces). Import validates against the key registry (no injection of unknown keys).
**Privacy.** Preferences are non-PII (layout, theme). AI prefs (e.g., "never cloud-process") interact with D7/D8 and are honored as hard constraints, not hints.

**Failure Modes.** Missing layer value → fall through cascade to platform default (never null). Corrupt import → rejected atomically (validation gate). Conflicting locked values (org vs workspace) → most-restrictive/most-specific wins (workspace over org), deterministically.
**Recovery.** "Restore defaults" is always available (drop user layer); a bad org default is fixed by admins and re-propagates via `preference.changed`.

**Performance.** Resolution is O(layers)=6, cached per session; batch-resolve for a screen in one pass.

**Offline Behaviour.** Resolved preferences cached on-device; user overrides queue and sync (LWW per §0.4). **Realtime Behaviour.** `preference.changed` (esp. org `locked` / branding) pushes to clients for live application (theme switch without reload — PU §12).

**Platform Support.** Mobile ✓ · Dashboard ✓ · Desktop ✓ · Tablet ✓ · API ✓. (Table/chart/density prefs are more dashboard-weighted; the engine is platform-agnostic.)

**Dependencies.** §A1 (lock enforcement), §A2 (change propagation), §B2 (template defaults seed), §B3 (widget layout is a preference key), §D11 theme tokens.
**Extension Points.** New preference keys register (P0 static registry); the **Settings Registry (§D)** generalizes to dynamic third-party keys. Branding tiers extend for white-label (A9/§D).

**Sequence (org locks the theme; user tries to override).**
```
Admin → API: PUT /preferences/org/{key:theme} {value: Terracotta, locked: true}
API(§A1 gate: manage.branding) → PreferenceStore: set + lock
API → Outbox: preference.changed
Realtime → all org clients: apply Terracotta
User → API: PUT /preferences/user/{key:theme} {value: Ocean}
API → LockEvaluator: theme locked at org → reject
API → User: 409 {locked_by: org}  → UI shows "Theme set by your organization"
```

**Practical Examples.**
1. A CA firm sets its dashboard default layout + Terracotta brand + "Client" terminology; a new staff member inherits all three, may reorder their own widgets (user layer) but cannot change the locked brand.
2. A low-vision user enables large text + reduced motion (a11y layer) — wins over every other layer, everywhere, instantly.

---

## §A5 — Consent Processing Engine

**Category: Foundation · Priority: P0 · Proposed ADR-0016**

**Purpose.** Make purpose-limitation *architectural*: a cross-cutting gate that verifies a valid consent (or lawful basis / policy exemption) exists for the declared **purpose** before any processing of personal data proceeds, and records evidence — the difference between *recording* consent (a feature) and *enforcing* it (an operating system) (ARCHITECTURE_COMPLETION_REVIEW A10, INV-4).

**Responsibilities.** Manage the consent lifecycle (request→grant/deny→active→expiring→expired/withdrawn→archived); provide the **purpose gate** (`isProcessingAllowed(purpose, subject, dataClass, ctx)`); record `processing.performed` evidence linking action→purpose→consent; support multilingual, versioned consent notices (existing 5-language templates); guardian/minor consent (existing heritage, D3); expiry + renewal (cron via events).

**Scope.** In: consent records, purpose evaluation, evidence emission, notice templates. Out: it does not *collect* via a specific channel (WhatsApp/SDK/web adapters do — §A3-adjacent), does not decide retention (§B7).

**Components.** `ConsentStore` (records, versions); `PurposeGate` (evaluator); `LawfulBasisResolver` (consent | contract | legal-obligation | policy-exemption); `NoticeTemplateEngine` (localized, versioned); `ExpiryScheduler` (event-driven); `EvidenceEmitter`.

**Internal Architecture.** The **PurposeGate** is called by the AI Gateway (§B6), Ingestion cloud-processing (§A3), Sharing (§A6), and Reports (§C) *before* processing personal data. It resolves: is there an active consent for (subject, purpose) OR a recorded non-consent lawful basis OR an org policy exemption (§B7)? Result `{allowed, basis, consentRef}` → on allow, the caller proceeds and the gate emits `processing.performed`; on deny, the caller must obtain consent or abort, and the Reasoning engine surfaces "consent missing → recommend collect."

**State Machine (a consent).** `requested → granted | denied ; granted → active → expiring → expired ; active → withdrawn ; {expired,withdrawn,denied} → archived`. Guardian consents carry a `guardian_subject` and minor flag.

**Inputs.** `requestConsent(subject, purpose, channel, locale)`; `recordDecision(consentId, grant|deny)`; `isProcessingAllowed(purpose, subject, dataClass, ctx)`; `withdraw(consentId)`.
**Outputs.** Consent records + notices; gate verdicts `{allowed, basis, consentRef}`; evidence events.

**Events Produced.** `consent.requested/granted/denied/withdrawn/expired`, `processing.performed` (feeds Evidence §C + Score §B8).
**Events Consumed.** `document.shared`/AI/report requests (trigger gate), scheduled `consent.expiry_tick`.

**API Contracts.** `POST /consents/request`; `POST /consents/{id}/decision`; `POST /consents/{id}/withdraw`; internal `PurposeGate.check(...)` (called by other engines, not a public endpoint). `GET /consents?subject=&status=`.

**Database Impact.** `consents` (subject via pseudonymous key A4, purpose, status, version, locale, guardian, expiry), `consent_notices` (templates, versions, locales), `processing_log` (evidence: action, purpose, consentRef, actor, ts). All workspace-scoped, RLS.

**Security.** The gate is server-side and non-bypassable (INV-4). Consent records are legal artifacts → append-only lifecycle (§0.4), tamper-evident. Guardian consent verified.
**Privacy.** Subjects referenced by pseudonymous key (A4) so erasure works. Notices localized (B11). Purpose declared explicitly at every processing site — data-minimization by construction.

**Failure Modes.** Gate dependency (Policy §B7) down → **fail-closed** for personal-data processing (deny + retryable), never process without basis. Expiry scheduler lag → stale-but-active consents caught at next tick + gate re-check.
**Recovery.** Evidence log is append-only and replayable; consent state rebuildable from events.

**Performance.** Gate check is a single indexed lookup + policy eval; cache per (subject,purpose) with event invalidation on consent change. Target < 5 ms.

**Offline Behaviour.** Consent *collection* can occur offline (queued); the *gate* requires server truth for processing personal data — offline personal-data processing is limited to on-device (D7 Class-1, where the user is the subject/authority). **Realtime Behaviour.** `consent.granted/withdrawn` push to update the Consent-Status widget and unblock/block pending processing.

**Platform Support.** Mobile ✓ (collect, gate on-device for own data) · Dashboard ✓ (org consent management) · Desktop ✓ · Tablet ✓ · API ✓ (Consent SDK — existing, workspace-scoped).

**Dependencies.** Policy §B7 (exemptions/lawful basis), Event Backbone §A2, Document Lifecycle §A6 (share/process triggers), AI Gateway §B6 (processing trigger), i18n §C (notices).
**Extension Points.** New **collection channels** are adapters (WhatsApp, SDK widget, web, verbal, paper — existing consent_type set). New **purposes** register in a purpose catalog. GDPR/international lawful-basis variants extend the resolver.

**Sequence (AI asked to summarize a client's document).**
```
User → AIGateway(§B6): summarize(document X of subject S)
AIGateway → PurposeGate(§A5): isProcessingAllowed(purpose="ai_summary", S, dataClass)
PurposeGate → PolicyEngine(§B7): exemption? → none
PurposeGate → ConsentStore: active consent (S, "ai_summary")? → yes
PurposeGate → AIGateway: {allowed, basis: consent, consentRef}
PurposeGate → Outbox: processing.performed
AIGateway: proceeds → summary  (else: "Consent required to process this document" + collect CTA)
```

**Practical Examples.**
1. A CA runs bulk AI classification on client documents; for 3 clients with no marketing-purpose consent, the gate blocks those and the copilot recommends sending consent requests — purpose-limitation enforced, evidence auto-generated for the RoPA.
2. A data principal withdraws consent; `consent.withdrawn` blocks further processing and the Reasoning engine flags dependent documents for review.

---

## §A6 — Document Lifecycle Engine

**Category: Foundation · Priority: P0 (elevated from P1 — §0.2) · Proposed ADR-0017**

**Purpose.** Own the canonical state machine of the spine entity — the Document — from ingestion through vaulting, versioning, sharing, retention, deletion, and **erasure via crypto-shredding** (resolving the erasure⟷immutable-audit contradiction, ARCHITECTURE_COMPLETION_REVIEW A4). Six engines depend on these states.

**Responsibilities.** Define and enforce Document states/transitions; manage encrypted content (D7 Class-1) + metadata (Class-2) split; versioning (immutable-after-commit §0.4); orchestrate storage (R2) with signed URLs; execute retention lifecycle (with Policy §B7); execute deletion + **crypto-shredding erasure** + certificate; emit all document domain events.

**Scope.** In: document state, versions, content/metadata storage, deletion/erasure. Out: it does not *classify* (§A3), does not *decide* retention rules (§B7 does; this engine *executes* them), does not *index* (§B4 consumes events).

**Components.** `DocumentStore` (metadata, Class-2), `ContentStore` (R2 blobs, Class-1, encrypted), `VersionManager`, `KeyBinder` (per-document key wrapping under workspace keys, D7), `RetentionExecutor`, `DeletionExecutor`, `ShredEngine` (destroys per-subject/per-document keys), `CertificateIssuer`.

**Internal Architecture — the erasure model (A4 made concrete).** Personal data referenced in audit/events uses a **pseudonymous subject key**; any retained PII is **encrypted under a per-subject key** held in the D7 hierarchy. **Erasure = destroy the per-subject key** → data cryptographically irrecoverable, while the audit chain, hashes, and event log remain intact and verifiable. Document *content* similarly wrapped per-document; deleting content = shred the document key + tombstone. This satisfies right-to-erasure **and** immutable audit simultaneously.

**State Machine (Document — the spine).**
```
draft → classified → pending_approval
pending_approval → vaulted            (user Protect)
pending_approval → discarded          (user Ignore/Delete pre-vault)
vaulted → shared / unshared           (share lifecycle, reversible)
vaulted → version_added → vaulted     (new immutable version)
vaulted → retention_warned → retention_grace → deletion_requested
deletion_requested → deletion_validated → deleting → deleted → certified
deleted → erased                      (crypto-shred; audit retained)
any → legal_hold (overrides retention/deletion) → (release) prior state
```

**Inputs.** From §A3 approval (create); `addVersion`, `share/unshare`, `requestDeletion`, `erase(subject)`, `applyLegalHold`.
**Outputs.** Document records + versions; signed content URLs; deletion certificates; events.

**Events Produced.** `document.vaulted · .version_added · .shared · .unshared · .deletion_requested · .deleted · .erased · retention.warning`.
**Events Consumed.** `policy.evaluated` (retention obligations), `consent.withdrawn` (flag for review), `deletion.requested` (from Rights Portal / DSAR).

**API Contracts.** `POST /documents` (from ingestion handoff); `GET /documents/{id}` (metadata); `GET /documents/{id}/content` (signed URL, capability+consent gated); `POST /documents/{id}/versions`; `POST /documents/{id}/share`; `POST /documents/{id}/deletion-request`; `POST /subjects/{id}/erase` (Rights).

**Database Impact.** `documents` (Class-2 metadata, state, version pointer, retention state, subject_key), `document_versions` (immutable), `document_keys` (wrapped under workspace keys), `deletion_requests`, `deletion_certificates`. Content in R2 (D7). Erasure destroys key rows, not audit rows.

**Security.** Content E2EE (D7 Class-1); signed, short-TTL URLs; per-document key wrapping; legal-hold prevents deletion. Erasure is irreversible by design (key destruction).
**Privacy.** Crypto-shredding is the privacy keystone: erasure is *provable* (key gone) without breaking audit. Metadata minimized; special-category classification labels get the D7 sensitive-metadata sub-tier (G2).

**Failure Modes.** R2 unavailable on vault → queue upload (offline path §B9), metadata `pending_upload`, retry. Partial version write → transactional (metadata + content ref commit together or roll back). Shred failure → alarmed, retried; erasure is not "complete/certified" until keys verified destroyed.
**Recovery.** Metadata/state rebuildable from events; content is the one non-rebuildable asset → R2 versioning + backups (D7/§C). A shredded document is intentionally unrecoverable (that is the feature).

**Performance.** Chunked uploads; streaming reads; thumbnails generated async (event-driven). Version reads are pointer lookups. Target: vault handoff < 500 ms (excl. upload), signed URL < 50 ms.

**Offline Behaviour.** Vault-on-approval works offline: encrypt locally, queue upload, metadata committed to local store, synced later (§B9); content immutable so no merge conflict. **Realtime Behaviour.** State changes push to Vault + dashboard widgets.

**Platform Support.** Mobile ✓ (encrypt+queue) · Dashboard ✓ (Class-1 needs WebCrypto client decrypt or Class-3, D7) · Desktop ✓ · Tablet ✓ · API ✓.

**Dependencies.** D7 key hierarchy, R2 storage, Event Backbone §A2, Policy §B7 (retention), Consent §A5 (share/process gate), Ingestion §A3 (create).
**Extension Points.** New document *types* are classification labels (§A3), not lifecycle changes. New *terminal actions* (e.g., archive-to-cold-storage) extend the state machine additively. E-sign (D14, V1.5) attaches a signature-evidence version.

**Sequence (right-to-erasure).**
```
DataPrincipal → RightsPortal: erase my data
RightsPortal → DocumentLifecycle: erase(subject S)
DocumentLifecycle → PolicyEngine(§B7): legal-hold / retention-obligation on S? → none
DocumentLifecycle → ShredEngine: destroy per-subject key(S) + per-document keys(S)
ShredEngine → KeyStore(D7): keys destroyed  (content now unrecoverable)
DocumentLifecycle → CertificateIssuer: erasure certificate (hash-sealed)
DocumentLifecycle → Outbox: document.erased (subject referenced by pseudonym; audit chain intact)
Downstream: KG/search/score projections drop S via the event (rebuildable), audit RETAINS the erasure record
```

**Practical Examples.**
1. Retention expires on a client's KYC doc: Policy emits obligation → `retention_warned` (CA notified) → grace → `deletion_requested` → validated (no legal hold) → deleted + certificate handed to the client as evidence.
2. DSAR erasure: the person is cryptographically removed (keys shredded) yet the auditor can still verify *that* an erasure happened, when, and by whom — both laws satisfied.

---

## §A7 — Migration Architecture (Kavach → Surety)

**Category: Foundation · Priority: P0 · Proposed ADR-0018 · (companion: `MIGRATION_ARCHITECTURE.md` skeleton)**

**Purpose.** The disciplined, verifiable program that evolves the live Kavach schema (tenant-centric, 60+ migrations, 64 functions, real data) into the Surety workspace model **without a big-bang cutover and without a privacy incident** — the highest-risk workstream, made an explicit architecture rather than an implementation afterthought (ARCHITECTURE_COMPLETION_REVIEW A11, D1 strangler decision).

**Responsibilities.** Sequence expand→backfill→contract per table class; transform `tenant → (organization + default workspace)` (D6); migrate RLS policies to the workspace predicate; retrofit the erasure/pseudonym model (A4) and D7 key material; port the 64 functions to workspace-aware, capability-gated versions in dependency order; manage the dual-write window and brand flip; **verify data integrity at every step** (shadow reads, checksums, row-count gates).

**Scope.** In: schema evolution strategy, backfill verification, cutover sequencing, rollback. Out: it is not a feature; it produces no user-facing surface (except the brand flip).

**Components.** `ExpandContractPlanner` (per-table plan), `Backfiller` (idempotent, resumable, verified), `DualWriteBridge` (writes old+new during transition), `ShadowReader` (compares old vs new reads), `IntegrityGate` (row counts + checksums + RLS-equivalence tests), `FunctionPortRegistry` (order + status of the 64 functions), `Rollback`.

**Internal Architecture — expand/backfill/contract.**
1. **Expand:** add `organizations`, `workspaces`, `memberships`, `workspace_id` columns (nullable) alongside `tenant_id`; add outbox, key tables (A2/D7); no behavior change yet.
2. **Backfill:** for each tenant, create an organization + default workspace; populate `workspace_id` from `tenant_id` mapping; wrap existing keys; pseudonymize audit subjects (A4). Idempotent + resumable + **verified** (shadow-read: same rows visible under new RLS as old).
3. **Dual-write:** new code writes both models; reads gradually move to workspace paths behind flags (§A1 feature flags).
4. **Contract:** once shadow reads match for a bake period, drop `tenant_id`, remove old policies/functions.
Brand flip (Kavach→Surety identifiers, app metadata) is a late, reversible step gated on the new shell being READY (D2).

**State Machine (per table).** `legacy → expanded → backfilling → dual_write → verified → contracted`. Any state can `rollback` to the prior.

**Inputs.** Existing schema + data; the target model (D6/A6/D7).
**Outputs.** Migrated schema; per-step integrity reports; a reversible cutover.

**Events Produced.** `migration.step_completed`, `migration.integrity_failed` (halt + alert).
**Events Consumed.** — (driven by the migration runner, not user events).

**API Contracts.** Internal migration runner CLI/jobs; no public API. Uses the existing migration-CI harness **[codebase reality]** extended with integrity gates.

**Database Impact.** This engine *is* database impact — every table. New: `organizations`, `workspaces`, `memberships`, `groups`, `outbox`, `event_log`, key tables, `preferences`, `capability_*`. Transformed: every tenant-scoped table gains `workspace_id`.

**Security.** RLS-equivalence testing (the new workspace predicate must expose exactly what the old tenant predicate did — extend the existing 90-check RLS fuzz suite). Key material migrated under D7 without ever existing in plaintext at rest. Dual-write must not leak cross-tenant during the window (fuzz-gated).
**Privacy.** The A4 pseudonymization retrofit happens here — audit subjects converted to pseudonymous keys so future erasure works on historical data.

**Failure Modes.** Backfill error → resumable from checkpoint; integrity gate failure → **halt, do not proceed** (no silent progress). Dual-write divergence → shadow reader catches it before contract. Brand flip issues → reversible (identifiers only).
**Recovery.** Every step reversible until contract; contract only after a verified bake period; backups before each contract.

**Performance.** Backfill batched off-peak; dual-write adds a bounded write cost during the window only (removed at contract).

**Offline / Realtime.** N/A (operational migration). Live users experience zero downtime (expand/contract is online).

**Platform Support.** Backend/infra only. Clients switch to workspace APIs behind flags (§A1).

**Dependencies.** D6 (target model), A6 (document/erasure), D7 (keys), A2 (outbox introduction), existing migration CI.
**Extension Points.** The expand/contract + integrity-gate pattern becomes the **standard for all future schema changes** post-freeze (ADR-governed) — this engine institutionalizes safe migration.

**Sequence (one table).**
```
Runner → ExpandContractPlanner: plan(pii_inventory)
Runner: ALTER add workspace_id (nullable), add outbox
Backfiller: for each tenant → org+default workspace; set workspace_id; verify counts+checksums
IntegrityGate → ShadowReader: rows visible under new RLS == old RLS ?  → pass
Runner: enable dual_write (flag)
... bake period, shadow reads match ...
IntegrityGate: pass over bake window
Runner: contract → drop tenant_id + old policies
Outbox: migration.step_completed(pii_inventory, contracted)
```

**Practical Examples.**
1. `consent_artifacts` migrates: each tenant's consents move under its default workspace; the existing consent SDK keeps working (dual-write) until the workspace-aware function is verified, then contracts — zero downtime, verified equivalence.
2. Audit pseudonymization: historical audit rows get subject pseudonyms so a future erasure request can crypto-shred a person who existed pre-migration.

---

# SECTION B — P1 PLATFORM ENGINES

*Architecture blueprints — detailed enough to build against without redesign. Each defined before its owning module is implemented.*

---

## §B1 — Navigation Engine
**Category: Platform · Priority: P1 · Proposed ADR-0023**

- **Purpose.** Render the platform skeleton (grouped drawer D12, bottom nav, top bar, command palette) as a capability- and maturity-aware, customizable structure — one navigation system, not per-screen wiring.
- **Responsibilities.** Resolve the drawer/nav for (role, template, capabilities, preferences); host the **Command Registry** (B13: every action registers a command; palette renders the capability-filtered set); enforce the fixed group skeleton with customizable order/visibility within (G5); render maturity chips.
- **Scope / Components.** `NavModel` (groups: Core/Intelligence/Governance/Platform — D12), `CommandRegistry`, `PaletteRenderer`, `NavResolver` (composes §A1 verdicts + §A4 nav prefs + §B2 template). Not: it doesn't define screens, only routes to them.
- **Internal Architecture.** Nav items are declarations `{id, group, route, requiredCapability, command?}`; the resolver filters by §A1 and orders by §A4 (`nav` key, within fixed groups); the palette is a thin renderer over the Command Registry filtered by §A1.
- **State Machine.** — (stateless render); command execution states delegate to the target engine.
- **Inputs/Outputs.** In: context. Out: resolved nav tree + palette command set.
- **Events.** Produces `navigation.item_opened` (telemetry, D15). Consumes `capability.*`/`preference.changed` (re-resolve).
- **API Contracts.** Client-resolved from the capability manifest (§A1) + preferences (§A4); no dedicated API.
- **Database Impact.** Nav customization stored as `preferences` keys (§A4). Command registry is code-owned.
- **Security/Privacy.** A hidden nav item's route is still capability-guarded server-side (never rely on hiding). Telemetry per D15.
- **Failure/Recovery.** Missing capability → item hidden (fail-safe). Palette degrades to a static fallback list if the registry fails.
- **Performance.** Nav resolves from the cached manifest; palette is client-side fuzzy search over a bounded registry.
- **Offline/Realtime.** Fully offline (cached manifest+prefs); live re-resolve on capability/pref change.
- **Platform Support.** Mobile ✓ (drawer + bottom nav) · Dashboard ✓ (sidebar + Cmd-K) · Desktop ✓ (Cmd-K primary) · Tablet ✓ · API ✓ (nav config endpoint optional).
- **Dependencies.** §A1, §A4, §B2 (template nav defaults).
- **Extension Points.** New modules register nav items + commands; future workflow actions (§D) register as commands.
- **Sequence.** `Client → NavResolver: resolve(ctx) → filter(§A1) → order(§A4) → tree`; `User → Palette: "renew consent" → CommandRegistry.filter(§A1) → execute → ConsentEngine`.
- **Example.** A hospital template shows "Patients" where CA shows "Clients" (terminology via §B2), Governance group shows Compliance Center only to org roles, Cmd-K "generate DPDP report" appears only if the user has `reports.dpdp`.

## §B2 — Organization Lifecycle Engine
**Category: Platform · Priority: P1 · Proposed ADR-0024 (+ADR-0020 tenancy)**

- **Ownership (frozen).** The Organization Lifecycle Engine owns: **Identity · Organizations · Workspaces · Memberships · Invitations · Workspace Switching** (plus Groups, Template Descriptors, Role Assignments). **Identity is a distinct bounded context with a single owner, co-located within the Organization Lifecycle module** — no separate engine is required. Ownership split with Capability Resolution (§A1): Organization Lifecycle owns **Users, Groups, Roles, Workspace Memberships, and Role Assignments**; it **never defines permissions** (Capability Resolution owns Permission Definitions/Capabilities/Permission Sets). Membership/role facts are published as events (`membership.changed`, etc.) that §A1 consumes as a read model; §A1 is never called synchronously by, nor synchronously calls, this engine.
- **Purpose.** Own organizations, workspaces, memberships, groups, invitations, **identity (the person, authentication, sessions, devices, invitation-linking)**, and **Template Descriptor** instantiation — the runtime that makes "one identity, many workspaces; one platform, many templates" real (D6).
- **Responsibilities.** Create/configure orgs + workspaces (auto-default workspace, D6); instantiate **Template Descriptors** (enabled capabilities, role set, default layouts/nav/widgets/reports/policies, **terminology map**, theme) into new workspaces; manage memberships (user×workspace×role) and groups (departments/teams/clients as labels); invitation lifecycle across all channels (email/WhatsApp/SMS/QR/link/CSV/SCIM/AzureAD/GWS) with **cross-workspace-isolation-preserving identity linking** (org A never learns a user is in org B); workspace switching (context swap, no reload).
- **Scope / Components.** `OrgStore`, `WorkspaceStore`, `MembershipStore`, `GroupStore`, `InvitationManager`, `IdentityResolver` (link invitations to one identity by verified contact, isolation-preserving), `TemplateRegistry` (descriptor schema + versioning), `TemplateInstantiator`, `SwitcherContext`.
- **Internal Architecture.** Template Descriptor is **data** (not code): instantiation *copies* defaults into the workspace's §A4 org/workspace layers (so later template changes don't stomp customizations — Part D3). Identity resolution: an invite to a verified contact links to an existing identity but **membership existence is never revealed across workspaces** (INV-3).
- **State Machine.** Invitation: `sent → viewed → accepted → active → revoked/expired`. Membership: `invited → active → suspended → removed`. Workspace: `creating → active → archived`.
- **Inputs/Outputs.** In: create-org, invite, accept, switch. Out: org/workspace/membership records; switcher context (data scope, capability manifest, theme, AI context, notification scope).
- **Events.** Produces `workspace.created · member.invited · member.joined · member.removed · workspace.switched`. Consumes `plan.changed` (seat limits).
- **API Contracts.** `POST /organizations`, `POST /workspaces`, `POST /invitations`, `POST /invitations/{token}/accept`, `GET /me/workspaces` (switcher), `POST /me/active-workspace`.
- **Database Impact.** `organizations`, `workspaces`, `memberships`, `groups`, `invitations`, `template_descriptors` (versioned), `identities` (+ contact-verification, isolation-preserving links).
- **Security/Privacy.** The most sensitive multi-tenant surface: invitation hijacking, workspace-switch confused-deputy, cross-workspace linkage leakage — all guarded by INV-3 + isolation-preserving identity resolution. Invitation tokens single-use, expiring, capability-scoped.
- **Failure/Recovery.** Failed invite → resend; orphaned membership on org delete → cascade rules; switch failure → stay in current context (never partial-switch).
- **Performance.** Switching swaps cached scopes (manifest §A1, prefs §A4, realtime channels §B9) — target < 300 ms, no reload (PU §7).
- **Offline/Realtime.** Switcher context cached; invitations require online. Membership changes push live (unlock/lock).
- **Platform Support.** Mobile ✓ (switcher, invite) · Dashboard ✓ (org admin, member mgmt, SCIM) · Desktop ✓ · Tablet ✓ · API ✓ (SCIM/provisioning).
- **Dependencies.** §A1 (roles→capabilities), §A4 (template defaults seed), §A2, Billing §C (seats), Identity/auth.
- **Extension Points.** New org **templates** = new descriptors (data). Custom/org-defined roles + templates (D6). **Module Registry (§D)** lets templates enable third-party modules.
- **Sequence.** `CA → InvitationManager: invite(client, phone)`; `Client → accept(token)`; `IdentityResolver: link-or-create identity (isolation-preserving)`; `TemplateInstantiator: create personal-vault workspace from Individual descriptor`; `Outbox: member.joined`.
- **Example.** Rahul is invited by his CA, lawyer, and hospital → one identity, three workspaces, each org blind to the others; switching between them re-scopes everything in <300 ms.

## §B3 — Widget Engine
**Category: Platform · Priority: P1 · Proposed ADR-0025**

- **Purpose.** The Mission-Control substrate: independent, resilient, capability-gated, realtime, customizable widgets with a formal contract and lifecycle (ARCHITECTURE_COMPLETION_REVIEW B1).
- **Responsibilities.** Define the **Widget Manifest** + **lifecycle**; batch widget data (solve dashboard N+1); isolate widget failures (one crash never white-screens Mission Control); route realtime updates to subscribing widgets; render maturity chips; persist layout via §A4; power the widget gallery (first-party at launch, marketplace-shaped for §D).
- **Scope / Components.** `WidgetManifest` (`id, version, requiredCapabilities, dataSources[], refreshPolicy, realtimeChannels[], sizes[S/M/L], states`), `WidgetHost` (lifecycle + error boundary), `DataBatcher`, `WidgetRegistry`, `Gallery`.
- **Internal Architecture.** Lifecycle: `register → resolve(§A1) → mount → hydrate(batched dataSources) → subscribe(realtime) → refresh|error→retry → unmount`. The host **batches** all visible widgets' declared `dataSources` into one hydration call; each widget renders inside an **error boundary** (failure → its own error state only).
- **State Machine (a widget instance).** `hidden(no capability) → loading → ready → refreshing → error→retry → stale(offline) → unmounted`.
- **Inputs/Outputs.** In: manifest + context. Out: rendered widget + telemetry.
- **Events.** Consumes its declared `realtimeChannels` (event types from §A2) to refresh; produces `widget.opened/interacted` (telemetry).
- **API Contracts.** `POST /dashboard/hydrate {widgetIds[]}` → batched data; layout via §A4 `layout` key.
- **Database Impact.** `widget_registry` (+maturity), layout in `preferences` (§A4).
- **Security/Privacy.** Widget visibility AND its data endpoints are the same §A1 check (enforced twice). Telemetry per D15.
- **Failure/Recovery.** Widget error → isolated error state + retry; a failing widget never affects siblings or the shell.
- **Performance.** Batched hydration (one call, not N); virtualization for list widgets; per-widget refresh policy prevents thundering herds. Target: Mission Control interactive < 1.5 s on mid device with 6 widgets.
- **Offline/Realtime.** Widgets render last-known data with a freshness indicator offline (stale state); realtime events patch subscribing widgets live; **realtime updates emit polite ARIA live-region announcements** (E-a11y).
- **Platform Support.** Dashboard ✓ (primary) · Mobile ✓ (home widgets) · Tablet ✓ · Desktop ✓ · API — (n/a).
- **Dependencies.** §A1, §A2, §A4, and each widget's backing engine.
- **Extension Points.** New widgets register a manifest; versioning + permission declaration make them **marketplace-ready** (§D Marketplace SDK) — third-party widgets slot into the same host with sandboxing.
- **Sequence.** `Dashboard → resolve visible widgets(§A1) → DataBatcher.hydrate(dataSources) → mount each in error boundary → subscribe(realtime)`; `Event document.vaulted → VaultSummary + Score widgets patch + announce`.
- **Example.** The score widget crashes on a malformed payload → shows "couldn't load score, retry"; every other widget and the shell stay perfectly alive.

## §B4 — Search Engine
**Category: Platform · Priority: P1 (federation architecture settled at P0 via D7 — §0.2) · Proposed ADR-0026**

- **Purpose.** Universal, permission-filtered, natural-language search that is honest across the E2EE boundary: metadata always (server), content locally (device), content-in-cloud only by consent (ARCHITECTURE_COMPLETION_REVIEW A6).
- **Responsibilities.** Federate a **server-side lexical+semantic index over Class-2 metadata** and an **on-device index over Class-1 content**; RLS/capability-filter all results; parse natural-language queries; merge + rank + label result provenance (device vs cloud); expose facets.
- **Scope / Components.** `MetadataIndexer` (server, event-driven), `DeviceIndexer` (on-device, content), `QueryParser` (NL→structured), `Federator` (merge+rank), `PermissionFilter`.
- **Internal Architecture.** Server index built by §A2 consumers over Class-2 metadata (classifications, titles, entity references, tags); on-device index built by §A3 over OCR text + on-device embeddings; the client federates both. Server-side **semantic content** search is a **D7 Class-3 opt-in** (embeddings of content = partial decryption, never default).
- **State Machine.** — (query is request/response); index maintenance is event-driven.
- **Inputs/Outputs.** In: query + context. Out: ranked, provenance-labeled, permission-filtered results + facets.
- **Events.** Consumes `document.*`, `consent.*`, etc. (index maintenance). Produces `search.performed` (telemetry, no query content per D15 unless opted).
- **API Contracts.** `GET /search?q=&facets=` (metadata, server); on-device search runs locally; client merges.
- **Database Impact.** `search_index` (Postgres FTS + embeddings for Class-2); device index local. Rebuildable from events (§0.4).
- **Security/Privacy.** **Permission-filtered retrieval is a security invariant** — embeddings/results never cross RLS/capability boundaries (INV-1/3). No server index of Class-1 content. Query telemetry minimized (D15).
- **Failure/Recovery.** Index corruption → replay from event log. Device index unavailable → metadata-only results with a notice. Semantic model down → lexical fallback.
- **Performance.** Server lexical < 100 ms; semantic budgeted; device index bounded by vault size. Pagination is the §33 cursor contract.
- **Offline/Realtime.** Device content search fully offline; server metadata search online; index updates via realtime events.
- **Platform Support.** Mobile ✓ (federated) · Dashboard ✓ (server metadata; Class-1 content needs client decryption or Class-3) · Desktop ✓ · Tablet ✓ · API ✓ (metadata search).
- **Dependencies.** §A2 (index maintenance), §A3 (device index build), D7 (boundary), §A1 (filter), §B6 (NL parsing, semantic).
- **Extension Points.** New searchable entity types register indexers; semantic upgrades behind Class-3; future cross-workspace search (with explicit consent) as a federation extension.
- **Sequence.** `User → "PAN uploaded by CA last year"`; `QueryParser → {type:PAN, source:connector, timeRange}`; `Federator → server metadata index (filtered §A1) + device content index → merge/rank → labeled results`.
- **Example.** "Show my medical documents" returns Class-2 matches from the server (classified medical) merged with on-device OCR-text matches — content never left the phone.

## §B5 — Notification Engine
**Category: Platform · Priority: P1 · Proposed ADR-0027**

- **Purpose.** Event-driven, preference-governed, multi-channel notifications that inform without spamming (ARCHITECTURE_COMPLETION_REVIEW B4).
- **Responsibilities.** Trigger from domain events (§A2); route each **category** per the user **preference matrix** (category×channel); deliver idempotently with retry + provider fallback; batch **digests**; respect quiet hours + workspace notification policy; render **branded (§A9) + localized (§C i18n)** templates.
- **Scope / Components.** `NotificationRouter`, `PreferenceMatrix` (via §A4), `ChannelAdapters` {push/FCM, email, SMS, WhatsApp/Gupshup, in-app}, `DigestBatcher`, `TemplateEngine`, `DeliveryTracker`.
- **Internal Architecture.** Events → Router maps event→category→channels (per §A4 matrix) → renders localized/branded template → ChannelAdapter delivers idempotently (dedupe on event_id) with fallback ordering → DeliveryTracker records status; low-priority categories aggregate in the DigestBatcher.
- **State Machine (a notification).** `triggered → routed → rendered → dispatching → delivered|failed→retry|suppressed(quiet-hours/prefs)`.
- **Inputs/Outputs.** In: domain events + prefs. Out: delivered notifications across channels; delivery events.
- **Events.** Consumes many domain events; produces `notification.dispatched/delivered/failed`.
- **API Contracts.** `GET/PUT /notification-preferences` (the matrix); `GET /notifications` (in-app inbox feed).
- **Database Impact.** `notifications` (per user), `notification_preferences` (matrix, via §A4), `delivery_log`.
- **Security/Privacy.** Content-minimized payloads (deep-link, not data). Channel PII (phone/email) segregated. WhatsApp/SMS consent respected.
- **Failure/Recovery.** Channel down → fallback channel + retry; idempotency prevents dupes on retry; digest ensures no flood.
- **Performance.** Async off the event bus; batched digests; rate-limited per user/channel.
- **Offline/Realtime.** In-app notifications sync on reconnect; push works while app closed; realtime for live in-app.
- **Platform Support.** Mobile ✓ (push + in-app) · Dashboard ✓ (in-app + email) · Desktop ✓ · Tablet ✓ · API — (webhooks out §D).
- **Dependencies.** §A2, §A4 (matrix), §A9 (branding), §C i18n, channel providers.
- **Extension Points.** New channels = new adapters; new categories register; customer webhook delivery (§D).
- **Sequence.** `Event consent.expiring → Router: category=consent, user routes to push+email → render(localized) → dispatch → track`.
- **Example.** "5 consents expire this week" arrives as one digest push (not 5), branded to the CA firm, in the user's language, deep-linking to the Consent Center.

## §B6 — AI Gateway
**Category: Platform · Priority: P1 · Proposed ADR-0028**

- **Knowledge Graph ownership (frozen).** The **AI Gateway owns the Knowledge Graph.** The Knowledge Graph is a **rebuildable read model** populated **exclusively from Event Backbone events** (§A2 consumers project into it); it is never written directly. The **Search Engine (§B4) and the AI Gateway consume** the Knowledge Graph. The **Document Lifecycle Engine (§A6) never writes directly to the Knowledge Graph** — it emits domain events, and the projection consumers derive graph nodes/edges from those events. Because it is a projection of the immutable event log, the Knowledge Graph is fully rebuildable (`replay`), and a corrupted graph is a rebuild, never a data-loss event.
- **Purpose.** The single controlled path for all AI: permission-scoped context assembly, on-device/cloud routing (D8), guardrails + confidence + hallucination flags, cost metering (D13), and CI-gated evals — so "AI everywhere" is safe, affordable, and consistent (ARCHITECTURE_COMPLETION_REVIEW B5).
- **Responsibilities.** Route OCR/classification/PII/summarize/reason/copilot to on-device or cloud (D8, consent-gated §A5); assemble **permission-scoped retrieval** (only what §A1+RLS allow — retrieval is an ACL surface); enforce prompt-injection + hallucination guards (existing heritage); **meter cost** against entitlements (D13/D4); cache; gate promotions with an **eval harness in CI**; produce confidence + explanations (PU §15).
- **Scope / Components.** `ModelRouter` (on-device/cloud registry), `ContextAssembler` (permission-scoped RAG over KG/vault), `Guardrails` (injection + hallucination), `ConfidenceScorer`, `CostMeter`, `ResponseCache`, `EvalHarness`.
- **Internal Architecture.** Every AI call → PurposeGate (§A5) → ContextAssembler (retrieval respects §A1+RLS, the key security property) → ModelRouter (D8: on-device first, cloud fallback consented) → Guardrails → ConfidenceScorer → CostMeter (decrement D13 allowance) → cache. Copilot, Insights, Reasoning, Scanner classification, and future agents are all *clients* of this gateway.
- **State Machine.** — (request/response); async for long generations (report copilot) via job queue.
- **Inputs/Outputs.** In: AI request {task, subject, context refs}. Out: result + confidence + explanation + cost.
- **Events.** Produces `processing.performed` (via §A5), `ai.generated`, `ai.cost_metered`. Consumes model-registry updates.
- **API Contracts.** Internal `AIGateway.invoke(task, ctx)`; external `POST /copilot/query` (scoped). Not a raw model passthrough.
- **Database Impact.** `ai_usage` (metering), `model_registry` (versions, on-device/cloud), `ai_cache`.
- **Security/Privacy.** **Permission-scoped retrieval** prevents cross-tenant/cross-permission leakage (the #1 AI risk). On-device for Class-1 (D7/D8); cloud only consented. No content in logs (D15).
- **Failure/Recovery.** Model down → fallback model or deterministic degradation (§C Error framework: hide AI panels calmly). Guardrail trip → refuse + explain. Eval regression → block promotion.
- **Performance.** On-device common path (zero marginal cost, D8); cloud budgeted; cache hot prompts; **AI-cost-per-DAU tracked from day one** (G6).
- **Offline/Realtime.** On-device AI works offline; cloud features require online + consent; streaming responses realtime.
- **Platform Support.** Mobile ✓ (on-device + cloud) · Dashboard ✓ (cloud; Class-1 needs client context) · Desktop ✓ · Tablet ✓ · API ✓ (copilot).
- **Dependencies.** §A5 (purpose gate), §A1 (scoping), §A2, KG §B6-adjacent, D7/D8, entitlements §C.
- **Extension Points.** New models register; new AI tasks/agents are gateway clients; RAG sources extend; the **AI Memory Engine (§D)** plugs in as long-term context.
- **Sequence.** `Copilot → AIGateway.invoke("answer", ctx)`; `→ PurposeGate → ContextAssembler(scoped) → Router(on-device/cloud) → Guardrails → Confidence → CostMeter → response(cited)`.
- **Example.** "Which client has missing consent?" → gateway assembles only the user's authorized clients (scoped retrieval), reasons over the KG, returns an answer citing the specific consent records, decrements the AI meter, all guard-checked.

## §B7 — Policy Engine
**Category: Platform · Priority: P1 · Proposed ADR-0029**

- **Purpose.** Evaluate structured privacy/retention/sharing/encryption policies over documents and emit obligations/violations that drive retention, recommendations, and the score — the engine behind the compliance moat (ARCHITECTURE_COMPLETION_REVIEW B3).
- **Responsibilities.** Represent policies as structured rules `{scope, condition, obligation, priority}`; evaluate on ingestion + relevant events + schedule; resolve multi-policy conflicts (priority + most-restrictive); drive the retention state machine (§A6); provide lawful-basis exemptions to the Consent gate (§A5); be jurisdiction-aware (roadmap).
- **Scope / Components.** `PolicyStore`, `RuleEvaluator`, `ConflictResolver`, `ObligationEmitter`, `RetentionScheduler`, `JurisdictionResolver`.
- **Internal Architecture.** Policies are data (not code); evaluation triggered by `document.ingested`/`policy.updated`/scheduled ticks; conflicts resolved deterministically (explicit priority, then most-restrictive). Existing `dpdp_rules`/`dpdp_obligations` are the seed **[codebase reality]**.
- **State Machine (retention obligation).** drives §A6: `active → warn → grace → deletion_requested` (+ legal-hold override).
- **Inputs/Outputs.** In: documents + policies + events. Out: obligations, violations, exemptions, recommendations.
- **Events.** Produces `policy.evaluated · policy.violated · retention.warning`. Consumes `document.*`, `consent.*`, scheduled ticks.
- **API Contracts.** `GET/POST /policies`, `GET /policies/evaluations?documentId=`.
- **Database Impact.** `policies`, `policy_evaluations`, `obligations` (workspace-scoped).
- **Security/Privacy.** Policy authorship capability-gated (`manage.policies`). Evaluations feed evidence (RoPA) automatically.
- **Failure/Recovery.** Evaluation error → document flagged for manual policy review (never silently non-compliant). Rebuildable from events.
- **Performance.** Evaluate on-write + scheduled sweeps; index by scope.
- **Offline/Realtime.** Evaluation is server-side; results push to dashboard.
- **Platform Support.** Dashboard ✓ (authoring) · Mobile ✓ (view/recommendations) · API ✓.
- **Dependencies.** §A6 (retention execution), §A5 (exemptions), §A2, §B8 (score inputs).
- **Extension Points.** Policy DSL extends; jurisdiction packs (GDPR/CCPA) as policy sets; enterprise automation (D8 formula) as EA policies.
- **Sequence.** `document.ingested → RuleEvaluator: retention 7y, consent required → ObligationEmitter → (later) retention.warning → §A6`.
- **Example.** A medical record gets a 7-year retention + encryption obligation; at expiry the engine drives §A6 to warn→grace→delete→certify, and the whole chain becomes RoPA evidence.

## §B8 — Privacy Score Engine
**Category: Platform · Priority: P1 · Proposed ADR-0030**

- **Purpose.** Compute an explainable privacy/compliance score at personal/workspace/org scope, recomputed on events, with per-point attribution (PU §11/§29; ARCHITECTURE_COMPLETION_REVIEW B2).
- **Responsibilities.** Define scored **signals** (consent coverage, retention compliance, sharing exposure, security posture, discovery completeness…), each producing a sub-score + human-readable reason; composite; snapshot for trend; recompute on relevant domain events; serve breakdown-on-tap.
- **Scope / Components.** `SignalRegistry`, `ScoreComputer`, `AttributionBuilder`, `TrendStore`.
- **Internal Architecture.** Event-driven recompute (§A2 consumer); each signal is a pure function of workspace state → (sub-score, reason); composite weighted; snapshotted. Same engine at personal/workspace/org scope (D6). **[codebase reality]** compute-compliance-score is the seed.
- **State Machine.** — (recompute on events); trend = time series of snapshots.
- **Inputs/Outputs.** In: workspace state + events. Out: composite score + per-signal breakdown + trend.
- **Events.** Produces `score.recomputed`. Consumes `consent.*`, `document.*`, `policy.violated`, `connector.synced`, etc.
- **API Contracts.** `GET /score?scope=&workspaceId=` (with breakdown), `GET /score/trend`.
- **Database Impact.** `score_snapshots` (rebuildable from events, §0.4).
- **Security/Privacy.** Score is Class-2 derived; attribution reasons never expose others' data (INV-3).
- **Failure/Recovery.** Recompute idempotent; rebuildable from the event log.
- **Performance.** Incremental where possible; debounced recompute on bursts.
- **Offline/Realtime.** Last score cached; live recompute pushes to hero/widgets (PU §28).
- **Platform Support.** Mobile ✓ · Dashboard ✓ · API ✓.
- **Dependencies.** §A2, §B7 (policy signals), §A5 (consent signals), §A6 (retention signals).
- **Extension Points.** New signals register; org/department roll-ups; benchmark comparisons (future).
- **Sequence.** `consent.granted → ScoreComputer recompute(consent-coverage↑) → score.recomputed → hero widget animates 82→85 with "consent coverage improved"`.
- **Example.** Tapping the score opens: consent coverage 90% (+), retention 2 overdue (−), sharing exposure low (+) — each explained, each linking to the fix.

## §B9 — Sync Engine
**Category: Foundation · Priority: P1 (conflict-policy is P0 §0.4) · Proposed ADR-0021**

- **Purpose.** Reconcile offline queues, realtime pushes, and E2EE keys into one coherent, conflict-safe synchronization model — where the "vault came back after delete" class of bugs is designed out (ARCHITECTURE_COMPLETION_REVIEW A5).
- **Responsibilities.** Own the offline write queue, per-device/per-workspace sync cursor, tombstones, the **reconnection state machine**, conflict resolution per §0.4 policy, per-workspace **key-cache** for offline E2EE, and treat realtime as cache-warming over the sync log (not a separate truth).
- **Scope / Components.** `WriteQueue`, `SyncCursor`, `Reconciler` (per-entity-class strategy §0.4), `TombstoneStore`, `KeyCache` (D7, remote-wipe-aware), `RealtimeBridge`.
- **Internal Architecture.** Offline mutations enqueue with idempotency keys → on reconnect, the state machine replays queue → server applies + returns authoritative state → Reconciler resolves conflicts by entity class (§0.4: LWW / append-only-surface-conflict / immutable-version / rebuild) → cursor advances → re-subscribe realtime → reconcile missed events from the log. Keys cached per workspace for offline decrypt, evicted on remote-wipe.
- **State Machine (device sync).** `online → offline(queuing) → reconnecting → replaying → reconciling(conflicts?) → synced`; conflict on legal artifacts → `conflict_surfaced` (user resolves).
- **Inputs/Outputs.** In: local mutations + server state + realtime events. Out: reconciled consistent state + surfaced conflicts.
- **Events.** Produces queued domain events into the outbox on sync; consumes realtime pushes.
- **API Contracts.** `POST /sync/push {mutations[], cursor}`, `GET /sync/pull?cursor=` (delta), realtime channel subscription.
- **Database Impact.** Server-side: version columns / append semantics per §0.4; client-side: local store + queue + cursor.
- **Security/Privacy.** Offline key-cache is remote-wipe-evictable (device loss); queued mutations re-validated against §A1 on sync (a since-revoked capability fails safely).
- **Failure/Recovery.** Missed realtime event → recovered by next pull (realtime is optimization). Conflict on consent/deletion → surfaced, never silently merged. Queue never lost (durable local).
- **Performance.** Delta sync via cursor; batched push; debounced realtime.
- **Offline/Realtime.** This engine *is* the offline+realtime contract; every other engine defers to it for the interaction model.
- **Platform Support.** Mobile ✓ (primary) · Desktop ✓ · Tablet ✓ · Dashboard ✓ (lighter — mostly online) · API ✓ (sync endpoints).
- **Dependencies.** §A2 (log as recovery source), D7 (keys), §A1 (revalidation), §A6 (immutable versions).
- **Extension Points.** New entity classes pick a §0.4 strategy; CRDT strategy could be added for a specific collaborative entity later (ADR).
- **Sequence.** `Device offline: delete tag (LWW), add consent (append)`; `reconnect → push queue → server applies tag delete (LWW ok), consent append (no conflict) → cursor++ → re-subscribe → reconcile missed → synced`.
- **Example.** Two devices edit the same document's tags offline; on sync, LWW resolves tags deterministically; but if both recorded conflicting consent decisions, the user is shown an explicit conflict — the law-sensitive artifact is never auto-merged.

---

# SECTION C — P2 PLATFORM ENGINES (required before GA, not Sprint-1 blockers)

*Documented to architecture + responsibilities + extension-points + implementation-expectations depth. Each entry explains why it is P2 (needed before GA) rather than P0/P1.*

## §C1 — Billing & Entitlement Engine
**Category: Platform · Priority: P2 · Proposed ADR-0031**
- **Why P2 (not P0/P1).** Entitlement *resolution* is already inside the Capability Engine (§A1, P0); the *billing/provider integration* (Razorpay, invoices, webhooks, GST — D10) is only needed when we charge money = before GA, and can follow the free-tier launch. It is not a Sprint-1 blocker because the platform functions on free-tier entitlements without it.
- **Responsibilities.** Plans↔entitlements mapping (feeds §A1); Razorpay subscriptions + e-mandates; **GST-compliant invoicing** (accountant-signed config, D10); usage metering integration (D13 AI-analysis counters); dunning; web-first checkout (no app-store IAP, D10).
- **Architecture.** Provider abstracted behind an internal billing interface (Razorpay now, Stripe international later, D10); webhooks signed + idempotent; entitlements published to §A1 via `plan.changed` events; usage counters (D13) enforce free-tier caps server-side.
- **Extension points.** Second provider (Stripe) behind the same interface; add-ons/AI-credits; per-seat/per-client expansion (D4).
- **Implementation expectations.** Entitlement schema stable from Phase 1 (so §A1 can gate); provider integration lands before GA; GST config reviewed by a qualified accountant before first invoice.
- **Platform/Deps.** Dashboard (web checkout) + API; depends §A1, §A2, D13 counters.

## §C2 — Reports & Evidence Engine
**Category: Feature · Priority: P2 · Proposed ADR-0032**
- **Why P2.** Reports/evidence are the compliance *deliverable* (READY-ish at launch per D2 for core reports) but the *generalized engine* (templates, scheduling, all formats, sealed bundles) is needed before GA, not Sprint-1; core DPDP/audit reports can ship on a minimal path first.
- **Responsibilities.** Template engine bound to **permission-scoped queries**; async generation via job queue with progress; pluggable renderers (PDF/Excel/CSV/JSON); **cryptographically sealed evidence bundles** (hash+signature tied to the audit chain — existing evidence-bundle seed); scheduled reports (cron→events); report versioning/reproducibility.
- **Architecture.** Generation is async (large reports don't block); evidence bundles assemble from audit (§A2 audit lane) + documents (§A6); sealing ties to the hash chain (A4-compatible).
- **Extension points.** New report types/templates; jurisdiction packs (GDPR); customer-scheduled reports; white-label report branding (§A9).
- **Implementation expectations.** Core reports (Privacy/DPDP/Client/Audit) at launch on a direct path; the engine generalizes them before GA.
- **Platform/Deps.** Dashboard + API; depends §A2, §A6, §A1, §C i18n.

## §C3 — Localization / i18n Engine
**Category: Platform · Priority: P2 (string-externalization discipline is P1) · Proposed ADR-0033**
- **Why P2.** The full engine (RTL, locale formatting, localized AI/reports/notifications) is needed before GA given India's languages + international roadmap; but the **critical discipline — externalize all strings from line one — is P1** (cheap now, ruinous to retrofit). So the *discipline* starts immediately; the *engine* completes before GA.
- **Responsibilities.** Externalized string catalog; locale resolution via the §A4 cascade (user→workspace→org→platform); locale-aware date/number/currency; RTL-ready layout tokens; localized notifications (§B5), AI responses (§B6 respond-in-locale), reports (§C2); the terminology layer (§B2) resolves through i18n.
- **Architecture.** i18n is a cross-cutting concern, not a UI-only layer; the AI Gateway honors locale; notification/report templates are localized resources.
- **Extension points.** New languages = new catalogs; international expansion; per-workspace default locale.
- **Implementation expectations.** No hard-coded user-facing strings ever (enforced in review from Phase 1); full engine before GA. Existing 5-language consent templates seed it.
- **Platform/Deps.** All platforms; depends §A4, §B5, §B6, §C2.

## §C4 — Telemetry & Analytics Engine (privacy-preserving)
**Category: Platform · Priority: P2 · Proposed ADR-0034**
- **Why P2.** Product needs behavioral insight before GA, but launch can begin with minimal instrumentation; the governed engine (D15 policy) must exist before GA and before any scale.
- **Responsibilities.** Pseudonymous, aggregate-first product telemetry per **D15** (event names only, never content-derived properties); event-schema review gate; India-region storage; ≤13-month retention; consumer opt-out, enterprise opt-in; scrubbed crash reporting; published policy.
- **Architecture.** Server-side event relay (no third-party client SDKs shipping raw data); telemetry is a *separate lane* of the Event Backbone (§A2) with the D15 no-content rule enforced at schema-registration.
- **Extension points.** Enterprise workspace-scoped analytics (their DPA); the AI Learning-correction telemetry is a *separate, consented* stream.
- **Implementation expectations.** The "every interaction tracked" line is struck (D15); the schema-review gate is wired into code review before scale.
- **Platform/Deps.** All; depends §A2. **Strike from canon:** the Dashboard prompt's "Everything." tracking line.

## §C5 — Error & Resilience Framework
**Category: Foundation · Priority: P2 (basic error handling is per-module from P1) · Proposed ADR-0035**
- **Why P2.** Modules ship with basic error/empty/loading states from the start (per-screen, P1 discipline); the *unified taxonomy + degradation contracts* harden before GA (a platform must degrade gracefully when a dependency wobbles). Foundation in role, P2 in timing — the clearest Category≠Priority example.
- **Responsibilities.** Canonical error classes (network/permission/validation/server/conflict/offline) with standard UI treatments; **degradation contracts per dependency** (AI down → deterministic data + calm notice; R2 down → queue + cached; realtime down → sync polling §B9; connector down → status + reconnect); retry/circuit-breaker policies; shared error-boundary + empty-state components (with §B3 widget isolation).
- **Architecture.** A cross-cutting library + a documented degradation matrix; every engine declares its degradation behavior.
- **Extension points.** New dependencies declare a degradation contract; new error classes register treatments.
- **Implementation expectations.** "No dead ends, no white screens" (PU) becomes systemic before GA, not per-screen heroics.
- **Platform/Deps.** All; depends §B3, §B9, §B6.

## §C6 — Observability & Performance-Budget Engine
**Category: Platform · Priority: P2 · Proposed ADR-0036**
- **Why P2.** You can launch cohorts with basic logging; SLOs, tracing, and enforced performance budgets must exist before *GA/scale* (the "120 FPS / billions of documents" claims need budgets or the premium brand dies on low-end Android).
- **Responsibilities.** Structured logging + trace propagation (correlation IDs from the §A2 envelope: mobile→edge→db); metrics catalog; **SLOs + error budgets per capability**; health checks; a **Performance Budget** table (cold-start, frame, payload, on-device model-size, bundle-size by device tier) enforced in CI; the pagination/virtualization contract (P1 for lists).
- **Architecture.** Observability rides the event correlation IDs; budgets are CI gates; feature flags (§A1) enable safe rollout/rollback.
- **Extension points.** Per-capability SLOs; enterprise status page; capacity planning for the security-review pipeline (D0 guardrail 2).
- **Implementation expectations.** Pagination = cursor contract from P1; full SLO/budget enforcement before GA.
- **Platform/Deps.** All; depends §A2.

---

# SECTION D — P3 PLATFORM EVOLUTION

*Future engines. Vision, architectural direction, extension points, ADR references — deliberately not over-specified. These preserve long-term direction; each is realized post-launch via its own ADR. Note the **registry through-line (§0.2)**: the P0 static registries were designed as the seam these dynamic engines extend — no rewrite, only generalization.*

## §D1 — AI Memory Engine
**Category: Extension · Priority: P3 · Proposed ADR-0040**
- **Vision.** Long-term, org-specific privacy memory + the Learning Engine (PU §15): every user correction improves classification/OCR/confidence/reasoning; the org accumulates a durable privacy brain (scan-workflow doc's "Organization Memory").
- **Direction.** A memory/retrieval layer *behind the AI Gateway* (§B6) — the gateway is already the plug point; memory becomes a consented context source (never crossing permission/E2EE boundaries). Corrections are a separate consented telemetry stream (§C4).
- **Extension points.** AI Gateway RAG sources; per-workspace fine-tuning/adaptation; confidence recalibration from corrections.
- **ADRs.** Extends ADR-0028 (AI Gateway); constrained by ADR-0016 (consent) + ADR-0019 (E2EE).

## §D2 — Workflow Builder
**Category: Extension · Priority: P3 · Proposed ADR-0041**
- **Vision.** User/org-defined automation (Part 3 "Enterprise Automation": IF confidence>98 AND folder=HR AND policy=Encrypt → vault) — no-code workflows over platform events + actions.
- **Direction.** A rules/automation layer over the **Event Backbone (§A2)** (triggers = events) and the **Command Registry (§B1)** (actions = registered commands), gated by §A1 and §A5 (human-approval for high-impact unless enterprise-policy-authorized, D8). This is why events + commands are registries: the workflow builder composes them.
- **Extension points.** Triggers (any catalog event), conditions (policy expressions §B7), actions (any command), approvals (§A5 gate).
- **ADRs.** Builds on ADR-0013 (events) + ADR-0023 (commands) + ADR-0016 (consent gate).

## §D3 — Feature Registry
**Category: Extension · Priority: P3 · Proposed ADR-0042**
- **Vision.** Generalize the P0 **static capability catalog (§A1)** into a dynamic, externally-extensible feature registry (metadata, maturity, ownership, flags) for the marketplace era.
- **Direction.** The Capability Engine already resolves against a catalog; the Feature Registry makes that catalog *dynamic + third-party-registrable* without changing the resolver — the seam was built in P0 (§0.2).
- **Extension points.** Third-party feature registration; dynamic maturity/flag management; feature dependency graphs.
- **ADRs.** Extends ADR-0012 (Capability Resolution).

## §D4 — Module Registry
**Category: Extension · Priority: P3 · Proposed ADR-0043**
- **Vision.** Dynamic, installable modules (beyond the fixed feature-first modules of V1) — the plugin substrate templates can enable (§B2).
- **Direction.** Formalize the module boundary so modules load dynamically + declare capabilities/events/nav/preferences they contribute; templates (§B2) enable modules per org type.
- **Extension points.** Third-party modules; per-workspace module enablement; module lifecycle (install/update/uninstall) with capability sandboxing.
- **ADRs.** Extends ADR-0024 (Org/Template) + ADR-0012 (Capability).

## §D5 — Settings Registry
**Category: Extension · Priority: P3 · Proposed ADR-0044**
- **Vision.** Generalize the P0 **static preference-key registry (§A4)** into a dynamic settings registry (schema, defaults, validation, UI hints) modules register into — so third-party modules add settings that flow through the same cascade.
- **Direction.** The Preference Engine already resolves any registered key via the cascade; the Settings Registry makes keys dynamically registrable — the seam was built in P0 (§0.2).
- **Extension points.** Module-contributed settings; validation plugins; settings UI auto-generation.
- **ADRs.** Extends ADR-0015 (Preference Resolution).

## §D6 — Marketplace SDK
**Category: Extension · Priority: P3 · Proposed ADR-0045**
- **Vision.** Third-party widgets, connectors, app integrations, and (eventually) modules — the full marketplace deferred at launch (D2 exclusion 2) pending a security/sandbox/review model, which a privacy product must not shortcut.
- **Direction.** Every V1 extension seam was marketplace-shaped: **Widget Manifest (§B3)**, **Source Adapter interface (§A3)**, **Command Registry (§B1)**, **Feature/Module/Settings Registries (§D3–5)**. The SDK packages these with a **sandboxed permission model** (third-party code declares + is confined to capabilities via §A1), a review pipeline, and versioning.
- **Extension points.** Widget/connector/module SDKs; revenue-share; certification; the customer-facing Developer Platform (versioned APIs + outbound webhooks as §A2 projections, PU §33/§16-review B16).
- **ADRs.** Composes ADR-0012/0013/0014/0015/0025; new ADR for the sandbox/security model (mandatory before any third-party code runs).

## §D7 — Discovery Agent Framework (Desktop / Extension / Relay)
**Category: Extension · Priority: P3 · Proposed ADR-0046**
- **Vision.** The desktop agent, browser extension, and on-prem relay (D2 EA waitlist exclusions) — native discovery beyond the mobile app.
- **Direction.** Each is a **Source Adapter (§A3)** plus its own platform program (native packaging, auto-update, AV/EDR reputation, extension-store review, tunnel protocol/auth) — the ingestion pipeline already accepts them as adapters; the *delivery vehicles* are the P3 work, each security-reviewed before any user reaches it (D0 guardrail 2).
- **Extension points.** New adapters (WhatsApp, NAS, DB connectors); relay protocol; agent fleet management.
- **ADRs.** Extends ADR-0014 (Ingestion); each vehicle gets its own security ADR.

## §D8 — Autonomous Agent Framework
**Category: Extension · Priority: P3 · Proposed ADR-0047**
- **Vision.** The future agents named in Part 3 (Discovery, Compliance, Consent, Retention, Audit, Policy, Security, Organization-Intelligence) acting autonomously within governed bounds.
- **Direction.** Agents are **Event Backbone consumers (§A2)** + **AI Gateway clients (§B6)** + **Command executors (§B1)** with a mandatory **approval matrix + kill-switch** enforced in the event bus (human approval for high-impact unless enterprise-policy-authorized, D8/PU §15) — never agent politeness. The seam (events + commands + gateway) exists from V1; autonomy is the P3 layer.
- **Extension points.** New agents subscribe with zero producer changes; per-agent autonomy policy; agent audit + evidence.
- **ADRs.** Composes ADR-0013 (events) + ADR-0028 (AI Gateway) + ADR-0023 (commands); new ADR for agent-autonomy governance.

---

## Appendix — Engine × Category × Priority matrix

| Engine | Category | Priority | Section |
|---|---|---|---|
| Capability Resolution | Foundation | P0 | §A1 |
| Event Backbone | Foundation | P0 | §A2 |
| Unified Ingestion Pipeline | Foundation | P0 | §A3 |
| Preference Resolution | Foundation | P0 | §A4 |
| Consent Processing | Foundation | P0 | §A5 |
| Document Lifecycle | Foundation | P0 | §A6 |
| Migration Architecture | Foundation | P0 | §A7 |
| Navigation | Platform | P1 | §B1 |
| Organization Lifecycle | Platform | P1 | §B2 |
| Widget | Platform | P1 | §B3 |
| Search | Platform | P1 | §B4 |
| Notification | Platform | P1 | §B5 |
| AI Gateway | Platform | P1 | §B6 |
| Policy | Platform | P1 | §B7 |
| Privacy Score | Platform | P1 | §B8 |
| Sync | Foundation | P1 | §B9 |
| Billing & Entitlement | Platform | P2 | §C1 |
| Reports & Evidence | Feature | P2 | §C2 |
| Localization / i18n | Platform | P2 | §C3 |
| Telemetry & Analytics | Platform | P2 | §C4 |
| Error & Resilience | Foundation | P2 | §C5 |
| Observability & Performance | Platform | P2 | §C6 |
| AI Memory | Extension | P3 | §D1 |
| Workflow Builder | Extension | P3 | §D2 |
| Feature Registry | Extension | P3 | §D3 |
| Module Registry | Extension | P3 | §D4 |
| Settings Registry | Extension | P3 | §D5 |
| Marketplace SDK | Extension | P3 | §D6 |
| Discovery Agent Framework | Extension | P3 | §D7 |
| Autonomous Agent Framework | Extension | P3 | §D8 |

## Appendix — Proposed ADR index (to be authored on freeze)

ADR-0012 Capability Resolution · 0013 Event Backbone (outbox) · 0014 Unified Ingestion · 0015 Preference Cascade · 0016 Consent Processing Gate · 0017 Document Lifecycle + Crypto-shredding · 0018 Strangler Migration · 0019 Three-Class E2EE (D7) · 0020 Org→Workspace Tenancy (D6) · 0021 Sync & Conflict Resolution · 0023 Navigation/Command Registry · 0024 Org/Template · 0025 Widget · 0026 Search Federation · 0027 Notification · 0028 AI Gateway · 0029 Policy · 0030 Privacy Score · 0031 Billing · 0032 Reports/Evidence · 0033 i18n · 0034 Telemetry (D15) · 0035 Error/Resilience · 0036 Observability · 0040–0047 P3 evolution. (Existing ADR-0001–0011 to be reconciled/superseded per FOUNDER_DECISIONS D16.)

---

---

## Freeze note (v1.1)

**ARCHITECTURE FROZEN — 2026-07-11.** The five ownership/dependency clarifications approved at freeze are incorporated in place: (1) Identity ownership named within the Organization Lifecycle Engine (§B2); (2) Knowledge Graph ownership assigned to the AI Gateway (§B6); (3) Capability ← Billing declared event-projected with a free-tier default (§A1); (4) Capability ← Membership declared an event-projected read model, removing the apparent A1↔B2 cycle (§A1); (5) permission definition (§A1) vs assignment (§B2) ownership split stated in both engines (§A1, §B2). These are clarifications only — no engine, boundary, feature, or scope change.

**Final internal consistency check — result.** Every major concept now has exactly one owner (Identity → §B2; Knowledge Graph → §B6; all others unchanged and unambiguous). No remaining dependency cycles (A1↔B2 resolved via event-projected read models; A1↔A4 `locked` is one-directional data read/enforce; A6↔B7 retention is event-mediated). No competing owners, no orphan projections, no synchronous cross-engine cycles. **No remaining architectural blockers.**

This is the engineering reference. `PROJECT_UNDERSTANDING` remains the product/business spec; `FOUNDER_DECISIONS` remains the authoritative decision log; `PRICING` governs entitlement/capability implementation. Post-freeze, this document changes only through ADRs (ADR-0012–0047 to be authored as engines are built), never by rewriting the core sections.

*End of PLATFORM_FOUNDATION_ARCHITECTURE.md v1.1 — FINAL, FROZEN.*
