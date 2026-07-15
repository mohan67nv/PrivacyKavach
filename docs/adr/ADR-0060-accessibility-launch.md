# ADR-0060 — Accessibility + Launch (GA)

| Field | Value |
|-------|-------|
| Status | Accepted |
| Sprint | S6.5 |
| Deciders | Platform team |
| Date | 2026-07-15 |

## Context

The platform must pass an independent WCAG 2.2 AA audit across all clients before declaring General Availability. High Contrast tokens must meet AAA (7:1) targets. Screen-reader, keyboard, zoom, reduced-motion, and real-device test matrices must all pass. Release waves (canary, beta, staged rollout) with automatic rollback provide safe GA deployment.

## Decision

- **A11y Audits** (`a11y_audits`) track 7 audit types (automated, manual, screen_reader, keyboard, zoom, reduced_motion, real_device) across 4 platform clients (mobile_ios, mobile_android, web_dashboard, web_pwa) against WCAG levels (a, aa, aaa).
- **Contrast Results** (`contrast_results`) validate foreground/background pairs against AA (4.5:1) and AAA (7.0:1) targets.
- **Assistive Tech Matrix** (`assistive_tech_results`) records pass/fail for 5 assistive technologies (VoiceOver, TalkBack, NVDA, JAWS, Switch Control) per client.
- **Release Waves** (`release_waves`) manage deployment through canary/beta/staged_rollout/general_availability stages at configurable rollout percentages (10/25/50/75/100%).
- **Launch Checklists** (`launch_checklists`) aggregate GA readiness into a sign-off gate.
- 14 events across `accessibility.*` and `launch.*` namespaces track the full lifecycle.
- Auto-rollback triggers when error count exceeds the configurable threshold.

## Consequences

- No GA declaration without independent audit evidence in the database.
- Rollback is always one step away — the `rollback` stage is a first-class release state.
- AAA contrast target ensures the High Contrast theme exceeds AA requirements.
- The assistive tech matrix ensures coverage across both mobile and desktop screen readers.
- M6 milestone: all gates green, signed checklist, GA reached.
