# Surety Design Reference

Canonical summary of the HTML mockups in `docs/design/` and reference screenshots in
`docs/design/images/`, written after reading every file directly (not just filenames).
This is the source of truth for "what should the production UI look like" until it is
superseded by an ADR or updated implementation plan.

## 1. Canonical production home screen

**File:** [homescreen/surety_homescreen_venruk_v10_aurora.html](homescreen/surety_homescreen_venruk_v10_aurora.html) (423 lines)

This is the agreed production direction — "Aurora Glass Dark". Confirm with the user
before treating any other mockup as canonical.

### Visual system
- Base background `#0A0A0F` (phone frame `#0F1015`), Inter font (400–800 weights).
- Three blurred, drifting gradient blobs behind the header only (`.aurora-bg`, 440px tall,
  `filter: blur(65px)`), each with its own `@keyframes driftN` (10–14s ease-in-out alternate):
  - b1 `#5B6EF5` (indigo), top-left
  - b2 `#2DD4BF` (teal), top-right
  - b3 `#E667C9` (magenta), mid-left
- All cards below the blobs are frosted glass: `background: rgba(255,255,255,0.04–0.08)`,
  `backdrop-filter: blur(20–24px)`, `border: 1px solid rgba(255,255,255,0.07–0.16)`.
- Text: primary `#F5F5F7`, secondary `rgba(255,255,255,0.5–0.55)`, tertiary `rgba(255,255,255,0.35)`.
- Accent triad used throughout for icons/tags/status: indigo `#8B9CFF`/`#5B6EF5`, teal `#2DD4BF`,
  magenta `#E667C9`, plus green `#4ADE80` for a 4th category slot.

### Layout (top to bottom)
1. Status bar + top bar (hamburger, search icon, notification bell w/ badge, avatar).
2. Hero: "Good morning, Mohana! 👋" + subtitle + encryption badge (`AES-256 · Zero-Knowledge · DPDP 2023`)
   + "View Privacy Center →" glass button.
3. **Quick actions** — 5-icon row: Upload, Consent, Share, Delete, Report (38px rounded-square icons,
   each on a tinted glass background matching its accent color).
4. **At a glance** — 3 stacked frosted "large cards": Documents (stat pair: 6 total / 3 new),
   Consent Requests (avatar row: Priya Sharma · KYC Verification Request), Data Deletion
   (tag chips: 1 Overdue / 2 In Progress).
5. **Services** — 2-up row: DigiLocker (4 docs linked), Certificates (7 verified).
6. **Trends** — 2-up chart row: mini bar chart (Score, 30d, 88% ↑12%) and donut chart
   (Categories: 128 total — ID 24, Financial 18, Legal 14, Health 8, Other 64).
7. **Compliance** — 4 circular progress rings: Access Rights 94, Data Protection 92,
   Consent 85, Retention 71.
8. **Recent activity** — 4-row feed, each with colored dot + icon + title/sub + time + status chip
   (New / Pending / Overdue / Review) + chevron.
9. Sticky bottom nav: Home (active), Inbox (badge "5"), center FAB "+" (gradient indigo→teal,
   elevated -28px with drop shadow), Vault, More.

### Reusable interaction details
- Large cards: `hover` → background lightens, border brightens, `translateY(-2px)`.
- Quick-action icons scale 1.08 on hover.
- FAB scales 1.08 on hover with a stronger glow shadow.
- Section headers are a consistent `<h3>` + trailing link pattern (`Edit` / `View all →` / `Details →`).

## 2. Theme variations (v6–v9)

Same component structure as v10, but a different header treatment and a **light** content
area below the header (not full dark). These represent alternate brand-color explorations,
not additional layouts.

| File | Header | Content surface | Notes |
|---|---|---|---|
| [surety_homescreen_venruk_v6_teal.html](homescreen/surety_homescreen_venruk_v6_teal.html) | Teal→emerald gradient | Light (`#10141A` page bg, white cards) | |
| [surety_homescreen_venruk_v7_gold.html](homescreen/surety_homescreen_venruk_v7_gold.html) | Charcoal→gold gradient | Light | |
| [surety_homescreen_venruk_v8_magenta.html](homescreen/surety_homescreen_venruk_v8_magenta.html) | Midnight→magenta duotone | Light | |
| [surety_homescreen_venruk_v9_dark.html](homescreen/surety_homescreen_venruk_v9_dark.html) | Pure vault dark (`#05060A`) | Dark, IBM Plex Mono accents, scan-line animation | Closest sibling to v10 but no aurora blobs |

v6/v7/v8 share identical CSS structure (613 lines each, verified) — only the gradient/accent
tokens differ, confirming they're palette swaps of one template rather than distinct designs.

## 3. Earlier / superseded explorations

These predate the Venruk v10 direction and should **not** be used as implementation
references unless the user says otherwise — kept for history only:

- `surety_homescreen_dark.html` through `_v5.html`, `surety_homescreen_mockup.html`,
  `surety_hero_options.html`, `surety_inbox_blue.html` (top-level `docs/design/`)
- `homescreen/surety_homescreen_blue.html`, `surety_homescreen_venruk.html` (v1), `_v2.html`,
  `_v3.html`, `_v5.html`, `surety_homescreen_glass_premium.html` (1430 lines — a much heavier
  glassmorphism variant, not part of the v6–v10 numbered series)

## 4. Reference screenshots (`images/`)

These are full-color product-illustration mockups (not phone-frame HTML), useful for
**information architecture** on screens the HTML set doesn't cover, and for the
"illustrated shield" hero motif:

| File | Screen | Key IA takeaways |
|---|---|---|
| `homescreen1.png` | Home (dark teal variant) | Same structure as v10 but with a 3D illustrated shield-and-checkmark hero graphic instead of aurora blobs; "Quick actions" moved to the bottom of the page instead of the top |
| `Homescreen2.png` | Home (blue variant) | Same layout, blue gradient header, illustrated shield hero |
| `ligh_homescreen1.png` | Home (light theme) | Light background, green brand accent, same section order, quick actions at bottom |
| `Inbox.png` | Inbox | Header stat strip (All/Documents/Consents/Deletion Requests/Shares as tappable filter tiles) → filter chip row → unified activity list → promo banner ("Keep your data safe and compliant" + Secure Upload CTA) |
| `sidebar_tyoe_navigation.png` | Nav drawer (hamburger menu) | Grouped nav: **Overview** (Home, My Day, Dashboard) · **Manage** (Documents, Consents, Sharing, Requests, Reminders, Deletions — each with a count badge) · **Analytics** (Privacy Score, Reports, Data Map "New") · **Account** (Profile & Settings, Security, Help & Support) · footer "Upgrade to Surety Pro" banner. Drawer overlays the home screen (visible bleeding through on the right). |
| `More_Button.png` | More / Settings tab | Profile card (name, org, verified badge, Edit Profile) → Quick Shortcuts (Privacy Score, Compliance, Activity Log, Security, Support) → grouped settings lists: Account & Organization, Preferences (incl. Language, Appearance/theme picker), Support & Legal, with version footer |
| `search_document.png` | Document search | Search bar w/ mic icon → quick-search chips (Aadhaar, PAN, Consent Forms, Tax Documents, Bank…) → recent searches (dismissible) → filter bar (Document Type/Category/Date/Source) → result list with type tags |
| `security.png` | Security tab | Overview/Permissions/Activity subtabs → Privacy Health hero → 3 action buttons (Scan Now, Check Permissions, Connected Apps) → Privacy Alert card → Privacy Checklist (progress list) → Connected Devices / Connected Accounts / Recent Security Events (3-column) → tip banner |
| `vault.png` | Vault tab | Purple hero banner (Total Protected Items + Upload Document CTA) → 4 stat tiles (Documents/Consents/Folders/Storage) → Categories chip row → Recent Documents list (Verified/Encrypted status chips) → Security Overview ring + 3-row status list |

`surety_home_option_a_concept.svg` — static concept art for the home screen, superseded by
the HTML mockups above (the corresponding `.dart` preview file was already deleted per
`git status`).

## 5. Consolidated design tokens (v10 aurora + dark siblings)

| Token | Value | Usage |
|---|---|---|
| Indigo | `#5B6EF5` / light `#8B9CFF` | primary accent, links, FAB gradient start |
| Teal | `#2DD4BF` | secondary accent, positive trend, FAB gradient end |
| Magenta | `#E667C9` | tertiary accent, badges, overdue/alert states |
| Green | `#4ADE80` | 4th chart category only |
| Base bg | `#0A0A0F` (screen) / `#050507` (page) | dark theme background |
| Glass fill | `rgba(255,255,255,0.04–0.10)` | card backgrounds |
| Glass border | `rgba(255,255,255,0.07–0.18)` | card borders |
| Text primary | `#F5F5F7` | headings, values |
| Text secondary | `rgba(255,255,255,0.5)` | subtitles, labels |
| Text tertiary | `rgba(255,255,255,0.35)` | timestamps, inactive nav |
| Font | Inter 400/500/600/700/800 | all UI text |

Status chip colors reuse the accent triad: New/Info → indigo, Pending/Verified/Active → teal
or green, Overdue/Alert → magenta or orange (orange appears only in the light-theme
`images/` mockups, not in the v10 dark HTML — reconcile if orange status color is wanted).

## 6. Open gaps to reconcile before implementation

- The 11 themes currently registered in
  [surety_app/lib/core/theme/theme_registry.dart](../../surety_app/lib/core/theme/theme_registry.dart)
  (`executivePaper`, `cyberMidnight`, `highContrast`, `terracottaExecutive`,
  `forestProfessional`, `oceanBlue`, `royalPurple`, `light`, `dark`, `wiseGreen`, `obsidian`)
  do **not** map 1:1 by name to the mockup variants (aurora/teal/gold/magenta/v9-dark). Decide
  whether v10 aurora becomes a new theme, replaces `dark`/`obsidian`, or stays mockup-only.
  See [[project_sprint_execution_status]] for where Phase 1 stands.
- `images/` screenshots put Quick Actions at the *bottom* of Home; v10 HTML puts them at the
  *top*. Pick one order for production.
- Orange/amber status color appears in `images/` (Due today, Overdue on light themes) but not
  in the v10 aurora dark palette — decide if a 4th/5th status color is added.
- Bottom nav Inbox badge count is inconsistent across mockups (5 vs 6 vs 7) — placeholder data,
  not a spec.

## 7. Suggested next steps

1. Confirm v10 aurora is still the intended production direction (vs. v9 dark or a
   light-theme variant per `ligh_homescreen1.png`).
2. Resolve the open gaps in §6.
3. Build/extend Flutter design tokens for the aurora palette + glass-card component.
4. Implement Home screen matching v10 layout; then Inbox, Vault, Security, More, Search using
   the IA from the `images/` screenshots (§4) since no HTML mockup covers those screens yet.
