# ADR-0029: Widget Engine & Dashboard Customization

**Status:** Accepted  
**Sprint:** S1.7  
**Date:** 2026-07-12

## Context

The frozen plan (§11.2 S1.7) requires a formal widget manifest covering permissions/API/realtime/cache/refresh/theme/a11y/states, user layout customization (move/resize/hide/pin/favorite, sections, import/export/restore), keyboard alternatives, invalid-layout recovery, and a canonical first-party catalog. PFA §B3 defines the Widget Engine.

## Decision

1. **Formal Widget Manifest:** Each widget declares `{id, version, requiredCapabilities, dataSources[], refreshPolicy, realtimeChannels[], sizes[S/M/L], states, supportsTheme, supportsA11y}`. The host enforces these contracts — a widget cannot request capabilities it didn't declare.

2. **Lifecycle State Machine:** `hidden(no capability) → loading → ready → refreshing → error→retry → stale(offline)`. Transitions are explicit and enforced. A widget in `error` shows its own error state and never crashes siblings.

3. **Error Isolation:** Each widget renders inside a `WidgetHost` error boundary. A crash transitions that widget to `error` state; others remain in `ready`/`refreshing`. No single widget can white-screen Mission Control.

4. **Batched Hydration:** All visible widgets' declared `dataSources` are collected and fetched in a single `POST /dashboard/hydrate` call. N widgets = 1 network request, not N.

5. **First-Party Catalog:** 15 canonical widgets across 6 categories (overview/privacy/compliance/vault/activity/intelligence). 12 READY + 3 BETA. The catalog is data — adding a widget requires only a manifest entry plus a renderer, no framework changes.

6. **Layout Persistence:** Layout is a JSON preference (`dashboard_layout` key) stored via §A4. Operations: move, resize, hide, show, pin, unpin, add/remove/reorder sections, import, export, restore default. Pinned widgets cannot be moved by reflow.

7. **Layout Recovery:** If a saved layout references unknown widgets (removed in an update) or has invalid sizes, `recoverLayout` strips unknowns and resets sizes to defaults. The dashboard never fails to render.

8. **Keyboard Alternatives:** Arrow keys move focus between widgets; `r` resizes, `p` pins, `h` hides, Enter refreshes, Space opens details. All widget interactions have keyboard equivalents.

9. **Capability + Maturity Filtering:** Widget visibility is the same §A1 check used everywhere. Beta widgets require explicit opt-in (`widget_show_beta` preference, lockable by org admin). Preview widgets are never shown.

10. **DB Impact:** `widget_registry` (15 rows), `widget_favorites`, 3 preference keys (dashboard_layout, widget_favorites, widget_show_beta), 6 events on analytics/audit lanes.

## Consequences

- Adding a new first-party widget requires: a registry row + a manifest entry + a renderer. No framework changes.
- Third-party widgets (Marketplace, §D) will use the same manifest contract with sandboxing on top.
- Layout import/export enables workspace template duplication.
- `widget_show_beta` lockable preference means org admins can prevent beta widget exposure.
