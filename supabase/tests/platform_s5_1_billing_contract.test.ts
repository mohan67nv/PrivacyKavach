// =============================================================================
// Platform S5.1 — Billing + Entitlements · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  BILLING_PERIODS,
  SUBSCRIPTION_STATUSES,
  PAYMENT_STATUSES,
  DUNNING_STAGES,
  CHECKOUT_MODES,
  GST_CATEGORIES,
  PRORATION_ACTIONS,
  REFUND_REASONS,
  METER_WARNINGS,
  BILLING_RPC,
  BILLING_RPC_COUNT,
  type Subscription,
  type Payment,
  type Invoice,
  type GstDetails,
  type DunningState,
  type MeterWarningRecord,
  type ProrationPreview,
  type OrgTrialRequest,
} from "../../packages/platform/billing/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Billing enum lengths", async (t) => {
  await t.step("2 billing periods", () => {
    assertEquals(BILLING_PERIODS.length, 2);
  });

  await t.step("7 subscription statuses", () => {
    assertEquals(SUBSCRIPTION_STATUSES.length, 7);
  });

  await t.step("6 payment statuses", () => {
    assertEquals(PAYMENT_STATUSES.length, 6);
  });

  await t.step("5 dunning stages", () => {
    assertEquals(DUNNING_STAGES.length, 5);
  });

  await t.step("3 checkout modes", () => {
    assertEquals(CHECKOUT_MODES.length, 3);
  });

  await t.step("4 GST categories", () => {
    assertEquals(GST_CATEGORIES.length, 4);
  });

  await t.step("4 proration actions", () => {
    assertEquals(PRORATION_ACTIONS.length, 4);
  });

  await t.step("5 refund reasons", () => {
    assertEquals(REFUND_REASONS.length, 5);
  });

  await t.step("4 meter warnings", () => {
    assertEquals(METER_WARNINGS.length, 4);
  });
});

Deno.test("Billing RPC", async (t) => {
  await t.step("14 RPC endpoints", () => {
    assertEquals(BILLING_RPC_COUNT, 14);
    assertEquals(Object.keys(BILLING_RPC).length, 14);
  });

  await t.step("all RPC keys are namespaced", () => {
    for (const v of Object.values(BILLING_RPC)) {
      assertEquals(v.startsWith("platform."), true, `${v} must be namespaced`);
    }
  });
});

Deno.test("Billing interfaces compile", async (t) => {
  await t.step("Subscription shape", () => {
    const s: Subscription = {
      id: "x",
      workspace_id: "w",
      plan: "pro",
      period: "monthly",
      status: "active",
      checkout_mode: "web",
      current_period_start: "2026-01-01",
      current_period_end: "2026-02-01",
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertExists(s.id);
  });

  await t.step("Payment shape", () => {
    const p: Payment = {
      id: "x",
      workspace_id: "w",
      subscription_id: "s",
      amount_paise: 99900,
      currency: "INR",
      status: "captured",
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertExists(p.id);
  });

  await t.step("Invoice shape", () => {
    const i: Invoice = {
      id: "x",
      workspace_id: "w",
      subscription_id: "s",
      amount_paise: 99900,
      period_start: "2026-01-01",
      period_end: "2026-02-01",
      due_date: "2026-02-15",
      created_at: "2026-01-01",
    };
    assertExists(i.id);
  });

  await t.step("GstDetails shape", () => {
    const g: GstDetails = {
      gstin: "29AABCT1332L1ZL",
      category: "igst",
      cgst_paise: 0,
      sgst_paise: 0,
      igst_paise: 17982,
      total_tax_paise: 17982,
    };
    assertExists(g.gstin);
  });

  await t.step("DunningState shape", () => {
    const d: DunningState = {
      id: "x",
      workspace_id: "w",
      subscription_id: "s",
      stage: "grace_period",
      attempts: 1,
      started_at: "2026-01-01",
    };
    assertExists(d.id);
  });

  await t.step("MeterWarningRecord shape", () => {
    const m: MeterWarningRecord = {
      id: "x",
      workspace_id: "w",
      metric: "ai_analysis",
      level: "approaching_limit",
      current_usage: 450,
      limit_value: 500,
      acknowledged: false,
      created_at: "2026-01-01",
    };
    assertExists(m.id);
  });

  await t.step("ProrationPreview shape", () => {
    const p: ProrationPreview = {
      action: "upgrade",
      credit_paise: 5000,
      charge_paise: 12000,
      effective_date: "2026-01-15",
    };
    assertExists(p.action);
  });

  await t.step("OrgTrialRequest shape", () => {
    const o: OrgTrialRequest = {
      id: "x",
      workspace_id: "w",
      requested_by: "u",
      org_name: "Acme Corp",
      org_size: 50,
      status: "pending",
      requested_at: "2026-01-01",
    };
    assertExists(o.id);
  });
});

Deno.test("Event catalog has >= 14 billing.* events", () => {
  const billingEvents = EVENT_CATALOG_V1.filter((e) =>
    e.type.startsWith("billing.")
  );
  assertEquals(billingEvents.length >= 14, true, `got ${billingEvents.length}`);
});

Deno.test("Billing enum values", async (t) => {
  await t.step("subscription statuses include trialing", () => {
    const s = SUBSCRIPTION_STATUSES as readonly string[];
    assertEquals(s.includes("trialing"), true);
    assertEquals(s.includes("active"), true);
    assertEquals(s.includes("past_due"), true);
    assertEquals(s.includes("suspended"), true);
  });

  await t.step("payment statuses include captured", () => {
    const p = PAYMENT_STATUSES as readonly string[];
    assertEquals(p.includes("captured"), true);
    assertEquals(p.includes("refunded"), true);
    assertEquals(p.includes("partially_refunded"), true);
  });

  await t.step("dunning stages include grace_period", () => {
    const d = DUNNING_STAGES as readonly string[];
    assertEquals(d.includes("grace_period"), true);
    assertEquals(d.includes("final_notice"), true);
    assertEquals(d.includes("suspended"), true);
  });

  await t.step("checkout modes include e_mandate", () => {
    const c = CHECKOUT_MODES as readonly string[];
    assertEquals(c.includes("web"), true);
    assertEquals(c.includes("e_mandate"), true);
    assertEquals(c.includes("upi_autopay"), true);
  });
});
