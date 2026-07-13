/**
 * S1.8 Settings, Labs, Profile + Trust Center — Deno Contract Test Suite
 */

import { assertEquals, assert, assertExists } from "https://deno.land/std@0.208.0/assert/mod.ts";
import {
  SETTINGS_REGISTRY,
  SETTINGS_SECTIONS,
  SETTINGS_SECTION_COUNT,
  PROFILE_REGISTRY,
  PROFILE_SECTIONS,
  PROFILE_SECTION_COUNT,
  LABS_FEATURES,
  LABS_FEATURE_COUNT,
  TRUST_CENTER_SECTIONS,
  TRUST_CENTER_SECTION_COUNT,
  DEFAULT_TRUST_CENTER,
  SETTINGS_RPC,
} from "../../packages/platform/settings/index.ts";

Deno.test("SETTINGS_SECTIONS has 11 sections", () => {
  assertEquals(SETTINGS_SECTIONS.length, 11);
  assertEquals(SETTINGS_SECTION_COUNT, 11);
});

Deno.test("SETTINGS_REGISTRY matches SETTINGS_SECTIONS", () => {
  assertEquals(SETTINGS_REGISTRY.length, SETTINGS_SECTIONS.length);
  const regIds = SETTINGS_REGISTRY.map((s) => s.id);
  for (const section of SETTINGS_SECTIONS) {
    assert(regIds.includes(section), `Missing registry entry for ${section}`);
  }
});

Deno.test("all settings sections have unique IDs and sequential order", () => {
  const ids = SETTINGS_REGISTRY.map((s) => s.id);
  assertEquals(ids.length, new Set(ids).size);
  for (let i = 0; i < SETTINGS_REGISTRY.length; i++) {
    assertEquals(SETTINGS_REGISTRY[i].order, i);
  }
});

Deno.test("PROFILE_SECTIONS has 6 sections", () => {
  assertEquals(PROFILE_SECTIONS.length, 6);
  assertEquals(PROFILE_SECTION_COUNT, 6);
});

Deno.test("PROFILE_REGISTRY matches PROFILE_SECTIONS", () => {
  assertEquals(PROFILE_REGISTRY.length, PROFILE_SECTIONS.length);
  const regIds = PROFILE_REGISTRY.map((s) => s.id);
  for (const section of PROFILE_SECTIONS) {
    assert(regIds.includes(section), `Missing registry entry for ${section}`);
  }
});

Deno.test("account_deletion is destructive and requires reauth", () => {
  const deletion = PROFILE_REGISTRY.find((s) => s.id === "account_deletion");
  assertExists(deletion);
  assertEquals(deletion.destructive, true);
  assertEquals(deletion.requiresReauth, true);
});

Deno.test("api_keys and data_export require reauth", () => {
  const apiKeys = PROFILE_REGISTRY.find((s) => s.id === "api_keys");
  const dataExport = PROFILE_REGISTRY.find((s) => s.id === "data_export");
  assertExists(apiKeys);
  assertExists(dataExport);
  assertEquals(apiKeys.requiresReauth, true);
  assertEquals(dataExport.requiresReauth, true);
});

Deno.test("LABS_FEATURES has 5 features", () => {
  assertEquals(LABS_FEATURES.length, 5);
  assertEquals(LABS_FEATURE_COUNT, 5);
});

Deno.test("all labs features have unique IDs", () => {
  const ids = LABS_FEATURES.map((f) => f.id);
  assertEquals(ids.length, new Set(ids).size);
});

Deno.test("no labs features are enabled by default", () => {
  assert(LABS_FEATURES.every((f) => f.enabledByDefault === false));
});

Deno.test("TRUST_CENTER_SECTIONS has 6 sections", () => {
  assertEquals(TRUST_CENTER_SECTIONS.length, 6);
  assertEquals(TRUST_CENTER_SECTION_COUNT, 6);
});

Deno.test("DEFAULT_TRUST_CENTER has processing locations in India", () => {
  assert(DEFAULT_TRUST_CENTER.processingLocations.length >= 2);
  assert(DEFAULT_TRUST_CENTER.processingLocations.some((l) => l.region.includes("India")));
});

Deno.test("DEFAULT_TRUST_CENTER encryption covers all layers", () => {
  assertExists(DEFAULT_TRUST_CENTER.encryption.atRest);
  assertExists(DEFAULT_TRUST_CENTER.encryption.inTransit);
  assertExists(DEFAULT_TRUST_CENTER.encryption.e2ee);
  assertExists(DEFAULT_TRUST_CENTER.encryption.keyManagement);
});

Deno.test("DEFAULT_TRUST_CENTER has retention policies", () => {
  assert(DEFAULT_TRUST_CENTER.retentionPolicies.length >= 4);
  for (const policy of DEFAULT_TRUST_CENTER.retentionPolicies) {
    assertExists(policy.dataType);
    assertExists(policy.period);
    assertExists(policy.basis);
    assertExists(policy.deletionMethod);
  }
});

Deno.test("DEFAULT_TRUST_CENTER uptime target is 99.9%", () => {
  assertEquals(DEFAULT_TRUST_CENTER.uptime.target, 99.9);
});

Deno.test("DEFAULT_TRUST_CENTER processors listed", () => {
  assert(DEFAULT_TRUST_CENTER.processors.length >= 3);
});

Deno.test("SETTINGS_RPC lists 13 endpoints", () => {
  assertEquals(Object.keys(SETTINGS_RPC).length, 13);
});

Deno.test("destructive profile actions are at end of order", () => {
  const destructive = PROFILE_REGISTRY.filter((s) => s.destructive);
  const nonDestructive = PROFILE_REGISTRY.filter((s) => !s.destructive);
  const maxNonDestructiveOrder = Math.max(...nonDestructive.map((s) => s.order));
  const minDestructiveOrder = Math.min(...destructive.map((s) => s.order));
  assert(minDestructiveOrder > maxNonDestructiveOrder);
});

Deno.test("preview features only accessible via labs opt-in", () => {
  const previewLabs = LABS_FEATURES.filter((f) => f.maturity === "preview");
  assert(previewLabs.length > 0);
  assert(previewLabs.every((f) => f.enabledByDefault === false));
});
