# ADR-0033: Localization — the catalog, the cascade, and the discipline

**Status:** Accepted — core implemented in Sprint S0.7 (engine completes before GA)
**Decided:** 2026-07-12
**Engine:** C3 Localization / i18n · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §C3
**Depends on:** §A4 (preference cascade)

## Context

The frozen architecture is explicit (§C3): the **engine** is P2, but **the discipline is P1** — *"no hard-coded user-facing strings ever"*. The asymmetry is the whole point. Externalising a string today costs a key instead of a literal. Retrofitting i18n across a shipped product costs a quarter and never fully finishes, because the strings you miss are the ones in error paths nobody reads until they matter.

India is the launch market: Hindi, Tamil, Telugu, Kannada, Marathi and Bengali are not a roadmap item, they are table stakes.

## Decision

**Ship the catalog and the cascade in Phase 0, so the discipline is enforceable from the first feature sprint.**

**1. i18n is not a UI layer.** Notifications (B5), reports (C2) and AI responses (B6) resolve through the **same** catalog. Otherwise you ship an app in Hindi that generates a PDF in English — which is exactly what happens when i18n lives in the frontend.

**2. Locale resolves through the §A4 cascade,** most-specific-wins: `user → workspace → organization → platform`. **A locked layer above the user beats the user.** That is what a lock is *for*: an organization that must operate in one language can enforce it, and the user's personal preference does not silently override compliance.

**3. A missing translation degrades; it never blanks and never throws.** `platform.t()` walks the fallback chain (`hi → en`) and, if nothing matches, **returns the key itself**. A broken translation must not break the product — but it must be *visible*. A blank label is a bug you ship; `report.privacy_summary.title` on screen is a bug you fix.

**4. RTL is in the model from day one** (Arabic, seeded but disabled). Not because we launch Arabic, but because layout tokens that have never seen `direction: rtl` are layout tokens that will need rewriting when they do.

## Consequences

**Positive.** From S1.1 onward, "no hard-coded string" is a rule the codebase can enforce rather than a plea in code review. New language = new catalog rows.

**Negative / accepted.** The DB-side catalog is right for server-rendered surfaces (notifications, reports, AI); client bundles will still ship their own compiled catalogs for offline and latency. Both derive from the same keys, and keeping them in step is a build step, not a hope. Pluralisation and gender are not modelled in v1 (`{{count}} consents` reads acceptably across the launch languages); the key format has room for it when a language forces the issue.

## Verification

`supabase/tests/platform_s0_7_jobs_i18n_reports.sql` — catalog + fallback chain (`hi` lacks a subtitle → falls back to `en`); `{{var}}` interpolation; a missing key renders as the key and does not throw; the cascade (`user > workspace > org > platform`); **a locked layer overrides the user's own preference**.
