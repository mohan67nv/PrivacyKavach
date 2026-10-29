# Surety Complete Rebuild — Frontend UI Implementation Plan

**Goal:** 100% completion across all phases for Mobile App + Web Dashboard, strictly aligned with `IMPLEMENTATION_MASTER_PLAN.md`.
**Strategy:** Mobile = **Delete old, build fresh from scratch** | Dashboard = **Copy old to `.old`, evolve existing**
**Design Source:** 9 reference images + PART 1-3 specs + Dashboard Master Prompt.

---

> [!IMPORTANT]
> ## User Review Required
> 
> **1. Homescreen Design Choice:** We will build BOTH candidate designs so you can toggle and evaluate them on your device before finalizing:
> - **Homescreen Option A** (Cyber/Forest layout) — Split hero with greeting left + Privacy Health right. Privacy Trend chart + Top Categories donut.
> - **Homescreen Option B** (Ocean layout) — Full-width gradient hero with dynamic score-based coloring (green ≥70, orange 40-69, red <40).
> 
> **2. Mobile App Strategy:** As requested, we will completely **DELETE** the old `kavach_app` and run `flutter create surety_app` to build a 100% clean architecture from scratch. We will copy over only necessary models/services from the backend sprints into the new codebase.
>
> **3. Web Dashboard Strategy:** We will copy `kavach-dashboard` to `kavach-dashboard.old` as a backup, and transform the active `kavach-dashboard` with the new Surety design.

---

## Pre-Sprint: Preparation & Backup

### Mobile App: Clean Slate

1. `rm -rf kavach_app` (Delete the old app entirely as requested).
2. `flutter create surety_app` (Create a fresh, 100% clean app).
3. Set up the new `pubspec.yaml` with required dependencies (GoRouter, Riverpod, Google Fonts, etc.).
4. Establish clean architecture folders: `lib/core`, `lib/features`, `lib/ui`.

### Web Dashboard: Backup & Evolve

1. `cp -r kavach-dashboard kavach-dashboard.old`
2. Keep `kavach-dashboard.old` untouched until the new dashboard is solid.
3. Continue working in `kavach-dashboard` to apply the Surety design.

---

## Sprint 0 — Design System & App Scaffold (Aligns with Phase 1 / M1)

**Goal:** The app launches, shows the Surety brand, correct bottom nav, and all combined themes work.

### Proposed Changes

#### Theme Engine (`lib/core/theme/`)

**[ADD]** Implement the Surety theme engine. **KEEP all existing themes** from the master plan and add the new ones from the UI design images.

- **Keep:** `light`, `dark`, `wiseGreen`, `highContrast`, `obsidian`
- **Add:** 
  - `executivePaper` (Warm off-white, green accent)
  - `cyberMidnight` (AMOLED black, teal accent — from homescreen1.png)
  - `forestProfessional` (White bg, forest green accent — from ligh_homescreen1.png)
  - `terracottaExecutive` (Warm white, sand/brown accent)
  - `oceanBlue` (Blue gradient hero — from Homescreen2.png)
  - `royalPurple` (White bg, purple accents — from vault.png)

Implement the PART 1 corner radius system: Cards 24px, Hero 28px, Bottom Sheets 30px, Buttons 18px, FAB 32px, Search 20px.

#### App Entry & Router (`lib/app/router.dart`)

GoRouter with `ShellRoute` for bottom nav, mapping to all M1-M5 features:
```
/                       → HomeScreen (redirect to /home)
/home                   → Home (Mission Control)
/inbox                  → Inbox (Workflow Center)
/vault                  → Vault
/more                   → More (Settings hub)
/search                 → Search Documents
/security               → Security Center
/privacy-center         → Privacy Center
/copilot                → AI Copilot
/consent                → Consent Management
/sharing                → Data Sharing
/rights                 → Rights & DSAR Portal [M4]
/reports                → Reports & Evidence [M4]
/audit                  → Audit Center [M4]
/trust-center           → Public Trust Center [M1]
/connected-systems      → Connected Systems
/organizations          → Organizations & CA Console [M4]
/team                   → Team Management
/billing                → Subscription & Plan [M5]
/settings               → Settings Detail
/profile                → Profile
/scanner                → Scanner (full screen)
/onboarding             → Onboarding flow
/auth/*                 → Auth screens
```

#### New App Shell (`lib/features/shell/surety_shell.dart`)

**Bottom Navigation**: `Home | Inbox (badge) | + FAB | Vault | More`
**Top App Bar**: `☰ Hamburger | [S] Surety | 🔍 Search | 🔔 Notifications | 👤 Avatar`
**Left Drawer**: Grouped by OVERVIEW, MANAGE, ANALYTICS, ACCOUNT (per master plan D12).
**FAB**: Contextual actions (Scan, Upload, Share, Consent, etc.).

---

## Sprint 1 — Home Screen (Aligns with Phase 2 / M2)

**Goal:** Both homescreen designs working, theme-adaptive, with real data providers.

### Homescreen Option A — "Cyber/Forest"
Reference: `homescreen1.png` / `ligh_homescreen1.png`
- Split hero: Greeting + Privacy Health + Shield illustration.
- Horizontal "At a Glance" metric cards.
- Recent Activity list.
- Privacy Trend line chart + Top Categories donut chart.
- Quick Actions row.

### Homescreen Option B — "Ocean Blue"
Reference: `Homescreen2.png`
- Full-width gradient hero (Dynamic color based on Privacy Score).
- Greeting + Large Privacy Health card.
- Search bar inside gradient.
- Horizontal "At a Glance" metric cards.
- Recent Activity list (Simpler layout, no charts).

---

## Sprint 2 — Inbox + Vault Screens (Aligns with Phase 2 / M2)

### Inbox Screen (`lib/features/inbox/`)
Reference: `Inbox.png`
- Filter Tabs: All | Unread | Documents | Consents | Deletion | Shares
- Item List: Type icons, title, subtitle, status chips (New/Pending/Overdue).
- Bottom CTA Banner for secure uploads.

### Vault Screen (`lib/features/vault/`)
Reference: `vault.png`
- Purple gradient Hero Card with stats.
- Categories row (ID Proofs, Financial, Legal, etc.).
- Recent Documents list with Verified/Encrypted status chips.
- Security Overview Card (E2EE status, access logs).

---

## Sprint 3 — More, Search, Security Screens (Aligns with Phase 3 & 4)

### More Screen (`lib/features/more/`)
Reference: `More_Button.png`
- Profile Card with Pro badge and Surety watermark.
- Quick Shortcuts row (Score, Compliance, Activity).
- Grouped list items for Org, Preferences, Support.

### Search Screen (`lib/features/search/`)
Reference: `search_document.png`
- Glass search bar with voice icon.
- Filter chips (Aadhaar, PAN, etc.) and category dropdowns.
- Results list with relevance sorting.

### Security Screen (`lib/features/security/`)
Reference: `security.png`
- Tabs: Overview | Permissions | Activity
- Privacy Checklist and Privacy Alerts.
- Connected Devices and Accounts summary.

---

## Sprint 4 — Master Plan Feature Screens (Phases 3, 4, 5)

Build all remaining UI screens required by the `IMPLEMENTATION_MASTER_PLAN.md`:

| Screen | Phase/Feature | Key UI Elements |
|--------|--------------|----------------|
| **Privacy Center** | M2 (B8) | Score breakdown, risk categories, AI recommendations. |
| **Copilot & Insights** | M3 (B6) | Chat interface, cited reasons, Fix/Ignore insight feed. |
| **Consent & Sharing** | M2/M4 | Granted/Pending tabs, purpose/expiry, WhatsApp consent. |
| **Rights / DSAR** | M4 (S4.3) | Intake, track, export, reject/respond workflows. |
| **Trust Center** | M1 (S1.8) | Public-facing locations, encryption status, processor list. |
| **Audit Center** | M4 (S4.6) | Immutable timeline, filters, tamper detection indicators. |
| **Reports & Evidence** | M4 (C2) | PDF/CSV exports, sealed evidence bundles. |
| **CA Firm Console** | M4 (S4.1) | Client management, document requests, approvals, deadlines. |
| **Scanner Pipeline** | M2 (S2.1) | Camera view, live OCR, PII detection, auto-classification. |
| **Billing & Plans** | M5 (C1) | Web-first checkout, Razorpay, GST invoicing, Entitlements. |
| **Connected Systems**| M5 | Google Drive, Gmail, WhatsApp connector status. |

---

## Sprint 5 — Web Dashboard Transformation

**Goal:** Transform the active `kavach-dashboard` Next.js app to the Surety design.

- **Global:** Update branding to "Surety". Combine legacy + new 7 themes in `theme-context.tsx`.
- **Layout:** Implement grouped sidebar navigation and Cmd-K command palette.
- **Mission Control:** Build the widget-based home dashboard (Hero, Metrics, Activity, Trends).
- **Styling:** Apply 24px/28px/30px corner radii and new color palettes to all existing CA Dashboard, Vault, and Settings pages.
- **New Pages:** Add Inbox, Privacy Center, Reports, Audit, Trust Center, and Copilot pages to web.

---

## Sprint 6 — Polish, Integration & GA Hardening (Phase 6 / M6)

- **Realtime Integration:** Wire up Supabase realtime for Inbox, Score, and Activity.
- **Animations:** 150ms/250ms/350ms motion design (ease-out/spring).
- **Micro-interactions:** Glassmorphism, shimmer loading skeletons, beautiful empty states.
- **Accessibility:** Ensure WCAG 2.2 AA (screen readers, contrast, focus states).
- **Performance:** Enforce budgets (cold-start, frames, payload).

---

## Open Questions

> [!IMPORTANT]
> **Q1:** Since we are deleting `kavach_app` completely, do you want me to write a quick script to extract any specific backend-connection code (like `supabase_service.dart` or models) before wiping the folder, or should I literally `rm -rf kavach_app` and rewrite the core services as well?

> [!IMPORTANT]
> **Q2:** For the `dashboard.old` copy, should I commit that to git as a historical reference, or add it to `.gitignore` so it doesn't bloat the repository?
