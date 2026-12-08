/**
 * S1.9 Sync Engine Foundations (§B9) — Deno Contract Test Suite
 */

import { assertEquals, assert, assertExists } from "https://deno.land/std@0.208.0/assert/mod.ts";
import {
  CONFLICT_STRATEGIES,
  CONFLICT_POLICIES,
  CONFLICT_POLICY_COUNT,
  SYNC_STATES,
  SYNC_TRANSITIONS,
  validTransitions,
  MUTATION_STATUSES,
  KEY_CACHE_STATUSES,
  SWITCH_CLEAR_TARGETS,
  SWITCH_CLEAR_COUNT,
  WORKSPACE_SWITCH_TARGET_MS,
  CONFUSED_DEPUTY_CHECKS,
  CONFUSED_DEPUTY_CHECK_COUNT,
  OFFLINE_READ_SOURCES,
  OFFLINE_READ_CONTRACTS,
  SYNC_RPC,
  SYNC_RPC_COUNT,
  M1_DEMO_STEPS,
  M1_DEMO_STEP_COUNT,
} from "../../packages/platform/sync/index.ts";

// ─── Conflict Resolution ────────────────────────────────────────────────────

Deno.test("4 conflict strategies defined", () => {
  assertEquals(CONFLICT_STRATEGIES.length, 4);
});

Deno.test("4 conflict policies, one per strategy", () => {
  assertEquals(CONFLICT_POLICIES.length, 4);
  assertEquals(CONFLICT_POLICY_COUNT, 4);
  const strategies = CONFLICT_POLICIES.map((p) => p.strategy);
  assertEquals(strategies.length, new Set(strategies).size);
});

Deno.test("all conflict policies have unique entity classes", () => {
  const classes = CONFLICT_POLICIES.map((p) => p.entityClass);
  assertEquals(classes.length, new Set(classes).size);
});

Deno.test("mutable_metadata uses lww", () => {
  const policy = CONFLICT_POLICIES.find(
    (p) => p.entityClass === "mutable_metadata",
  );
  assertExists(policy);
  assertEquals(policy.strategy, "lww");
});

Deno.test("legal_artifact uses append_only", () => {
  const policy = CONFLICT_POLICIES.find(
    (p) => p.entityClass === "legal_artifact",
  );
  assertExists(policy);
  assertEquals(policy.strategy, "append_only");
});

Deno.test("document_content uses immutable_version", () => {
  const policy = CONFLICT_POLICIES.find(
    (p) => p.entityClass === "document_content",
  );
  assertExists(policy);
  assertEquals(policy.strategy, "immutable_version");
});

Deno.test("derived_projection uses rebuildable", () => {
  const policy = CONFLICT_POLICIES.find(
    (p) => p.entityClass === "derived_projection",
  );
  assertExists(policy);
  assertEquals(policy.strategy, "rebuildable");
});

// ─── Sync State Machine ─────────────────────────────────────────────────────

Deno.test("7 sync states defined", () => {
  assertEquals(SYNC_STATES.length, 7);
});

Deno.test("online is first state, conflict_surfaced is last", () => {
  assertEquals(SYNC_STATES[0], "online");
  assertEquals(SYNC_STATES[SYNC_STATES.length - 1], "conflict_surfaced");
});

Deno.test("state machine has valid transitions", () => {
  assert(SYNC_TRANSITIONS.length >= 8);
  for (const t of SYNC_TRANSITIONS) {
    assert(
      (SYNC_STATES as readonly string[]).includes(t.from),
      `invalid from state: ${t.from}`,
    );
    assert(
      (SYNC_STATES as readonly string[]).includes(t.to),
      `invalid to state: ${t.to}`,
    );
  }
});

Deno.test("offline can transition to reconnecting", () => {
  const targets = validTransitions("offline");
  assert(targets.includes("reconnecting"));
});

Deno.test("reconciling can surface conflict or go synced", () => {
  const targets = validTransitions("reconciling");
  assert(targets.includes("synced"));
  assert(targets.includes("conflict_surfaced"));
});

Deno.test("conflict_surfaced resolves to synced", () => {
  const targets = validTransitions("conflict_surfaced");
  assert(targets.includes("synced"));
});

// ─── Write Queue ─────────────────────────────────────────────────────────────

Deno.test("5 mutation statuses", () => {
  assertEquals(MUTATION_STATUSES.length, 5);
  assert(MUTATION_STATUSES.includes("queued"));
  assert(MUTATION_STATUSES.includes("conflict"));
});

// ─── Key Cache ───────────────────────────────────────────────────────────────

Deno.test("3 key cache statuses", () => {
  assertEquals(KEY_CACHE_STATUSES.length, 3);
  assert(KEY_CACHE_STATUSES.includes("cached"));
  assert(KEY_CACHE_STATUSES.includes("wiped"));
});

// ─── Workspace Switch ────────────────────────────────────────────────────────

Deno.test("8 switch clear targets", () => {
  assertEquals(SWITCH_CLEAR_TARGETS.length, 8);
  assertEquals(SWITCH_CLEAR_COUNT, 8);
});

Deno.test("switch clear targets include all context types", () => {
  const targets = SWITCH_CLEAR_TARGETS as readonly string[];
  assert(targets.includes("realtime_subscriptions"));
  assert(targets.includes("preference_cache"));
  assert(targets.includes("capability_cache"));
  assert(targets.includes("widget_state"));
  assert(targets.includes("search_context"));
  assert(targets.includes("ai_context"));
  assert(targets.includes("key_cache"));
});

Deno.test("workspace switch target is 300ms", () => {
  assertEquals(WORKSPACE_SWITCH_TARGET_MS, 300);
});

// ─── Confused-Deputy Prevention ──────────────────────────────────────────────

Deno.test("8 confused-deputy checks", () => {
  assertEquals(CONFUSED_DEPUTY_CHECKS.length, 8);
  assertEquals(CONFUSED_DEPUTY_CHECK_COUNT, 8);
});

Deno.test("all confused-deputy checks have unique names", () => {
  const names = CONFUSED_DEPUTY_CHECKS.map((c) => c.name);
  assertEquals(names.length, new Set(names).size);
});

Deno.test("confused-deputy includes original workspace replay", () => {
  assert(
    CONFUSED_DEPUTY_CHECKS.some((c) => c.name === "original_workspace_replay"),
  );
});

Deno.test("confused-deputy includes capability revalidation", () => {
  assert(
    CONFUSED_DEPUTY_CHECKS.some((c) => c.name === "capability_revalidation"),
  );
});

// ─── Offline Read ────────────────────────────────────────────────────────────

Deno.test("5 offline read sources", () => {
  assertEquals(OFFLINE_READ_SOURCES.length, 5);
  assertEquals(OFFLINE_READ_CONTRACTS.length, 5);
});

Deno.test("vault cache requires key cache and is encrypted", () => {
  const vault = OFFLINE_READ_CONTRACTS.find(
    (c) => c.source === "local_vault_cache",
  );
  assertExists(vault);
  assertEquals(vault.encrypted, true);
  assertEquals(vault.requiresKeyCache, true);
});

Deno.test("non-vault caches are not encrypted", () => {
  const nonVault = OFFLINE_READ_CONTRACTS.filter(
    (c) => c.source !== "local_vault_cache",
  );
  assert(nonVault.every((c) => !c.encrypted));
});

// ─── RPC ─────────────────────────────────────────────────────────────────────

Deno.test("11 sync RPC endpoints", () => {
  assertEquals(Object.keys(SYNC_RPC).length, 11);
  assertEquals(SYNC_RPC_COUNT, 11);
});

Deno.test("sync RPC includes push and pull", () => {
  assertExists(SYNC_RPC.push_mutations);
  assertExists(SYNC_RPC.pull_delta);
  assert(SYNC_RPC.push_mutations.startsWith("POST"));
  assert(SYNC_RPC.pull_delta.startsWith("GET"));
});

// ─── M1 Demo Steps ──────────────────────────────────────────────────────────

Deno.test("10 M1 demo steps", () => {
  assertEquals(M1_DEMO_STEPS.length, 10);
  assertEquals(M1_DEMO_STEP_COUNT, 10);
});

Deno.test("M1 starts with sign_in_biometric and includes offline_read", () => {
  assertEquals(M1_DEMO_STEPS[0], "sign_in_biometric");
  assert(M1_DEMO_STEPS.includes("offline_read"));
  assert(M1_DEMO_STEPS.includes("original_workspace_replay"));
});
