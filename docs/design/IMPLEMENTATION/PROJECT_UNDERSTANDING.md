# PROJECT_UNDERSTANDING.md

**Product:** Surety — Privacy Intelligence Operating System
**Author role:** Lead Software Architect & Founding Engineer
**Status:** Understanding document — NO code has been written. Awaiting founder approval.
**Date:** 2026-07-11
**Source of truth:** `docs/design/` (all 14 files, read in the prescribed order)

---

## How this document was produced

Every file in `docs/design/` was read in the exact order mandated by `00_PROJECT_OVERVIEW.md`:
Foundation (00 → 01 → 02) → Mobile (Part 1 → Part 2 → scan workflow → dashboard_RBAC → Part 3 → pricing docs) → Dashboard (Master Prompt → Workspace & Platform Architecture) → DESIGN_REVIEW.md. Nothing was modified. Where documents conflict or are silent, that is recorded here (Sections 35–37) rather than papered over. Where the existing PrivacyKavach codebase is referenced, it is explicitly labeled **[codebase reality]** — it is context for migration planning, never a substitute for the documentation.

### Documentation index (what exists)

| # | File | Nature | Canonical? |
|---|------|--------|-----------|
| 1 | `00_PROJECT_OVERVIEW.md` | Spec — mission, pillars, modules, reading order | Yes |
| 2 | `01_PRODUCT_VISION.md` | Spec — vision, philosophy, goals, metrics | Yes |
| 3 | `02_PRODUCT_PRINCIPLES.md` | Spec — non-negotiable engineering/product principles | Yes |
| 4 | `Mobile/PART 1 Product DNA.md` | Master prompt — design system foundation | Yes |
| 5 | `Mobile/PART 2 Surety UX & Screen Architecture.md` | Master prompt — every mobile screen | Yes |
| 6 | `Mobile/mobile_app_scan_workflow.md` | Architecture doc (V2) — Discovery→Intelligence→Action | Yes — **supersedes conflicting parts of Part 2** (it says so itself) |
| 7 | `Mobile/PART 3 Surety Production Engineering Blueprint.md` | Master prompt — backend/engineering | Yes |
| 8 | `dashboard_RBAC.md` | Spec — 10 org-type role hierarchies, multi-workspace model | Yes |
| 9 | `SURETY PRICING STRATEGY.md` | Master prompt — asks for a pricing strategy | Input only |
| 10 | `PRICING.md` | Spec — the actual pricing answer (v1.0) | Yes, with internal conflicts (§35) |
| 11 | `Dashboard/SURETY DASHBOARD MASTER PROMPT v1.0.md` | Master prompt — dashboard design | Yes |
| 12 | `Dashboard/SURETY WORKSPACE & PLATFORM ARCHITECTURE.md` | Master prompt — workspace/platform | Yes |
| 13 | `Surety Workspace & Platform Architecture.md` (root) | **Not a document** — leftover python-docx generation script containing two condensed drafts of #12 | **No — should be deleted/archived** |
| 14 | `DESIGN_REVIEW.md` | Master prompt — how to review everything | Process doc |

**Key observation about the corpus:** 9 of the 14 files are *master prompts* (instructions describing what should be designed) rather than *specifications* (the designed thing). The intent is exceptionally clear and consistent; the concrete artifacts (schemas, API contracts, wireframes, state machines) largely do not exist yet. That gap is the single biggest theme of the Architecture Review.

> **Adjacent doc trees (out of scope but must be reconciled later):** `docs/architecture/`, `docs/adr/` (11 ADRs), `docs/implementation/`, `docs/vision/2031_VISION.md`, `docs/product/`, `PRODUCT_OS.md`. These describe the *existing* PrivacyKavach/Kavach product and partially overlap/conflict with the Surety docs (e.g., ADR-0001 modular monolith vs. Part 3's layered platform). A reconciliation pass is listed in §38.

---

## 1. Executive Summary

Surety is a **Privacy Intelligence Operating System** — not a vault, not a scanner, not a compliance checklist, not cloud storage. Its core loop is **Discovery → Intelligence → Reasoning → Decision → Action → Learning**, executed across a three-layer architecture (Discovery Layer / Intelligence Layer / Action Layer). It serves one identity across many organizations via a Slack/Notion-style **multi-workspace model** with fully configurable RBAC, so a single app serves individuals, families, CAs, lawyers, hospitals, schools, SMEs, enterprises, government, and NGOs without forking the product. Its differentiating philosophy: **intelligence moves to the data** — discovery and reasoning happen locally (mobile agent, desktop agent, browser extension, connectors), only metadata reaches the cloud by default, and raw documents are uploaded (encrypted) only after explicit user approval. Every AI output carries a confidence score, every recommendation an explanation, every action an immutable audit event and generated evidence. The frontend is Flutter (mobile/desktop/tablet/web-capable) with Riverpod + go_router + Material 3 + a token-driven multi-theme engine; the backend is Supabase (Postgres, Auth, Realtime, Edge Functions, RLS) with Cloudflare R2 for object storage. Pricing is India-first (INR), value-based (never storage-based), launching with Free / Plus (₹499) / Pro (₹999) / CA / Enterprise.

The strategic context **[codebase reality]**: a substantial DPDP-compliance product (Kavach/PrivacyKavach) already exists — Flutter app (24 feature modules), Next.js dashboard (28 route groups), 64 Supabase edge functions, 60+ migrations, R2 integration, consent SDK, rules engine, knowledge-graph tables. Surety is a rebrand + re-architecture + large superset of it. The docs do not yet say what happens to the existing product (§36, §37).

## 2. Product Vision

- **Vision statement:** "Build the world's most trusted Privacy Intelligence Operating System." Surety should own Privacy the way Stripe owns payments, Linear owns engineering, Notion owns knowledge, Figma owns collaborative design.
- **Every user should know:** what data exists, where, who can access it, why it exists, how long it stays, who shared it, who deleted it, and what should happen next.
- **Every organization's five questions, answered continuously:** Where is our personal data? Why do we have it? Who can access it? Should we still keep it? Can we prove compliance?
- **Long-term ladder (scan workflow doc):** Privacy OS → Privacy Intelligence Platform → Privacy Digital Twin → Continuous Compliance Engine → Enterprise Privacy Brain.
- **Success metrics:** DAU, privacy-score improvement, documents protected, consent completion, deletion completion, retention compliance, user trust, enterprise adoption, AI accuracy, CSAT.

## 3. Product Philosophy

- **Anti-positioning is explicit and repeated in every doc:** NOT storage, NOT a vault, NOT a scanner, NOT a compliance checklist, NOT a consent app.
- **Local-first inversion of the industry pattern:** traditional tools upload → centralize → scan → become a liability. Surety discovers locally → reasons locally → protects locally → uploads only what is necessary → Zero Trust throughout.
- **Emotional design goals:** calm, confident, protected, in control — never overwhelmed, scared, confused, lost. "Every feature should reduce anxiety."
- **Experience goals:** every screen answers "What should I do next?"; every AI recommendation saves time; every action increases trust.
- **Design inspiration:** Apple Wallet, Linear, Stripe, Notion, Arc, Revolut, Raycast, Superhuman. "Never enterprise ugly."
- **The Final Rule (02):** if Apple, Linear, Stripe, Notion, and Anthropic reviewed the feature, they should approve its quality. Optimize for the next 10 years, never for shortcuts.

## 4. Core Principles (non-negotiable, from 02 + Part 3 + scan workflow)

1. Privacy by Design & Default; purpose limitation; data minimization; transparency; user control.
2. Security by Default; Zero Trust; encryption everywhere; least privilege; never trust client input; audit everything.
3. AI assists, never replaces user control; every AI output explainable **and** confidence-scored; never hallucinate privacy decisions; human approval for high-impact actions unless explicit enterprise policy governs them.
4. Offline-first; realtime sync; background sync; never lose user data.
5. Modular everything: feature-first Clean Architecture, SOLID, repository pattern, DI, Riverpod; no monoliths, no God objects, no business logic in UI, no duplicated code.
6. Everything workspace-, organization-, role-, and permission-aware; **never hardcode organizations or roles**.
7. Backend event-driven; every action logged, versioned, rollback-able, evidence-generating.
8. Theme tokens only — never hardcode colors; every screen supports Light/Dark/AMOLED/custom/brand themes.
9. Dashboard fully customizable; widgets independent, installable, removable, reorderable.
10. Scale targets: 10M+ users, 500K+ organizations, billions of documents, millions of AI decisions/day; future-proof for AI agents, XR, desktop, wearables, voice, new regulations.
11. Knowledge Graph is the source of truth for reasoning; confidence × policy × risk × role × org rules drives automation — never confidence alone.

## 5. User Personas

Documented personas (Part 2 role experiences + dashboard_RBAC + pricing segments):

| Persona | Primary jobs-to-be-done |
|---|---|
| **Individual** | Personal vault, privacy score, scan/organize documents, consents, deletion, personal AI |
| **Family (up to 6)** | Shared vault, family dashboard, shared consent, emergency access, parental controls |
| **Chartered Accountant (solo & firm)** | Client management, document requests/collection, tax categories, consent collection, reports, staff, deadlines — **flagged as one of Surety's biggest markets** |
| **Lawyer / Law firm** | Cases, evidence vault, contracts, clients, retention, e-sign requests, deadlines |
| **Financial Advisor** | Client KYC, investment proofs, tax docs, insurance, reminders |
| **Hospital / Clinic** | Patients, medical records, medical consent, retention, departments, audit |
| **School / College** | Students, parents, admissions, certificates, circulars, fee receipts, consent |
| **SME / MSME / Startup** | Employees, HR, finance, vendor docs, policies, compliance |
| **Enterprise** | Departments, teams, approvals, audit, policies, AI governance, DPO/compliance officers, heatmaps, incidents |
| **Government** | Private cloud, air-gapped deployment, security review, custom compliance |
| **NGO / Trust** | Donors, volunteers, beneficiaries, finance |
| **Client / Patient / Parent / Student / Employee (invited end-users)** | Deliberately minimal UI: upload, view, consent, share, delete requests, chat, notifications |

## 6. Organization Types

Union across dashboard_RBAC (10 types) and Workspace Architecture (adds more): Individual, Family, CA Firm, Law Firm, Hospital, Clinic, School, College, University, SME, MSME, Startup, Enterprise, Government, NGO, Insurance, Financial Advisor, Real Estate, HR Agency, Consulting, **Custom Organizations**. Key rule: **the product does not fork per industry** — only the workspace template, roles, widgets, dashboard, navigation, and reports change. Every workspace gets the same core capabilities (vault, consent, requests, sharing, identity verification, privacy dashboard, audit trail, AI organization, notifications, approval workflows).

## 7. Workspace Model

- **One identity, many workspaces.** Rahul installs one app; his CA, lawyer, hospital, employer, child's school, and insurer each invite him into *their* workspace. Each organization sees only its own workspace; strong privacy boundaries between relationships. One login, no multiple accounts.
- **Hierarchy (Part 3):** Organization → many Workspaces → Departments → Teams → Users → Roles → Permissions. *(Note: dashboard_RBAC and the Workspace Architecture doc treat "Organization / Workspace" as one level — conflict recorded in §35.)*
- **Workspace switcher** (Slack/Notion/Linear-class): logo, theme, role, unread count, status, quick search, recent activity, pinned items, favorites, workspace health, AI summary, instant switch — **no app reload**; dashboard, vault, reports, AI context, notifications, theme, permissions, and search all transition automatically.
- **Client invitation flow:** Invite (SMS/WhatsApp/Email/QR/link/CSV/Azure AD/Google Workspace/M365/SCIM) → client installs Surety → personal vault auto-created → client joins workspace → only required permissions granted. Identical flow for every org type. Every invitation tracked.
- **Workspace settings:** appearance, theme, brand color, logo, timezone, language, privacy policies, retention policies, notifications, AI, security, members, billing, storage, connected systems, audit.
- **Organization home:** overview, AI summary, org privacy score, department health, recent activity, connected systems, members, policies, risks, incidents, compliance, reports.

## 8. Role Hierarchy

- **Universal template:** Owner → Administrators → Managers/Team Leads → Staff → External Partners → Clients/Customers/Patients/Parents.
- **Full role vocabulary (union of Part 3 + Workspace Architecture):** Owner, Super Admin, Admin, Department Admin, Manager, Team Lead, Staff, Assistant, Viewer, Auditor, External Partner, External Consultant, Vendor, Partner, Customer, Client, Patient, Student, Parent, Employee — **plus organization-defined custom roles**. Roles are data, never code.
- **Per-industry hierarchies are fully specified in dashboard_RBAC** for CA firm, advisor, law firm, hospital (8 roles incl. Doctor/Nurse/Reception/Billing/Lab), school, SME (incl. Auditor/Vendor/Customer), enterprise (incl. Security Admin, Privacy Officer/DPO, Compliance Officer), NGO, real estate, insurance.
- **Role-based experience:** each role sees a different dashboard, navigation, widgets, AI, and reports (Part 2 + Dashboard Master Prompt). Clients get a deliberately very simple UI.

## 9. Permission System

- **Granular permission vocabulary (union):** View Documents, Upload, Delete Documents, Share, Approve Sharing, Export, View Reports, Generate Reports, Generate Evidence, Approve/Reject Consent, Manage Users, Invite Members, Connect Systems, Manage Policies, Access/Use AI, Export Data, Manage Dashboard, Customize Workspace, Manage Billing, Manage Security.
- **Enforcement chain (Part 3, mandatory for every request):** Authentication → Workspace validation → Organization validation → Role validation → Permission validation → **RLS** → Business rules → Audit. "Never trust client-side permissions."
- Permissions gate widgets (each widget declares required permissions), AI context (copilot only sees authorized context, never bypasses permissions), connectors, exports, and every API.

## 10. Navigation Architecture

- **Bottom navigation (mobile):** Home · Inbox · Quick-Action FAB (contextual morph: Scan/Add/Upload/Create) · Vault · More.
- **Top app bar:** hamburger (drawer) · logo · search · notification · context action (Scan) · profile avatar.
- **Left drawer ("command center"):** Part 1 lists {Dashboard, Inbox, Vault, Privacy Center, Consents, Data Sharing, Data Deletion, Reports, AI Copilot, Connected Systems, Organizations, Team, Settings, Help, Feedback, About}; Part 2 lists {Dashboard, Inbox, Vault, Scan, Privacy Center, Organizations, Connected Systems, AI, Reports, Settings, Support, Feedback, About, Logout}. *(Divergent — conflict §35; union is the working set pending founder decision.)*
- **Command palette (Ctrl/Cmd+K, Raycast/Linear-style):** search everything, open anything, run actions, AI commands — desktop/web priority.
- **Universal navigation rules:** every "View All" navigates (never decorative); every list page supports search/filter/sort/export/selection/bulk actions; no dead ends, no placeholder pages.

## 11. Dashboard Architecture

- **The dashboard is Mission Control, not a homepage.** Within 3 seconds a user must understand: what happened, what needs attention, what is safe, what is risky, what AI recommends, what to do next.
- **Canonical vertical structure (Dashboard Master Prompt):** Top bar → **Hero** (greeting + privacy score + trend + AI summary + top recommendation + primary CTA + illustration, merged into one) → AI Summary → Privacy Score → Today's Priorities → **My Day** (prioritized work queue: review docs, approve requests, renew consent, delete expired data, connect Gmail…, sorted by priority/deadline/impact/confidence) → Quick Actions (customizable) → Recent Activity (timeline, every item opens detail) → Insights (reasoned, each with Fix/Ignore/Learn-more + WHY) → Connected Systems → Organization Status → Privacy Trends (interactive W/M/Q/Y/custom) → Recommendations → Reports → Bottom nav.
- **Role-based dashboards:** Individual (vault, health, docs, recommendations), CA (clients, pending docs, consent, reports, AI, tax deadlines), Hospital (patients, medical consent, retention, audit), Lawyer (cases, evidence, clients, contracts, deadlines), School (students, parents, certificates, consent), Enterprise (org score, departments, heatmap, audit, AI, compliance, policies, incidents). Never show irrelevant information.
- **Widget engine:** every widget is an independent module declaring permissions, backend API, realtime behavior, refresh, caching, animation, theme adaptation, accessibility, loading/empty/error states. Never disconnected widgets.
- **Full customization:** move, resize (S/M/L), hide, pin, favorite; create sections and layouts; save/import layouts; restore defaults.
- **Dashboard Marketplace:** installable widgets (Privacy Score, Discovery, Consent, Retention, Calendar, Reports, AI, Clients, Patients, Employees, Heatmap, Incidents, Audit, Deadlines, Tasks, Notifications). Orgs install only what they need. A future **App Marketplace** extends this to integration plugins (Salesforce, SAP, Zoho, Tally, QuickBooks, HubSpot, Jira, ServiceNow, Freshdesk, Google Workspace, O365, Slack, Teams, Dropbox, OneDrive, SharePoint).

## 12. Theme Engine

- **Official themes (Part 1):** Executive Paper (warm off-white, paper cards, Apple-Notes feel — flagship light), Cyber Midnight (AMOLED black + deep teal/aqua glass glow), Forest Professional, Terracotta Executive (law/CA/finance), Ocean Blue (hospitals/insurance), Royal Purple, High Contrast (AAA). *(Dashboard Master Prompt's list differs slightly — §35.)*
- Theme switching is instant, app-wide, no restart; themes change background, cards, buttons, charts, gradients, hero, icons, navigation, chips, notifications — everything.
- Per-workspace/brand themes: organizations set brand color + logo; workspace switch can switch theme.
- **All UI values via design tokens** (colors, spacing, type, radii, shadows, elevations, durations, opacities, icon sizes). Never hardcode.
- Specified systems: 8-pt spacing grid (4–48); corner radii (cards 24, hero 28, sheets 30, buttons 18, FAB 32, search 20, icon containers 16); 5-level shadow/elevation ladder; SF Pro Display with Inter fallback and a full weight map; glassmorphism only where it improves UX (search, floating panels, FAB, hero, drawer); AMOLED = pure black + charcoal cards + subtle teal glow.

## 13. Design System

- **Component library (each with default/hover/focus/pressed/disabled/loading states, elevation, motion, a11y behavior, theme adaptation):** Buttons (Primary/Secondary/Tertiary/Destructive), Cards (Metric/Activity/Hero/Insight), Chips, Tags, Progress, Charts, Dialogs, Bottom sheets, Search bars, Inputs, Dropdowns, Empty states, Error states, Skeletons, Toasts, Snackbars.
- **Motion:** durations 150/250/350 ms; ease-out, ease-in-out, spring; "everything moves, nothing jumps"; hero breathes, cards float, numbers count, FAB morphs — never over-animate; Reduce Motion honored.
- **States doctrine:** every screen ships skeleton/shimmer/progress/offline/retry; beautiful empty states (illustration + guidance + primary/secondary CTA + AI suggestion); friendly error states (explain, recover, retry, report); rewarding success states.
- **Accessibility:** WCAG 2.2 AA (AAA where feasible); dynamic type, screen readers (TalkBack/VoiceOver), keyboard nav, high contrast, reduced motion, color-blind-safe palettes, touch targets ≥ 44×44.
- **Review lens (DESIGN_REVIEW.md):** Apple HIG, Material 3 Expressive, Nielsen heuristics, Laws of UX (Jakob/Hick/Fitts), cognitive load, progressive disclosure — challenge every pixel.

## 14. Backend Architecture

- **Stack:** Supabase = operational plane (Auth, Postgres, Realtime, storage *metadata*, Edge Functions, RLS, cron, queues, triggers, policies, RPC). Cloudflare R2 = object plane (originals, encrypted files, redacted files, evidence bundles, backups, temp processing, versions). **Hard rule:** business metadata never lives in R2; objects never live in Postgres.
- **Layering:** Presentation → Application → Domain → Infrastructure → Platform → External integrations.
- **Event-driven:** every action emits events; agents/services communicate through events, not direct coupling; everything versioned with rollback and audit history.
- **Background jobs:** queues for OCR, AI, notifications, reports, sync, retention, consent expiry, evidence — with retries, scheduling, DLQ, idempotency, exponential backoff.
- **API design:** REST + RPC, versioned, OpenAPI-documented, typed, consistent errors, rate limiting, cursor pagination, filtering, sorting.
- **Observability:** structured logs, metrics, tracing, crash reporting, perf monitoring, health checks, feature flags, remote config.
- **DevOps:** GitHub Actions, preview environments, Supabase migrations, IaC, Cloudflare deploys, secrets management, automated backups, DR, blue/green, rollback.
- **[codebase reality]** Supabase project + 64 edge functions + 60+ migrations + R2 already operational; CI (migration tests, deno tests, dashboard CI, Flutter CI) all green as of 2026-07-11.

## 15. AI Architecture

- **Pipeline:** OCR → Classification → PII Detection → Entity Extraction → Relationship Extraction → Knowledge Graph → Reasoning → Risk → Recommendation → Confidence → Human review (when required). No black-box decisions.
- **Engines (each named and scoped):** OCR Engine, PII Detection, Document Classification, **Confidence Engine**, **Knowledge Graph**, **Policy Engine**, **Reasoning Engine**, **Risk Engine**, **Compliance Engine**, **Organization Memory**, **Learning Engine** (every user correction improves classification/OCR/confidence/recommendations, org-specific), **Evidence Engine**, **Deletion Engine**, **DSAR Engine**, **Audit Engine**.
- **Reasoning example (canonical):** Found PAN → consent missing → purpose expired → retention expired → risk high → **Recommend Delete** (not auto-delete). Recommendations always explain WHY.
- **Automation formula:** Confidence × Policy × Risk × Role × Organization Rules — never confidence alone. Enterprise policies may authorize auto-actions (e.g., confidence >98 AND folder=HR AND policy=Encrypt → move to vault).
- **Copilot:** natural-language assistant ("Where is Rahul's PAN?", "Show expired consent", "Generate audit report", "Prepare DPDP evidence"), scoped strictly to authorized context, cites reasons, never bypasses permissions. AI is embedded on every screen (summarize/recommend/find/explain/generate/predict) — never an isolated chatbot.
- **Future agents (event-coupled, architecture must accommodate):** Discovery, Compliance, Consent, Retention, Audit, Policy, Security, Organization Intelligence agents.
- **Not documented:** model selection, on-device vs cloud split per stage, cost/latency budgets, prompt architecture, evaluation harness (§36).

## 16. Knowledge Graph

- **The brain and privacy memory of each organization.** Nodes: Person, Organization, Workspace, Document, Consent, Policy, Retention, Device, Database, Email, Cloud Storage, Risk, Audit Event, Evidence, Incident. Edges: document↔person, person↔org, consent covers document, document stored-in R2, policy governs retention, risk linked-to document, share/email/deletion/incident/audit/policy chains.
- Feeds reasoning, risk, search, copilot context, evidence. Organization Memory persists scans, incidents, audits, historical compliance, deleted documents, risk trends — "never loses organizational knowledge."
- **Not documented:** storage representation (dedicated graph DB vs Postgres projections), query language, size/perf strategy at billions of edges. **[codebase reality]** `knowledge_nodes`/`knowledge_edges` Postgres tables + `graph-query` edge function exist (ADR-0007 chose Postgres graph projections).

## 17. OCR Pipeline

Image → Enhancement → Deskew → Noise removal → Language detection → Text detection/OCR → NER → PII detection → Classification → Metadata extraction → Document type → Person matching → Duplicate detection → Knowledge Graph → Risk → Confidence → Recommendation → (approval) → Vault → Dashboard update. Reads PDFs, images, scans, invoices, receipts, handwritten forms, identity cards. PII vocabulary: PAN, Aadhaar, Passport, DL, bank account, IFSC, UPI, email, phone, GST, medical IDs, faces, signatures, biometrics, international IDs. **Location of execution is deliberately local-first** (scan workflow) — but Part 3 also lists OCR in backend queues; the local/cloud split needs an explicit decision (§35, §37).

## 18. Discovery Engine

- **Agents:** Mobile agent (fully offline: gallery, downloads, WhatsApp, Telegram, Signal, camera, files, PDFs, email attachments, ZIP, office docs — nothing leaves the phone, only metadata); Desktop agent (Win/Mac/Linux, Flutter Desktop + native C++ scanner, silent: desktop/docs/downloads/shares/local+USB+network drives/Outlook PST/local email); Browser extension (Chrome/Edge/Firefox: downloads, uploads, attachments, Drive, Gmail, WhatsApp Web, GST portal, Income Tax portal, Tally Web — *before* documents are saved); Cloud connectors; Email connectors; Database connectors; NAS connectors; API connectors; **On-Prem Privacy Relay** = single lightweight executable (`Surety Relay.exe`), login → connect → done, secure outbound tunnel, zero firewall config, zero IT team.
- **Flow:** Local agent → OCR → classification → metadata → confidence → recommendation → **user approval** → upload. "Discovery never uploads raw content unless required."
- Incremental discovery, conflict resolution, status, reconnect per connector.

## 19. Document Processing

- **Metadata model per document:** UUID, organization, workspace, owner, uploader, source, category, classification, risk, confidence, encryption, hash, version, relationships, consent, retention, status, storage path, audit reference, search index, knowledge-graph reference.
- **Metadata-only cloud contract (scan workflow):** never upload raw documents, file names, folder names, sensitive paths, raw PAN/Aadhaar. Upload: document UUID, device UUID, classification, risk, confidence, encrypted hash, policy, retention, status, metadata. "Cloud knows risk. Never raw content."
- Versioning, duplicate detection, relationships, retention policy linkage, redacted variants (stored in R2), evidence bundles.

## 20. Scan Workflow

Camera / Gallery / Batch / PDF import / Email import / Drive / Dropbox / OneDrive / iCloud / Desktop sync → OCR pipeline (§17) → classification → metadata → consent matching → recommendation with confidence → **user chooses: Protect / Delete / Ignore / Move / Encrypt / Archive** (vaulting is never automatic by default; enterprise policy can automate under §15's formula) → upon Protect: encrypt + upload to R2 → vault update → dashboard refresh → inbox notification → privacy-score recalculation → recent activity → reports → search index → AI copilot context. *(Part 2 depicts an automatic upload pipeline; the V2 scan-workflow doc supersedes it with approval-gated vaulting — §35.)*

## 21. Inbox Flow

Inbox is the **workflow center**, not a notification list. Tabs: Activity, Requests, Approvals, AI Alerts, Organizations, Clients, Messages. Features: bulk archive, search, filters, labels, priority, mentions, assignments, realtime updates, push sync. Requests/approvals route into consent, sharing, deletion, and document-request workflows; every item is actionable and opens its detailed page.

## 22. Vault Flow

Categories: Identity, Financial, Legal, Medical, Education, Insurance, Property, Business, Others *(a second taxonomy exists in the classification list — §35)*. Capabilities: folders, tags, AI categories, smart collections, favorites, pinned, version history, OCR preview, document timeline, relationships, duplicate detection, expiry alerts, encryption status. **Document page:** preview, metadata, AI summary, owner, source, created/modified, OCR text, tags, relationships, consent links, audit log, sharing history, deletion requests, retention policy, activity timeline; actions: Share, Download, Delete, Move, Rename, Tag, Encrypt, Verify, Report. Vault entry requires user approval (§20); client workspaces get auto-created personal vaults on invitation.

## 23. Dashboard Widgets

Canonical widget registry (union, pending founder-approved trim — §37): Hero, AI Summary/Daily Digest, Privacy Score, Today's Priorities, **My Day (work queue)**, At-a-Glance metric cards (Documents, Consents, Deletion Requests, Share Requests, Reminders, Connected Accounts, Pending Reviews, Policy Updates), Quick Actions, Recent Activity, Privacy Insights, Privacy Trend chart, Compliance Score, Upcoming Tasks / Deadlines, Connected Systems, Discovery Status (devices scanned, cloud connected, docs discovered, PII found, duplicates, pending review, processing queue, confidence), Organization Status, Health widgets (Risk/Compliance/Security/Retention/Consent/Sharing/Discovery/Storage/Organizations), Reports quick-access, Consent Status, Vault Summary, Calendar, Clients/Patients/Employees (role-specific), Heatmap, Incidents, Audit, Tasks, Notifications. Every widget: independent module + declared API/realtime/caching/permissions/states (§11).

## 24. Workspace Engine

The runtime that makes one app serve every organization: workspace templates per org type (dashboard preset, role set, navigation, widgets, reports, AI persona); instant context switching (no reload — swaps data scope, permissions, theme, AI context, notifications, search scope); per-workspace knowledge graph ownership (users, documents, policies, consents, retention, evidence, risks, reports, AI); groups (departments, teams, projects, clients, cases, patients, students, employees); member management (§7 invitation channels + SCIM/Azure AD/Google Workspace/M365 sync); workspace-level settings, branding, billing, storage, audit.

## 25. Customization Engine

User-level: theme, accent, dashboard layout, default landing page, widget order/size, quick actions, navigation, font scaling, icon density, animations (Reduce Motion), light/dark/auto, AMOLED, card/chart styles, home layout, default screen. Organization-level: dashboard presets, widgets, reports, quick actions, navigation, policies, branding (logo/colors/icons), cards, home layout. Layouts savable/importable/restorable. Everything driven by the token system + widget engine so customization never forks code.

## 26. Sync Engine

Every surface synchronizes automatically: dashboard, vault, inbox, search, reports, knowledge graph, notifications, privacy score, organizations, charts, activities, AI context. Mechanisms: Supabase Realtime for push; offline queue for writes; retry with backoff; background sync; conflict resolution; cross-page consistency ("updates on one page reflect everywhere"). **Not documented:** the actual conflict-resolution algorithm (LWW? CRDT? server-authoritative merge?), queue schema, or sync-cursor design (§36). **[codebase reality]** ADR-0005 (offline-first sync) and an upload retry queue exist in the current app.

## 27. Offline Strategy

Offline-first is a core pillar: every critical feature works offline; mobile discovery agent runs fully offline; changes queue locally and sync later; conflicts resolved; "never lose user data"; offline states are first-class UI (skeleton/offline/retry). Vault reads, scan+classify, and queued actions must work without connectivity; realtime features degrade gracefully.

## 28. Realtime Strategy

Document upload (or any action) propagates instantly: dashboard → privacy score → recent activity → vault → search → AI → reports → notifications — no manual refresh anywhere. Workspace switches re-subscribe realtime channels to the new scope. Widgets declare their realtime behavior individually. Supabase Realtime is the documented transport.

## 29. Security Architecture

- **Zero Trust end-to-end:** every request re-validated through the §9 chain; never trust client input; no secrets on client.
- **Encryption:** local encryption before anything leaves the device; encrypted metadata; end-to-end encryption; hardware-backed keys (Keystore/Secure Enclave); TLS everywhere; signed URLs for R2; key rotation.
- **AuthN:** JWT (Supabase Auth), biometric unlock, passkeys.
- **Integrity:** signed events, immutable audit logs, tamper detection, evidence hashes/certificates.
- **Platform:** RLS on every table, rate limiting, secrets management, threat modeling (DESIGN_REVIEW security lens).
- **Not documented:** the concrete E2EE key hierarchy (who holds which keys; recovery story; how server-side AI/search coexists with E2EE), breach/incident response, pen-test cadence (§36). **[codebase reality]** ChaCha20-Poly1305 + HKDF per-tenant master keys in flutter_secure_storage already implemented in the app.

## 30. Storage Architecture

R2 buckets hold: originals, encrypted files, redacted files, evidence bundles, backups, temp processing artifacts, versions. Postgres holds all business metadata (§19 model), graph, audit, consent, policies. Signed URLs mediate access; chunked uploads + document streaming for performance; storage tiers per plan (generous, never the value metric). **[codebase reality]** R2 + 4 Supabase Storage buckets currently in use — target-state doc says R2-only for objects; migration decision needed (§37).

## 31. Cloudflare R2 Flow

Documented flow: scan/approve → local encrypt → chunked upload to R2 (path referenced from Postgres `storage_path`) → metadata row + graph nodes/edges + audit event + search index → downstream fan-out (dashboard, score, inbox, reports, copilot). Reads via short-lived signed URLs; versions and redacted variants as separate objects; evidence bundles assembled into R2; backups automated. Temp processing objects auto-expire. **Not documented:** bucket taxonomy, lifecycle policies, region/data-residency for India, egress-cost strategy (§36).

## 32. Supabase Architecture

Auth (JWT, one identity), Postgres (metadata, graph, policies, consent, audit, search indexes), RLS (workspace/org/role scoping on every table), Realtime (sync engine transport), Edge Functions (application APIs, AI orchestration, evidence/report generation), Cron (retention checks, consent expiry, digests), Queues (§14 job classes), Triggers/RPC (event fan-out, guarded mutations). **[codebase reality]** all of these are in production use today (64 functions, pg_cron scheduling, RLS fuzz-tested with a 90-check suite, migration CI) — the platform choice is proven; the schema, however, is tenant-centric (single-org) and must evolve to the multi-workspace model (§35, §39).

## 33. APIs Required

Derived strictly from documented modules (names illustrative; contracts to be designed in the next phase):

| Domain | APIs |
|---|---|
| Identity & Auth | signup/login (OTP, passkey, biometric enroll), session, devices, profile |
| Organizations & Workspaces | create org, workspace CRUD, templates, switcher state, org home summary |
| Membership & RBAC | invite (email/SMS/WhatsApp/QR/link/CSV/SCIM/AzureAD/GWS/M365), accept, roles CRUD (custom roles), permission checks, member CRUD, groups/departments/teams |
| Documents & Vault | metadata CRUD, upload session (chunked, signed URL), versions, relationships, duplicates, categories/tags/collections, document timeline, OCR text, preview |
| Discovery | agent registration, scan session, metadata ingestion (batch), recommendation feed, approval actions (protect/delete/ignore/move/encrypt/archive), connector CRUD + sync status + incremental cursors, relay pairing |
| Consent | requests, grant/deny/renew/withdraw, templates, evidence, expiry feed, audit |
| Sharing | share create (recipient, purpose, expiry, encryption), incoming/outgoing lists, access log, revoke |
| Deletion & DSAR | deletion request lifecycle, legal-retention validation, verification + certificate, DSAR intake→locate→package→export→respond |
| Policies & Retention | policy CRUD (retention/consent/encryption/sharing/deletion/storage/audit/classification), evaluation results, violations |
| Risk & Score | privacy/compliance/security/retention/consent/sharing/exposure scores, breakdowns, trends, per-department/org/personal |
| Reasoning & AI | insight feed (with WHY + confidence + fix/ignore), copilot chat (context-scoped), summaries, report generation, learning feedback (corrections) |
| Knowledge Graph | node/edge queries, entity timelines, "who has my X" traversals |
| Inbox & Notifications | tabs feeds, approvals, assignments, mark/archive/mute/pin, channel prefs (push/email/SMS/WhatsApp/in-app/digest) |
| Search | universal + semantic + natural-language search, facets, suggestions |
| Reports & Evidence | generate (Privacy/DPDP/GDPR/Compliance/Org/Client/Audit/Custom), export (PDF/Excel/CSV/JSON), evidence bundles, verification |
| Audit | immutable event write, timeline query, export, replay |
| Dashboard & Widgets | layout CRUD, widget registry/marketplace, per-widget data endpoints |
| Billing | plans, subscribe, entitlements, add-ons, invoices *(provider undocumented — §36)* |
| Admin/Enterprise | SSO/SAML config, SCIM, audit exports, org policies, private-deployment hooks |

## 34. Database Overview

Documented-entity inventory (target model): identities/users, devices, organizations, workspaces, workspace_templates, departments/teams/groups, memberships, roles (system + custom), permissions, role_permissions, invitations, clients/patients/students/employees (as membership types), documents (metadata §19), document_versions, document_relationships, categories/tags/collections, consents, consent_events, shares, share_access_log, deletion_requests, dsar_requests, policies, retention_rules, policy_evaluations, risks, scores (+history), insights/recommendations, knowledge graph (nodes, edges), audit_events (immutable), evidence artifacts, reports, connectors, connector_sync_state, discovery_items, processing_queue/jobs, notifications, notification_prefs, inbox_items, dashboards/layouts/widgets, themes/branding, subscriptions/entitlements/add-ons, search index/embeddings. All tables workspace-scoped + RLS-guarded + event-emitting. **[codebase reality]** ~60 migrations exist with a tenant-centric variant of perhaps 60% of these concepts; a schema-evolution strategy (not a greenfield DB) is the pivotal engineering decision (§37, §39).

## 35. Risks — duplicates, conflicts, and inconsistencies found (Step 3 output)

**Documentation hygiene**
1. **`Surety Workspace & Platform Architecture.md` (root) is not a document** — it is a pasted python-docx script containing two abbreviated drafts of the canonical `Dashboard/SURETY WORKSPACE & PLATFORM ARCHITECTURE.md`. Risk: an AI or engineer "obeying the docs" may treat draft content as canonical. → Delete or move to an archive folder.
2. **Master prompts ≠ specs.** 9/14 files instruct what to design; the designed artifact mostly doesn't exist (no wireframes, no schema, no API contracts, no state machines). Building "from the docs" today means every engineer re-derives the product differently.

**Direct conflicts**
3. **Pricing (within PRICING.md itself):** body says CA Professional ₹299/mo and CA Business ₹799/mo; the Launch Recommendation in the same file says "CA (INR 2999)". 10× discrepancy.
4. **Pricing inversions:** CA plan (₹299) cheaper than consumer Plus (₹499); Lawyer (₹3,999) double Hospital's starting price (₹1,999); SME ₹499 for 25 users ≈ ₹20/user vs consumer ₹499/user. These undermine the value story.
5. **Pricing principle vs table:** strategy doc mandates "storage should simply be generous / never the pricing metric," yet PRICING.md gates hard on storage (100 MB free → 5 GB → 25 GB) and sells storage add-ons.
6. **Scan flow:** Part 2 shows automatic Scan→OCR→**R2 Upload** ("Everything automatic"); the V2 scan-workflow doc mandates approval-gated vaulting ("Only after user approval. Never automatic by default") and metadata-only cloud. V2 self-identifies as superseding, but Part 2 was never updated.
7. **OCR execution location:** scan-workflow = local-first on-device; Part 3 lists OCR among backend queue jobs. The hybrid split (what runs where, when) is undefined.
8. **Org hierarchy depth:** Part 3 = Organization → *many* Workspaces → Departments → Teams; dashboard_RBAC & Workspace Architecture = "Organization / Workspace" as one unit. Fundamental data-model fork.
9. **Drawer contents** differ between Part 1 and Part 2 (Team/Consents/Data Sharing/Data Deletion vs Scan/Logout).
10. **Theme lists** differ (Part 1's 7 named themes incl. Royal Purple vs Dashboard prompt's list treating AMOLED as a theme and omitting Royal Purple) and 02 adds "Seasonal themes" mentioned nowhere else.
11. **Role lists** differ across four docs (Part 2 conflates roles with org types; Part 3, RBAC doc, and Workspace doc each add/drop roles). Resolvable by the "roles are data" principle, but a canonical seed list is needed.
12. **Vault taxonomy vs classification taxonomy:** Vault's 9 categories (Identity/Financial/…) vs classifier's 14 labels (Tax/HR/Payroll/KYC/…) with no mapping.
13. **Widget inventory** differs across Part 1, Dashboard prompt (which lists both "Today's Priorities" *and* "My Day" — apparent duplicate concept), and the Marketplace list.
14. **Accessibility bar:** WCAG 2.2 AA (Part 1) vs WCAG AA (Dashboard prompt) vs AAA (High Contrast theme claim).
15. **"Every interaction tracked"** (Dashboard prompt, Analytics) vs privacy-first/data-minimization principles — telemetry needs an explicit privacy-preserving design.
16. **Brand conflict [codebase reality]:** every doc says *Surety*; the entire existing codebase, repo, app IDs, and dashboard say *Kavach/PrivacyKavach*. No rebrand/migration doc exists. (One feature dir `surety_sign` already uses the new name.)
17. **Platform strategy ambiguity:** Part 3 says Desktop/Tablet/Mobile/Web share "one design system" (implying Flutter everywhere); the existing dashboard is Next.js; the Dashboard Master Prompt doesn't say which platform it targets. Also **[codebase reality]** `tflite_flutter` (used by on-device AI) has no web support — Flutter Web for the full app is not currently feasible without replacing that dependency.
18. **Adjacent doc trees** (`docs/architecture`, ADRs, `docs/vision/2031_VISION.md`, `PRODUCT_OS.md`) describe the existing product with overlapping-but-different decisions; nothing states which corpus wins where they disagree.

**Product/architecture risks (beyond doc conflicts)**
19. **E2EE vs cloud intelligence tension:** hardware-backed E2EE + "cloud never sees raw content" + server-side semantic search/AI summaries/report generation cannot all be simultaneously true without a carefully specified split (on-device AI on content; cloud AI on metadata; opt-in server processing for specific artifacts). Undefined today.
20. **Scope magnitude:** 20+ connectors, 3 agents (mobile/desktop/extension), relay, marketplace, 12 role-based dashboards, 7 themes, multi-workspace RBAC, KG + 6 engines — a multi-year platform. Without a ruthless V1 cut, nothing ships. (Workspace doc itself says "optimize for a focused V1 without compromising architecture" — but no V1 scope is defined anywhere.)
21. **WhatsApp/Telegram/Signal scanning on mobile** faces OS sandboxing (Android 11+ scoped storage, iOS) and ToS constraints — feasibility per platform is unvalidated in the docs.
22. **Browser extension intercepting GST/Income-Tax/Tally portals** carries security-review and store-policy risk; also unvalidated.
23. **Regulatory blind spot in the new docs:** the existing product's DPDP-specific machinery (grievance officer, breach reporting, RoPA, privacy-policy generator, WhatsApp consent bot, guardian consent for minors) appears nowhere in the Surety docs except as report names — risk of regressing real compliance capability during the transformation.
24. **Migration risk [codebase reality]:** live schema is single-tenant-centric with real data paths, 64 functions, and a shipped consent SDK; the workspace model touches every table and every RLS policy. This is the highest-risk engineering effort in the program and no doc addresses it.

## 36. Missing Information (needed before/while building)

Specifications that do not exist in any document:
1. **V1 scope definition** — which modules, which org types, which connectors, which platforms ship first (docs demand focus but never choose).
2. **Database schema** for the workspace/RBAC model (tables, RLS policy patterns, tenancy keys, custom-role storage).
3. **API contracts** (OpenAPI) for everything in §33.
4. **E2EE key-management spec** — key hierarchy, device enrollment, recovery, sharing crypto, what the server can/cannot decrypt, and the resulting boundaries for search/AI.
5. **Sync & conflict-resolution algorithm** — queue schema, ordering, merge rules, tombstones, cursor design.
6. **AI model plan** — which OCR (on-device/cloud), which classifier, which LLM(s) for copilot/reasoning, embeddings/vector store for semantic search, latency/cost budgets, evaluation datasets, hallucination guards (existing `hallucination_guard` pattern **[codebase reality]** can seed this).
7. **Knowledge-graph physical design** (Postgres projections vs graph store; existing ADR-0007 chose Postgres — confirm or revise).
8. **Billing/payments** — provider (Razorpay? Stripe India?), GST invoicing, trials, entitlement enforcement architecture, plan-change/refund flows.
9. **Auth spec** — OTP vs email vs passkeys ordering, MFA, session policy, device management, SSO/SAML/SCIM details for enterprise.
10. **Onboarding flows** — first-run, org creation wizard, workspace-template selection, client-invite acceptance UX.
11. **Notification providers** — push (FCM exists **[codebase reality]**), email, SMS, WhatsApp (Gupshup exists **[codebase reality]**) mapping to the Notification Engine.
12. **Search architecture** — index tech, embedding pipeline, NL-query parsing, permission-filtered ranking.
13. **Desktop agent & browser extension technical specs** — packaging, update channel, IPC with app, C++ scanner scope, extension permissions model.
14. **On-Prem Relay spec** — protocol, auth, tunnel tech, update/telemetry policy.
15. **Data residency & compliance hosting** — India region guarantees for Supabase/R2, DPDP cross-border rules, government air-gapped variant.
16. **Telemetry/analytics privacy spec** (resolve conflict #15).
17. **Localization plan** — languages (existing consent templates cover en/hi/kn/ta/te **[codebase reality]**), RTL, per-workspace language.
18. **Emergency access & family flows** — named in pricing only; zero workflow detail.
19. **E-sign** — lawyers' flows reference e-sign requests; no module exists (existing `surety_sign` feature dir **[codebase reality]** may be the seed).
20. **SLA/DR/backup targets** — RPO/RTO numbers, backup cadence, restore drills.
21. **Rebrand & migration plan** — Kavach→Surety naming, app-store identity, data migration, user communication, coexistence window.
22. **Design artifacts** — actual wireframes/Figma for the screens Part 2 describes; token values per theme (only Executive Paper adjectives exist).
23. **Widget marketplace governance** — review process, versioning, permissions sandboxing for third-party widgets/plugins.
24. **Doc-corpus reconciliation** — which of docs/design vs docs/architecture+ADRs is authoritative per topic.

## 37. Questions for Founder

**Strategy**
1. Is Surety a **rebrand-and-evolve** of the existing Kavach product (one codebase, migrated), or a **greenfield V2** that Kavach users migrate into later? This single answer reshapes everything below.
2. What is **V1**? My strawman for your veto: Individual + CA verticals only; mobile app + web dashboard; scan/vault/consent/deletion/score/inbox/copilot; Google Drive + Gmail connectors only; no desktop agent/extension/relay/marketplace in V1.
3. Do we keep the existing **DPDP compliance moat** (grievance, breach, RoPA, rights portal, WhatsApp consent bot) as first-class Surety modules? (I strongly recommend yes — it's differentiation the docs accidentally dropped.)
4. Launch pricing: is CA ₹299, ₹799, or ₹2,999? And do we accept my recommendation to fix the CA<Plus inversion by making CA plans start above Pro?
5. Which platforms in V1: Flutter mobile + existing Next.js dashboard (pragmatic), or begin the one-Flutter-codebase-everywhere convergence now?

**Architecture**
6. Org model: is it Organization→Workspaces (Part 3) or Organization==Workspace (RBAC doc)? I recommend Organization→Workspaces with a default workspace auto-created, so simple orgs never see the extra layer.
7. E2EE boundary: which artifacts must be end-to-end encrypted (server can never read) vs server-readable-with-consent (enables cloud AI/search)? Proposed default: vault originals E2EE; metadata/derived features server-side; per-workspace opt-in for server-side content AI.
8. OCR/AI split: on-device first with cloud fallback (my recommendation), cloud-first, or per-plan?
9. Knowledge graph: stay on Postgres projections (ADR-0007) at V1 scale — agreed?
10. Payments provider for India (Razorpay vs Stripe) and who owns GST invoicing?

**Product**
11. Which 2–3 **themes** ship in V1 (I propose Executive Paper, Cyber Midnight, High Contrast)?
12. Canonical drawer & widget lists — approve the unions in §10/§23 or trim?
13. Free plan: 10 documents is aggressive against "never cripple the product" — raise to ~50 docs / 500 MB?
14. Family plan, emergency access, e-sign: V1, V1.x, or V2?
15. Telemetry: approve a privacy-preserving analytics policy (aggregate, opt-out, no content-derived events) to resolve the tracking-vs-privacy conflict?
16. May I delete/archive the stray python-docx file and mark `Dashboard/SURETY WORKSPACE & PLATFORM ARCHITECTURE.md` as canonical?

## 38. Suggested Improvements (documentation & product — no code yet)

1. **Convert prompts → specs.** For each master prompt, produce the concrete artifact it demands: design tokens file + Figma for Part 1; screen inventory with states/routes for Part 2; ERD + RLS patterns + OpenAPI for Part 3; widget registry spec for the Dashboard prompt; role/permission matrix for RBAC.
2. **Create `docs/design/CANONICAL.md`** — one page declaring precedence (e.g., scan-workflow V2 > Part 2 where they conflict; Dashboard/ workspace doc > root stray file) and the resolved answers to §35's conflicts as the founder decides them.
3. **Unify taxonomies:** one document-category tree with classifier-label mapping; one widget registry; one role seed-set; one theme list with full token values.
4. **Fix PRICING.md** (CA price, inversions, storage-gating) and add an entitlements spec so pricing is enforceable in code, not prose.
5. **Add the missing regulatory module pages** (Grievance, Breach, RoPA, Rights portal) to the Surety module map so the DPDP moat survives the transformation.
6. **Write the E2EE + AI boundary spec** (question 7) before any storage or AI code is written — it constrains both.
7. **Reconcile with ADRs:** either supersede ADR-0001..0011 explicitly or fold them in; add new ADRs for workspace model, E2EE boundary, OCR split, payments.
8. **Define V1 in one page** with explicit non-goals, so "optimize for focused V1" becomes real.
9. **Adopt privacy-preserving telemetry** guidelines and document them user-facing.
10. **Version every doc** (front-matter: version, status, owner, supersedes) so future conflicts self-resolve.

## 39. Recommended Build Order (contingent on §37 answers; no work started)

**Phase 0 — Decide & specify (docs only):** answer §37; produce CANONICAL.md, V1 scope page, ERD+RLS spec, OpenAPI skeleton, token/theme spec, role-permission matrix, E2EE boundary spec, migration strategy from existing schema.
**Phase 1 — Platform spine:** workspace/org/RBAC schema + migration of existing tenants→default workspaces; permission engine + RLS patterns; design-token system + theme engine + component library in Flutter; app shell (nav, drawer, switcher) on the new model; audit-event backbone.
**Phase 2 — Core value loop (Individual + CA):** scan→OCR(on-device)→classify→recommend→approve→encrypt→R2 vault; vault + document page; inbox (activity/requests/approvals); privacy score v1 + hero dashboard with the canonical widget set; consent module (absorbing existing SDK); deletion requests.
**Phase 3 — Intelligence:** knowledge-graph writes on every event; reasoning/insight feed with WHY+confidence; policy engine v1 (retention/consent rules); copilot on scoped context (reusing hardened guards); universal search (lexical → semantic).
**Phase 4 — Collaboration:** client invitations end-to-end; CA client-management dashboard; sharing with purpose/expiry/audit; reports+evidence generation; notifications across channels.
**Phase 5 — Expansion:** Gmail/Drive connectors; web-dashboard convergence decision executed; billing+entitlements; additional themes; additional org templates (Lawyer next).
**Phase 6+ (post-V1):** desktop agent, browser extension, relay, marketplace, remaining verticals, enterprise SSO/SCIM, agents.

## 40. Estimated Complexity

| Workstream | Complexity | Dominant risk |
|---|---|---|
| Workspace/RBAC re-architecture + data migration | **Very High** | touches every table/policy/function; live data |
| Theme engine + design system + app shell rebuild | High | breadth, but well-specified |
| Scan/OCR/classification on-device pipeline | High | model quality on Indian docs; device variance |
| Vault + R2 (encrypt, chunk, versions, signed URLs) | Medium-High | E2EE spec dependency |
| Consent/Deletion/DSAR (evolving existing) | Medium | regulatory correctness |
| Knowledge graph + reasoning + insights | High | novel; needs eval discipline |
| Copilot + semantic search | Medium-High | cost/latency; permission-scoped retrieval |
| Dashboard widget engine + customization | Medium-High | framework design quality |
| Inbox/notifications/realtime | Medium | fan-out correctness |
| Billing/entitlements | Medium | provider + GST specifics |
| Desktop agent / extension / relay (post-V1) | Very High each | OS/platform constraints |
| Overall program | **Very High** — a 12–18 month platform even with the aggressive V1 cut; the docs' own "10-year architecture" framing is apt |

---

*End of PROJECT_UNDERSTANDING.md. Per instructions: no Flutter code, no backend code, no tasks created. The companion `ARCHITECTURE_REVIEW.md` challenges this architecture section-by-section with scores. Both await founder approval.*
