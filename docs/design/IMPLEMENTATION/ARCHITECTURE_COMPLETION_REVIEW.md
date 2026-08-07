# ARCHITECTURE_COMPLETION_REVIEW.md

**Product:** Surety — Privacy Intelligence Operating System
**Reviewer lens:** Chief Product Architect · Principal UX Architect · Principal Software Architect · Staff Flutter Engineer · Platform Architect · AI Platform Architect
**Scope:** The entire `docs/design/` corpus + the three IMPLEMENTATION documents, read as **one unified specification**.
**Purpose:** Final holistic completeness review before architecture freeze. Identify every missing *architectural concept* (not feature) that would cause implementation ambiguity or a "this is missing" moment after a platform-first launch.
**Constraint honored:** No new feature pages, no implementation tasks, no code. One final revision follows this; then freeze; then ADR-governed change only.
**Date:** 2026-07-11 · **Version:** 1.0

---

## 0. The frame this review uses

The founder's directive is *platform-first, launch bigger, nothing missing.* The load-bearing reframe of this review:

> **A platform-first launch is only as complete as its engines. Features can ship at any maturity (D0), but an *engine* cannot ship at "BETA." An undefined engine is not a missing feature — it is a feature that cannot be added later without re-architecture. That is precisely the "this is missing" the founder fears, deferred to the worst possible moment.**

So this review does not hunt for missing screens (the docs describe hundreds). It hunts for **missing engines and missing contracts** — the connective tissue that lets 19 capabilities × 11 templates × 4 maturity states × multi-workspace RBAC behave as one living system instead of 19 apps in a trench coat.

Verdict up front: the corpus + IMPLEMENTATION docs currently sit at **~8.3/10** for documentation completeness. The vision and the *decisions* are excellent; the **cross-cutting runtime engines are underspecified**. There are **11 P0 gaps** that must be closed in the final revision to reach freeze quality (9.8), and they cluster around one theme: *the platform has a beautiful skeleton and beautiful organs, but the nervous system (events), the immune system (capability resolution + consent gating), and the circulatory system (sync/realtime/offline interplay) are drawn as arrows, not specified as architecture.*

A reading note on priority: **P0** = blocks schema/freeze, resolve in the final revision. **P1** = must exist before the owning module is built. **P2** = before GA. **P3** = post-launch, ADR-tracked.

---

# PART A — THE MISSING ENGINES (P0 connective tissue)

These are the findings that, if left unresolved, guarantee rework. Every one is a *cross-cutting engine* that many capabilities silently depend on.

## A1. Capability Resolution Engine — the single most important missing concept

- **Issue.** The platform now has **five independent gating systems** that all decide "can this user see/do X here?": (1) **Permissions** (RBAC — D6/PROJECT_UNDERSTANDING §9), (2) **Entitlements** (plan/billing — D4), (3) **Maturity state** (READY/BETA/PREVIEW/EARLY ACCESS — D0), (4) **Feature flags** (ops rollout — implied by Part 3 "remote config"), and (5) **Workspace template capabilities** (which capabilities a template exposes — D2/D6). Nowhere is there a **unified resolution layer** that composes them. Today each would be checked ad-hoc in UI, in API guards, in widgets, in navigation — five systems × dozens of call sites = guaranteed drift, guaranteed "the button shows but the API 403s," guaranteed security holes.
- **Why it matters.** This is *the* central runtime engine of a platform-first product. Every drawer entry (D12), every widget's visibility (Dashboard), every API guard (§9 chain), every "upgrade to unlock," every Labs opt-in, every EA waitlist card resolves through it. If it doesn't exist as one thing, the "one platform" promise fractures into inconsistent gating and the maturity model (D0) becomes unenforceable. It also unifies half of the founder's capability checklist (Permission Engine + Capability Engine are the *same engine* viewed from two angles).
- **Recommendation.** Define one **Capability Resolution Engine** with a single evaluation contract: `resolve(capabilityId, context{ identity, workspace, membership/role, plan/entitlements, maturityFlags, featureFlags, templateCapabilities }) → { state: enabled | upgrade_required | labs_preview | early_access | hidden | denied, reason }`. Every UI gate, every API middleware, every widget mount, every nav render calls it; the client gets a **capability manifest** per session/workspace it can trust for rendering, while the server **re-resolves authoritatively** on every mutation (never trust the client manifest — §9 principle). Maturity and entitlement become *data*, exactly like roles are already "data, not code" (02_PRODUCT_PRINCIPLES).
- **Where integrated.** New top-level engine in PROJECT_UNDERSTANDING (promote §9 "Permission System" → "§9 Capability & Permission Engine"); an ADR ("Unified Capability Resolution"); referenced by D0, D4, D6, D12.
- **Priority: P0.** **Impact: Very High** (touches every screen, every API). **Complexity: High** (design), Medium (once designed — it's one evaluator).

## A2. Domain Event System & Event Catalog — the platform's nervous system

- **Issue.** Every doc asserts an event-driven, "living OS" where an action fans out everywhere ("Scan → OCR → Vault → Dashboard → Score → Inbox → Search → Copilot → Reports" appears verbatim in Part 2, Part 3, and the Dashboard prompt). **No document defines the event system itself:** no event envelope schema, no event taxonomy (domain vs integration vs audit vs analytics vs realtime-UI events), no transport (Postgres `LISTEN/NOTIFY`? an events table? pgmq? Supabase Realtime? outbox pattern?), no delivery guarantees (at-least-once? ordering? idempotency keys?), no consumer registration model. The fan-out that defines the product is drawn as arrows.
- **Why it matters.** This is the connective tissue of the entire platform. Without a defined event backbone: cross-module updates (A3), knowledge-graph writes (B7), privacy-score recompute (B2), audit (B-Audit), notifications (B4), search indexing (B-Search), and the future AI agents (Part 3 "agents communicate through events") each get reinvented differently, synchronous fan-out gets hard-coded into edge functions (the N+1 coupling nightmare), and "everything updates automatically" quietly becomes "everything the author remembered to call updates automatically." **[codebase reality]** a pgmq attempt already exists and failed in CI — evidence this is unresolved.
- **Recommendation.** Specify a **single event backbone** with: a canonical **event envelope** (`event_id`, `type`, `version`, `occurred_at`, `actor`, `workspace_id`, `subject_ref`, `payload`, `idempotency_key`, `causation_id`/`correlation_id`); the **transactional outbox pattern** (events written in the same transaction as the state change → a relay publishes them — this is what guarantees the graph/score/audit can never silently disagree with the source, and it resolves the D9 consistency argument at the platform level); a **published Event Catalog** (the enumerated domain events: `document.vaulted`, `consent.granted`, `deletion.completed`, `member.invited`, `policy.violated`, …) that becomes the contract between modules and the seam future agents plug into; and explicit **delivery semantics** (at-least-once + idempotent consumers). Classify events into the four lanes so audit-events are immutable-append, analytics-events obey D15's no-content rule, and realtime-UI events are ephemeral.
- **Where integrated.** New section in PROJECT_UNDERSTANDING ("§26.5 Event Backbone" between Sync and Realtime); an ADR ("Transactional Outbox Event Backbone"); it becomes the referenced mechanism for §16 (KG), §21 (Inbox), §23 (widgets), §28 (Realtime), Audit, Notifications.
- **Priority: P0.** **Impact: Very High.** **Complexity: High.**

## A3. Cross-Module Communication contract (the fan-out mechanism)

- **Issue.** Related to A2 but distinct: even given an event bus, the docs never state **how a capability reacts to another capability's events**. When `document.vaulted` fires, *which* modules consume it, in what order, and is any of it synchronous to the user's action (blocking the "Protect" tap) vs asynchronous (eventual)? The "no dead ends, everything connected" promise (Part 2 final goal) has no consumer-topology map.
- **Why it matters.** This decides perceived performance and correctness. If privacy-score recompute is synchronous in the scan path, scanning feels slow; if it's async, the dashboard must show "recalculating…" states (which no doc specifies). Without a declared topology, engineers guess per-feature and the UX becomes inconsistent (some things update instantly, some after a refresh, some never).
- **Recommendation.** Publish a **Consumer Topology** table: for each major domain event, list its consumers and each consumer's mode (**sync-critical** = must complete before the user action returns, e.g. audit write; **async-eventual** = fire-and-forget with UI "updating" affordance, e.g. score recompute, KG projection, search index, digest notification). Establish the default rule: **only audit + the direct state change are synchronous; everything else is eventual** and every widget/screen therefore must have a defined "stale/refreshing" state (ties to B1 widget lifecycle and B-loading). This is a one-page contract that removes a thousand micro-decisions.
- **Where integrated.** Appendix to the Event Catalog (A2); referenced by Dashboard (Mission Control) and every consuming module.
- **Priority: P0.** **Impact: High.** **Complexity: Medium.**

## A4. Erasure ⟷ Audit-Immutability conflict — an unresolved architectural contradiction

- **Issue.** Two non-negotiables collide and no doc reconciles them. DPDP/GDPR **right-to-erasure** (Part 2 Deletion, the whole compliance moat) requires that a data principal's personal data be *destroyed*. **Immutable audit** (Part 3 "immutable audit logs," the hash-chained ledger **[codebase reality]**) requires that the record of what happened *never change*. You cannot both erase a person from the system and keep an immutable, complete audit trail that references them. This is a genuine contradiction sitting under the schema.
- **Why it matters.** It is unresolvable *after* the schema exists — it dictates how every table that references a person is designed. Get it wrong and either erasure is a lie (audit still contains the PII) or the audit is breakable (erasure mutates the immutable ledger). For a product whose entire premise is trustworthy privacy, either failure is existential.
- **Recommendation.** Adopt **crypto-shredding + pseudonymized audit** as the platform pattern: (1) audit/ledger rows reference persons by a **stable pseudonymous subject key**, never raw PII; (2) any PII an audit event *must* retain is stored **encrypted under a per-subject key**; (3) erasure = **destroy the per-subject key** (data becomes cryptographically irrecoverable) + tombstone the identity, while the audit *structure, hashes, and chain remain intact and verifiable*. This satisfies erasure (data unrecoverable) and immutability (chain unbroken) simultaneously, and it composes cleanly with the D7 key hierarchy (the per-subject key is a node in it). Document the residual: audit retains *that* an event occurred and its shape, not *whose* recoverable PII.
- **Where integrated.** New subsection in PROJECT_UNDERSTANDING §29 Security + §34 Database ("Erasure model"); an ADR ("Crypto-shredding for erasure under immutable audit"); it constrains D7 and the migration (A11).
- **Priority: P0.** **Impact: Very High.** **Complexity: High.**

## A5. The Offline × Realtime × E2EE interaction model

- **Issue.** Three pillars are each specified in isolation (Offline-first §27, Realtime §28, E2EE D7) but their **three-way interaction is undefined** — and it is where the hardest bugs live. When a device goes offline, mutates encrypted data, and reconnects: in what order does it (a) replay its offline write queue, (b) resolve conflicts, (c) re-subscribe realtime channels for the current workspace, (d) reconcile realtime events it missed while offline, and (e) do all of this with **per-workspace E2EE keys** that must be cached on-device to work offline at all? None of this is stated.
- **Why it matters.** This triangle is the source of the classic "my document came back after I deleted it," "two devices diverged," and "offline edit lost on reconnect" failures — catastrophic for a *vault*. It also has a security dimension: caching workspace keys on-device for offline use interacts with remote-wipe and device-loss (**[codebase reality]** remote wipe exists).
- **Recommendation.** Specify the **reconnection state machine** and, critically, the **conflict-resolution policy per entity class** (this was flagged in ARCHITECTURE_REVIEW §13 and is still open): **server-authoritative last-writer-wins** for low-stakes mutable metadata (tags, layout, preferences); **append-only / no-conflict** for events, consents, audit, deletion requests (legal artifacts must never be silently merged — surface an explicit user-visible conflict instead); **immutable-after-commit** for vaulted document versions (new version, never in-place edit). Define the **sync unit** (per-entity with a version/vector), **tombstones** for deletes, a **sync cursor** per device per workspace, and the **offline key-cache policy** (which workspace keys are cached, evicted on remote-wipe, re-derived on unlock). State that realtime is a *cache-warming optimization over* the sync log, not a separate truth — so a missed realtime event is always recoverable by the next sync.
- **Where integrated.** Merge and expand PROJECT_UNDERSTANDING §26/§27/§28 into a coherent "Sync, Offline, Realtime & Keys" cluster; an ADR ("Sync & conflict-resolution model").
- **Priority: P0.** **Impact: Very High.** **Complexity: Very High.**

## A6. Search across the E2EE boundary

- **Issue.** Universal + semantic + natural-language search is a top-level capability the founder wants complete (Part 3 Search Engine). D7 makes vault *content* Class-1 E2EE — **the server structurally cannot index what it cannot read.** The docs promise "search everything" and "E2EE content" without reconciling them. This was flagged in ARCHITECTURE_REVIEW §14 and remains the single unresolved capability-level contradiction.
- **Why it matters.** Search is judged in the first session ("find my PAN"). If the architecture doesn't decide *where* the index lives relative to the encryption boundary, search either silently can't find vault content (broken promise) or vault content isn't really E2EE (broken promise). Also a subtle leak risk: **semantic embeddings of E2EE content, if computed server-side, are a partial decryption** — an embedding vector leaks meaning.
- **Recommendation.** **Federated search across the D7 classes:** (1) **Server-side lexical + semantic index over Class-2 metadata** (classifications, titles, entities-as-references, tags) — always available, permission-filtered by the capability engine (A1) and RLS; (2) **on-device index over Class-1 content** (OCR text + on-device embeddings), so content search runs locally where the keys are; (3) the **search UI federates** both and merges results, labeling which came from device vs cloud. Semantic content search server-side becomes a **D7 Class-3 opt-in** feature (consistent with the existing rule), never a default. This makes "search everything" honest: metadata always, content locally, content-in-cloud only by consent.
- **Where integrated.** Rewrite PROJECT_UNDERSTANDING §14-equivalent Search into a "Federated Search Architecture"; ADR; referenced by D7.
- **Priority: P0.** **Impact: High.** **Complexity: High.**

## A7. Unified Ingestion Pipeline (one pipe, three sources)

- **Issue.** The platform has **three ingestion paths** described separately: **Scanner** (camera/gallery/PDF — Part 2), **Discovery** (on-device agent scanning folders/gallery/apps — scan-workflow doc), and **Connectors** (cloud sources — Part 3). They share the *same* downstream (OCR → classify → PII → confidence → recommend → approve → vault → fan-out) but are documented as if they were three features. There is no "ingestion pipeline" abstraction they all feed.
- **Why it matters.** Without a shared pipeline abstraction, each source reimplements classification, dedup, confidence, approval UX, and event emission — three times, drifting. Duplicate detection across sources (the same PAN found in gallery *and* Gmail) is impossible unless they converge into one pipeline with one dedup stage. It also makes the maturity model incoherent (D2 has connectors at PREVIEW but Scanner at READY — they should share a READY *pipeline* with source adapters at differing maturities).
- **Recommendation.** Define one **Ingestion Pipeline** with pluggable **Source Adapters** (camera, gallery, file, connector-per-provider, desktop-agent, extension). Every source produces a normalized **IngestionItem**; the pipeline (dedup → OCR → classify → PII → KG → risk → confidence → recommendation → approval → storage → events) is written once. Source *adapters* carry maturity labels (D2); the pipeline is always READY. Duplicate detection becomes a first-class pipeline stage across all sources.
- **Where integrated.** Merge PROJECT_UNDERSTANDING §17/§18/§19/§20 under one "Ingestion Pipeline & Source Adapters"; ADR.
- **Priority: P0.** **Impact: High.** **Complexity: Medium-High.**

## A8. The Customization Cascade — a unified personalization engine (founder's explicit ask)

- **Issue.** The founder's customization list (dashboard layout, widget move/resize/pin/favorite, groups, sections, layouts, import/export, role/org/workspace defaults, restore defaults, theme presets, quick actions, navigation, table/chart config, density, visibility, animation prefs, a11y prefs, AI prefs, branding, org themes, white-label) is **scattered across D11 (theme), D12 (layout), and prose**, with **no unifying architecture**. Critically, there is no defined **resolution cascade**: when a user, their role default, their workspace default, their org default, and the platform default all specify a setting, **which wins, and how is a user override distinguished from an inherited value?**
- **Why it matters.** This is exactly what the founder asked to verify, and it is genuinely under-architected. Every customizable dimension has the *same* cascade problem; solving it once (as an engine) vs. per-setting (ad hoc) is the difference between "everything customizable" being real and being a pile of special cases. Import/export and "restore defaults" are impossible to implement correctly without a defined layering model (restore-to-*what* — platform, org, or role default?).
- **Recommendation.** Define one **Preference Resolution Engine** with a fixed **cascade**: `platform default → org default → workspace default → role default → user override → accessibility override (always wins where it improves access)`. Every customizable dimension is a **typed preference key** in one registry (layout, theme, quickActions, nav, tableConfig, chartConfig, density, widgetVisibility, motion, a11y, aiPrefs, branding). Resolution returns both the *effective value* and its *source layer* (so UI can show "inherited from your firm's default • customize"). "Restore defaults" = drop the user-override layer. Import/export = serialize the user-override layer (portable, per the founder's ask). **Branding/white-label is the org-default layer of the theme + identity keys** — not a separate system (see A9). This single engine subsumes ~40% of the founder's checklist coherently.
- **Where integrated.** New PROJECT_UNDERSTANDING section "§25 Customization → Preference Resolution Engine" (replace the current prose §25); an ADR; referenced by D11, D12, and every "customize" affordance.
- **Priority: P0** (founder-designated focus area; also blocks dashboard/theme schema). **Impact: High.** **Complexity: Medium-High.**

## A9. Branding & White-Label as an architectural layer (not a feature)

- **Issue.** Branding appears in PRICING (Enterprise "custom branding," white-label in futures) and the founder's list, but there's **no branding architecture**: what is brandable (logo, colors, product name, email/notification templates, custom domain, "powered by" removal?), at what depth (skin vs full white-label), where brand assets live, and how brand composes with the theme engine and the invited-client experience (does a CA's client see *the CA's* brand or Surety's?).
- **Why it matters.** White-label touches the theme engine, email/notification templates, the public rights-portal pages, custom domains, and even app-store presence — retrofitting it is expensive. The invited-client branding question is a *product* decision hiding as an architecture gap: if a CA invites a client, whose brand frames that relationship materially changes the B2B2C positioning.
- **Recommendation.** Model branding as **the org-default layer of the Preference Resolution Engine (A8)** plus a **brand-asset bundle** (logo, palette tokens, product name string, template overrides, optional custom domain). Define **three branding tiers** mapped to plans: none (Surety-branded), **co-branded** (org logo + accent, "Secured by Surety"), **white-label** (full, custom domain, no Surety mention — Enterprise only). Decide the invited-client rule explicitly (recommend: **co-branded to the inviting org** — the client sees "MyCA on Surety," which strengthens both the CA relationship and Surety's platform visibility). Notification/email/report templates become **themeable + brandable** resources, not hard-coded strings.
- **Where integrated.** Subsection under A8; ties to D11 (themes) and B4 (notifications); an ADR for the invited-client branding rule.
- **Priority: P1** (P0 for the *decision* of whether white-label assets are org-layer, since that shapes schema). **Impact: Medium-High.** **Complexity: Medium.**

## A10. Consent as a cross-cutting processing gate (purpose limitation), not just a module

- **Issue.** Consent is documented as a **Center/module** (collect/track/renew/withdraw). But 02_PRODUCT_PRINCIPLES mandates **purpose limitation** and **privacy by design in every layer**. There is no architecture for **consent-gated processing**: when the AI pipeline (A7) processes a document, when a document is shared, when a report includes personal data — is there a **purpose/consent check** in the path? Today consent is a thing you *record*, not a gate that *governs processing*. That is the difference between a consent feature and a privacy operating system.
- **Why it matters.** This is the philosophical core of the product made (or not made) real. Without a processing-time consent/purpose gate, Surety *records* consent like everyone else but doesn't *enforce* it — which undercuts the entire "Privacy Intelligence OS" claim and the DPDP moat. It's also the thing enterprise DPOs will test first.
- **Recommendation.** Introduce a **Purpose & Consent Gate** as a cross-cutting check in the Capability/processing path: every processing action (AI analysis, share, export, cross-workspace access) declares a **purpose**; the gate verifies a valid consent (or a lawful basis / policy exemption) exists for that purpose before proceeding, and emits a `processing.performed` event linking action→purpose→consent for evidence. This makes purpose-limitation *architectural*, feeds the Evidence engine automatically, and turns the Reasoning engine's "consent missing → don't process / recommend obtaining consent" from a slogan into a code path.
- **Where integrated.** New cross-cutting concept in PROJECT_UNDERSTANDING §22-Consent *and* §15 AI + §29 Security; an ADR ("Purpose-limited processing gate"). Composes with A1 (capability engine) and A2 (events).
- **Priority: P0** (defines processing paths and the consent schema). **Impact: Very High.** **Complexity: High.**

## A11. Migration architecture (Kavach → Surety) as a first-class, documented workstream

- **Issue.** D1 chose strangler-fig evolution; ARCHITECTURE_REVIEW called migration "the project." Yet there is still **no migration architecture document**: the tenant→org+workspace backfill, the expand/backfill/contract sequencing per table, the dual-write/dual-read period, RLS-policy migration, the 64-function port order, brand-flip mechanics, and — most importantly — **data-integrity verification** at each step. It remains the highest-risk workstream and the least documented.
- **Why it matters.** For a privacy company, a botched migration on live data is existential (A4's erasure model, D7's keys, and D6's tenancy all get rewired simultaneously). "We'll figure it out during implementation" is exactly how privacy incidents happen. Platform-first raises the stakes: more capabilities riding the migrated schema.
- **Recommendation.** Produce a **Migration Architecture** spec (its own doc, referenced here) covering: the expand→backfill→contract pattern per table class; the tenant→(org + default workspace) transform with idempotent, resumable, *verified* backfills (shadow-read comparison, row-count + checksum gates — the existing migration-CI pattern **[codebase reality]** is the seed); dual-write window and cutover; key-material migration for D7; the erasure-model retrofit (A4); and a staged rollout with per-stage rollback. Treat it as a program with its own review gate, not a phase footnote.
- **Where integrated.** New `MIGRATION_ARCHITECTURE.md` (skeleton) referenced from PROJECT_UNDERSTANDING §39 and D1/D6; ADR ("Strangler migration sequencing").
- **Priority: P0.** **Impact: Very High.** **Complexity: Very High.**

---

# PART B — CAPABILITY-BY-CAPABILITY COMPLETENESS (P1 unless noted)

Applying the founder's 20-point verification lens to each capability, reporting only the **material gaps** (capabilities already well-covered are noted briefly in Part F/G). Each is a "the engine under this capability is thin" finding.

## B1. Widget Engine & Widget Lifecycle (founder-flagged)
- **Issue.** "Widgets are independent modules declaring permissions/API/realtime/caching/states" (Dashboard prompt) — but there is **no widget contract or lifecycle**: no widget manifest schema, no mount→hydrate→subscribe→refresh→error→retry→unmount lifecycle, no **data-dependency declaration** (so the dashboard can *batch* widget data instead of N separate calls — the dashboard N+1 problem), no widget-to-widget/dashboard event interaction, no widget **versioning** (required for the marketplace), no **error isolation** (one widget crashing must not take down Mission Control).
- **Why it matters.** The Dashboard is Mission Control; its performance, resilience, and customizability all live in the widget contract. Undefined, every widget is bespoke, the dashboard can't batch/virtualize, and a single failing widget can white-screen the most-seen page.
- **Recommendation.** Define a **Widget Contract**: manifest (`id`, `version`, `requiredCapabilities`, `dataSources[]`, `refreshPolicy`, `realtimeChannels[]`, `sizes[S/M/L]`, `themeAware:true`, states). Define the **lifecycle** and mandate **error-boundary isolation** per widget (a failed widget renders its error state, never propagates). The dashboard **batches** declared `dataSources` into a single hydration call and fans realtime updates to subscribing widgets. Widget maturity labels (D0) render as chips.
- **Where integrated.** Expand PROJECT_UNDERSTANDING §11/§23 into a "Widget Engine & Contract"; ADR. **Priority: P1** (P0 for the *manifest schema* since it shapes the widget registry table). **Impact: High.** **Complexity: Medium-High.**

## B2. Privacy Score Engine
- **Issue.** The score is everywhere (hero, dashboard, reports, notifications) but has **no computation spec**: inputs, weighting, on-write vs on-read vs scheduled recompute, caching, historical-trend storage, and — the docs *demand* explainability — how each point of the score is attributed to a cause. **[codebase reality]** `compute-compliance-score` exists but as a tenant function, not a platform engine.
- **Why it matters.** An unexplained score contradicts the explainability principle and the "tap opens breakdown" UX (Part 2). If recompute is undefined, the realtime "score updates on every action" promise (§28) has no mechanism.
- **Recommendation.** Define the **Score Engine**: a set of **scored signals** (consent coverage, retention compliance, sharing exposure, security posture, discovery completeness…), each producing a sub-score + human-readable reason; the composite is recomputed **on relevant domain events (A2)** and snapshotted for trend; every displayed score carries its **attribution breakdown**. Personal/workspace/org scores are the same engine at different scopes (D6).
- **Where integrated.** New "§ Privacy Score Engine" (currently folded loosely into §29/§15). **Priority: P1.** **Impact: High.** **Complexity: Medium.**

## B3. Policy & Retention Engine
- **Issue.** Named repeatedly ("Policy Engine continuously evaluates compliance," retention lifecycles) with **no representation or evaluation model**: no policy schema/DSL, no evaluation trigger (on-write? scheduled? both?), no **conflict resolution when multiple policies apply to one document**, no retention lifecycle state machine (active → warn → grace → delete → certify), no **legal-hold override**, no jurisdiction dimension.
- **Why it matters.** This is the engine behind the compliance moat and the Reasoning engine's recommendations. Undefined, "retention expired → recommend delete" (the canonical reasoning example) has nothing to evaluate against.
- **Recommendation.** Define policies as **structured rules** (`scope`, `condition`, `obligation{retention/consent/encryption/sharing/deletion}`, `priority`); evaluate **on ingestion + on relevant events + on schedule**; resolve conflicts by explicit priority + most-restrictive-wins; define the **retention lifecycle state machine** with legal-hold as an overriding state; make jurisdiction a policy attribute for the international roadmap. **[codebase reality]** `dpdp_rules`/`dpdp_obligations` are the seed.
- **Where integrated.** Expand PROJECT_UNDERSTANDING §15/§19 policy prose into a "Policy & Retention Engine." **Priority: P1.** **Impact: High.** **Complexity: High.**

## B4. Notification Engine
- **Issue.** Channels are listed (push/email/SMS/WhatsApp/in-app/digest) with **no engine**: no notification event model, no **preference matrix (category × channel × per-user)**, no delivery/retry/dedup, no quiet-hours, no digest batching/scheduling, no template system, no localization (B-i18n). **[codebase reality]** FCM + Gupshup exist as raw channels.
- **Why it matters.** Notifications are the retention loop ("5 consents expire this week"). Ungoverned, users get spammed across channels or miss critical items; and it collides with D15 (analytics) and B-i18n.
- **Recommendation.** Define the **Notification Engine**: notifications are **triggered by domain events (A2)**; a **preference matrix** lets users route each *category* to channels; delivery is idempotent with retry + provider fallback; **digest batching** aggregates low-priority items; templates are **branded + localized** (A9, B-i18n). Respect quiet hours and per-workspace notification policy.
- **Where integrated.** New "§ Notification Engine" replacing the channel list in §14/§28. **Priority: P1.** **Impact: Medium-High.** **Complexity: Medium.**

## B5. AI Orchestration Platform (the layer under Copilot/Reasoning/Confidence)
- **Issue.** ARCHITECTURE_REVIEW flagged "no model plan"; architecturally the deeper gap is the **AI orchestration layer**: model registry + routing (on-device vs cloud per D8), **prompt/version management**, **context assembly with permission-scoping** (copilot must only retrieve what the capability engine + RLS allow — retrieval is an ACL surface), **RAG over the Knowledge Graph**, response caching, **cost metering** (feeding D13's AI-analysis meter), the **Confidence engine's actual calibration**, and the **eval/regression harness** as a CI gate. **[codebase reality]** hardened copilot with guards + eval scripts exist — strong seeds, undocumented as a platform.
- **Why it matters.** "AI everywhere" without an orchestration layer means every AI touchpoint reinvents context assembly (and each is a potential cross-tenant leak), cost is unbounded (bankrupts the free tier), and quality has no regression gate. This is the AI Platform Architect's core deliverable and it's absent.
- **Recommendation.** Define an **AI Gateway**: all AI calls route through it; it assembles **permission-scoped context** (via A1 + RLS — *retrieval respects the same boundaries as reads*), selects the model (D8 routing), enforces **guardrails + confidence scoring + hallucination flags** (existing patterns), **meters cost** against entitlements (D13/D4), caches responses, and is gated by an **eval harness in CI** (promotions across maturity require passing evals). Copilot, Insights, Reasoning, and future agents are all *clients* of this gateway.
- **Where integrated.** Promote PROJECT_UNDERSTANDING §15 into "AI Orchestration Platform (AI Gateway)"; ADR ("AI Gateway & permission-scoped retrieval"). **Priority: P1** (P0 for the *permission-scoped-retrieval principle*, a security invariant). **Impact: Very High.** **Complexity: High.**

## B6. Knowledge Graph **write-path** and schema governance
- **Issue.** D9 settled *where* the KG lives (Postgres projections). The missing piece is the **write-path**: *who* updates the graph, *when*, and *how it's kept consistent*. Answer must be A2 (event consumers project into the graph), but that isn't stated; nor is **node/edge schema governance** (how new node/edge types are added without chaos) or **projection rebuild** (rebuild-from-events, which A2's outbox makes possible).
- **Why it matters.** The KG is "the brain" and the source for reasoning/search/copilot. If writes are ad-hoc (each function pokes the graph directly), it drifts from source truth — fatal for consent/audit edges.
- **Recommendation.** The KG is a **projection built exclusively by event consumers (A2)**; direct writes are forbidden; the projection is **rebuildable from the event log**. A small **graph-schema registry** governs node/edge types. This makes D9 concrete and inherits the outbox's consistency guarantee.
- **Where integrated.** Expand PROJECT_UNDERSTANDING §16; references A2/D9. **Priority: P1.** **Impact: High.** **Complexity: Medium.**

## B7. Client-state architecture / State Management standard (founder-flagged)
- **Issue.** Riverpod is chosen (Part 3) but there's **no client architecture standard**: no separation of **server-cache state vs UI state vs sync state**, no cache-invalidation strategy, no rule for how **realtime events (A2/§28) flow into providers**, no **optimistic-update + rollback** pattern, no repository-boundary definition. The founder listed "State Management" and "Cross-module Communication" explicitly.
- **Why it matters.** Without a standard, every feature invents its own state shape; realtime updates and offline queue (A5) have nowhere consistent to land; optimistic UX (needed for the "everything feels instant" bar) is done differently everywhere.
- **Recommendation.** Define the **client state contract**: **repositories** own server-cache (with a defined invalidation/refetch policy driven by realtime channels), **controllers/notifiers** own UI state, a **sync layer** owns the offline queue + cursors (A5); realtime events invalidate/patch the relevant repository cache; **optimistic mutations** follow a standard apply→confirm→rollback pattern with a shared conflict surface. One page; ends a thousand inconsistencies.
- **Where integrated.** New "§ Client Architecture & State Management" in PROJECT_UNDERSTANDING §10/Mobile. **Priority: P1.** **Impact: High.** **Complexity: Medium.**

## B8. Identity, Auth & Invitation-Linking depth
- **Issue.** Multi-workspace identity is modeled (D6) but auth depth is thin: no **session/device model**, no auth-method ordering (OTP/passkey/biometric/SSO), MFA policy, and — subtle but critical — the **invitation→identity-linking** flow: when the same person is invited by three orgs (the Rahul example), how are those invitations resolved to **one identity** without leaking that fact across orgs? Account recovery also **collides with D7 E2EE recovery** and A4 erasure.
- **Why it matters.** Invitation-linking *is* the B2B2C loop's correctness; get it wrong and either you fragment one person into three accounts (breaking "one identity, many workspaces") or you leak cross-org linkage (breaking workspace isolation). Recovery colliding with E2EE is a known footgun.
- **Recommendation.** Define the **identity resolution rule** (invitations resolve to an existing identity by verified contact, but **membership existence is never revealed across workspaces** — org A cannot learn Rahul is also in org B); the **session/device model** (device registration, per-device keys for D7, remote-wipe integration); auth-method policy per plan (passkeys default, SSO/SCIM Enterprise); and the **recovery model** unified with D7 (personal *strict* vs *recoverable*, org-recoverable) and A4.
- **Where integrated.** Expand PROJECT_UNDERSTANDING §1-adjacent Identity + §7 invitation; ADR. **Priority: P1** (P0 for the identity-resolution + isolation rule — it shapes the memberships schema). **Impact: High.** **Complexity: High.**

## B9. Integration / Connector Framework
- **Issue.** ~20 connectors listed at various D2 maturities with **no common framework**: connector lifecycle (auth → sync → incremental → error → reconnect → disconnect), manifest, OAuth token storage/refresh, per-provider rate limiting, sync scheduling, and connectors-as-maturity-gated-adapters (they're source adapters of A7).
- **Why it matters.** Without a framework, each connector is bespoke and adding the next one is a rewrite — directly the "this is missing" fear when a customer asks for connector #21.
- **Recommendation.** Define a **Connector Framework**: connectors are **Source Adapters (A7)** implementing a common interface (authenticate, listChanges(cursor), fetch, healthCheck); tokens stored encrypted with refresh; sync scheduled + rate-limited per provider; status/errors surfaced uniformly (the "Connected Systems" UI is one component over the framework). New connectors = new adapter, not new plumbing.
- **Where integrated.** Under A7 (Ingestion) + PROJECT_UNDERSTANDING §18/§31. **Priority: P1.** **Impact: Medium-High.** **Complexity: Medium.**

## B10. Reports & Evidence generation engine
- **Issue.** Reports (Privacy/DPDP/GDPR/Audit/Client/Custom) + Evidence bundles are listed with **no generation architecture**: no template engine, no async generation/queue, no export-format abstraction (PDF/Excel/CSV/JSON), no scheduled reports, no evidence **cryptographic sealing** model, no report versioning.
- **Why it matters.** Reports/evidence are the *deliverable* of the compliance moat (what the CA hands their client, what the DPO shows the regulator). Sync generation of large reports blocks; unsealed evidence isn't legally persuasive.
- **Recommendation.** Define a **Report/Evidence Engine**: templates bound to **permission-scoped data queries**; generation is **async via the job queue** with progress; export-format is a pluggable renderer; **evidence bundles are sealed** (hash + signature, tied to the audit chain — existing evidence-bundle function is the seed **[codebase reality]**); reports are versioned + reproducible. Scheduled reports are cron-triggered events (A2).
- **Where integrated.** New "§ Reports & Evidence Engine" (§ Part 2 Reports + Part 3 Evidence). **Priority: P1.** **Impact: Medium-High.** **Complexity: Medium.**

## B11. Localization / i18n architecture (founder-flagged)
- **Issue.** 5 languages exist for *consent templates* **[codebase reality]** but there's no **platform i18n architecture**: string catalog, RTL, locale-aware date/number/currency, **per-workspace vs per-user locale**, localized **notifications** (B4), localized **AI responses** (B5), localized **reports** (B10). India is multi-language now; international is on the roadmap.
- **Why it matters.** Retrofitting i18n is one of the most expensive refactors in software; it must be architectural from line one, especially for a product courting government/enterprise across Indian languages.
- **Recommendation.** Adopt a **platform i18n layer**: externalized string catalog with locale resolution via the Preference Cascade (A8: user → workspace → org → platform), locale-aware formatting utilities, RTL-ready layout tokens, and localization as a **cross-cutting concern of notifications, AI output, and reports** (not just UI labels). Define the AI-response-language rule (respond in the user's locale).
- **Where integrated.** New "§ Localization Architecture." **Priority: P1** (P0 for the *string-externalization discipline* — cheap now, ruinous later). **Impact: Medium-High.** **Complexity: Medium.**

## B12. Error, Loading & Empty-State taxonomy (resilience/degradation)
- **Issue.** Per-screen states are demanded (Part 2) but there's **no unified taxonomy**: no error classification (network/permission/validation/server/conflict/offline), no **graceful-degradation rules** (what does the dashboard do when AI is down? R2 down? a connector failing? realtime disconnected?), no retry/circuit-breaker policy, no user-facing error contract.
- **Why it matters.** "No dead ends, no empty white screens" (Part 2) is only achievable with a *system*, not per-screen heroics. Degradation rules are what make a platform feel solid when a dependency wobbles.
- **Recommendation.** Define an **Error & Resilience Taxonomy**: canonical error classes with standard UI treatments (retry/report/escalate); **degradation contracts per dependency** (AI down → show deterministic data, hide AI panels with a calm notice; R2 down → queue uploads, serve cached; realtime down → fall back to sync polling — ties A5); a shared error-boundary + empty-state component set (ties B1).
- **Where integrated.** New "§ Error Handling & Resilience" cross-cutting section. **Priority: P1.** **Impact: Medium-High.** **Complexity: Medium.**

## B13. Command Palette as a Command Registry (founder-flagged)
- **Issue.** Cmd/Ctrl-K palette is specified as UX (Workspace doc) but architecturally it needs a **Command Registry**: every actionable capability registers a command (label, icon, `requiredCapabilities`, handler, keywords); the palette renders the **capability-filtered (A1)** command set; AI commands route through B5.
- **Why it matters.** Without a registry, the palette is a hard-coded list that drifts from actual capabilities — and it's a natural home for accessibility (keyboard-first) and future automation.
- **Recommendation.** A **Command Registry** every module contributes to; the palette is a thin renderer over it, filtered by the capability engine; navigation, quick actions, and AI commands are all registered commands (unifying three concepts).
- **Where integrated.** Under §10 Navigation. **Priority: P2.** **Impact: Medium.** **Complexity: Low-Medium.**

## B14. Data versioning / rollback strategy
- **Issue.** "Everything versioned, support rollback, support audit history" (02, Part 3) has **no strategy**: is it event-sourcing, temporal tables, or audit-log-as-source? Different answers → wildly different schemas. Interacts with A4 (erasure) and A2 (outbox).
- **Why it matters.** "Support rollback" is a schema-shaping promise; deciding it after the schema exists means retrofitting history onto every table.
- **Recommendation.** Adopt **event-sourced history for high-value entities** (documents, consents, policies, memberships — the outbox event log *is* the history, enabling rebuild and rollback) + **current-state tables** for read performance; low-value entities use simple `updated_at`. This composes with A2 (the outbox already captures the events) and A6/B6 (projections rebuildable). Not full CQRS everywhere — event-sourced where "rollback/audit history" is actually required.
- **Where integrated.** PROJECT_UNDERSTANDING §34 Database + A2. **Priority: P1** (schema-shaping). **Impact: High.** **Complexity: High.**

## B15. Observability, SLOs & Performance-budget architecture
- **Issue.** Observability is listed (logs/metrics/tracing/health) but there's no **SLO/error-budget model per capability**, no **trace-propagation** standard (mobile → edge → db), and the "120 FPS / billions of documents" performance claims have **no budgets** (list virtualization, pagination contracts, thumbnail pipeline, cold-start budget, bundle-size budget, on-device model-size budget).
- **Why it matters.** Unbudgeted performance claims are aspirations; on low-end Indian Android (the median device), glassmorphism + realtime + on-device AI without budgets = jank, and jank kills the "premium, calm" brand.
- **Recommendation.** Define **SLOs per capability** + trace propagation (correlation IDs from the event envelope A2); and a **Performance Budget** table (cold-start, frame, payload, model-size, bundle-size targets by device tier) enforced in CI. Pagination is a **contract** (cursor-based §33) every list obeys; large lists virtualize.
- **Where integrated.** New "§ Observability & Performance Budgets." **Priority: P2** (P1 for the pagination + list-virtualization contract). **Impact: Medium-High.** **Complexity: Medium.**

## B16. Public Developer API / SDK & Webhooks-out
- **Issue.** PRICING futures list Privacy/Consent/Audit/Evidence SDKs + Developer APIs; **[codebase reality]** a Consent SDK already ships. There's no **API-as-product architecture**: versioning strategy, API-key management + scoping, rate-limit tiers, **outbound webhooks** (customers subscribing to *their* events — a natural use of A2), and SDK generation from the OpenAPI contract.
- **Why it matters.** The developer surface is a stated revenue stream and an enterprise requirement; if the internal APIs aren't designed API-first with versioning from the start, exposing them later is a breaking-change minefield.
- **Recommendation.** Treat every internal API as **versioned + OpenAPI-first** (§33); define **API-key scoping via the capability engine (A1)**; expose **outbound webhooks** as customer-subscribable projections of the event catalog (A2); generate SDKs from the contract. Public API is a *maturity-gated* surface (EA at launch, per D2's exclusion of the marketplace).
- **Where integrated.** Expand §33 into "API & Developer Platform." **Priority: P2.** **Impact: Medium.** **Complexity: Medium.**

---

# PART C — CUSTOMIZATION DEEP-DIVE (founder's explicit focus)

The founder asked to verify the architecture *completely* supports a long customization list. Verdict: **the intent is fully present; the enabling engine (A8) is missing.** Once A8 (Preference Resolution Engine) + A9 (branding layer) + B1 (widget contract) exist, the entire list resolves cleanly. Mapping every requested item to its home:

| Founder's customization item | Covered by | Status after this review |
|---|---|---|
| Move / resize / pin / favorite widgets | B1 widget contract + A8 layout key | ✅ once A8+B1 defined |
| Widget groups / sections | A8 `layout` key (nested) | ✅ |
| Layouts, import/export layouts | A8 (serialize user-override layer) | ✅ — import/export was previously undefined; A8 makes it trivial |
| Role / org / workspace defaults | A8 cascade layers (explicitly) | ✅ — **this was the biggest hole; A8 closes it** |
| Restore defaults | A8 (drop user-override layer) | ✅ — previously ambiguous ("restore to what?"); A8 answers |
| Theme presets | D11 + A8 `theme` key | ✅ |
| Quick actions | A8 `quickActions` key + B13 command registry | ✅ |
| Navigation customization | A8 `nav` key (within the D12 grouped skeleton) | ✅ — with the guardrail that the *group skeleton* is fixed (D12), only order/visibility customizes, preventing the "unpredictable IA" failure |
| Table customization | A8 `tableConfig` key | ✅ — was entirely unmentioned; now homed |
| Chart customization | A8 `chartConfig` key | ✅ — was unmentioned; now homed |
| Card density | A8 `density` key | ✅ |
| Widget visibility | A8 `widgetVisibility` + B1 | ✅ |
| Animation preferences | A8 `motion` key (+ reduced-motion a11y override) | ✅ |
| Accessibility preferences | A8 `a11y` layer — **always wins** in the cascade | ✅ — the "a11y overrides everything" rule was implicit; A8 makes it explicit |
| AI preferences | A8 `aiPrefs` key (feeds B5 gateway) | ✅ — was unmentioned; now homed |
| Branding / org themes / white-label | A9 (org-default layer + brand-asset bundle) | ✅ — was a scattered feature; A9 makes it architectural |

**The one customization gap A8 does *not* auto-solve:** **customization governance** — *who* may set org/workspace/role defaults, and may an org *lock* a setting so users can't override (enterprise branding, mandatory a11y, compliance-driven layouts)? Add a **`locked` flag per preference layer**, resolved by the capability engine (A1): a locked org-default wins over a user-override. This one addition makes A8 enterprise-grade. **Priority: P1.**

---

# PART D — ORGANIZATION TEMPLATES: inheritance verification

The founder asked to verify all 11 templates inherit from one platform capability model, differing only by template/permissions/defaults/workflows/terminology/reports/widgets — never separate codebases.

**Verdict: the *principle* is sound and correctly stated (D2/D6), but the *template inheritance mechanism* is under-specified.** Findings:

- **D1 (this part). Template as a data-driven composition, not a config blob.** A template must be a **structured composition** of: enabled capabilities (via A1), a default role set (D6), default dashboard layout (A8), default nav order (A8), a **terminology map** (the same entity is "Client"/"Patient"/"Student"/"Employee" per template — this is the founder's "terminology" difference and it needs a **terminology/label-mapping layer**, currently unmentioned), default report set, default widget set, default policies, and a template theme (D11). Recommendation: define a **Template Descriptor schema**; a template is *data*, instantiated at workspace creation, and every difference the founder lists is a field in it. **Nothing about a template is code.** **Priority: P0** (template registry is a Phase-1 deliverable per D6; its schema shapes everything). **Impact: High. Complexity: Medium.**

- **D2 (this part). Terminology/label layer is missing entirely.** "Client vs Patient vs Student" is not cosmetic — it appears in UI, notifications, reports, AI copilot phrasing, and audit descriptions. Recommendation: a **terminology map** in the Template Descriptor, resolved through the i18n layer (B11), so one code path renders the right noun per template. **Priority: P1. Impact: Medium-High. Complexity: Low-Medium.**

- **D3 (this part). Template versioning & drift.** When we improve the "CA template," what happens to existing CA workspaces that customized their dashboard? Recommendation: templates are **versioned**; instantiation **copies** template defaults into the workspace's default layers (A8), so later template changes don't stomp customizations; offer an opt-in "adopt new template defaults." **Priority: P2. Impact: Medium. Complexity: Medium.**

- **D4 (this part). Custom/organization-defined templates.** The docs promise "Custom Organizations" and "orgs create their own roles." The Template Descriptor being *data* (D1 above) delivers this for free — an org can clone + modify a template. State it explicitly so it's not re-architected later. **Priority: P2. Impact: Medium. Complexity: Low** (falls out of D1).

**Bottom line:** with the Template Descriptor schema + terminology layer, the "one platform, many templates" promise becomes architecturally real and provably not-separate-codebases. Without them, engineers will hard-code per-template differences — the exact anti-pattern the founder forbids.

---

# PART E — DASHBOARD AS MISSION CONTROL: completeness

The founder: "the Dashboard is not a page, it is Mission Control." Reviewing the specific list:

- **Widget lifecycle** → **B1** (missing, P0-schema/P1). The keystone.
- **Realtime updates** → A2 (events) + B1 (widget subscribes) + B7 (state lands in provider). Coherent *once those exist*; today it's an arrow.
- **Offline behaviour** → A5 (offline×realtime×keys) + B1 widget "stale/cached" state. Widgets must render last-known data offline with a freshness indicator — currently unspecified per-widget.
- **Loading / error states** → B1 (per-widget isolation) + B12 (taxonomy). A crashing widget must not white-screen Mission Control — **error isolation is the single most important resilience property of the dashboard and it's unstated.** (Re-emphasized: **P1**, do not ship the dashboard without it.)
- **Cross-module updates** → A2 + A3 (consumer topology). The "upload → score → activity → …" fan-out is exactly A3.
- **Widget dependencies** → **new micro-gap:** widgets may depend on each other or on shared data (a score widget and a trend widget share score data). B1's `dataSources` declaration lets the dashboard **dedupe + batch** shared dependencies (solving the N+1). State it. **P1.**
- **Marketplace** → B1 (widget manifest + versioning) + A1 (capability-gated install). First-party at launch (D2); the manifest must be marketplace-shaped now so third-party slots in later.
- **Customization** → A8 (layout/visibility/density) + Part C. Fully covered once A8 exists.
- **Permission propagation** → A1. A widget hidden by capability must also have its **data endpoints refuse** (never rely on hiding — §9). State the invariant: *widget visibility and widget data-access are the same capability check, enforced twice (client render + server guard).*
- **Performance** → B15 budgets + B1 batching + list virtualization. Mission Control with 10+ live widgets on a low-end device needs a **render + data budget** — unstated.
- **Accessibility** → **new gap (E-a11y):** a **realtime dashboard that updates silently is an accessibility failure** — screen-reader users get no announcement of changed data. Recommendation: realtime widget updates emit **polite ARIA live-region announcements**; reduced-motion (A8) disables count-up/float animations. This "realtime + a11y" interaction is nowhere in the corpus. **Priority: P1. Impact: Medium. Complexity: Low-Medium.**
- **AI integration** → B5 (gateway). The hero AI-summary + insights are AI-gateway clients; their **permission-scoped context** is the security-critical part.

**Dashboard verdict:** Mission Control is well-*envisioned* (the Dashboard prompt is strong) but rests entirely on four unbuilt foundations — **A1 (capability), A2 (events), B1 (widget contract), A8 (customization)** — plus two unstated invariants (**error isolation**, **realtime a11y**). Close those and Mission Control is genuinely world-class; leave them and it's a pretty page that fights itself.

---

# PART F — PLATFORM CONSISTENCY: duplicates, conflicts, boundary ambiguities

Beyond the conflicts already logged in ARCHITECTURE_REVIEW §35 (pricing, org-model, scan-flow, drawer/theme/role lists — resolved in FOUNDER_DECISIONS), the *unified-spec* read surfaces these remaining ambiguities:

- **F1. Three "Centers" with overlapping content.** Privacy Center, Security Center, and Compliance Center all claim "risks," "policies," and "audit" in various docs. **Boundary is undefined** → engineers won't know where a given screen lives. **Recommendation:** define crisp charters — **Privacy Center** = the data principal's/individual's view (my score, my data, my consents, my recommendations); **Security Center** = device/session/key/encryption posture (D7 visibility surface); **Compliance Center** = the *organization's* regulatory obligations (grievance, breach, RoPA, rights, policies, evidence — D3). "Risks" appears in all three but scoped differently (personal risk / security risk / compliance risk). **Priority: P1. Impact: Medium. Complexity: Low** (it's a charter, not code).

- **F2. "Today's Priorities" vs "My Day"** — resolved in D12 (merge) but the *canon doc* (Dashboard prompt) still lists both. Ensure the final revision strikes the duplicate. **P2, trivial.**

- **F3. "Discovery" overloaded.** Used for (a) the on-device agent scanning apps/folders and (b) the dashboard "Discovery Status" widget and (c) a drawer item. A7 (unified ingestion) clarifies the *engine*; ensure the *vocabulary* distinguishes **Discovery (ingestion sources)** from **Discovery Status (a widget/view over the pipeline)**. **P2, low.**

- **F4. Consent duplication of concept** — Consent *Center* (module) vs consent-*gate* (A10 cross-cutting). Not a conflict once A10 is added, but the docs must state they are two facets of one concept (record + enforce), or engineers build the module and forget the gate. **P1** (via A10).

- **F5. Audit vs Events vs Evidence — three logging concepts** that must be layered, not parallel. **Recommendation:** the **event log (A2) is the substrate**; **audit** is the immutable, security-reviewed *projection/lane* of events (A4-pseudonymized); **evidence** is *sealed bundles assembled from* audit + documents (B10). State the hierarchy so we don't build three disconnected logs. **Priority: P1. Impact: Medium. Complexity: Low** (conceptual).

- **F6. "Analytics" collision.** The Dashboard prompt's "every interaction tracked" (product analytics) collides in name with the app's `analytics` feature dir **[codebase reality]** (privacy/compliance analytics *for the user*). Two totally different things sharing a word. D15 handles the telemetry policy; ensure vocabulary separates **Product Telemetry** (D15) from **Privacy Analytics** (a user-facing capability). **P2, low.**

- **F7. Missing lifecycle definitions (pattern, not a single item).** Several capabilities lack a defined **lifecycle/state machine**, which is where ambiguity breeds: **Document** (draft→classified→pending-approval→vaulted→shared→retention-warned→deleted→erased), **Consent** (requested→granted/denied→active→expiring→expired/withdrawn→archived), **Invitation** (sent→viewed→accepted→active→revoked/expired), **Deletion request** (requested→validated→processing→completed→certified), **Connector** (connecting→active→syncing→error→reconnecting→disconnected), **Retention** (B3). **Recommendation:** the final revision should include a **one-page "Entity Lifecycles" appendix** enumerating the state machine for each core entity. State machines are the cheapest ambiguity-killer in existence. **Priority: P1. Impact: High. Complexity: Low-Medium.**

---

# PART G — CHALLENGING PRIOR ASSUMPTIONS (mine and the founder's)

Per instruction, I re-examined the FOUNDER_DECISIONS and my own earlier reviews and will not protect them.

- **G1. Challenge to D0 (platform-first) — the real risk isn't scope, it's *engine debt*.** My D0 guardrails focused on *feature* quality (maturity floor, flagship journey). This review reveals the sharper risk: **platform-first with undefined engines (A1–A11) is more dangerous than MVP-first**, because a broad launch on ad-hoc plumbing bakes in coupling that's ruinous to unwind. **Refinement:** platform-first is the right call **only if the engines ship first.** Recommend an explicit **"engines before surfaces"** sequencing rule in the roadmap: A1/A2/A8/A10 (capability, events, preferences, consent-gate) are **Phase-1 foundations**, built before any capability rides them. This *strengthens* D0 rather than reversing it.

- **G2. Challenge to my D7 (three-class E2EE) — "Class 2 is not safe, it's less raw."** I implied Class-2 metadata is comfortably server-readable. On reflection that undersells the risk: **derived metadata is itself privacy-sensitive** — "this person has a medical record classified oncology" is Class-2 metadata that is *more* sensitive than many raw documents. **Refinement:** Class-2 must still be **RLS-scoped, minimized, and — for special-category data (health, biometric) — encrypted-at-rest with tighter access even server-side**, and the classification *labels themselves* for special categories may warrant Class-1 treatment. Add a **"sensitive metadata" sub-tier** to D7. This is a genuine hole in my prior decision. **Priority: P1** (refine D7).

- **G3. Challenge to D9 (Postgres KG) — reaffirmed, now *strengthened* by A2.** The outbox event backbone (A2) makes the projection rebuildable and transactionally consistent, which was the main weakness of "just use Postgres." D9 is not just adequate now — with A2 it's clearly correct. No change; increased confidence.

- **G4. Challenge to the founder's "expose all capabilities" — one addition.** The founder wants nothing missing. The honest architectural truth from this review: **you can expose all capabilities safely only because the capability engine (A1) lets you gate them by maturity without forking code.** So the founder's instinct is *right and achievable* — but *contingent on A1 existing.* Without A1, "expose everything" becomes "hard-code visibility everywhere," which is how you get the inconsistency that reads as "unfinished." A1 is what makes the founder's ambition safe.

- **G5. Challenge to my D12 (grouped drawer) vs founder's nav-customization.** Part C notes users can customize nav *order/visibility* but the **group skeleton is fixed**. Is that too rigid for "everything customizable"? **Holding the line:** a fully user-rearrangeable IA destroys supportability and cross-user consistency (the "unpredictable IA" failure). The right balance: **fixed groups, customizable within** — which A8 supports. I'm explicitly *not* expanding nav customization to full freedom, and flagging the tension so the founder can overrule with eyes open.

- **G6. Challenge to the whole corpus — "AI everywhere" vs cost/latency reality.** Every doc says AI on every screen. B5 (gateway + metering) makes it *possible*; but I want to name the standing tension: **the hero AI-summary regenerating on every dashboard open, for every free user, is a cost cliff.** The gateway's **caching + the D13 meter** must be treated as launch-critical, not optimizations. Recommend the roadmap treat AI-cost-per-DAU as a tracked metric from day one.

- **G7. Reaffirming the strangler decision (D1) under platform-first.** Some might argue platform-first (bigger launch) favors greenfield (clean slate for the big surface). **No** — bigger surface makes greenfield *worse* (more to rebuild before any launch, bigger big-bang migration). Platform-first + strangler is the correct pairing; the existing shipped capabilities become launch-day maturity inventory (D2). Confidence increased.

---

# PART H — THE THREE LISTS

## H1. Architecture already excellent — DO NOT CHANGE
1. **The Discovery → Intelligence → Action → Learning lifecycle** — a genuinely differentiated organizing spine (scan-workflow doc). Keep verbatim.
2. **Local-first, metadata-only philosophy** — the moat. (Now made enforceable by D7 + A6/A7.)
3. **One-identity / many-workspaces model (D6)** — the B2B2C flywheel. Structurally right.
4. **Confidence + explainability governance** (confidence×policy×risk×role formula) — the correct anti-black-box AI stance; unusually mature.
5. **Approval-gated vaulting** — the correct trust posture.
6. **Strangler-fig evolution (D1)** — correct, and strengthened by this review.
7. **Token-driven theming direction (D5/D11)** — right; the engine is sound (values are the gap, not the approach).
8. **The maturity model (D0)** — the right instrument for platform-first; guardrails make it honest.
9. **Feature-first Clean Architecture + Riverpod + repository pattern** — correct Flutter shape at this scale.
10. **The decision-log discipline itself** (PROJECT_UNDERSTANDING → ARCHITECTURE_REVIEW → FOUNDER_DECISIONS) — the documentation *process* is excellent and should continue as ADRs post-freeze.

## H2. Architecture that should be STRENGTHENED
1. **Event-driven principle → concrete Event Backbone** (A2). The principle is stated; the engine is missing. This is the #1 strengthening.
2. **Permissions → unified Capability Resolution** (A1). Fold five gates into one.
3. **Consent module → consent-as-processing-gate** (A10). Make purpose-limitation architectural.
4. **Customization prose → Preference Resolution Engine** (A8). Make "everything customizable" an engine.
5. **E2EE two-line promise → the full boundary + key hierarchy + sensitive-metadata sub-tier** (D7 + G2 + A4 + A5).
6. **KG "the brain" → defined write-path + projection rebuild** (B6).
7. **AI "everywhere" → AI Gateway with permission-scoped retrieval + metering + evals** (B5).
8. **Sync/Realtime/Offline (three separate sections) → one interaction model with conflict policy** (A5).
9. **Templates → data-driven Template Descriptor + terminology layer** (Part D).
10. **Reports/Evidence/Policy/Notification/Score → each promoted from a feature list to a defined engine** (B2/B3/B4/B10).

## H3. Architecture that should be SIMPLIFIED
1. **Five gating systems → one** (A1). The biggest simplification available: it *removes* complexity by unifying.
2. **Three ingestion paths → one pipeline + adapters** (A7). Removes triplicated logic.
3. **Three "Centers" → three crisp charters** (F1). Removes boundary ambiguity (a simplification of *understanding*, not features).
4. **Three logging concepts (audit/events/evidence) → one substrate + two projections** (F5).
5. **"Today's Priorities" + "My Day" → one** (D12/F2).
6. **Navigation, Quick Actions, AI commands → one Command Registry** (B13). Three concepts, one engine.
7. **Per-setting customization special-cases → one Preference Cascade** (A8).
8. **Resist over-theming/over-templating at launch quality** — the *engine* supports 7 themes / 11 templates; hold most at BETA/PREVIEW (D0/D11/D2) so QA depth concentrates where users land. (A discipline reminder, not a new cut.)

---

# PART I — SCORECARD & PATH TO 9.8

Documentation completeness by domain (never an easy 10, per DESIGN_REVIEW):

| Domain | Score | Blocking gap |
|---|---|---|
| Product vision & philosophy | **9.5** | — (excellent) |
| Founder decisions (D0–D16) | **9.2** | needs A-series refinements folded in |
| Capability/permission model | **6.5** | A1 missing |
| Event & cross-module architecture | **5.5** | A2/A3 missing (biggest gap) |
| Data model & lifecycle | **6.5** | A4, B14, F7 |
| Sync / offline / realtime | **6.0** | A5 |
| E2EE / security | **7.0** | D7 refinement (G2), A4, A5 |
| Search | **6.0** | A6 |
| Ingestion (scan/discovery/connectors) | **6.5** | A7 |
| Customization | **7.0** | A8/A9 (intent complete, engine missing) |
| Consent & purpose-limitation | **6.5** | A10 |
| Migration | **5.0** | A11 (undocumented) |
| Widget/Dashboard engine | **6.5** | B1 |
| AI platform | **6.5** | B5 |
| Notifications / Reports / Policy / Score engines | **6.5** | B2/B3/B4/B10 |
| Identity & auth | **6.5** | B8 |
| i18n / errors / observability / API | **6.0** | B11/B12/B15/B16 |
| Org-template inheritance | **7.0** | Template Descriptor + terminology (Part D) |
| **Weighted overall (completeness)** | **≈ 8.3** → target **9.8** | close the 11 P0s |

**Path to 9.8 (the one final revision):** the document does **not** need rewriting — it needs the **11 P0 engine specs** added and the P1 engines outlined. Concretely, the final revision should add/define:

**Must-close (P0) to freeze:** A1 Capability Resolution · A2 Event Backbone + Catalog · A3 Consumer Topology · A4 Erasure/crypto-shredding · A5 Sync-Offline-Realtime-Keys model · A6 Federated Search · A7 Unified Ingestion + adapters · A8 Preference Cascade · A10 Consent-processing gate · A11 Migration Architecture · Template Descriptor schema (Part D1). Plus the two E2EE refinements (G2 sensitive-metadata sub-tier) and A4's schema constraint.

**Should-outline (P1) so no module is later blocked:** B1 widget contract · B5 AI Gateway · B7 state standard · B8 identity/invitation-linking · B14 versioning strategy · F7 entity lifecycles appendix · F1 three-Center charters · F5 audit/event/evidence hierarchy · A8 `locked` governance flag · B2/B3/B4/B10 engine specs (may be one-paragraph contracts each).

**Can wait for post-freeze ADRs (P2/P3):** B13 command registry · B15 SLOs/budgets · B16 developer API · D3-templateversioning · F2/F3/F6 vocabulary cleanups · marketplace third-party governance.

**The single most important sentence in this review:** *build the four foundation engines — Capability Resolution (A1), Event Backbone (A2), Preference Cascade (A8), Consent Gate (A10) — before any capability rides them, and the platform-first launch becomes not just possible but coherent; skip them and every one of the 19 capabilities silently reinvents them, which is exactly the "this is missing" the founder wants to never hear.*

---

*End of ARCHITECTURE_COMPLETION_REVIEW.md v1.0. No code, no implementation tasks, no roadmap generated. Recommend the final revision fold the 11 P0 engine specs into PROJECT_UNDERSTANDING (new engine sections) and record each as an ADR, then freeze. Awaiting founder direction.*
