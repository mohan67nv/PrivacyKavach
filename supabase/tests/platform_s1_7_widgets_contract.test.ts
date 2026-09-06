/**
 * S1.7 Widget Engine — Deno Contract Test Suite
 * Verifies the TypeScript widget contract (packages/platform/widgets/index.ts)
 */

import { assertEquals, assertExists, assert } from "https://deno.land/std@0.208.0/assert/mod.ts";
import {
  WIDGET_CATALOG,
  WIDGET_SIZES,
  WIDGET_STATES,
  WIDGET_STATE_TRANSITIONS,
  SIZE_SPECS,
  DEFAULT_LAYOUT,
  WIDGET_RPC,
  WIDGET_KEYBOARD_ACTIONS,
  CATALOG_COUNT,
  CATEGORY_COUNT,
  READY_COUNT,
  BETA_COUNT,
  resolveVisibleWidgets,
  resolveLayoutWidgets,
  validateLayout,
  recoverLayout,
  exportLayout,
  importLayout,
  type WidgetManifest,
  type DashboardLayout,
} from "../../packages/platform/widgets/index.ts";

Deno.test("WIDGET_CATALOG has 15 first-party widgets", () => {
  assertEquals(WIDGET_CATALOG.length, 15);
  assertEquals(CATALOG_COUNT, 15);
});

Deno.test("6 widget categories covered", () => {
  assertEquals(CATEGORY_COUNT, 6);
  const categories = new Set(WIDGET_CATALOG.map((w) => w.category));
  assertEquals(categories.size, 6);
  assert(categories.has("overview"));
  assert(categories.has("privacy"));
  assert(categories.has("compliance"));
  assert(categories.has("vault"));
  assert(categories.has("activity"));
  assert(categories.has("intelligence"));
});

Deno.test("maturity distribution: 12 ready, 3 beta", () => {
  assertEquals(READY_COUNT, 12);
  assertEquals(BETA_COUNT, 3);
});

Deno.test("all widgets have unique IDs", () => {
  const ids = WIDGET_CATALOG.map((w) => w.id);
  assertEquals(ids.length, new Set(ids).size);
});

Deno.test("all widgets have valid sizes from WIDGET_SIZES", () => {
  for (const widget of WIDGET_CATALOG) {
    assert(widget.sizes.length > 0, `${widget.id} has no sizes`);
    for (const size of widget.sizes) {
      assert(WIDGET_SIZES.includes(size), `${widget.id} has invalid size: ${size}`);
    }
    assert(
      widget.sizes.includes(widget.defaultSize),
      `${widget.id} defaultSize ${widget.defaultSize} not in sizes`,
    );
  }
});

Deno.test("all widgets declare supportsTheme and supportsA11y", () => {
  for (const widget of WIDGET_CATALOG) {
    assertEquals(widget.supportsTheme, true, `${widget.id} must support theme`);
    assertEquals(widget.supportsA11y, true, `${widget.id} must support a11y`);
  }
});

Deno.test("widget state machine has valid transitions", () => {
  assertEquals(WIDGET_STATES.length, 6);
  for (const state of WIDGET_STATES) {
    assertExists(WIDGET_STATE_TRANSITIONS[state]);
    for (const target of WIDGET_STATE_TRANSITIONS[state]) {
      assert(WIDGET_STATES.includes(target), `Invalid transition target: ${target}`);
    }
  }
});

Deno.test("SIZE_SPECS covers all sizes with valid dimensions", () => {
  for (const size of WIDGET_SIZES) {
    const spec = SIZE_SPECS[size];
    assertExists(spec);
    assert(spec.minCols > 0);
    assert(spec.maxCols >= spec.minCols);
    assert(spec.minRows > 0);
    assert(spec.maxRows >= spec.minRows);
  }
});

Deno.test("resolveVisibleWidgets filters by capability", () => {
  const allCaps = new Set(WIDGET_CATALOG.flatMap((w) => w.requiredCapabilities));
  const full = resolveVisibleWidgets(allCaps, true);
  const limited = resolveVisibleWidgets(new Set<string>(), false);

  assert(full.length > limited.length);
  assert(limited.every((w) => w.requiredCapabilities.length === 0));
});

Deno.test("resolveVisibleWidgets hides beta when showBeta=false", () => {
  const allCaps = new Set(WIDGET_CATALOG.flatMap((w) => w.requiredCapabilities));
  const withBeta = resolveVisibleWidgets(allCaps, true);
  const noBeta = resolveVisibleWidgets(allCaps, false);

  assert(withBeta.length > noBeta.length);
  assert(noBeta.every((w) => w.maturity === "ready"));
});

Deno.test("DEFAULT_LAYOUT is valid", () => {
  const errors = validateLayout(DEFAULT_LAYOUT, WIDGET_CATALOG);
  assertEquals(errors.length, 0);
});

Deno.test("DEFAULT_LAYOUT has 4 sections", () => {
  assertEquals(DEFAULT_LAYOUT.sections.length, 4);
  assertEquals(DEFAULT_LAYOUT.columns, 4);
});

Deno.test("validateLayout catches unknown widget", () => {
  const badLayout: DashboardLayout = {
    version: 1,
    columns: 4,
    sections: [{
      id: "test",
      label: "Test",
      order: 0,
      collapsed: false,
      widgets: [{ widgetId: "nonexistent_widget", col: 0, row: 0, width: 1, height: 1, pinned: false, hidden: false }],
    }],
  };
  const errors = validateLayout(badLayout, WIDGET_CATALOG);
  assert(errors.length > 0);
  assert(errors[0].message.includes("Unknown widget"));
});

Deno.test("validateLayout catches overflow", () => {
  const badLayout: DashboardLayout = {
    version: 1,
    columns: 4,
    sections: [{
      id: "test",
      label: "Test",
      order: 0,
      collapsed: false,
      widgets: [{ widgetId: "privacy_score", col: 4, row: 0, width: 1, height: 1, pinned: false, hidden: false }],
    }],
  };
  const errors = validateLayout(badLayout, WIDGET_CATALOG);
  assert(errors.length > 0);
  assert(errors[0].message.includes("overflows"));
});

Deno.test("recoverLayout removes unknown widgets and fixes sizes", () => {
  const brokenLayout: DashboardLayout = {
    version: 1,
    columns: 4,
    sections: [{
      id: "test",
      label: "Test",
      order: 0,
      collapsed: false,
      widgets: [
        { widgetId: "deleted_widget", col: 0, row: 0, width: 1, height: 1, pinned: false, hidden: false },
        { widgetId: "privacy_score", col: 0, row: 0, width: 4, height: 4, pinned: false, hidden: false },
      ],
    }],
  };
  const recovered = recoverLayout(brokenLayout, WIDGET_CATALOG);
  assertEquals(recovered.sections[0].widgets.length, 1);
  assertEquals(recovered.sections[0].widgets[0].widgetId, "privacy_score");
  assertEquals(recovered.sections[0].widgets[0].width, 1);
});

Deno.test("exportLayout / importLayout roundtrip", () => {
  const exported = exportLayout(DEFAULT_LAYOUT, "2026-07-12T00:00:00Z");
  assertEquals(exported.format, "surety_layout_v1");
  const imported = importLayout(exported);
  assertExists(imported);
  assertEquals(imported.sections.length, DEFAULT_LAYOUT.sections.length);
});

Deno.test("importLayout rejects invalid data", () => {
  assertEquals(importLayout(null), null);
  assertEquals(importLayout({}), null);
  assertEquals(importLayout({ format: "wrong" }), null);
});

Deno.test("WIDGET_RPC lists 6 endpoints", () => {
  assertEquals(Object.keys(WIDGET_RPC).length, 6);
});

Deno.test("WIDGET_KEYBOARD_ACTIONS covers 9 actions", () => {
  assertEquals(Object.keys(WIDGET_KEYBOARD_ACTIONS).length, 9);
});

Deno.test("resolveLayoutWidgets hides widgets user cannot see", () => {
  const noCaps = new Set<string>();
  const resolved = resolveLayoutWidgets(DEFAULT_LAYOUT, noCaps, false);
  const hiddenWidgets = resolved.sections.flatMap((s) =>
    s.widgets.filter((w) => w.hidden)
  );
  assert(hiddenWidgets.length > 0);
});
