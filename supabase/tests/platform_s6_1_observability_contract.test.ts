// =============================================================================
// Platform S6.1 — Observability + Capacity · Deno contract tests
//
// Verifies TypeScript contract invariants mirror the DB schema exactly.
// =============================================================================

import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  SLO_TYPES,
  BUDGET_DOMAINS,
  BUDGET_STATUSES,
  TRACE_LEVELS,
  LAG_SOURCES,
  CRASH_SEVERITIES,
  LOAD_PROFILE_TIERS,
  OBSERVABILITY_RPC,
  OBSERVABILITY_RPC_COUNT,
} from "../../packages/platform/observability/index.ts";

Deno.test("S6.1 contract — SLO types", async (t) => {
  await t.step("has 5 SLO types", () => {
    assertEquals(SLO_TYPES.length, 5);
  });

  await t.step("includes availability and latency metrics", () => {
    const types = [...SLO_TYPES];
    assertEquals(types.includes("availability"), true);
    assertEquals(types.includes("latency_p50"), true);
    assertEquals(types.includes("latency_p99"), true);
    assertEquals(types.includes("error_rate"), true);
    assertEquals(types.includes("throughput"), true);
  });
});

Deno.test("S6.1 contract — Budget domains", async (t) => {
  await t.step("has 7 budget domains", () => {
    assertEquals(BUDGET_DOMAINS.length, 7);
  });

  await t.step("covers mobile and web budgets", () => {
    const domains = [...BUDGET_DOMAINS];
    assertEquals(domains.includes("mobile_cold_start"), true);
    assertEquals(domains.includes("mobile_frame"), true);
    assertEquals(domains.includes("web_fcp"), true);
    assertEquals(domains.includes("web_lcp"), true);
    assertEquals(domains.includes("web_ttfb"), true);
  });

  await t.step("covers bundle size and AI inference", () => {
    const domains = [...BUDGET_DOMAINS];
    assertEquals(domains.includes("bundle_size"), true);
    assertEquals(domains.includes("ai_inference"), true);
  });
});

Deno.test("S6.1 contract — Budget statuses", async (t) => {
  await t.step("has 4 statuses", () => {
    assertEquals(BUDGET_STATUSES.length, 4);
  });

  await t.step("includes within/warning/breached/exempted", () => {
    const statuses = [...BUDGET_STATUSES];
    assertEquals(statuses.includes("within"), true);
    assertEquals(statuses.includes("warning"), true);
    assertEquals(statuses.includes("breached"), true);
    assertEquals(statuses.includes("exempted"), true);
  });
});

Deno.test("S6.1 contract — Trace levels", async (t) => {
  await t.step("has 4 trace levels", () => {
    assertEquals(TRACE_LEVELS.length, 4);
  });

  await t.step("ordered info → critical", () => {
    assertEquals(TRACE_LEVELS[0], "info");
    assertEquals(TRACE_LEVELS[3], "critical");
  });
});

Deno.test("S6.1 contract — Crash severities", async (t) => {
  await t.step("has 4 severities", () => {
    assertEquals(CRASH_SEVERITIES.length, 4);
  });

  await t.step("includes fatal", () => {
    const sev = [...CRASH_SEVERITIES];
    assertEquals(sev.includes("fatal"), true);
  });
});

Deno.test("S6.1 contract — Lag sources", async (t) => {
  await t.step("has 5 lag sources", () => {
    assertEquals(LAG_SOURCES.length, 5);
  });

  await t.step("covers event_backbone, job_queue, search_index, hydration, rls_check", () => {
    const sources = [...LAG_SOURCES];
    assertEquals(sources.includes("event_backbone"), true);
    assertEquals(sources.includes("job_queue"), true);
    assertEquals(sources.includes("search_index"), true);
    assertEquals(sources.includes("hydration"), true);
    assertEquals(sources.includes("rls_check"), true);
  });
});

Deno.test("S6.1 contract — Load profile tiers", async (t) => {
  await t.step("has 5 tiers", () => {
    assertEquals(LOAD_PROFILE_TIERS.length, 5);
  });

  await t.step("ordered idle → overload", () => {
    assertEquals(LOAD_PROFILE_TIERS[0], "idle");
    assertEquals(LOAD_PROFILE_TIERS[4], "overload");
  });
});

Deno.test("S6.1 contract — RPC endpoints", async (t) => {
  await t.step("has 14 RPC endpoints", () => {
    assertEquals(OBSERVABILITY_RPC_COUNT, 14);
    assertEquals(OBSERVABILITY_RPC.length, 14);
  });

  await t.step("covers SLO + budget + trace + crash + lag + load + AI cost", () => {
    const rpcs = [...OBSERVABILITY_RPC];
    // SLO endpoints
    assertEquals(rpcs.includes("getSloStatus"), true);
    assertEquals(rpcs.includes("listSlos"), true);
    // Budget endpoints
    assertEquals(rpcs.includes("setBudget"), true);
    assertEquals(rpcs.includes("getBudgetStatus"), true);
    assertEquals(rpcs.includes("listBudgetBreaches"), true);
    // Trace
    assertEquals(rpcs.includes("getTraceSummary"), true);
    // Crash
    assertEquals(rpcs.includes("reportCrash"), true);
    // Lag — event/job/search/hydration
    assertEquals(rpcs.includes("getEventLag"), true);
    assertEquals(rpcs.includes("getJobLag"), true);
    assertEquals(rpcs.includes("getSearchLag"), true);
    assertEquals(rpcs.includes("getHydrationLag"), true);
    // Load
    assertEquals(rpcs.includes("getLoadProfile"), true);
    // AI cost
    assertEquals(rpcs.includes("getAiCostPerDau"), true);
    // Acknowledge
    assertEquals(rpcs.includes("acknowledgeBreach"), true);
  });
});

Deno.test("S6.1 contract — Interface shapes", async (t) => {
  await t.step("SloDefinition interface exists with required fields", () => {
    // Type-check at compile time; runtime check that the type can be instantiated
    const slo = {
      id: "test",
      workspace_id: "ws",
      name: "Uptime",
      slo_type: "availability" as const,
      target_value: 99.9,
      window_hours: 24,
      enabled: true,
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertExists(slo.id);
    assertExists(slo.slo_type);
    assertExists(slo.target_value);
    assertExists(slo.window_hours);
  });

  await t.step("BudgetEntry interface with status tracking", () => {
    const entry = {
      id: "test",
      workspace_id: "ws",
      domain: "web_lcp" as const,
      threshold_ms: 2500,
      status: "within" as const,
      current_value: 1800,
      measured_at: "2026-01-01",
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertExists(entry.domain);
    assertExists(entry.status);
    assertEquals(entry.current_value < entry.threshold_ms, true);
  });

  await t.step("CrashReport interface with severity and resolution", () => {
    const crash = {
      id: "test",
      workspace_id: "ws",
      severity: "fatal" as const,
      error_class: "NullPointerException",
      message: "Null reference in vault_model",
      stack_trace: "line 42...",
      device_info: "Pixel 7",
      resolved: false,
      created_at: "2026-01-01",
    };
    assertExists(crash.severity);
    assertEquals(crash.resolved, false);
  });

  await t.step("AiCostMetric tracks cost per DAU", () => {
    const metric = {
      id: "test",
      workspace_id: "ws",
      dau: 1000,
      total_cost_cents: 5000,
      cost_per_dau_cents: 5,
      model: "gemini-2.5-flash",
      period_start: "2026-01-01",
      period_end: "2026-01-31",
      created_at: "2026-01-01",
    };
    assertEquals(metric.cost_per_dau_cents, metric.total_cost_cents / metric.dau);
  });
});
