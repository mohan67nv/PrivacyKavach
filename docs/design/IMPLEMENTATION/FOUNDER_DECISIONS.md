# FOUNDER_DECISIONS.md

**Product:** Surety — Privacy Intelligence Operating System
**Purpose:** Official founder decision log. One entry per question from `PROJECT_UNDERSTANDING.md` §37, plus the ratified product philosophy (D0).
**Author:** Founder-approved product and business governance record.
**Approval:** ✅ D0–D16 approved by the founder on 2026-07-11 through the instruction to finalize and freeze the production implementation plan. The approved CTO recommendations in this document are binding unless a later founder decision explicitly supersedes them.
**Rule:** Founder Decisions remain product/business governance and are not converted mechanically into ADRs. ADRs are created only for architectural decisions where genuine alternatives existed.
**Version:** 2.1 — founder-approved and released for implementation (2026-07-11).

---

## Version 2.0 change log

The founder's clarification (platform-first launch; organization templates as one platform; maturity states READY/BETA/PREVIEW/EARLY ACCESS instead of scope deletion; never compromise architecture) was reviewed against every decision:

| Decision | v2 status |
|---|---|
| **D0 (new)** | Platform-First philosophy ratified as a decision — with CTO guardrails and explicit challenges |
| **D2** | **Rewritten.** "CA-led wedge as product cut" → "Platform-complete launch, GTM-focused wedge" with a concrete capability maturity map |
| **D11** | **Updated.** 3 themes → 3 READY + 1 BETA + 3 PREVIEW (engine unchanged) |
| **D12** | **Updated.** 10-item drawer → grouped platform drawer exposing all 19 capabilities; default dashboard stays minimal |
| **D14** | **Updated.** Re-expressed in maturity states; exclusions that remain are justified concretely |
| D3, D4, D6 | Minor annotations (moat = READY at launch; pricing×maturity rules; template registry as first-class deliverable) |
| D1, D5, D7, D8, D9, D10, D13, D15, D16 | Reviewed against platform-first — **no conflict, unchanged** |

### Decision summary (at a glance)

| # | Decision | CTO recommendation | Status |
|---|----------|--------------------|--------|
| D0 | Platform-first philosophy | **Adopt, with four binding guardrails (quality floor, security non-waivable, flagship journey, maturity honesty)** | ✅ Approved 2026-07-11 |
| D1 | Rebrand-and-evolve vs greenfield | **Evolve in place via strangler-fig migration — no greenfield rewrite** | ✅ Approved 2026-07-11 |
| D2 | V1 definition | **Platform-complete launch: all 19 capabilities present with maturity labels; CA+Individual templates READY; GTM aimed at CA wedge** | ✅ Approved 2026-07-11 |
| D3 | DPDP compliance moat | **Keep — Compliance Center ships READY at launch** | ✅ Approved 2026-07-11 |
| D4 | CA pricing | **Value-anchored: Solo CA ₹1,499/mo, CA Firm ₹2,999/mo (provisional pending CA interviews); professional ≥ Pro; EA features free while in EA** | ✅ Approved 2026-07-11 |
| D5 | V1 platforms | **Flutter mobile + existing Next.js dashboard, unified by a shared design-token pipeline** | ✅ Approved 2026-07-11 |
| D6 | Org model | **Organization → Workspaces with invisible auto-default; template registry is a first-class V1 deliverable** | ✅ Approved 2026-07-11 |
| D7 | E2EE boundary | **Three data classes: vault originals E2EE; derived metadata server-readable; server content-AI opt-in per workspace** | ✅ Approved 2026-07-11 |
| D8 | OCR/AI split | **On-device first, cloud fallback by explicit consent; privacy posture NEVER varies by pricing tier** | ✅ Approved 2026-07-11 |
| D9 | Knowledge graph storage | **Postgres graph projections (keep ADR-0007), with named revisit triggers** | ✅ Approved 2026-07-11 |
| D10 | Payments | **Razorpay primary; web-first checkout for org plans; GST via provider invoices + accountant sign-off** | ✅ Approved 2026-07-11 |
| D11 | V1 themes | **Executive Paper, Cyber Midnight, High Contrast = READY · Terracotta = BETA · Forest, Ocean, Royal Purple = PREVIEW (Labs)** | ✅ Approved 2026-07-11 |
| D12 | Drawer & widget canon | **Grouped platform drawer (Core/Intelligence/Governance/Platform) exposing all capabilities; 5-widget default dashboard; full gallery with maturity labels** | ✅ Approved 2026-07-11 |
| D13 | Free plan | **Never meter documents; meter AI analyses + connectors + workspaces; invited clients free inside inviting org** | ✅ Approved 2026-07-11 |
| D14 | Family / emergency access / e-sign | **E-sign = EARLY ACCESS waitlist at launch → BETA in V1.5; Family = visible "coming soon" template (crypto-gated); Emergency access = V2 (safety-gated)** | ✅ Approved 2026-07-11 |
| D15 | Telemetry | **Privacy-preserving analytics policy; formally strike "every interaction tracked" from canon** | ✅ Approved 2026-07-11 |
| D16 | Doc hygiene | **Archive stray file; CANONICAL.md + version front-matter; this clarification enters canon via D0** | ✅ Approved 2026-07-11 |

---

# D0 — Platform-First, Not MVP-First **[new in v2]**

**1. Question.** Surety launches as a complete, production-quality platform that immediately demonstrates the long-term vision — all major capabilities present where practical, organization templates as configurations of one platform, maturity states (READY / BETA / PREVIEW / EARLY ACCESS) instead of scope deletion, and no temporary architecture. Ratified?

**2. Why this decision matters.** This is the launch philosophy — it governs how every other decision's scope is expressed. It converts "what do we cut?" into "at what maturity does each capability ship?", which is a fundamentally different (and better) planning question, but only if maturity is governed honestly.

**3–5. Options.**

**Option A — MVP-first (classic lean launch).** Ship the smallest lovable slice; add capabilities over time.
- *Advantages:* Fastest first feedback; smallest initial quality surface; standard startup playbook.
- *Disadvantages:* For an *operating system* positioning, a thin V1 actively falsifies the pitch — a "Privacy OS" with four screens reads as a document app with ambitions; enterprise/professional buyers evaluate breadth in the first demo; retrofitting platform spine (workspaces, RBAC, policies, audit) after launch is the "temporary architecture" the principles forbid.

**Option B — Platform-first (founder's clarification), ungoverned.** Everything visible at launch, maturity evolving.
- *Advantages:* First impression = comprehensive platform; no capability amputations; matches the 10-year architecture principle.
- *Disadvantages (if ungoverned):* 19 capabilities × production quality is a large multiplier on time and team; the failure mode is *everything at BETA, nothing excellent* — broad but shallow, which paradoxically creates exactly the "unfinished product" feeling the philosophy exists to prevent; launch date becomes emergent rather than chosen.

**Option C — Platform-first with binding guardrails (CTO proposal).** Adopt B, constrained by four rules:
1. **Quality floor:** nothing user-visible ships below the PREVIEW bar (defined in §6 below); PREVIEW capabilities live behind an explicit **Labs** opt-in; the *default* surface a new user sees is READY + BETA only. The platform must *feel* finished because everything touchable by default *is* finished.
2. **Security is non-waivable by maturity:** every capability — READY or EARLY ACCESS alike — passes the same security/privacy review before any user can reach it. A PREVIEW breach is still a breach.
3. **One flagship journey at obsessive polish:** first impressions are formed by a journey, not a sitemap. The CA document-collection journey (invite client → request → client scans/uploads → classify → consent → vault → report) is held to Apple-grade polish as the impression-carrier; platform breadth surrounds it.
4. **Maturity honesty:** labels are visible in-product; promotions/demotions require founder+CTO sign-off and are changelogged. If the launch window compresses, the pressure valve is **maturity downgrade or cohort gating (invite waves) — never architecture compromise, never silent capability deletion.**
- *Advantages:* Preserves the founder's philosophy fully while closing its failure mode; gives engineering a deterministic definition of "where practical."
- *Disadvantages:* Longer runway to launch than MVP-first — stated plainly in §9.

**6. CTO recommendation: Option C.** With these **maturity state definitions** (binding, user-visible):

| State | Bar | Support | Visibility |
|---|---|---|---|
| **READY** | GA quality: complete, stable, performant, accessible, documented | Full support | Default UI |
| **BETA** | Feature-complete; minor known gaps listed in-product | Supported; gaps triaged weekly | Default UI, labeled |
| **PREVIEW** | Core works; known limitations; may change | Best-effort | **Labs opt-in only** |
| **EARLY ACCESS** | Limited cohort/waitlist; may change substantially; free while in EA | Direct-channel | Visible as waitlist card, not as software |

**7. Why.** The founder is right that an OS cannot debut as a widget — and the maturity model is the correct instrument. But the model only protects the brand if the default experience is uniformly excellent and the labels are honest. Option C is Option B with its own stated goal ("customers should never feel Surety is unfinished") made enforceable.

**⚠ Challenges to the philosophy (as invited).**
- *(a)* "Expose all major capabilities **where practical**" — that phrase carries all the weight. I define *practical* = "reaches at least the PREVIEW bar **and** passes security review **within the launch window**." Anything that can't is a waitlist card, not shipped software. Concretely, three capabilities fail this test at launch no matter how we schedule (desktop agent, browser extension, on-prem relay — justified in D2 §"Justified exclusions").
- *(b)* Platform-first **moves the launch date materially** versus a wedge MVP — likely by a factor of ~2 on the pre-launch window. I believe that trade is correct for this product's positioning, but it must be a *conscious* trade: the founder is choosing first-impression completeness over speed-to-feedback. To partially recover feedback speed, I recommend **cohort-gated early waves** (design-partner CA firms using the real platform pre-launch) so learning starts before the public date.
- *(c)* Watch for **maturity inflation** — the organizational temptation to relabel PREVIEW as BETA to hit a date. Guardrail 4 exists for this; it will be tested.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Launch = full platform sitemap; Labs section; maturity labels as a first-class UI concept |
| Architecture | No throwaway paths anywhere; platform spine (workspaces/RBAC/policies/audit/events) built completely in Phase 1 |
| Backend | All §33 API domains stubbed-to-real at launch (no fake endpoints; unbuilt = absent + waitlist) |
| Database | Full target schema from the start (maturity gates UI, not tables) |
| AI | Copilot/insights ship BETA; advanced automation EARLY ACCESS (founder's own example) |
| Mobile | Labs settings section; maturity chips on feature entry points |
| Dashboard | Same; plus the flagship CA journey lives here |
| Security | One review bar for all maturities; review capacity becomes a launch-critical resource |
| Privacy | Maturity never excuses privacy gaps — same DPDP bar everywhere |
| Pricing | EA features free while in EA; plans gate quantity/access, maturity communicates quality (orthogonal axes) |
| Scalability | Architecture sized for targets from day one (already the docs' rule) |
| Roadmap | Roadmap becomes a maturity-promotion schedule rather than a feature-addition list — a genuinely better artifact |

**9. Risks.** (a) Launch-date pressure vs quality floor — resolved in advance by guardrail 4's pressure valve. (b) Breadth diluting the flagship journey — resolved by guardrail 3's explicit priority. (c) Team size vs surface — the implementation roadmap (next document, after approval) must show the capability×maturity×time grid honestly; if it doesn't fit, the grid comes back to you with options rather than silent cuts.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Platform-first execution authorized.

---

# D1 — Rebrand-and-evolve, or greenfield V2?

*Platform-first review: no conflict — evolving in place is **more** aligned with platform-first, since the existing shipped capabilities (consent, compliance, vault, copilot) become launch-day READY/BETA inventory instead of rewrite backlog.* **[unchanged in v2]**

**1. Question.** Is Surety a rebrand-and-evolution of the existing Kavach codebase (one repo, schema migrated progressively), or a greenfield V2 built clean, with Kavach users migrated at the end?

**2. Why this decision matters.** It is the root decision — every other decision inherits from it. It determines whether ~18 months of shipped, live-verified work (64 edge functions, 60+ migrations, hardened consent SDK, R2 pipeline, CI suites, RLS fuzz tests, security fixes) is an asset we compound or a liability we abandon. It also determines time-to-first-feedback: evolve ships increments continuously; greenfield ships nothing until it ships everything.

**3–5. Options.**

**Option A — Evolve in place (strangler-fig).** New Surety architecture (workspace model, theme engine, widget engine) is built *inside* the existing repo as new modules; old paths are progressively strangled; schema migrates expand→backfill→contract; brand flips when the new shell is ready.
- *Advantages:* Compounds existing verified work; continuous shipping and feedback; one CI/security/infra investment; migration incremental and testable; the DPDP moat (D3) survives by default; cheapest in calendar time and cash — which matters *more* under platform-first's larger surface.
- *Disadvantages:* Requires migration discipline on live data; legacy constraints occasionally shape new code; temporary dual-paradigm repo demands clear module boundaries; refactoring tax paid continuously.

**Option B — Greenfield V2.** New repo, new schema, new app; Kavach on life support; users migrated at the end.
- *Advantages:* Zero legacy constraints; conceptually clean workspace-native schema; psychologically energizing; no strangler complexity.
- *Disadvantages:* Second-system trap: 12–18 months with zero feedback; two systems maintained; all live-verified hardening re-earned; big-bang final migration is the single riskiest event possible for a *privacy* company; rewrites systematically underestimate the edge-case 20% that took 80% of original effort. Under platform-first, greenfield is even worse: the surface to rebuild before launch just grew.

**Option C — Hybrid: greenfield backend, evolved frontend (or vice versa).**
- *Advantages:* Limits rewrite scope to one tier.
- *Disadvantages:* Worst coupling profile — new backend still forces Option B's big-bang data migration while the old frontend can't exercise the new model; both risk sets, neither benefit set.

**6. CTO recommendation: Option A — evolve in place via strangler-fig.**

**7. Why.** The hard part of Surety is not code volume — it is *correctness under privacy law with live data*. The existing codebase has already paid for an enormous amount of that correctness. The strangler pattern delivers the "2031 architecture" (new workspace core, new UI shell, new engines) without betting the company on a big-bang cutover. This also agrees with ADR-0001 (modular monolith): "never build monoliths" reads as "modular boundaries," which Option A preserves.

**⚠ Challenge.** "Big transformation… zero technical debt" is achieved by *paying* debt down module-by-module, not by declaring bankruptcy on a working system. If instinct pulls toward greenfield because it feels cleaner, I advise against it in the strongest terms I use in this document.

**8. Impact matrix.**

| Dimension | Impact of Option A |
|---|---|
| Product | Continuous shipping; users see improvement monthly |
| Architecture | Strangler modules with clean boundaries; dual-paradigm period explicitly managed |
| Backend | Existing 64 functions retained; refactored per-module to workspace-aware versions |
| Database | Expand/backfill/contract migration program (riskiest workstream — see D6) |
| AI | Existing copilot guards/eval seeds reused; engines added incrementally |
| Mobile | Existing Flutter app evolves; new shell/theme engine replaces screens feature-by-feature |
| Dashboard | Next.js dashboard evolves in parallel (D5) |
| Security | Shipped hardening retained; new surfaces threat-modeled as added |
| Privacy | DPDP machinery never goes offline during transition |
| Pricing | Billing ships mid-transition, decoupled from re-architecture |
| Scalability | Unchanged near-term; partitioning (ADR-0011) anticipated |
| Roadmap | Platform-complete launch (D2) reachable in a realistic window |

**9. Risks.** (a) Migration errors on live data — mitigated by expand/backfill/contract + existing migration CI + staged rollout. (b) Dual-paradigm confusion — module map + CANONICAL.md (D16). (c) Preserving weak legacy modules — explicit keep/kill list per feature.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Strangler evolution authorized.

---

# D2 — What exactly is V1? **[rewritten in v2 under D0]**

**1. Question.** What does the launch platform contain — capabilities, templates, maturities, platforms, connectors — and what is *justifiably* excluded; and who is the go-to-market aimed at?

**2. Why this decision matters.** v1.0 of this decision framed scope as *cuts* (CA wedge as product boundary). D0 reframes it: **capability presence is a platform property; maturity is a quality property; GTM focus is a business property.** These three axes were previously conflated — separating them is the actual decision.

**3–5. Options (on the GTM axis — the capability axis is now governed by D0).**

**Option A — CA-led GTM wedge on a platform-complete launch (revised recommendation).** The full platform ships per the maturity map below; sales, onboarding polish, content, and the flagship journey (D0 guardrail 3) all aim at Chartered Accountants; individuals enter primarily as invited clients.
- *Advantages:* Keeps everything that made the wedge right in v1.0 (paying buyer, B2B2C distribution, tax-season urgency, DPDP need) **without** the v1.0 disadvantage of the product *looking* narrow; a CA demo now shows an operating system, not a utility.
- *Disadvantages:* Focus discipline required — GTM focus without product cuts means the temptation to *sell* to every visible template early; the answer is "yes you may use it, but our onboarding/service depth is CA-first."

**Option B — Simultaneous multi-vertical GTM.**
- *Advantages:* Platform breadth exploited commercially at once.
- *Disadvantages:* Onboarding, support playbooks, and vertical content multiply immediately; a small team services all verticals badly; the CA flywheel never compounds. Platform-first is a *product* stance — it does not require (and is actively harmed by) unfocused selling.

**Option C — Consumer-led GTM.** Unchanged from v1.0 analysis: weakest monetization, no distribution flywheel, competes with free DigiLocker. Rejected.

**6. CTO recommendation: Option A, with the following launch maturity map (the concrete meaning of "platform-complete V1"):**

**Capabilities (all present at launch):**

| Capability | Launch maturity | Notes |
|---|---|---|
| Dashboard (+ widget engine, customization) | **READY** | 5-widget default; full gallery (D12) |
| Vault (+ document page, versions, categories) | **READY** | Flagship-journey component |
| Scanner (camera/gallery/PDF; on-device OCR+classify) | **READY** | D8 pipeline |
| Consent Center | **READY** | Existing machinery, workspace-scoped (D3) |
| Privacy Center (score, risks, recommendations) | **READY** | Score v1 methodology documented in-product |
| Compliance Center (grievance, breach, RoPA, rights portal, policy generator) | **READY** | D3; the moat ships day one |
| Inbox + Notifications | **READY** | Workflow center per docs |
| Organizations / Workspaces / RBAC (+ invitations) | **READY** | The spine; D6 |
| Reports (core set: Privacy, DPDP, Client, Audit) | **READY** | Exports PDF/CSV |
| Search (lexical, permission-filtered) | **READY** | Semantic search = **BETA** (Class-2 metadata only per D7) |
| Audit (immutable trail, timeline) | **READY** | Existing hash-chain heritage |
| Settings (incl. Labs) | **READY** | |
| AI Copilot | **BETA** | Scoped context, cited reasons; existing guards |
| Discovery (mobile on-device discovery of user-selected folders/gallery) | **BETA** | Agent-class discovery staged below |
| Policies (retention + consent rules engine) | **BETA** | Enterprise policy automation = EA |
| Evidence Engine (bundles, certificates) | **BETA** | |
| Security Center (devices, sessions, key status, encryption indicators) | **BETA** | D7 visibility surface |
| Integrations: Google Drive | **READY** | |
| Integrations: Gmail | **BETA** | |
| Integrations: OneDrive, Dropbox, SharePoint, Outlook | **PREVIEW** (Labs) | Connector framework is READY; these connectors mature individually — exactly the founder's example |
| Advanced AI automation (policy-driven auto-actions) | **EARLY ACCESS** | Founder's example; gated by D8/D15 rules |
| Desktop Discovery Agent | **EARLY ACCESS (waitlist card)** | Justified exclusion below |
| Browser Extension | **EARLY ACCESS (waitlist card)** | Justified exclusion below |
| On-Prem Privacy Relay | **EARLY ACCESS (waitlist card)** | Justified exclusion below |

**Organization templates (all in the registry at launch — one platform, per founder):**

| Template | Launch maturity |
|---|---|
| Individual, Chartered Accountant | **READY** (tuned dashboards, workflows, onboarding, content) |
| Family | **Visible, "coming soon" — not selectable** (crypto-gated; D14) |
| Lawyer, Financial Advisor, SME | **BETA** (functional with generic professional defaults; vertical tuning follows) |
| Hospital, School | **PREVIEW (Labs)** (functional; sector compliance content pending) |
| Enterprise, Government | **EARLY ACCESS (contact us)** (SSO/SCIM, private deployment not yet real — selling these as BETA would be dishonest) |

**Justified exclusions (per the founder's request for concrete reasons):**
1. **Desktop agent / Browser extension / On-Prem relay — waitlist, not software.** Each is a *separate platform program*: native packaging + auto-update channels, AV/EDR reputation management ("runs silently" is precisely what endpoint security flags), extension-store review cycles, a relay tunnel protocol + auth design — each with its own mandatory security review. None can reach even PREVIEW bar inside the launch window without robbing the flagship journey. Shipping them as janky previews would violate the philosophy's own first line ("customers should never feel Surety is unfinished") at its most security-sensitive edge. They launch as EA waitlist cards inside Integrations — visible platform intent, honest maturity.
2. **Third-party widget/app marketplace — not at launch.** First-party widget gallery ships READY; *third-party* execution requires a sandbox + review + permission-governance model that does not exist even on paper (review §8). A privacy product running unreviewed third-party code is a contradiction. Marketplace = post-V1 program with its own security design.
3. **Government air-gapped / private deployment — EA contact-only.** Real infrastructure engineering per deal; cannot be productized in the window.
4. **International compliance packs (GDPR/CCPA reports beyond basics)** — Phase-3 per the docs' own market phasing.

**7. Why.** This keeps every commitment of D0 (nothing amputated; the platform visibly *is* an OS; templates are configuration) while keeping the three exclusions that no amount of philosophy can schedule around — and it preserves the CA flywheel as the business engine that pays for the rest.

**⚠ Challenge (standing).** GTM focus is now the *only* thing keeping this launch finite. If vertical-tuning requests (hospital content, lawyer workflows) start pulling engineering before the CA journey is excellent, the platform-first philosophy will have quietly become an everything-first schedule. I will flag this whenever I see it.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Launch sitemap = full OS; maturity chips; Labs; waitlist cards; flagship CA journey |
| Architecture | Whole spine built in Phase 1 (no deferred pillars); connector *framework* complete even where individual connectors are PREVIEW |
| Backend | All API domains real at launch; EA domains behind flags |
| Database | Full schema incl. template registry, maturity/flag tables |
| AI | Copilot BETA + automation EA; eval harness gates promotions |
| Mobile | Full navigation with maturity-aware rendering |
| Dashboard | CA firm console = flagship; template-aware dashboards for BETA templates |
| Security | Review pipeline must cover every launched capability — capacity planned, not assumed |
| Privacy | Same bar everywhere (D0 guardrail 2) |
| Pricing | Vertical plans beyond CA shown as "coming soon"; EA free (D4) |
| Scalability | Unchanged targets |
| Roadmap | Roadmap = maturity-promotion schedule (PREVIEW→BETA→READY per capability/template) |

**9. Risks.** (a) The maturity map is ambitious — the implementation roadmap must cost it honestly and return with options if it doesn't fit (D0 §9c). (b) BETA templates generating support load from non-wedge verticals — mitigate with in-product expectations + community-tier support for BETA templates. (c) Waitlist cards perceived as vaporware — mitigate with dated intentions only where confident, otherwise undated "in development."

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Platform-complete maturity map authorized.

---

# D3 — Does the DPDP compliance moat survive as first-class Surety modules?

*Platform-first review: reinforced. v1.0 said "function first, re-skin across V1.x." **[v2 annotation]**: under D0's quality floor, Compliance Center ships **READY** at launch — it is our most mature capability and belongs in the default surface, fully re-skinned. The phased-re-skin allowance is withdrawn.*

**1. Question.** Do grievance workflows, breach assessment/notification, RoPA generation, rights portal, privacy-policy generator, WhatsApp consent capture, guardian consent, and multilingual consent templates become first-class Surety modules — or are they left behind in the Kavach era?

**2. Why this decision matters.** These features exist, work, and are legally load-bearing — and they appear **nowhere** in the Surety design docs (the review's loudest finding). Silence in the docs will be read by builders as deletion.

**3–5. Options.**

**Option A — First-class module family ("Compliance Center").** Fold them into the Surety module map, restyled to the new design system, wired to workspaces.
- *Advantages:* Preserves the moat; the CA wedge actively needs consent + rights machinery; Evidence/DSAR engines in the docs assume these exist upstream; regulatory features are hardest for competitors to copy; under D0, they are launch-day READY inventory that makes the platform look as complete as it claims to be.
- *Disadvantages:* Workspace-aware rework + full redesign is real effort; compliance UI needs care to meet the design language.

**Option B — Defer: legacy-only until V2.**
- *Advantages:* None that survive D0 — deferral now directly contradicts platform-first.
- *Disadvantages:* Two UX generations in one app; wedge customers denied features they're buying; docs-say-nothing → team-builds-nothing.

**Option C — Drop entirely.** No advantages worth stating; destroys differentiation and strands existing users.

**6. CTO recommendation: Option A — Compliance Center, READY at launch.**

**7. Why.** The CA wedge without consent collection, rights handling, and evidence generation is a document manager — exactly what the vision says Surety is NOT. A privacy OS that itself handles grievances, breaches, and RoPA is credible in a way marketing cannot buy.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Compliance Center (Grievance, Breach, RoPA, Rights Portal, Policy Generator) in the Governance drawer group |
| Architecture | Existing functions wrapped behind workspace-aware APIs; no new engines |
| Backend | ~15 existing edge functions ported to workspace scoping |
| Database | Compliance tables join the D6 migration plan |
| AI | Copilot gains compliance context ("prepare DPDP evidence") |
| Mobile | Client-facing pieces (consent, rights) in app; officer-facing primarily dashboard |
| Dashboard | Top-level section for org roles |
| Security | No new surface; hash-chain/audit machinery retained |
| Privacy | The product remains its own best DPDP case study |
| Pricing | Compliance anchors professional-plan value |
| Scalability | Negligible |
| Roadmap | GDPR variants become the international expansion payload |

**9. Risks.** (a) Full READY re-skin adds launch scope — accepted consequence of D0; costed in the roadmap. (b) Workspace-scoping bugs in legal flows — RLS fuzz-suite pattern extended to compliance tables.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Compliance Center READY authorized.

---

# D4 — CA pricing

*Platform-first review: structure unchanged. **[v2 annotations]**: (i) EARLY ACCESS features are free while in EA (D0 table) — automation/desktop-agent EA cohorts pay nothing for those capabilities until BETA; (ii) plans gate **access and quantity**, maturity labels state **quality** — the two axes never mix (no "pay to exit BETA"); (iii) non-CA vertical pricing displays as "coming soon," consistent with PRICING.md's own launch recommendation.*

**1. Question.** PRICING.md says CA Professional ₹299/mo and CA Business ₹799/mo in the body, and "CA (INR 2999)" in its launch list. Which is real — and do we fix the inversion where professional plans price below consumer Pro?

**2. Why this decision matters.** CA is the V1 revenue engine. A 10× internal contradiction means sales, billing, and entitlements cannot be built. Pricing also signals positioning: ₹299 says utility; ₹2,999 says professional platform.

**3–5. Options.**

**Option A — ₹299 land-grab.**
- *Advantages:* Near-zero adoption friction; volume maximizing.
- *Disadvantages:* Professional platform priced below the consumer plan is incoherent; no AI-cost headroom; anchors so low later increases feel like betrayal; attracts price-shoppers.

**Option B — Value-anchored: Solo CA ₹1,499/mo, CA Firm ₹2,999/mo (annual ≈ 20% off), included allowances (Solo: 3 staff / 150 clients; Firm: 10 staff / 1,000 clients), per-seat/per-client expansion.**
- *Advantages:* Restores *professional ≥ Pro (₹999)*; prices the value narrative; expansion scales with firm success; AI-cost headroom.
- *Disadvantages:* Higher initial friction; hypotheses until validated; needs the trial to carry conviction (14-day no-card trial already specced).

**Option C — Premium ₹2,999+ single plan.**
- *Advantages:* Strong positioning; single SKU.
- *Disadvantages:* Excludes the solo-CA long tail that drives distribution; one price can't fit 1-person and 40-person firms.

**6. CTO recommendation: Option B — provisional pending ≥10 CA willingness-to-pay interviews.** Standing rules: (i) professional plans always ≥ consumer Pro; (ii) invited clients never charged within the inviting org's workspace (D13); (iii) EA features free while in EA.

**7. Why.** B is the only option consistent with the pricing strategy's principles *and* wedge economics; it fixes every inversion the review flagged. Exact rupee values stay provisional until founder-validated interviews — committing to unvalidated numbers is how PRICING.md became contradictory.

**⚠ Challenge.** Both original numbers are wrong in opposite directions: ₹299 undervalues catastrophically; a lone ₹2,999 gate abandons solo CAs. Also flagging again: Lawyer (₹3,999) above Hospital (₹1,999) needs revisiting when those verticals leave BETA.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Tiering defines Solo vs Firm features (approvals, audit exports, API → Firm) |
| Architecture | Entitlement engine (plan → feature/limit map, server-enforced), orthogonal to maturity flags |
| Backend | Billing webhooks; entitlement checks in the §9 chain |
| Database | subscriptions, entitlements, usage_counters |
| AI | Per-plan AI allowances = the real metering unit (D13) |
| Mobile | Upgrade surfaces; graceful limit states |
| Dashboard | Billing management for org admins |
| Security | Webhooks signed; entitlement bypass treated as security surface |
| Privacy | Counters count events, never content |
| Pricing | PRICING.md rewrite required (this decision + D13) |
| Scalability | Expansion pricing scales revenue with load |
| Roadmap | Same engine serves every future vertical plan |

**9. Risks.** (a) Interviews contradict tiers — good, that's their job. (b) Expansion-pricing confusion — plain calculator page + no-surprise-bill caps. (c) Competitor undercutting — moat is network + compliance depth; don't race down.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Pricing remains subject to the stated interview validation.

---

# D5 — V1 platforms

*Platform-first review: no conflict. Platform-first concerns capability breadth, not codebase count. The dashboard must expose the full platform surface (D2 map) — that argues **for** keeping the mature Next.js asset, not against it.* **[unchanged in v2]**

**1. Question.** Flutter mobile + existing Next.js dashboard, or begin Flutter-everywhere convergence now?

**2. Why this decision matters.** Team structure, hiring, the fate of a mature Next.js asset, whether the design system is delivered once or twice — and a hard fact: on-device AI (tflite) has no web support.

**3–5. Options.**

**Option A — Flutter mobile & Next.js dashboard, unified by a shared design-token pipeline.** One `tokens.json` → Flutter theme codegen + CSS variables. Visual identity converges; codebases don't.
- *Advantages:* Preserves a mature, shipping dashboard; best-in-class stack per surface (SSR/SEO for web portal; Flutter for device capabilities); no tflite-on-web problem; parallel teams; delivers the docs' actual requirement ("one design *system*") without a rewrite.
- *Disadvantages:* Two component implementations in parity (mitigated by tokens + shared component spec + visual-regression tests); some duplicated UI effort.

**Option B — Flutter everywhere, now.**
- *Advantages:* One codebase, one skillset, widget engine once.
- *Disadvantages:* Flutter Web weakest exactly where a B2B dashboard lives (SEO for the public rights portal, text/accessibility maturity, initial load on Indian networks); tflite forks anyway; discards a working dashboard during the same window as the schema migration; CA firm users get our least mature platform.

**Option C — Flutter mobile+desktop now; Next.js retained; converge later if evidence demands.**
- *Advantages:* Positions Flutter desktop for the V2 agent.
- *Disadvantages:* Desktop shells in V1 contradict D2's exclusions; premature.

**6. CTO recommendation: Option A now, C's desktop posture at agent time.** Token pipeline lands in Phase 1 so both surfaces inherit D11 themes automatically.

**⚠ Challenge.** Part 3's "one design system across platforms" is a design-system statement, not a codebase mandate — acting on the "Flutter everywhere" reading would be the docs' most expensive misinterpretation.

**7. Why.** V1's riskiest work is the workspace migration; adding a dashboard rewrite to the same window doubles risk for zero user-visible value. Tokens deliver brand unification at ~2% of the cost.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | CA console keeps maturity; mobile carries the client journey |
| Architecture | Shared package: tokens + codegen (Flutter/CSS) |
| Backend | Unaffected (same APIs) |
| Database | Unaffected |
| AI | On-device AI mobile/desktop; dashboard consumes server AI |
| Mobile | Theme-engine rebuild lands here first |
| Dashboard | Incremental restyle via CSS tokens |
| Security | Two clients, as today |
| Privacy | Unaffected |
| Pricing | Web-first checkout (D10) needs the Next.js surface anyway |
| Scalability | Unaffected |
| Roadmap | Desktop agent = Flutter-desktop beachhead; web convergence re-evaluated with data |

**9. Risks.** (a) Token/component drift — visual-regression suite against the spec. (b) Dart/TS team split — API-first contracts. (c) Convergence becoming "never" — acceptable; convergence is a means, not a goal.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Flutter plus Next.js platform surfaces authorized.

---

# D6 — Org model

*Platform-first review: reinforced. **[v2 annotation]**: the **workspace template registry** (templates-as-data driving dashboards, roles, navigation, widgets, reports per org type) is promoted to a first-class Phase-1 deliverable — it is the mechanism that makes the founder's "templates, not separate products" principle real, and D2's template maturity map depends on it.*

**1. Question.** Organization → Workspaces (Part 3) or Organization == Workspace (RBAC doc)?

**2. Why this decision matters.** This is the tenancy boundary — the shape of every table's scoping key, every RLS policy, invitation semantics, billing attachment, and the KG partition. Least reversible schema decision in the program.

**3–5. Options.**

**Option A — Flat: Organization == Workspace.**
- *Advantages:* Simplest schema/RLS; matches how 95% of V1 customers think; fewer switcher levels.
- *Disadvantages:* Enterprises/hospitals need internal isolation (departments are *legal* privacy boundaries); retrofitting a parent level = re-keying every table — the worst migration, done twice.

**Option B — Two-level: Organization → Workspaces, auto-created default workspace that simple orgs never see.** Workspace = tenancy/isolation boundary; Organization = identity/billing/branding umbrella; Departments/Teams = groups (labels), not tenancy.
- *Advantages:* Simple customers get A's UX; enterprises get true isolation without schema change; billing/SSO/branding attach at org, data isolation at workspace; matches Slack/Notion models the docs cite; future-proof for all templates.
- *Disadvantages:* Two IDs to scope (org for billing/identity, workspace for data); table-level discipline required; switcher hides single-workspace orgs.

**Option C — Full 4-level tenancy (Org → Workspace → Department → Team).**
- *Advantages:* Maximum flexibility on paper.
- *Disadvantages:* RLS against 4 levels is slow and error-prone; no V1 customer needs it; groups-as-labels gives the same UX free.

**6. CTO recommendation: Option B.** Concretely: `organizations` (billing, branding, SSO, plan) → `workspaces` (tenancy key + RLS anchor) → `groups` (labels) → `memberships` (user × workspace × role). Existing `tenants` migrate 1:1 into org+default-workspace pairs. Template registry attaches at workspace creation.

**7. Why.** B is simultaneously simple for the wedge, honest about legal isolation needs, and immune to the re-keying catastrophe. The auto-default trick pays B's complexity once, in schema, never in the solo-CA's UX.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Simple orgs see nothing extra; enterprises get isolation without migration |
| Architecture | Tenancy = workspace, declared once, enforced everywhere; template registry Phase-1 |
| Backend | Single server-side context resolver (org→workspace) used by every function |
| Database | `workspace_id` on all data tables; migration = tenants → org+default-workspace |
| AI | KG/AI context partition by workspace (no client-data bleed) |
| Mobile | Switcher shows workspaces; single-workspace orgs skip the chrome |
| Dashboard | Org-admin area vs workspace area cleanly split |
| Security | Uniform RLS predicate pattern — auditable |
| Privacy | Hospital-department isolation possible without new schema |
| Pricing | Plans at organization; per-workspace limits enforceable |
| Scalability | Partition key candidate = workspace_id (aligns ADR-0011) |
| Roadmap | Enterprise vertical structurally unblocked |

**9. Risks.** (a) Wrong-level scoping — schema linter + "every new table names its tenancy level" checklist. (b) Dual-ID context bugs — single context resolver. (c) Backfill errors — migration CI + shadow verification.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Organization-to-workspaces model authorized.

---

# D7 — The E2EE boundary

*Platform-first review: no conflict; the Security Center (BETA at launch, D2) becomes the visibility surface for the class model.* **[unchanged in v2]**

**1. Question.** Which data classes are end-to-end encrypted versus server-readable — and how do search, AI, sharing, and recovery work across that line?

**2. Why this decision matters.** The deepest technical decision in the product. "E2EE everything" and "cloud AI + semantic search" are mutually exclusive; the docs promise both. Nearly impossible to strengthen later without re-encrypting the world, or weaken later without a trust scandal.

**3–5. Options.**

**Option A — Full E2EE (server always blind).**
- *Advantages:* Strongest trust story; breach exposes no content; marketing gold.
- *Disadvantages:* Kills the Intelligence Layer as designed (no server OCR fallback, summaries, semantic content search, dedupe, web preview without heavy client crypto); key loss = data loss unless escrow quietly breaks the promise; cryptographic revocation of shares impossible; org admin/DPO legally needs org-document access — full E2EE fights our own B2B model.

**Option B — Server-readable everything.**
- *Advantages:* Every AI/search feature trivial; simplest engineering.
- *Disadvantages:* "Privacy OS whose vendor reads everything" contradicts the docs' own "cloud knows risk, never raw content"; insider/subpoena/breach exposure of raw identity documents; discards the local-first moat.

**Option C — Tiered, three data classes (policy-driven).**
- **Class 1 — E2EE:** vault document content (originals + previews) by default; workspace-held keys, hardware-backed on device.
- **Class 2 — server-readable by design:** derived metadata (§19: classification, risk, confidence, hashes, entity references, graph edges, scores, audit) — the docs' contract made literal.
- **Class 3 — opt-in server content processing:** workspace policy (org-admin decision, logged, revocable) permitting cloud OCR fallback, content summaries, semantic content search; artifacts labeled; processing evented.
- Recovery: personal workspaces choose *strict* (recovery phrase only) or *recoverable* (escrowed share); org workspaces default recoverable (the org legally owns its documents).
- *Advantages:* Honest, enforceable version of the docs' philosophy; local-first remains default; enterprises get recoverability; server AI becomes a consent feature — on-brand; in-workspace sharing uses workspace keys, cross-workspace via explicit re-encryption grant.
- *Disadvantages:* Most complex to specify (device → user → workspace → escrow key hierarchy); classes must be visible in UX; Class 3 opt-in creates comms burden.

**6. CTO recommendation: Option C**, with one hard commitment: every artifact's class is visible in the UI ("who can read this") — an encryption model users can't see builds no trust.

**7. Why.** C is the only option consistent with all three of: local-first philosophy, the B2B model (org recoverability), and the AI ambitions. A and B each sacrifice one leg of the product.

**⚠ Challenge.** The docs' implicit promise — hardware-backed E2EE *and* effortless cloud AI on everything — is not deliverable by anyone. Choosing C constrains marketing language ("your documents are end-to-end encrypted; AI features that need cloud processing ask first"). I'd rather constrain marketing than ship a dishonest architecture.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | "Who can read this" indicator; workspace privacy-mode; AI features visibly gated by Class 3 |
| Architecture | Key-management service = core platform component (spec before Phase 1 ends) |
| Backend | Class-aware storage paths; Class 3 pipeline with event trail |
| Database | Keys/wrapped-keys tables; class column; escrow shares |
| AI | On-device on Class 1; server on Class 2 always, Class 3 opt-in — defines D8's ceiling |
| Mobile | Device-key enrollment, biometric unlock, per-workspace offline key caching |
| Dashboard | Class 1 web access needs WebCrypto client decryption or Class 3 — real cost, flagged |
| Security | Reduced breach blast radius; escrow shares = crown jewels (KMS/HSM design) |
| Privacy | Data minimization made structural |
| Pricing | Privacy classes never price-gated (D8 rule); Class 3 compute may meter AI credits |
| Scalability | Class 2 metadata carries high-volume workloads; Class 1 blobs are dumb storage |
| Roadmap | Family/emergency access (D14) and cross-org sharing hang off this hierarchy |

**9. Risks.** (a) Key-management bugs catastrophic — written crypto spec, external review before GA, no home-rolled primitives (reuse ChaCha20-Poly1305/HKDF stack). (b) Class confusion — visibility indicator + plain-language onboarding. (c) Web Class-1 access complexity — accepted, sequenced after mobile.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Three-class E2EE boundary authorized.

---

# D8 — OCR/AI execution split

*Platform-first review: no conflict. D2's maturity map already expresses it (on-device pipeline READY inside Scanner; cloud fallback under Class 3; advanced automation EA).* **[unchanged in v2]**

**1. Question.** Where do OCR, classification, and PII detection execute — on-device first with cloud fallback, cloud-first, or varying by plan?

**2. Why this decision matters.** Operationalizes "intelligence moves to the data," determines AI unit economics, sets accuracy expectations on low-end Indian devices, and interacts directly with D7.

**3–5. Options.**

**Option A — On-device first; cloud fallback only by explicit consent (per event or workspace policy = D7 Class 3).**
- *Advantages:* Doc philosophy made executable; zero marginal cost on the common path; works offline; privacy story intact; consented fallback is a visible trust moment.
- *Disadvantages:* On-device accuracy ceiling (Indic scripts, poor photos); model size vs app size (deferred downloads); two pipelines; low-end device budgets needed.

**Option B — Cloud-first.**
- *Advantages:* Best accuracy day one; one pipeline; thin client.
- *Disadvantages:* Contradicts the moat philosophy; every scan costs money forever; offline dies; raw content leaves device by default, gutting Class 1.

**Option C — Per-plan split.**
- *Advantages:* A pricing lever.
- *Disadvantages:* **Privacy posture as a paid tier is brand poison** — a headline waiting to happen; support complexity of per-plan behavior.

**6. CTO recommendation: Option A**, plus a ratified standing rule: **privacy posture never varies by pricing tier** — meter AI *quantity*, never *where* processing happens.

**7. Why.** A is the philosophy made executable and the best unit economics. The accuracy gap is addressable: the CA wedge narrows V1 to a constrained taxonomy where a tuned on-device model beats a general cloud model's cost-adjusted value; consented cloud fallback covers the tail.

**⚠ Challenge.** If growth pressure ever suggests Option C, the answer must remain no — ratify it now so it isn't relitigated under revenue pressure.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Offline scan; "process in cloud?" consent moment designed as trust feature |
| Architecture | Dual pipeline, one output contract |
| Backend | Cloud fallback on real workers (not Deno edge functions — heavy compute) |
| Database | Per-artifact processing provenance (device/cloud, model version, confidence) |
| AI | Model registry + versioning; eval harness gates both pipelines |
| Mobile | Deferred model downloads; device-tier perf budgets; thermal/battery limits |
| Dashboard | Web uploads use cloud path under Class 3 rules — consistent consent UX |
| Security | Fallback artifacts process-then-delete with attestation events |
| Privacy | Default path never ships content off-device |
| Pricing | AI credits meter cloud fallback + heavy features; on-device free forever |
| Scalability | Common path scales at zero marginal cost |
| Roadmap | Desktop agent (EA→GA) reuses the same local-first contract |

**9. Risks.** (a) On-device accuracy disappoints → fallback spam → costs; mitigate with taxonomy-narrow models + Learning Engine corrections. (b) Model updates bloating releases — out-of-band model delivery. (c) Pipeline divergence — one contract + shared eval set in CI.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: On-device-first AI authorized.

---

# D9 — Knowledge graph storage

*Platform-first review: no conflict.* **[unchanged in v2]**

**1. Question.** Postgres projections (ADR-0007), dedicated graph DB, or Postgres graph extension (AGE)?

**2. Why this decision matters.** The KG is "the brain"; its store determines query capability, ops burden, and transactional consistency with the operational data it describes.

**3–5. Options.**

**Option A — Postgres projections (keep ADR-0007).**
- *Advantages:* One database: graph and source rows commit together (a consent row and its edge in one transaction — legally meaningful); RLS applies natively (tenancy for free); zero new ops; tables + `graph-query` function already exist; V1 query shapes (1–3 hops) trivial in SQL.
- *Disadvantages:* Deep multi-hop/variable-path queries awkward; no native graph algorithms; recursive CTE performance needs care at scale.

**Option B — Dedicated graph DB (Neo4j/Memgraph).**
- *Advantages:* Expressive traversals; native algorithms; purpose-built performance.
- *Disadvantages:* Second stateful system (ops/backup/DR/cost); the killer: **no shared transaction** with Postgres — the graph can silently disagree with the ledger it summarizes, a compliance defect for consent/audit edges; tenancy reimplemented in app code; new query-language surface.

**Option C — Apache AGE.**
- *Advantages:* Cypher with Postgres transactionality.
- *Disadvantages:* Not on Supabase managed Postgres; maturity/lock-in risk; solves an expressiveness problem we don't yet have.

**6. CTO recommendation: Option A — reaffirm ADR-0007, with revisit triggers:** move only if (i) edges > ~50M per workspace-shard, (ii) product needs ≥4-hop/variable-path queries CTEs can't serve <200ms, or (iii) reasoning needs native graph algorithms. Then via a *projection sidecar* (Postgres stays source of truth; graph DB = rebuildable read replica), never a migration of truth.

**7. Why.** For a privacy product, the graph's transactional agreement with consent/audit rows is worth more than query elegance. The sidecar escape hatch makes A cost nothing later.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | KG features ship on existing infra |
| Architecture | Graph = projection layer written by the same events as source rows |
| Backend | Extend knowledge_nodes/edges + graph-query to workspace scoping |
| Database | Edge-traversal indexes; partition by workspace_id when needed |
| AI | Reasoning reads graph via SQL views — deterministic, testable |
| Mobile/Dashboard | Unaffected (API-mediated) |
| Security | RLS on graph tables = tenancy in one place |
| Privacy | Graph rows are Class 2 references, never content |
| Pricing | No new infra cost |
| Scalability | Fine to tens of millions of edges; triggers defined beyond |
| Roadmap | Sidecar path documented; no dead end |

**9. Risks.** (a) CTE performance cliffs — query budget tests in CI. (b) Graph/source drift from out-of-band writes — rebuild-from-events job (projections must be rebuildable by definition).

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Postgres graph projections authorized.

---

# D10 — Payments

*Platform-first review: no conflict.* **[unchanged in v2]**

**1. Question.** Razorpay or Stripe for India-first billing; who owns GST invoicing; and how do app-store billing rules affect us?

**2. Why this decision matters.** Revenue cannot exist without it; Indian rails (UPI, RuPay, RBI e-mandates) and GST invoicing are compliance requirements; app-store IAP rules can silently take 15–30% of revenue if unplanned.

**3–5. Options.**

**Option A — Razorpay primary.**
- *Advantages:* Best Indian rails (UPI autopay/e-mandates, netbanking, RuPay), RBI-compliant subscriptions, GST-ready invoicing, INR settlement, local support; the wedge buyer expects UPI.
- *Disadvantages:* International expansion needs a second provider later; API polish below Stripe's bar.

**Option B — Stripe (India).**
- *Advantages:* Best developer experience; one provider globally; Billing/entitlement tooling.
- *Disadvantages:* Stripe's India domestic-rail feature set has been repeatedly restricted; betting the India wedge on the provider weakest in India is backwards.

**Option C — Both from day one.**
- *Advantages:* Ready for everything.
- *Disadvantages:* Two webhook/reconciliation/invoice systems for zero V1 international customers.

**Sub-decision — mobile IAP exposure.** In-app subscription sales trigger Apple/Google billing policies (commission + rule churn; India-specific allowances shifting). Mitigations: web-first checkout for org/professional plans (B2B norm, zero IAP exposure); mobile shows plan status and links out where policy permits; store billing only for future consumer SKUs, priced to absorb commission.

**6. CTO recommendation: Option A (Razorpay), web-first checkout for org/professional plans, IAP deferred to a consumer push (V1.5+). GST invoicing:** generated via Razorpay invoice tooling from our billing service, tax configuration signed off by a qualified accountant before the first invoice — engineering owns generation, the accountant owns correctness.

**7. Why.** The wedge buyer pays via UPI/netbanking on the web — Razorpay's strength and the flow with no app-store tax. Stripe joins in Phase 3 behind the same internal entitlement API; the provider seam is pre-abstracted.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Pricing page + checkout on web; mobile reads entitlements |
| Architecture | Internal billing service abstracts provider |
| Backend | Webhook verification, idempotent handling, dunning |
| Database | invoices, payment_events, mandates + D4 entitlements |
| AI | Negligible |
| Mobile | No IAP in V1; upgrade CTAs deep-link to web where permitted |
| Dashboard | Billing management UI |
| Security | Webhook signatures, replay protection; PCI scope with provider |
| Privacy | Billing PII minimized, segregated from document platform |
| Pricing | E-mandates enable the annual-discount motion |
| Scalability | Negligible at V1 volumes |
| Roadmap | Phase-3 international = add Stripe behind the abstraction |

**9. Risks.** (a) RBI e-mandate friction — emphasize annual prepaid. (b) App-store policy shifts — web-first insulates V1. (c) GST misconfiguration — accountant sign-off gate.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Razorpay web-first payment model authorized.

---

# D11 — Which themes ship in V1? **[updated in v2]**

**1. Question.** Of the seven official themes, which ship at launch, and at what maturity?

**2. Why this decision matters.** Themes multiply the QA surface of every component state across both platforms; the default theme is Surety's face. Under D0, the question changes from "which themes exist" to "which maturity each theme ships at."

**3–5. Options.**

**Option A (v1.0 recommendation) — Three themes only; others absent.**
- *Advantages:* Smallest QA matrix.
- *Disadvantages:* Now conflicts with D0 — themes are cheap *content* on an engine that is built fully generic anyway; absence where presence is cheap contradicts platform-first.

**Option B — All seven at READY.**
- *Advantages:* Full doc vision immediately.
- *Disadvantages:* ~2.3× visual QA for zero capability gain; six half-polished themes damage the premium bar more than three polished ones uphold it — violates D0's quality floor.

**Option C (v2 recommendation) — Maturity-laddered themes:**
- **READY:** Executive Paper (default light), Cyber Midnight (dark; AMOLED as in-theme toggle), High Contrast (accessibility — never gated, never below READY).
- **BETA:** Terracotta Executive — launch-visible, aimed at the CA wedge ("your firm's theme"), known-gaps listed.
- **PREVIEW (Labs):** Forest, Ocean, Royal Purple — token files shipped, selectable in Labs with a "preview theme" notice.
- *Advantages:* Honors platform-first (all seven exist in-product); QA effort concentrates where users land by default; vertical themes become marketing beats as they promote (Ocean → hospital vertical launch).
- *Disadvantages:* PREVIEW themes will be screenshotted despite the label — the token values must still be contrast-validated (WCAG) even at PREVIEW, since a11y is non-waivable.

**6. CTO recommendation: Option C.**

**7. Why.** The engine is the architecture; themes are token files. D0 resolves the v1.0 trade correctly: presence everywhere, polish where it counts, honesty in between.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Theme picker shows 7 with maturity chips; Labs unlocks previews |
| Architecture | Token pipeline unchanged (always 7-ready) |
| Backend | Workspace theme preference only |
| Database | Negligible |
| AI | Negligible |
| Mobile | Golden tests: full matrix for READY, smoke matrix for BETA/PREVIEW |
| Dashboard | Same token sets as CSS variables |
| Security | Negligible |
| Privacy | Negligible |
| Pricing | Theme packs plausible future perk — High Contrast never gated |
| Scalability | Negligible |
| Roadmap | Promotions: Terracotta → READY with CA marketing beat; Ocean → hospital launch |

**9. Risks.** (a) All seven token files need WCAG-validated values (none exist today) — Phase-1 design work, costed. (b) PREVIEW screenshots judged as final — accepted, mitigated by in-UI labeling.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Theme maturity map authorized.

---

# D12 — Canonical drawer and default widget set **[updated in v2]**

**1. Question.** The docs give conflicting drawer lists and three overlapping widget inventories. What is canon — now under the constraint that the full platform must be *visible* (D0)?

**2. Why this decision matters.** Navigation is the skeleton every screen hangs off; the default dashboard is the most-seen screen. v1.0's answer (10-item flat trim) under-exposed the platform; the union over-exposes chaos. v2 resolves with structure instead of subtraction.

**3–5. Options.**

**Option A — Union, flat.** 16+ drawer items, 14-section dashboard.
- *Advantages:* Nothing hidden.
- *Disadvantages:* The cognitive overload the principles ban; unioning conflicts is abdication, not fidelity.

**Option B (v1.0) — Flat 10-item trim.**
- *Advantages:* Calm.
- *Disadvantages:* Hides Security Center, Policies, Audit, Evidence, Discovery as top-level concepts — conflicts with D0's "first impression = comprehensive platform."

**Option C (v2 recommendation) — Grouped platform drawer + minimal default dashboard.**
- **Drawer (grouped, role/permission-aware, maturity-aware):**
  - **Core:** Home · Inbox · Vault · Scan
  - **Intelligence:** Discovery · AI Copilot · Reports
  - **Governance:** Privacy Center *(score, risks, recommendations)* · Consent Center · Compliance Center *(D3)* · Policies · Audit & Evidence
  - **Platform:** Integrations *(Connected Systems, incl. EA waitlist cards)* · Organization *(members, roles, groups, workspaces)* · Security Center · Settings *(incl. Labs)*
  - Search and the Copilot remain persistent surfaces (top bar / FAB / Cmd-K) in addition to their entries.
  - Role visibility: clients see Core + their consent/share items; org roles see Governance/Platform per permissions. Maturity chips render on BETA/PREVIEW entries.
- **Default dashboard (unchanged from v1.0 — 5 widgets):** Hero · **My Day** (absorbing "Today's Priorities") · Recent Activity · Quick Actions · one role widget (CA: Clients & Pending Documents; Individual: Vault Summary). Full widget gallery ships with the complete catalog, each widget carrying its maturity label. First-party only (marketplace per D2 exclusion 2).
- *Advantages:* The drawer *is* the platform sitemap D0 wants — 19 capabilities visible, organized so scanning it takes seconds; the dashboard stays calm because breadth lives in navigation, not in the default canvas; groups match the docs' own conceptual layers (Action/Intelligence/Governance/Platform).
- *Disadvantages:* Grouped drawers are heavier than flat ones on small screens — mitigated by collapsed group headers with icons; role/maturity-conditional rendering adds test surface.

**6. CTO recommendation: Option C.**

**7. Why.** D0 changed the failure mode to protect against: v1.0 protected users from overload; v2 must *also* prove platform breadth at first glance. Grouping achieves both — Slack/Notion demonstrate that a well-grouped 16-item drawer reads calmer than a flat 10-item one.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Drawer = platform sitemap; default dashboard = calm; gallery = breadth on demand |
| Architecture | Widget registry + gallery (first-party) in V1; maturity-aware nav rendering |
| Backend | Layout persistence per user per workspace |
| Database | dashboard_layouts, widget_registry (+maturity field) |
| AI | My Day = reasoning engine's primary output surface |
| Mobile | Grouped drawer with collapsible sections |
| Dashboard | Same skeleton as web sidebar with groups |
| Security | Widgets declare permissions; registry enforces |
| Privacy | Negligible |
| Pricing | Gallery a natural future differentiation lever |
| Scalability | Negligible |
| Roadmap | Third-party marketplace only after a sandbox/review model exists |

**9. Risks.** (a) Something you consider sacred still demoted — mark modifications in the decision block. (b) Role/maturity-conditional nav bugs — RBAC test matrix covers nav rendering explicitly.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Drawer and first-party widget canon authorized.

---

# D13 — Free plan: what do we actually meter?

*Platform-first review: no conflict — reinforced, since a platform-complete free experience demands that the platform's foundation (documents, vault, score) be genuinely free. **[v2 annotation]**: PREVIEW/EA features consume no paid quota while pre-BETA.* **[otherwise unchanged in v2]**

**1. Question.** PRICING.md's free tier is 10 documents / 100 MB / 1 device. Raise — or change what we meter entirely?

**2. Why this decision matters.** The free tier is the top of every funnel *and* the invited-client experience (the viral loop). Meter the wrong thing and we bleed costs or strangle our own network effect. The strategy doc's principle: never sell storage; never cripple basic privacy.

**3–5. Options.**

**Option A — Keep 10 docs.**
- *Advantages:* Strong upgrade pressure; minimal cost.
- *Disadvantages:* An invited client hits the wall while *responding to their CA's request* — our paywall breaks our customer's workflow; 10 documents cannot demonstrate a Privacy OS; contradicts "never cripple."

**Option B — Raise to ~50 docs / 500 MB.**
- *Advantages:* Same model, fewer walls.
- *Disadvantages:* Still meters what we say we don't sell; still counts invited-client uploads; document-count anxiety is the opposite of a privacy product's job.

**Option C — Stop metering documents entirely; meter value/cost drivers:**
- Free: unlimited documents (fair-use ~2 GB soft cap), **25 AI analyses/month**, 1 connected source, 1 personal workspace, 1 device sync, community support.
- **Invited-client rule:** everything a client does inside an inviting organization's workspace is unlimited and never counts against personal quotas — the org's plan carries it.
- Upgrades triggered by: more AI, sources, workspaces/devices, advanced features — matching PRICING.md's own Plus/Pro ladder.
- *Advantages:* Metering aligns with actual marginal cost (AI) and perceived value (intelligence); protects the B2B2C loop structurally; honest pitch: "documents are always free; intelligence is what you buy"; upgrade triggers fire at engagement, not frustration.
- *Disadvantages:* Storage-abuse tail risk (fair-use cap, file-size limits, no link-hosting on free); AI metering needs legible counter UX; doc-count revenue forecasts need redoing.

**6. CTO recommendation: Option C.**

**⚠ Challenge.** Direct challenge to the original design: metering documents contradicts your own pricing strategy's first principle, and my earlier 50-doc suggestion only softened the contradiction. C is the coherent answer.

**7. Why.** Marginal cost is AI and sync, not blob storage. Metering AI makes free-tier economics self-limiting while the privacy *foundation* stays genuinely free — the defensible position for a company whose mission is universal privacy.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | "Documents are always free" as a pillar; AI counter UX |
| Architecture | Usage-metering service feeding entitlements (D4) |
| Backend | Counters at pipeline entry; enforcement at the same chokepoint |
| Database | usage_counters (period-scoped), fair-use flags |
| AI | Metered unit = one document analysis (OCR+classify+reason bundle), defined precisely in the entitlement spec |
| Mobile | Encouraging quota states ("23/25 free analyses — Plus is unlimited") |
| Dashboard | Counters surfaced to org admins for client workspaces |
| Security | Server-side-only enforcement |
| Privacy | Counters count events, never content |
| Pricing | PRICING.md rewrite: storage → fair-use footnote; AI/sources/workspaces promoted |
| Scalability | Free-tier cost capped by design |
| Roadmap | Same meter powers AI-credit add-ons (already in PRICING.md futures) |

**9. Risks.** (a) Storage abuse — fair-use + abuse detection. (b) 25 analyses mis-tuned — a config value; instrument and adjust. (c) "Analysis" as a unit confusing — plain language ("AI reads of your documents").

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Fair-use and non-document metering authorized.

---

# D14 — Family plan, emergency access, e-sign **[updated in v2]**

**1. Question.** Three near-unspecified features: Family plan, Emergency access, e-sign. When — and under D0, *how visibly* — does each ship?

**2. Why this decision matters.** Each looks small and is not: Family requires shared-key cryptography and child-data law compliance; Emergency access requires the recovery/escrow architecture plus break-glass safety design; e-sign in India is a licensed, regulated capability. D0 changes the *presentation* of deferral (visible maturity instead of absence) but cannot change the underlying readiness facts.

**3–5. Options & assessment (per feature).**

**E-sign.**
- *Ship READY/BETA at launch:* requires licensed ESP integration (Aadhaar eSign chain), KYC flows, audit-grade ceremonies — cannot reach the bar in-window without robbing the flagship journey.
- **v2 recommendation: EARLY ACCESS waitlist card at launch → BETA in V1.5** as a signature-request workflow (request → notify → signer authenticates → signs via licensed provider → evidence to vault with hash + audit). Existing `surety_sign` module is the seed; ESP vendor diligence starts during V1 so V1.5 is an integration, not a scramble.

**Family plan.**
- *Ship at launch:* the template without shared-vault crypto is a hollow shell — showing it selectable would violate "never feel unfinished" at the exact moment a family trusts us with children's data; DPDP verifiable parental consent demands deliberate design (our guardian-consent machinery informs it, D3).
- **v2 recommendation: visible in the template picker as "coming soon" (not selectable)** — platform intent communicated honestly; ships after D7's crypto is proven in org workspaces (a family IS a workspace template + shared-key policy, so all platform work is reused).

**Emergency access.**
- *Ship at launch/V1.5:* break-glass access to an E2EE vault is the recovery/escrow problem plus dead-man-switch semantics plus severe abuse potential (domestic-abuse scenarios demand delay timers, notifications, revocation design). **Maturity labels do not excuse safety-critical gaps — a PREVIEW break-glass is a weapon.**
- **v2 recommendation: V2**, built on D7's escrow shares once battle-tested; treated as a trust-flagship feature, not a checkbox. Not visible as a card until design review completes (visibility itself invites misuse expectations).

**6. CTO recommendation:** e-sign = **EA waitlist → V1.5 BETA**; Family = **visible "coming soon" template, ships post-crypto-proof**; Emergency access = **V2, invisible until designed**.

**7. Why.** All three are good features whose quality bars (legal validity, child privacy, break-glass safety) exceed the launch window. D0's maturity language lets us be *visible* about the first two honestly; the third is the one case where visibility itself is premature.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Launch unpolluted; platform intent visible (e-sign card, Family "coming soon") |
| Architecture | D7 key hierarchy designed with family/emergency as named future consumers — no rework later |
| Backend | Signing-service interface isolates the ESP |
| Database | Signature request/evidence tables in V1.5 |
| AI | Negligible |
| Mobile | surety_sign matures in V1.5 |
| Dashboard | Signature-request management for org roles in V1.5 |
| Security | Break-glass gets the design time it requires |
| Privacy | Children's-data obligations addressed deliberately in the Family design |
| Pricing | Family SKU stays roadmap (consistent with PRICING.md's own launch list); e-sign plausible professional-plan feature |
| Scalability | Negligible |
| Roadmap | V1.5: e-sign BETA; V2: Family + Emergency access on proven crypto |

**9. Risks.** (a) Lawyer template (BETA at launch) surfaces e-sign demand early — the EA waitlist measures it, usefully. (b) ESP vendor lead time — diligence starts in V1. (c) Family "coming soon" card generating support questions — acceptable; it also validates demand.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: E-sign/Family/Emergency staging authorized.

---

# D15 — Telemetry

*Platform-first review: no conflict; with more visible surface at launch, disciplined analytics matter more, not less.* **[unchanged in v2]**

**1. Question.** The Dashboard prompt demands "every interaction tracked." Adopt that, a privacy-preserving policy, or no analytics?

**2. Why this decision matters.** We cannot build "what should I do next?" without behavioral data — and cannot be a privacy company that surveils users. This will be quoted in every enterprise security review.

**3–5. Options.**

**Option A — Full tracking as written.**
- *Advantages:* Maximum insight; standard tooling.
- *Disadvantages:* Existentially off-brand ("privacy OS tracks everything" is a one-tweet crisis); DPDP purpose-limitation makes indiscriminate collection legally awkward for us as fiduciary; contradicts the corpus's own data-minimization principle.

**Option B — Privacy-preserving analytics policy (CTO proposal):** pseudonymous rotatable IDs; event *names* only — never content-derived properties; aggregate-first; IP truncation; India-region storage; retention ≤ 13 months; consumer opt-out; enterprise workspaces opt-in (off by default); scrubbed crash reporting separated; policy published publicly.
- *Advantages:* Funnels/retention/adoption insight retained (~90% of decisions need only this); defensible in enterprise review; converts constraint into marketing ("here is exactly what we measure — and don't").
- *Disadvantages:* Fine-grained UX questions need explicit research/opt-in panels; event-schema discipline required.

**Option C — No analytics.**
- *Advantages:* Purist.
- *Disadvantages:* Flying blind on a product whose promise is knowing what users should do next; decisions degrade to anecdote.

**6. CTO recommendation: Option B**, with an event-schema review gate (any new analytics event requires property-list review against the no-content rule) wired into code review.

**⚠ Challenge.** "Every interaction tracked. Everything." should be formally struck from canon — the one line in the corpus a competitor would happily screenshot.

**7. Why.** B lets us build the intelligent product and *be* the company the product claims. Publishing the policy converts constraint into differentiation.

**8. Impact matrix.**

| Dimension | Impact |
|---|---|
| Product | Funnel/adoption insight preserved; UX research supplements |
| Architecture | Event schema registry + review gate; region-pinned store |
| Backend | Server-side relay (no third-party SDKs shipping raw client data) |
| Database | Analytics store separate from product DB |
| AI | Learning-Engine correction telemetry under its own consent, separately |
| Mobile | Opt-out toggle; no third-party trackers |
| Dashboard | Same policy, same relay |
| Security | Smaller honeypot; vendor reviewed or self-hosted |
| Privacy | We become our own reference implementation |
| Pricing | Negligible |
| Scalability | Negligible |
| Roadmap | Enterprise workspace-scoped opt-in analytics later, in their DPA terms |

**9. Risks.** (a) Schema discipline decay — review gate + periodic audit. (b) Insight gaps — run studies. (c) Vendor choice deferred — policy binds either way.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Privacy-preserving telemetry authorized.

---

# D16 — Documentation hygiene

*Platform-first review: no conflict. **[v2 annotation]**: the founder's Platform-First clarification itself enters canon via this file (D0), and CANONICAL.md must state that FOUNDER_DECISIONS.md v2 supersedes v1 recommendations where they differ (notably old-D2's cut framing).* **[otherwise unchanged in v2]**

**1. Question.** Archive the stray python-docx file, declare the Dashboard/ workspace doc canonical, and introduce CANONICAL.md + version front-matter?

**2. Why this decision matters.** The corpus is the constitution for everything that follows; a stray script treated as spec, or unresolved precedence, silently forks the product inside the team.

**3–5. Options.**

**Option A — Archive + canonize + version.** Move the stray file to `docs/design/archive/`; CANONICAL.md declares precedence (scan-workflow V2 > Part 2 where conflicting; Dashboard/ workspace doc > archived drafts; FOUNDER_DECISIONS (approved) > all); front-matter (version/status/owner/supersedes) on every doc.
- *Advantages:* Ends conflict-by-ambiguity; decisions gain a durable enforcement point; near-zero cost.
- *Disadvantages:* None material (git preserves history regardless).

**Option B — Delete outright.** Cleaner tree, loses visible archaeology; archive communicates "superseded" better than absence.

**Option C — Leave as-is.** Guarantees a future engineer or AI ingests draft scripts as truth.

**6. CTO recommendation: Option A.**

**7. Why.** A documentation-driven build process is only as sound as its precedence rules — the cheapest risk elimination in this log.

**8. Impact matrix.** Product through Scalability: negligible direct impact. **Roadmap:** every future conflict has a resolution procedure; architectural choices with genuine alternatives enter the ADR process, while founder decisions remain product/business governance.

**9. Risks.** Only inaction is risky.

**10. Founder decision:** Status: ✅ Approved · Decision: Adopt CTO recommendation · Date: 2026-07-11 · Notes: Documentation governance authorized; ADRs remain architecture-only.

---

# Closing (v2)

1. **Load-bearing order is unchanged:** D0 → D1 → D6 → D7 → D2 are now the spine (philosophy → repo strategy → tenancy → crypto boundary → launch definition); D4/D10/D13 unlock revenue; the rest parallelize.
2. **What platform-first cost us, honestly:** the launch window grows materially versus the v1.0 wedge cut. I believe the trade is right for an OS positioning — but it is a trade, and D0 §9 asks you to make it with eyes open. Cohort-gated design-partner waves recover much of the lost feedback speed.
3. **Where I still said no:** desktop agent, browser extension, on-prem relay, third-party marketplace, selectable Family template, and emergency access do not ship as software at launch — each justified by a concrete engineering or safety reason that maturity labels cannot dissolve (D2 exclusions, D14). Everything else the docs promise is present, labeled, and honest.
4. **Implementation is authorized and underway.** D0–D16 are approved product/business governance. Architectural alternatives continue to be recorded through ADRs; founder decisions are not duplicated mechanically as ADRs.

*End of FOUNDER_DECISIONS.md v2.1 — founder-approved 2026-07-11.*
