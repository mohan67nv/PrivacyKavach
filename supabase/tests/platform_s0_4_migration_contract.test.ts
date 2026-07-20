import {
  assert,
  assertEquals,
  assertRejects,
} from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  loadFunctionPortRegistry,
  type MigrationAdapter,
  type MigrationCheckpoint,
  MigrationIntegrityError,
  type MigrationPhase,
  runMigration,
} from "../../packages/platform/migration/index.ts";
import { CONSENT_ARTIFACTS_WORKSPACE_PLAN } from "../../packages/platform/migration/plans.ts";

Deno.test("migration runner advances in dependency order and checkpoints every verified step", async () => {
  const executed: MigrationPhase[] = [];
  const saved: MigrationCheckpoint[] = [];
  const events: string[] = [];
  const adapter: MigrationAdapter = {
    loadCheckpoint: () => Promise.resolve(null),
    executePhase: (_plan, phase) => {
      executed.push(phase);
      return Promise.resolve();
    },
    verify: (_plan, phase) =>
      Promise.resolve({ passed: true, metrics: { phase } }),
    saveCheckpoint: (checkpoint) => {
      saved.push(checkpoint);
      return Promise.resolve();
    },
    emit: (type) => {
      events.push(type);
      return Promise.resolve();
    },
  };

  const result = await runMigration(CONSENT_ARTIFACTS_WORKSPACE_PLAN, adapter);
  assertEquals(executed, ["expanded", "backfilling", "dual_write", "verified"]);
  assertEquals(saved.map((checkpoint) => checkpoint.phase), executed);
  assertEquals(events, Array(4).fill("migration.step_completed"));
  assertEquals(result.phase, "verified");
});

Deno.test("migration runner halts and emits an integrity failure before checkpointing", async () => {
  const saved: MigrationCheckpoint[] = [];
  const events: string[] = [];
  const adapter: MigrationAdapter = {
    loadCheckpoint: () => Promise.resolve(null),
    executePhase: () => Promise.resolve(),
    verify: (_plan, phase) =>
      Promise.resolve(
        phase === "backfilling"
          ? {
            passed: false,
            metrics: { missing: 1 },
            failures: ["row count mismatch"],
          }
          : { passed: true, metrics: {} },
      ),
    saveCheckpoint: (checkpoint) => {
      saved.push(checkpoint);
      return Promise.resolve();
    },
    emit: (type) => {
      events.push(type);
      return Promise.resolve();
    },
  };

  await assertRejects(
    () => runMigration(CONSENT_ARTIFACTS_WORKSPACE_PLAN, adapter),
    MigrationIntegrityError,
  );
  assertEquals(saved.map((checkpoint) => checkpoint.phase), ["expanded"]);
  assertEquals(events, [
    "migration.step_completed",
    "migration.integrity_failed",
  ]);
});

Deno.test("function-port registry covers every Edge Function and extracts dependencies", async () => {
  const functionsDirectory = new URL("../functions/", import.meta.url);
  const registry = await loadFunctionPortRegistry(functionsDirectory);
  const entrypoints: string[] = [];
  for await (const entry of Deno.readDir(functionsDirectory)) {
    if (!entry.isDirectory || entry.name.startsWith("_")) continue;
    try {
      const stat = await Deno.stat(
        new URL(`${entry.name}/index.ts`, functionsDirectory),
      );
      if (stat.isFile) entrypoints.push(entry.name);
    } catch (error) {
      if (!(error instanceof Deno.errors.NotFound)) throw error;
    }
  }

  assertEquals(registry.map((entry) => entry.name), entrypoints.sort());
  assert(registry.length >= 68);
  assert(registry.some((entry) => entry.status === "pending"));
  for (
    const name of [
      "capability-manifest",
      "governance-mutate",
      "preference-resolve",
    ]
  ) {
    const entry = registry.find((candidate) => candidate.name === name);
    assertEquals(entry?.status, "workspace_native");
    assert(entry?.usesWorkspaceContext);
  }
  const consent = registry.find((entry) =>
    entry.name === "sdk-create-consent-request"
  );
  assert(consent?.tables.includes("consent_artifacts"));
});

Deno.test("S0.4 migration is additive, integrity-gated, and CI-wired", async () => {
  const root = new URL("../../", import.meta.url);
  const migration = await Deno.readTextFile(
    new URL(
      "supabase/migrations/20260821000000_platform_s0_4_tenancy_migration.sql",
      root,
    ),
  );
  for (
    const required of [
      "CREATE TABLE public.organizations",
      "CREATE TABLE public.workspaces",
      "CREATE TABLE public.memberships",
      "CREATE TABLE public.groups",
      "CREATE TABLE public.roles",
      "ADD COLUMN workspace_id",
      "platform.consent_artifacts_integrity()",
      "consent_workspace_member_access",
      "mutate_workspace_governance",
    ]
  ) assert(migration.includes(required), `missing ${required}`);
  assert(!/DROP\s+COLUMN\s+tenant_id/i.test(migration));

  const workflow = await Deno.readTextFile(
    new URL(".github/workflows/supabase-migration-tests.yml", root),
  );
  assert(workflow.includes("platform_s0_4_tenancy.sql"));
});
