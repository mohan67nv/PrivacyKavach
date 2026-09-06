import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  COMMAND_REGISTRY,
  CONTEXTUAL_FABS,
  fabForRoute,
  NAV_GROUPS,
  NAV_GROUP_LABELS,
  NAV_MANIFEST,
  NAVIGATION_RPC,
  resolveBottomNav,
  resolveCommands,
  resolveDrawer,
  resolveNav,
  searchCommands,
} from "../../packages/platform/navigation/index.ts";
import type { CapabilityId } from "../../packages/platform/governance/capabilities.ts";

const ALL_CAPS = new Set<CapabilityId>([
  "mission-control", "vault", "scanner", "discovery", "privacy-center",
  "security-center", "consent-center", "compliance-center", "reports", "copilot",
  "organizations-workspaces-rbac", "integrations", "policies", "audit", "evidence",
  "notifications-inbox-messaging", "search", "settings-labs-profile", "widget-gallery",
]);

const SOLO_CAPS = new Set<CapabilityId>([
  "mission-control", "vault", "scanner", "discovery", "privacy-center",
  "consent-center", "compliance-center", "reports", "settings-labs-profile",
]);

Deno.test("4 nav groups in canonical order: core/intelligence/governance/platform", () => {
  assertEquals(NAV_GROUPS.length, 4);
  assertEquals(NAV_GROUPS[0], "core");
  assertEquals(NAV_GROUPS[1], "intelligence");
  assertEquals(NAV_GROUPS[2], "governance");
  assertEquals(NAV_GROUPS[3], "platform");
});

Deno.test("nav manifest has items in all 4 groups", () => {
  const groups = new Set(NAV_MANIFEST.map((i) => i.group));
  assertEquals(groups.size, 4);
  for (const g of NAV_GROUPS) {
    assert(groups.has(g), `missing group: ${g}`);
  }
});

Deno.test("every nav item has a unique id and valid route", () => {
  const ids = NAV_MANIFEST.map((i) => i.id);
  assertEquals(ids.length, new Set(ids).size, "duplicate nav item ids");
  for (const item of NAV_MANIFEST) {
    assert(item.route.startsWith("/"), `${item.id} route doesn't start with /`);
  }
});

Deno.test("5 mobile bottom nav items in correct order", () => {
  const ctx = { capabilities: ALL_CAPS, showPreview: true };
  const bottom = resolveBottomNav(ctx);
  assertEquals(bottom.length, 5);
  assertEquals(bottom[0].id, "home");
  assertEquals(bottom[1].id, "vault");
  assertEquals(bottom[2].id, "scanner");
  assertEquals(bottom[3].id, "notifications");
  assertEquals(bottom[4].id, "settings");
});

Deno.test("resolveNav filters by capability — solo has fewer items", () => {
  const full = resolveNav({ capabilities: ALL_CAPS, showPreview: true });
  const solo = resolveNav({ capabilities: SOLO_CAPS, showPreview: false });
  assert(solo.length < full.length, "solo should have fewer nav items");
  assert(!solo.find((i) => i.id === "copilot"), "solo should not have copilot");
  assert(!solo.find((i) => i.id === "team"), "solo should not have team");
});

Deno.test("resolveNav hides preview items when showPreview=false", () => {
  const withPreview = resolveNav({ capabilities: ALL_CAPS, showPreview: true });
  const noPreview = resolveNav({ capabilities: ALL_CAPS, showPreview: false });
  const previewItems = withPreview.filter((i) => i.maturity === "preview");
  assert(previewItems.length > 0, "should have preview items");
  for (const item of previewItems) {
    assert(!noPreview.find((i) => i.id === item.id), `${item.id} should be hidden`);
  }
});

Deno.test("resolveDrawer groups items correctly", () => {
  const drawer = resolveDrawer({ capabilities: ALL_CAPS, showPreview: true });
  assert(drawer.core.length >= 3);
  assert(drawer.intelligence.length >= 1);
  assert(drawer.governance.length >= 3);
  assert(drawer.platform.length >= 2);
});

Deno.test("command registry has >= 10 commands", () => {
  assert(COMMAND_REGISTRY.length >= 10);
  const ids = COMMAND_REGISTRY.map((c) => c.id);
  assertEquals(ids.length, new Set(ids).size, "duplicate command ids");
});

Deno.test("searchCommands finds commands by keyword", () => {
  const ctx = { capabilities: ALL_CAPS, showPreview: true };
  const results = searchCommands("vault", ctx);
  assert(results.length >= 1);
  assert(results.some((r) => r.id === "cmd_go_vault"));
});

Deno.test("searchCommands respects capabilities — solo can't find copilot", () => {
  const results = searchCommands("copilot", { capabilities: SOLO_CAPS, showPreview: false });
  assertEquals(results.length, 0);
});

Deno.test("contextual FABs defined for key routes", () => {
  assert(Object.keys(CONTEXTUAL_FABS).length >= 4);
  assertEquals(fabForRoute("/")?.id, "fab_scan");
  assertEquals(fabForRoute("/vault")?.id, "fab_upload");
  assertEquals(fabForRoute("/nonexistent"), null);
});

Deno.test("NAVIGATION_RPC lists 6 endpoints", () => {
  assertEquals(NAVIGATION_RPC.length, 6);
});

Deno.test("NAV_GROUP_LABELS covers all groups", () => {
  for (const g of NAV_GROUPS) {
    assert(NAV_GROUP_LABELS[g].length > 0, `missing label for ${g}`);
  }
});
