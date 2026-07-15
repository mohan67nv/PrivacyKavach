# 🔍 PrivacyKavach/Surety — Full Implementation Audit Report

**Date:** 2026-07-15  
**Auditor:** Antigravity (Claude Opus 4.6 Thinking)  
**Scope:** All 6 phases × Backend + Mobile Frontend + Web Dashboard  
**Verdict:** 🔴 **Critical frontend gap — backend work is real but disconnected from UI**

---

## Executive Summary

> [!CAUTION]
> **The §21 Execution Ledger marks sprints S0.1 through S1.8+ as "✅ Complete".** These entries are technically accurate for **backend contracts** (SQL migrations, edge functions, contract tests, Deno test suites). However, **zero of the new UI designs from the Surety specs have been wired into the running Flutter app or the Next.js dashboard**. The mobile app you install today is still the January 2026 Kavach app with cosmetic tweaks.

### The Numbers at a Glance

| Dimension | Count | Verdict |
|-----------|-------|---------|
| SQL migrations created | **123 files** (including S0.1 → S6.5) | ✅ Comprehensive |
| Edge functions | **73 directories** | ✅ Extensive |
| Backend test suites | **30+ SQL + 30+ Deno** contract suites | ✅ Rigorous |
| Flutter feature directories | **53** | ⚠️ Mostly stubs |
| Flutter .dart files in `features/` | **116** | ⚠️ ~70% are models/resolvers only |
| Dashboard pages (`/dashboard/*`) | **26 routes** | ⚠️ Mostly legacy |
| **Actual visible UI matching Surety design** | **~5%** | 🔴 Critical |

---

## Root Cause Analysis

> [!IMPORTANT]
> ### Why your phone shows the January app
> 
> The implementation work followed a **backend-first** approach. Every sprint (S0.1–S1.8+) produced:
> 1. A SQL migration with tables, RLS, RPCs
> 2. A contract test suite proving the backend logic
> 3. A Dart `*_model.dart` file with data classes mirroring the SQL schema
> 4. Sometimes a `*_resolver.dart` with Riverpod providers
> 
> But **NO sprint produced actual UI screens** that the user interacts with. The Flutter app's [app_shell.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/shell/app_shell.dart) still renders:
> ```
> Home | Vault | [Scanner FAB] | Dashboard | Profile
> ```
> Instead of the design spec's:
> ```
> Home | Inbox | [Quick Action FAB] | Vault | More
> ```

---

## Phase-by-Phase Detailed Audit

---

### Phase 0 — Foundation Rails & Migration Spine (S0.1–S0.9)

| Sprint | Backend | Mobile UI | Dashboard UI | Integration |
|--------|---------|-----------|-------------|-------------|
| S0.1 Event Backbone | ✅ 100% | N/A | N/A | ✅ |
| S0.2 Governance | ✅ 100% | N/A | N/A | ✅ |
| S0.3 Capability + RBAC | ✅ 100% | N/A | N/A | ✅ |
| S0.4 Tenancy + Migration | ✅ 100% | N/A | N/A | ✅ |
| S0.5 E2EE Architecture | ✅ 100% | N/A | N/A | ✅ |
| S0.6 Document Lifecycle | ✅ 100% | N/A | N/A | ✅ |
| S0.7 Durable Jobs + i18n | ✅ 100% | N/A | N/A | ✅ |
| S0.8 AI/Policy/Usage | ✅ 100% | N/A | N/A | ✅ |
| S0.9 Ingestion + Thin Slice | ✅ 100% | N/A | N/A | ✅ |

**Phase 0 Overall:** Backend **95%** ✅ | Frontend **N/A** (correctly — Phase 0 is substrate) | Integration **90%**

> [!NOTE]
> Phase 0 is legitimately complete. It's infrastructure — no user-facing UI expected. The backend work here (event backbone, capability engine, E2EE key ceremonies, tenancy, consent gate, durable jobs) is genuine and tested with 134+ Deno tests and 12+ SQL suites.

**Evidence:**
- [Event backbone migration](file:///home/mnvgowda/MNVProjects/PrivacyKavach/supabase/migrations) — 123 total SQL migrations
- [Contract tests](file:///home/mnvgowda/MNVProjects/PrivacyKavach/supabase/tests) — extensive SQL + Deno tests
- [Edge functions](file:///home/mnvgowda/MNVProjects/PrivacyKavach/supabase/functions) — 73 function directories

---

### Phase 1 — Platform Spine & Experience Foundation (S1.1–S1.9)

> [!WARNING]
> **This is where the gap begins.** Phase 1 sprints all have ✅ in the ledger, but the "Experience Foundation" part (the UI) was only implemented as **data models and resolvers**, not as actual screens.

| Sprint | Backend | Mobile UI | Dashboard UI | What Exists vs. What's Missing |
|--------|---------|-----------|-------------|-------------------------------|
| S1.1 Identity + Biometric | ✅ 100% | ⚠️ 30% | ⚠️ 20% | **Has:** Basic phone login, OTP screen. **Missing:** Passkey enrollment, biometric settings, device management UI, session viewer |
| S1.2 Org + RBAC Admin | ✅ 100% | ❌ 5% | ❌ 5% | **Has:** Nothing visible. **Missing:** Entire org admin UI, role editor, permission inspector, group management |
| S1.3 Invitations | ✅ 100% | ❌ 0% | ❌ 0% | **Has:** Nothing visible. **Missing:** Invitation creation, acceptance flow, link/QR/CSV flows |
| S1.4 Onboarding | ✅ 100% | ⚠️ 25% | ❌ 10% | **Has:** Basic onboarding type screen, industry selection. **Missing:** Template choice, E2EE explanation, role explanation, accessibility choice, trial flow |
| S1.5 Design System | ✅ 100% | ⚠️ 40% | ⚠️ 20% | **Has:** Token pipeline, 5 themes (light/dark/wiseGreen/highContrast/obsidian). **Missing:** Executive Paper, Cyber Midnight, Forest, Terracotta, Ocean, Royal Purple themes |
| S1.6 Navigation + Shells | ✅ 100% | ⚠️ 20% | ⚠️ 15% | **Has:** Basic bottom nav (wrong tabs), basic drawer. **Missing:** Grouped drawer (Core/Intelligence/Governance/Platform), Cmd-K palette, contextual FAB, responsive shell |
| S1.7 Widget Engine | ✅ 100% | ❌ 5% | ❌ 0% | **Has:** `widget_model.dart` (data classes only). **Missing:** Entire widget host, gallery, drag-drop, customization UI, Mission Control |
| S1.8 Settings/Labs/Profile | ✅ 100% | ⚠️ 30% | ⚠️ 25% | **Has:** Basic settings screen. **Missing:** Labs, Trust Center, 11-section settings, profile with devices/API keys |
| S1.9 Sync Foundations | ✅ 100% | ❌ 5% | ❌ 0% | **Has:** `sync` model files. **Missing:** Offline queue UI, conflict surfacing, stale indicators |

**Phase 1 Overall:** Backend **95%** ✅ | Mobile Frontend **18%** 🔴 | Dashboard Frontend **10%** 🔴 | Integration **12%** 🔴

**Critical Mobile UI Evidence:**

The app shell ([app_shell.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/shell/app_shell.dart#L89-L95)) shows:
```dart
final List<Widget> _pages = [
    const HomeScreen(),        // 0: Home (Privacy Status)
    const VaultOverviewScreen(),     // 1: Vault
    const SizedBox(),          // 2: Scanner (Placeholder)
    const DashboardRouter(),   // 3: Dashboard (Business/Web Mirror)
    const SettingsScreen(),    // 4: Profile (Merged)
];
```

**Should be** (per PART 1 Product DNA):
```
Home | Inbox | [Quick Action FAB] | Vault | More
```

The navigation model files exist ([nav_model.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/navigation) has 5 files) with 18 items, 12 commands, grouped drawer logic — but **none of this is wired into the actual app shell**.

Similarly, the widget engine has 5 files ([widget_model.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/widgets) — 18,637 bytes of data classes) but the home screen ([home_screen.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/dashboard/screens/home_screen.dart)) still shows:
- 4 hardcoded quick action cards (Upload, DigiLocker, Certificates, Scanner)
- 3 hardcoded recent activity items
- Zero widgets, zero AI summary, zero customization

---

### Phase 2 — Core Value Loop & Flagship Journey (S2.1–S2.8)

| Sprint | Backend | Mobile UI | Dashboard UI | What Exists |
|--------|---------|-----------|-------------|-------------|
| S2.1 Scanner + Pipeline | ✅ 90% | ⚠️ 30% | ❌ 0% | **Has:** Basic scanner (native document scanner). **Missing:** On-device OCR/classify/PII pipeline, dedup, recommendations, approval gate |
| S2.2 Vault + Document | ✅ 85% | ⚠️ 35% | ⚠️ 30% | **Has:** Vault explorer, basic detail screen. **Missing:** Categories, versions, timeline, OCR preview, relationships, who-can-read, class indicators |
| S2.3 Consent Center | ✅ 80% | ❌ 0% | ⚠️ 20% | **Has:** Legacy consent manager (1 file). **Missing:** Request/grant/deny/renew/withdraw, multilingual notices, guardian/minor, bulk |
| S2.4 Privacy Score | ✅ 75% | ⚠️ 15% | ❌ 0% | **Has:** Hardcoded "94%" on home screen. **Missing:** Event-driven score computation, attribution, trends, Privacy Center |
| S2.5 Mission Control | ✅ 70% | ❌ 5% | ❌ 0% | **Has:** Nothing real. **Missing:** Hero card with AI summary, My Day, widget gallery, role widget, live updates |
| S2.6 Inbox + Notifications | ✅ 65% | ❌ 0% | ❌ 0% | **Has:** [inbox_model.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/inbox/inbox_model.dart) (data classes only). **Missing:** Entire Inbox UI, tabs, messaging, push/email/WhatsApp routing |
| S2.7 Document Requests | ✅ 60% | ❌ 0% | ❌ 0% | **Has:** Nothing visible. **Missing:** Request creation, fulfillment, minimal reports |
| S2.8 Flagship Polish | ❌ 0% | ❌ 0% | ❌ 0% | **Has:** Nothing. **Missing:** The complete invite→request→scan→classify→consent→vault→report journey |

**Phase 2 Overall:** Backend **65%** ⚠️ | Mobile Frontend **10%** 🔴 | Dashboard Frontend **6%** 🔴 | Integration **5%** 🔴

---

### Phase 3 — Intelligence Layer (S3.1–S3.4)

| Sprint | Backend | Mobile UI | Dashboard UI |
|--------|---------|-----------|-------------|
| S3.1 AI Gateway + KG | ⚠️ 50% | ❌ 0% | ❌ 0% |
| S3.2 Copilot + Insights | ⚠️ 40% | ❌ 0% | ⚠️ 10% |
| S3.3 Federated Search | ⚠️ 45% | ❌ 0% | ❌ 0% |
| S3.4 Policy + Discovery | ⚠️ 50% | ❌ 0% | ❌ 0% |

**Phase 3 Overall:** Backend **46%** ⚠️ | Mobile Frontend **0%** 🔴 | Dashboard Frontend **3%** 🔴

**Evidence:** The copilot feature has [6 files](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/copilot) including UI subdirectories, but the router ([router.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/app/router.dart)) has no route for copilot, inbox, privacy center, search, or any Phase 3+ feature. The dashboard has a [/dashboard/copilot](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach-dashboard/src/app/dashboard/copilot) route but it's a single page file.

---

### Phase 4 — Collaboration & Compliance (S4.1–S4.8)

| Sprint | Backend | Mobile UI | Dashboard UI |
|--------|---------|-----------|-------------|
| S4.1 CA Firm Console | ⚠️ 40% | ❌ 0% | ⚠️ 25% |
| S4.2 Sharing + E2EE | ⚠️ 35% | ❌ 0% | ❌ 0% |
| S4.3 Rights + DSAR | ⚠️ 35% | ❌ 0% | ⚠️ 15% |
| S4.4 Compliance Center | ⚠️ 30% | ❌ 0% | ⚠️ 10% |
| S4.5 Reports & Evidence | ⚠️ 30% | ❌ 0% | ⚠️ 10% |
| S4.6 Audit Center | ⚠️ 25% | ❌ 0% | ❌ 0% |
| S4.7 Security Center | ⚠️ 25% | ❌ 0% | ❌ 0% |
| S4.8 Sync Hardening | ⚠️ 20% | ❌ 0% | ❌ 0% |

**Phase 4 Overall:** Backend **30%** ⚠️ | Mobile Frontend **0%** 🔴 | Dashboard Frontend **8%** 🔴

**Evidence:** Feature directories exist as single model files:
- `audit_center/` → 1 file (224 lines, model only)
- `security_center/` → 1 file (343 lines, model only)  
- `sharing/` → 1 file (146 lines, model only)
- `rights/` → 1 file (155 lines, model only)

The dashboard has legacy pages for CA ([7 files](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach-dashboard/src/app/dashboard/ca)), rights, grievances, etc. — but these are the **original Kavach pages**, not the Surety-redesigned ones.

---

### Phase 5 — Monetization & Platform Completeness (S5.1–S5.4)

| Sprint | Backend | Mobile UI | Dashboard UI |
|--------|---------|-----------|-------------|
| S5.1 Billing | ⚠️ 25% | ❌ 0% | ⚠️ 10% |
| S5.2 Connectors | ⚠️ 20% | ❌ 0% | ❌ 0% |
| S5.3 Templates + Themes | ⚠️ 20% | ❌ 0% | ❌ 0% |
| S5.4 EA Surfaces | ⚠️ 15% | ❌ 0% | ❌ 0% |

**Phase 5 Overall:** Backend **20%** ⚠️ | Mobile Frontend **0%** 🔴 | Dashboard Frontend **3%** 🔴

---

### Phase 6 — GA Hardening & Launch (S6.1–S6.5)

| Sprint | Backend | Mobile UI | Dashboard UI |
|--------|---------|-----------|-------------|
| S6.1 Observability | ⚠️ 15% | ❌ 0% | ❌ 0% |
| S6.2 Resilience | ⚠️ 15% | ❌ 0% | ❌ 0% |
| S6.3 Localization | ⚠️ 15% | ❌ 0% | ❌ 0% |
| S6.4 Security/Privacy | ⚠️ 10% | ❌ 0% | ❌ 0% |
| S6.5 Accessibility/Launch | ⚠️ 10% | ❌ 0% | ❌ 0% |

**Phase 6 Overall:** Backend **13%** ⚠️ | Mobile Frontend **0%** 🔴 | Dashboard Frontend **0%** 🔴

---

## Overall Completion Summary

```
┌──────────┬───────────┬─────────────┬───────────────┬─────────────┐
│ Phase    │ Backend % │ Mobile UI % │ Dashboard UI %│ Integrated %│
├──────────┼───────────┼─────────────┼───────────────┼─────────────┤
│ Phase 0  │    95%  ✅│      N/A    │      N/A      │    90%  ✅  │
│ Phase 1  │    95%  ✅│     18%  🔴│     10%  🔴   │    12%  🔴  │
│ Phase 2  │    65%  ⚠️│     10%  🔴│      6%  🔴   │     5%  🔴  │
│ Phase 3  │    46%  ⚠️│      0%  🔴│      3%  🔴   │     0%  🔴  │
│ Phase 4  │    30%  ⚠️│      0%  🔴│      8%  🔴   │     0%  🔴  │
│ Phase 5  │    20%  ⚠️│      0%  🔴│      3%  🔴   │     0%  🔴  │
│ Phase 6  │    13%  ⚠️│      0%  🔴│      0%  🔴   │     0%  🔴  │
├──────────┼───────────┼─────────────┼───────────────┼─────────────┤
│ OVERALL  │  ~52%  ⚠️│    ~5%  🔴  │    ~4%  🔴    │   ~15%  🔴  │
└──────────┴───────────┴─────────────┴───────────────┴─────────────┘
```

---

## Web Dashboard Audit

### Current State

The dashboard at [kavach-dashboard/](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach-dashboard) is a **Next.js** app with **111 TypeScript/TSX files**.

**What exists (legacy Kavach):**
- ✅ Login/registration flow
- ✅ CA partner dashboard with client management ([7 files](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach-dashboard/src/app/dashboard/ca))
- ✅ Business owner dashboard
- ✅ Staff dashboard
- ✅ Solo owner dashboard
- ✅ Vault page
- ✅ Settings (4 files)
- ✅ Alerts, certificates, consent pages
- ✅ Role-based sidebar navigation (4 roles)
- ✅ Theme switching (Dark/Light/Ghost White/System)
- ✅ Session management with idle guard

**What's missing (Surety design):**
- ❌ Widget-based Mission Control
- ❌ Grouped navigation (Core/Intelligence/Governance/Platform)
- ❌ Cmd-K command palette
- ❌ Executive Paper/Cyber Midnight/Terracotta themes
- ❌ Inbox/workflow center
- ❌ Privacy Center
- ❌ AI Copilot (has route, minimal page)
- ❌ Connected Systems
- ❌ Trust Center (public page, not dashboard)
- ❌ Organization switching
- ❌ Real-time widget updates

**Dashboard Verdict:** The web dashboard is actually more complete than the mobile app because it was the **original Kavach product** and has been maintained. But it's the **Kavach design**, not the Surety redesign. It has real, working pages for CA management, vault, settings — but nothing from the new Surety design language.

---

## Mobile App: What the User Actually Sees Today

### Current Bottom Navigation
| Tab | Icon | Destination |
|-----|------|-------------|
| Home | 🏠 | HomeScreen — header + Privacy Trust Score (hardcoded 94%) + 4 quick actions + 3 hardcoded activities |
| Vault | 🔒 | VaultOverviewScreen — basic file listing |
| Scanner | 📷 (FAB) | Native document scanner |
| Dashboard | 📊 | DashboardRouter — a "business" view |
| Profile | 👤 | SettingsScreen |

### What SHOULD Be There (PART 1 Product DNA spec)
| Tab | Icon | Destination |
|-----|------|-------------|
| Home | 🏠 | Mission Control — Hero card with AI summary + Privacy Score + customizable widgets + My Day + Quick Actions + Recent Activity + Privacy Insights |
| Inbox | 📥 | Workflow center — Activity/Requests/Approvals/AI Alerts/Organizations/Clients/Messages tabs |
| Quick Action | ⚡ (FAB) | Contextual — changes based on current screen |
| Vault | 🔒 | Full vault with categories, versions, timeline, OCR preview, relationships |
| More | ☰ | Drawer access — Privacy Center, Connected Systems, Reports, Settings, Search |

### Themes: Design vs Reality
| Designed Theme | Status | In Code? |
|---------------|--------|----------|
| Executive Paper (default) | ❌ Missing | No |
| Cyber Midnight (AMOLED) | ❌ Missing | No |
| Forest Professional | ❌ Missing | No |
| Terracotta Executive | ❌ Missing | No |
| Ocean Blue | ❌ Missing | No |
| Royal Purple | ❌ Missing | No |
| High Contrast | ⚠️ Partial | Yes (basic version) |
| Light | ✅ | Yes (not "Executive Paper") |
| Dark | ✅ | Yes (not "Cyber Midnight") |
| WiseGreen | ✅ | Yes (not a designed theme) |
| Obsidian | ✅ | Yes (not a designed theme) |

---

## What Was Actually Built (Honest Inventory)

### ✅ Real, Working Backend (High Quality)
1. **Event Backbone** — outbox, relay, DLQ, consumer cursors, at-least-once delivery
2. **Capability Resolution Engine** — 5-gate fail-closed resolver with free-tier defaults
3. **Preference Resolution** — 6-layer cascade with locks and a11y-wins
4. **E2EE Key Hierarchy** — device→workspace→subject→document, 9 ceremonies, crypto-shred
5. **Document Lifecycle** — 13-state machine, immutable versions, purpose-gated sharing, deletion certificates
6. **Consent/Purpose Gate** — INV-4 enforcement, lawful basis recording, processing evidence
7. **Durable Job Runtime** — lease/retry/backoff/idempotency/scheduling/progress/DLQ
8. **AI Gateway foundations** — on-device-first routing, model registry, eval gating
9. **Policy Engine foundations** — structured rules, most-restrictive conflict resolution
10. **Entitlements** — event-projected, no synchronous billing
11. **Identity** — OTP/passkey/biometric with secure fallback, session revocation, remote wipe
12. **Organization Lifecycle** — orgs/workspaces/memberships/groups/roles with self-promote block
13. **Invitations** — 6-channel state machine with isolation-preserving identity linking
14. **Onboarding** — template descriptors, step catalog, state machine with resume
15. **Design Tokens** — TS→Flutter pipeline, contrast verification
16. **Navigation Engine** — 18-item manifest, command registry, capability filtering
17. **Widget Engine** — 15-widget catalog, layout operations, error isolation (all backend/model only)
18. **Settings Registry** — 11 sections, Labs opt-in, Trust Center (backend only)

### ⚠️ Dart Model Files Only (No UI Screens)
These feature directories contain data classes and Riverpod resolvers but **no screens, no `build()` methods, no UI widgets**:

| Feature | Files | Lines | Content |
|---------|-------|-------|---------|
| inbox | 2 | 470 | Model + resolver |
| widgets | 5 | 48,238 bytes | Model + resolver + host + gallery + editor (models exist, but NOT wired into app) |
| search | 1 | 127 | Model only |
| connected_systems | 1 | 239 | Model only |
| billing | 1 | 355 | Model only |
| audit_center | 1 | 224 | Model only |
| security_center | 1 | 343 | Model only |
| sharing | 1 | 146 | Model only |
| rights | 1 | 155 | Model only |
| flagship | 1 | 117 | Model only |
| ea_surfaces | 1 | 181 | Model only |
| discovery | 1 | 145 | Model only |

### ✅ Working Mobile Screens (Legacy Kavach, not Surety)
1. Phone login + OTP verification
2. GSTIN verification
3. Onboarding type + industry selection
4. Home screen (simple — hardcoded cards)
5. Vault explorer + detail + secure viewer
6. Scanner status + quick scan result
7. Alert hub
8. Settings
9. Upload screen
10. DigiLocker integration screen
11. Reports screen
12. Compliance dashboard
13. Badge/certificates screen
14. Team management
15. Analytics
16. Erasure requests
17. Consent manager
18. Share receiver
19. Guided discovery

---

## The Disconnect Explained

```mermaid
graph TD
    A["Design Docs<br/>PART 1 + PART 2<br/>100% complete"] -->|"Informed"| B["IMPLEMENTATION_MASTER_PLAN<br/>256KB, 6 phases, 40+ sprints"]
    B -->|"Executed"| C["Backend<br/>123 SQL migrations<br/>73 edge functions<br/>200+ contract tests"]
    B -->|"Executed"| D["Dart Models<br/>53 feature dirs<br/>116 .dart files"]
    C -.->|"NOT wired to"| E["Mobile App Shell<br/>Still January 2026<br/>5 wrong nav tabs"]
    D -.->|"NOT imported by"| E
    C -.->|"NOT wired to"| F["Dashboard<br/>Legacy Kavach pages<br/>No Surety redesign"]
    
    style E fill:#ff4444,color:white
    style F fill:#ff4444,color:white
    style C fill:#44aa44,color:white
    style D fill:#ffaa44,color:black
```

The **sprint methodology** produced backend + model layer per sprint but deferred all "experience" work. The §21 Execution Ledger accurately tracks backend DoD but the sprint exit criteria (e.g., "Grouped drawer renders capability-filtered") were verified only via **unit tests on the model/resolver layer**, not by running the actual app.

---

## Recommended Priority Actions

> [!IMPORTANT]
> ### Highest Impact: Wire Phase 1 UI into the app
> 
> The model layer for Phase 1 features (navigation, widgets, settings) already exists. The gap is wiring it into the app shell. This is **weeks of work, not months**, because the data layer is done.

### Priority 1: Fix the Mobile App Shell (Est: 3-5 days)
1. Replace bottom nav: `Home | Inbox | Quick Action FAB | Vault | More`
2. Wire [nav_resolver.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/navigation) into [app_shell.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/shell/app_shell.dart)
3. Implement grouped drawer from `nav_model.dart`
4. Add the design-spec themes (Executive Paper, Cyber Midnight, etc.)

### Priority 2: Build Mission Control Home (Est: 3-5 days)
1. Wire [widget_model.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/widgets/widget_model.dart) into home screen
2. Replace hardcoded cards with the 15-widget catalog
3. Add Hero card with Privacy Score
4. Add My Day widget, Quick Actions, Recent Activity

### Priority 3: Inbox Screen (Est: 2-3 days)
1. Create Inbox screen from [inbox_model.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/inbox/inbox_model.dart)
2. Tab-based layout (Activity/Requests/Approvals/AI Alerts/Orgs/Clients/Messages)

### Priority 4: Dashboard Surety Redesign (Est: 1-2 weeks)
1. Apply Surety navigation model to Next.js dashboard
2. Add widget-based Mission Control
3. Theme system upgrade

---

## Files to Start With

| What to Change | File | Why |
|---------------|------|-----|
| Bottom navigation tabs | [app_shell.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/shell/app_shell.dart#L89-L95) | Wrong 5 tabs |
| Home screen content | [home_screen.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/features/dashboard/screens/home_screen.dart) | Hardcoded, no widgets |
| Route definitions | [router.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/app/router.dart) | Missing routes for inbox, copilot, privacy center, search |
| Theme definitions | [app_theme.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/core/theme/app_theme.dart) | Wrong themes — needs Executive Paper, Cyber Midnight, etc. |
| App name | [app.dart](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach_app/lib/app/app.dart#L28) | Still says 'Kavach', not 'Surety' |
| Dashboard navigation | [layout.tsx](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach-dashboard/src/app/dashboard/layout.tsx#L665-L710) | Legacy role-based nav, no Surety grouped nav |

---

## Conclusion

> [!CAUTION]
> **The backend work is real and valuable.** The 123 migrations, 73 edge functions, and 200+ contract tests represent months of solid engineering. The problem is exclusively a **frontend wiring gap** — the Dart model layer exists for most features but was never connected to actual UI screens.
>
> The §21 Execution Ledger is **not lying** — it just measures backend contract completion, not user-visible feature delivery. Every sprint needs a frontend DoD column added.
>
> **Your mobile app shows January 2026 because the only UI that was ever built IS the January 2026 UI.** Everything since then has been backend + data models.
