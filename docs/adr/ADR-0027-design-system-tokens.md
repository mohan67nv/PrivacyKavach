# ADR-0027: Design System Token Pipeline & Accessibility

**Status:** Accepted  
**Sprint:** S1.5  
**Date:** 2026-07-12

## Context

The frozen plan (§11.2 S1.5) requires a design token pipeline that generates Flutter/CSS theme values from a single source of truth. Three READY themes must pass WCAG AA contrast, and the High Contrast theme must meet AAA. Dynamic type, reduced motion, 44×44 touch targets, screen-reader semantics, and keyboard/focus must pass component tests.

## Decision

1. **Single source of truth:** `packages/platform/design-tokens/index.ts` defines all token values (themes, spacing, type scale, radius, motion, touch target, contrast utilities). The TypeScript contract is the canonical definition; the Flutter layer (`design_tokens.dart`) mirrors it exactly.

2. **Token pipeline:** `theme_generator.dart` converts a `DesignTheme` definition into a Flutter `ThemeData`. No hardcoded colors exist in the generated ThemeData — every value traces back to a token constant.

3. **Five themes:** Light (Mint-Gray), Dark (Graphite), Wise Green, High Contrast (AAA), Obsidian (preview). The first four are READY; Obsidian is not shipped.

4. **Contrast verification:** The contract package exports `contrastRatio`, `meetsAA`, `meetsAAA` functions. Deno tests verify: light/dark/wise_green text-on-bg ≥ 4.5:1 (AA), high_contrast text-on-bg and secondary-on-surface ≥ 7.0:1 (AAA).

5. **Accessibility utilities:** `a11y.dart` provides:
   - Dynamic type scaling (clamped 0.85×–2.0×)
   - Reduced motion (zero-duration override)
   - `MinTouchTarget` widget enforcing 44×44px
   - Focus ring decoration + `FocusableWrapper` widget
   - `SemanticHeader`, `SemanticAction`, `KeyboardNavigable` widgets

6. **Preference cascade integration:** The DB stores theme/a11y preference keys in `preference_definitions`. Theme can be locked at org level. The §A4 cascade resolves the effective value at runtime.

7. **DB-side:** `design_themes` table mirrors the contract for server-side validation. Three new event types for the lockstep.

## Consequences

- Any color change requires updating the TypeScript contract first, then mirroring to `design_tokens.dart`. Breaking this sync is caught by the parallel deno + Flutter test suites.
- The `preference_definitions` table is created by S1.5 and will be used by subsequent sprints for additional preference keys.
- Obsidian theme cannot be selected in production until its maturity is upgraded from `preview` to `ready`.
