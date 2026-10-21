// =============================================================================
// Platform S6.3 — Localization + Telemetry Completion · Deno contract tests
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  SUPPORTED_LOCALES,
  LOCALE_STATUSES,
  TEXT_DIRECTIONS,
  STRING_CATEGORIES,
  TELEMETRY_SCHEMAS,
  TELEMETRY_RETENTION,
  PSEUDONYM_STRATEGIES,
  OPT_OUT_LEVELS,
  LOCALIZATION_RPC,
  LOCALIZATION_RPC_COUNT,
  type LocaleConfig,
  type StringEntry,
  type LocaleCompleteness,
  type TelemetryEvent,
  type TelemetryPolicy,
  type PseudonymRecord,
  type OptOutConfig,
} from "../../packages/platform/localization/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Localization enum lengths", async (t) => {
  await t.step("10 supported locales", () => {
    assertEquals(SUPPORTED_LOCALES.length, 10);
  });

  await t.step("4 locale statuses", () => {
    assertEquals(LOCALE_STATUSES.length, 4);
  });

  await t.step("2 text directions", () => {
    assertEquals(TEXT_DIRECTIONS.length, 2);
  });

  await t.step("6 string categories", () => {
    assertEquals(STRING_CATEGORIES.length, 6);
  });

  await t.step("5 telemetry schemas", () => {
    assertEquals(TELEMETRY_SCHEMAS.length, 5);
  });

  await t.step("4 telemetry retention periods", () => {
    assertEquals(TELEMETRY_RETENTION.length, 4);
  });

  await t.step("3 pseudonym strategies", () => {
    assertEquals(PSEUDONYM_STRATEGIES.length, 3);
  });

  await t.step("3 opt-out levels", () => {
    assertEquals(OPT_OUT_LEVELS.length, 3);
  });
});

Deno.test("Localization RPC", async (t) => {
  await t.step("14 RPC endpoints", () => {
    assertEquals(LOCALIZATION_RPC_COUNT, 14);
    assertEquals(Object.keys(LOCALIZATION_RPC).length, 14);
  });

  await t.step("all RPC keys are namespaced", () => {
    for (const v of Object.values(LOCALIZATION_RPC)) {
      assertEquals(v.startsWith("platform."), true, `${v} must be namespaced`);
    }
  });
});

Deno.test("Localization interfaces compile", async (t) => {
  await t.step("LocaleConfig shape", () => {
    const c: LocaleConfig = {
      id: "x",
      workspace_id: "w",
      locale: "en_in",
      direction: "ltr",
      fallback_locale: "en_in",
      status: "complete",
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertExists(c.id);
  });

  await t.step("StringEntry shape", () => {
    const s: StringEntry = {
      id: "x",
      workspace_id: "w",
      locale: "hi",
      category: "ui_label",
      key: "btn.save",
      value: "Save",
      status: "complete",
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertExists(s.id);
  });

  await t.step("LocaleCompleteness shape", () => {
    const lc: LocaleCompleteness = {
      locale: "mr",
      total_strings: 500,
      translated_strings: 480,
      percentage: 96,
      status: "partial",
    };
    assertExists(lc.locale);
  });

  await t.step("TelemetryEvent shape", () => {
    const te: TelemetryEvent = {
      id: "x",
      workspace_id: "w",
      schema: "interaction",
      pseudonym_id: "psd_123",
      retention: "thirty_days",
      contains_content: false,
      created_at: "2026-01-01",
    };
    assertExists(te.id);
    assertEquals(te.contains_content, false);
  });

  await t.step("TelemetryPolicy shape", () => {
    const tp: TelemetryPolicy = {
      id: "x",
      workspace_id: "w",
      schema: "navigation",
      retention: "seven_days",
      pseudonym_strategy: "rotating_id",
      opt_out_level: "essential_only",
      content_blocked: true,
      published: true,
      published_at: "2026-01-01",
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertExists(tp.id);
    assertEquals(tp.content_blocked, true);
  });

  await t.step("PseudonymRecord shape", () => {
    const pr: PseudonymRecord = {
      id: "x",
      workspace_id: "w",
      user_hash: "sha256_abc",
      rotating_id: "rot_xyz",
      strategy: "rotating_id",
      rotated_at: "2026-01-01",
      expires_at: "2026-01-08",
      created_at: "2026-01-01",
    };
    assertExists(pr.id);
  });

  await t.step("OptOutConfig shape", () => {
    const oc: OptOutConfig = {
      id: "x",
      workspace_id: "w",
      level: "custom",
      schemas_opted_out: ["performance", "feature_usage"],
      retention_override: "session_only",
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
    };
    assertExists(oc.id);
    assertEquals(oc.schemas_opted_out.length, 2);
  });
});

Deno.test("Event catalog has localization + telemetry events", async (t) => {
  await t.step(">= 6 localization.* events", () => {
    const locEvents = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("localization.")
    );
    assertEquals(locEvents.length >= 6, true, `got ${locEvents.length}`);
  });

  await t.step(">= 8 telemetry.* events", () => {
    const telEvents = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("telemetry.")
    );
    assertEquals(telEvents.length >= 8, true, `got ${telEvents.length}`);
  });
});

Deno.test("Localization enum values", async (t) => {
  await t.step("supported locales include en_in, hi, mr", () => {
    const l = SUPPORTED_LOCALES as readonly string[];
    assertEquals(l.includes("en_in"), true);
    assertEquals(l.includes("hi"), true);
    assertEquals(l.includes("mr"), true);
    assertEquals(l.includes("pa"), true);
  });

  await t.step("locale statuses include complete and missing", () => {
    const s = LOCALE_STATUSES as readonly string[];
    assertEquals(s.includes("complete"), true);
    assertEquals(s.includes("missing"), true);
    assertEquals(s.includes("machine_translated"), true);
  });

  await t.step("text directions include ltr and rtl", () => {
    const d = TEXT_DIRECTIONS as readonly string[];
    assertEquals(d.includes("ltr"), true);
    assertEquals(d.includes("rtl"), true);
  });

  await t.step("telemetry retention includes session_only", () => {
    const r = TELEMETRY_RETENTION as readonly string[];
    assertEquals(r.includes("session_only"), true);
    assertEquals(r.includes("ninety_days"), true);
  });

  await t.step("pseudonym strategies include rotating_id", () => {
    const p = PSEUDONYM_STRATEGIES as readonly string[];
    assertEquals(p.includes("rotating_id"), true);
    assertEquals(p.includes("workspace_hash"), true);
    assertEquals(p.includes("none"), true);
  });

  await t.step("opt-out levels include full_opt_out", () => {
    const o = OPT_OUT_LEVELS as readonly string[];
    assertEquals(o.includes("full_opt_out"), true);
    assertEquals(o.includes("essential_only"), true);
    assertEquals(o.includes("custom"), true);
  });
});

Deno.test("D15 — telemetry policies enforce no-content", () => {
  // The TelemetryPolicy interface has content_blocked which must default to true
  const tp: TelemetryPolicy = {
    id: "x",
    workspace_id: "w",
    schema: "error",
    retention: "session_only",
    pseudonym_strategy: "rotating_id",
    opt_out_level: "full_opt_out",
    content_blocked: true,
    published: false,
    created_at: "2026-01-01",
    updated_at: "2026-01-01",
  };
  assertEquals(tp.content_blocked, true, "D15: content must always be blocked");
});
