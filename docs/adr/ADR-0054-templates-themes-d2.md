# ADR-0054: Templates + Themes to D2 Maturity

- **Status:** Accepted
- **Date:** 2026-07-14
- **Sprint:** S5.3
- **Deciders:** Platform team

## Context

The platform has 11 canonical template descriptors (seeded in S1.4) that define
the persona-based experience for each workspace type. Until now, templates were
simple metadata rows. For D2 maturity, every template must carry a full contract
covering roles, permissions, terminology, navigation, widgets, workflows,
reports, onboarding, theme binding, and known limitations.

Similarly, themes existed as design tokens (5 themes in the design-tokens
package). D2 requires a maturity registry, accessibility scoring, and
co-branding with contrast validation.

## Decision

### Templates

1. Introduce `packages/platform/templates/index.ts` as the single source of
   truth for template contracts. It exports TEMPLATE_IDS (11), maturities (5),
   selectability modes (3), role/widget/nav/terminology packs per template,
   seed pack statuses (4), and 14 RPC endpoint definitions.

2. DB tables: `template_contracts`, `seed_packs`, `terminology_entries` with
   workspace-scoped RLS. Templates link to `template_descriptors` by
   `template_id`.

3. Selectability gates: `selectable` (user picks freely), `contact` (requires
   sales contact for enterprise/government), `not_selectable` (coming-soon
   family template).

### Themes

4. Extend THEME_IDS from 5 to 9: add terracotta (beta), forest, ocean,
   royal_purple (all preview).

5. `theme_maturity_registry` table stores a11y scores, contrast AA/AAA pass
   status per theme. Seeded with baseline scores.

6. `cobrand_configs` table with WCAG AA contrast enforcement preference.
   Modes: none, logo_only, logo_and_colors, full_custom.

### Events

7. 14 new domain/audit events covering template lifecycle (contract validation,
   seed application, terminology loading, widget/nav/role pack application,
   maturity upgrades, limitation acknowledgment) and theme lifecycle (cobrand
   apply/reject, maturity change, preview enable, a11y validation).

## Consequences

- Templates are now contractually complete — downstream consumers (Flutter app,
  API) can rely on the TypeScript contract for code generation.
- Theme maturity gating prevents shipping inaccessible themes to production.
- Co-brand contrast enforcement ensures WCAG AA compliance by default.
- The `family` template remains not-selectable until S6+.
- 4 new preferences give workspace admins control over auto-apply, limitations
  visibility, co-branding, and contrast enforcement.
