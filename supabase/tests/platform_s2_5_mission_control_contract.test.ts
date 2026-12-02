// =============================================================================
// Platform S2.5 — Mission Control + Activity Center · Deno contract tests
// Validates the TS contract in packages/platform/dashboard/index.ts.
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  D12_DEFAULT_WIDGET_IDS,
  MY_DAY_ACTION_TYPES,
  ORG_HEALTH_STATUSES,
  TREND_DRILL_DOWN_PERIODS,
  TREND_DRILL_DOWN_METRICS,
  ACTIVITY_CATEGORIES,
  ACTIVITY_SEVERITIES,
  ACTIVITY_EXPORT_FORMATS,
  ORG_STATUS_SECTIONS,
  DASHBOARD_MODES,
  DASHBOARD_RPC,
  DASHBOARD_RPC_COUNT,
  type D12DefaultWidgetId,
  type MyDayActionType,
  type OrgHealthStatus,
  type TrendDrillDownPeriod,
  type TrendDrillDownMetric,
  type ActivityCategory,
  type ActivitySeverity,
  type ActivityExportFormat,
  type DashboardMode,
  type HeroWidget,
  type MyDayWidget,
  type MyDayAction,
  type RoleStatusWidget,
  type RoleChange,
  type TrendDataPoint,
  type TrendDrillDown,
  type ActivityEntry,
  type ActivityFilter,
  type OrgStatusSnapshot,
  type DashboardConfig,
} from "../../packages/platform/dashboard/index.ts";

import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("D12 Default Widgets", async (t) => {
  await t.step("5 default widgets", () => {
    assertEquals(D12_DEFAULT_WIDGET_IDS.length, 5);
  });

  await t.step("includes hero, my_day, recent_activity, quick_actions, role_status", () => {
    const ids = D12_DEFAULT_WIDGET_IDS as readonly string[];
    for (const expected of [
      "hero_summary", "my_day", "recent_activity", "quick_actions", "role_status",
    ]) {
      assertEquals(ids.includes(expected), true, `missing ${expected}`);
    }
  });

  await t.step("type guard works", () => {
    const w: D12DefaultWidgetId = "hero_summary";
    assertEquals(w, "hero_summary");
  });
});

Deno.test("My Day Action Types", async (t) => {
  await t.step("8 action types", () => {
    assertEquals(MY_DAY_ACTION_TYPES.length, 8);
  });

  await t.step("includes consent_expiring, document_review, approval_pending", () => {
    const types = MY_DAY_ACTION_TYPES as readonly string[];
    assertEquals(types.includes("consent_expiring"), true);
    assertEquals(types.includes("document_review"), true);
    assertEquals(types.includes("approval_pending"), true);
    assertEquals(types.includes("risk_alert"), true);
  });

  await t.step("type guard works", () => {
    const a: MyDayActionType = "scan_recommended";
    assertEquals(a, "scan_recommended");
  });
});

Deno.test("Organization Health", async (t) => {
  await t.step("4 health statuses", () => {
    assertEquals(ORG_HEALTH_STATUSES.length, 4);
  });

  await t.step("healthy first, critical last", () => {
    assertEquals(ORG_HEALTH_STATUSES[0], "healthy");
    assertEquals(ORG_HEALTH_STATUSES[3], "critical");
  });

  await t.step("type guard works", () => {
    const s: OrgHealthStatus = "warning";
    assertEquals(s, "warning");
  });
});

Deno.test("Trend Drill-Down", async (t) => {
  await t.step("5 periods", () => {
    assertEquals(TREND_DRILL_DOWN_PERIODS.length, 5);
  });

  await t.step("periods from 7d to 1y", () => {
    assertEquals(TREND_DRILL_DOWN_PERIODS[0], "7d");
    assertEquals(TREND_DRILL_DOWN_PERIODS[4], "1y");
  });

  await t.step("6 metrics", () => {
    assertEquals(TREND_DRILL_DOWN_METRICS.length, 6);
  });

  await t.step("includes privacy_score and document_count", () => {
    const metrics = TREND_DRILL_DOWN_METRICS as readonly string[];
    assertEquals(metrics.includes("privacy_score"), true);
    assertEquals(metrics.includes("document_count"), true);
    assertEquals(metrics.includes("consent_coverage"), true);
  });

  await t.step("type guards work", () => {
    const p: TrendDrillDownPeriod = "30d";
    assertEquals(p, "30d");
    const m: TrendDrillDownMetric = "risk_level";
    assertEquals(m, "risk_level");
  });
});

Deno.test("Activity Center", async (t) => {
  await t.step("8 categories", () => {
    assertEquals(ACTIVITY_CATEGORIES.length, 8);
  });

  await t.step("all first for unfiltered view", () => {
    assertEquals(ACTIVITY_CATEGORIES[0], "all");
  });

  await t.step("includes security, consent, document, scan, membership", () => {
    const cats = ACTIVITY_CATEGORIES as readonly string[];
    assertEquals(cats.includes("security"), true);
    assertEquals(cats.includes("consent"), true);
    assertEquals(cats.includes("document"), true);
    assertEquals(cats.includes("scan"), true);
    assertEquals(cats.includes("membership"), true);
  });

  await t.step("4 severities", () => {
    assertEquals(ACTIVITY_SEVERITIES.length, 4);
  });

  await t.step("info first, critical last", () => {
    assertEquals(ACTIVITY_SEVERITIES[0], "info");
    assertEquals(ACTIVITY_SEVERITIES[3], "critical");
  });

  await t.step("3 export formats", () => {
    assertEquals(ACTIVITY_EXPORT_FORMATS.length, 3);
  });

  await t.step("includes csv, json, pdf", () => {
    const fmts = ACTIVITY_EXPORT_FORMATS as readonly string[];
    assertEquals(fmts.includes("csv"), true);
    assertEquals(fmts.includes("json"), true);
    assertEquals(fmts.includes("pdf"), true);
  });

  await t.step("type guards work", () => {
    const c: ActivityCategory = "consent";
    assertEquals(c, "consent");
    const s: ActivitySeverity = "warning";
    assertEquals(s, "warning");
    const f: ActivityExportFormat = "pdf";
    assertEquals(f, "pdf");
  });
});

Deno.test("Org Status Sections", async (t) => {
  await t.step("6 sections", () => {
    assertEquals(ORG_STATUS_SECTIONS.length, 6);
  });

  await t.step("includes member_overview, role_distribution, workspace_health", () => {
    const secs = ORG_STATUS_SECTIONS as readonly string[];
    assertEquals(secs.includes("member_overview"), true);
    assertEquals(secs.includes("role_distribution"), true);
    assertEquals(secs.includes("workspace_health"), true);
    assertEquals(secs.includes("compliance_summary"), true);
  });
});

Deno.test("Dashboard Modes", async (t) => {
  await t.step("3 modes", () => {
    assertEquals(DASHBOARD_MODES.length, 3);
  });

  await t.step("standard first", () => {
    assertEquals(DASHBOARD_MODES[0], "standard");
  });

  await t.step("includes compact and focus", () => {
    const modes = DASHBOARD_MODES as readonly string[];
    assertEquals(modes.includes("compact"), true);
    assertEquals(modes.includes("focus"), true);
  });

  await t.step("type guard works", () => {
    const m: DashboardMode = "focus";
    assertEquals(m, "focus");
  });
});

Deno.test("Dashboard RPC", async (t) => {
  await t.step("12 RPC endpoints", () => {
    assertEquals(DASHBOARD_RPC_COUNT, 12);
  });

  await t.step("includes all expected endpoints", () => {
    assertExists(DASHBOARD_RPC.getHeroSummary);
    assertExists(DASHBOARD_RPC.getMyDay);
    assertExists(DASHBOARD_RPC.getRoleStatus);
    assertExists(DASHBOARD_RPC.getTrendDrillDown);
    assertExists(DASHBOARD_RPC.getActivityFeed);
    assertExists(DASHBOARD_RPC.searchActivity);
    assertExists(DASHBOARD_RPC.exportActivity);
    assertExists(DASHBOARD_RPC.getOrgStatus);
    assertExists(DASHBOARD_RPC.getDashboardConfig);
    assertExists(DASHBOARD_RPC.updateDashboardMode);
    assertExists(DASHBOARD_RPC.markActivityRead);
    assertExists(DASHBOARD_RPC.dismissActivity);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("HeroWidget interface", () => {
    const hero: HeroWidget = {
      workspaceId: "w1",
      privacyScore: 85,
      privacyGrade: "B",
      scoreTrend: "improving",
      documentsTotal: 120,
      documentsProtected: 95,
      activeConsents: 8,
      pendingActions: 3,
    };
    assertEquals(hero.privacyScore, 85);
    assertEquals(hero.pendingActions, 3);
  });

  await t.step("MyDayWidget interface", () => {
    const myDay: MyDayWidget = {
      workspaceId: "w1",
      greeting: "Good morning",
      todayActions: [{
        id: "a1",
        type: "consent_expiring",
        title: "KYC consent expires tomorrow",
        priority: "urgent",
        dueAt: "2026-07-14T00:00:00Z",
      }],
      urgentCount: 1,
      upcomingExpirations: 2,
      recentScans: 3,
    };
    assertEquals(myDay.urgentCount, 1);
    assertEquals(myDay.todayActions.length, 1);
  });

  await t.step("RoleStatusWidget interface", () => {
    const rs: RoleStatusWidget = {
      workspaceId: "w1",
      role: "admin",
      memberCount: 12,
      recentChanges: [{
        userId: "u1",
        action: "added",
        role: "member",
        occurredAt: "2026-07-13T00:00:00Z",
      }],
      pendingInvitations: 3,
      orgHealth: "healthy",
    };
    assertEquals(rs.memberCount, 12);
    assertEquals(rs.orgHealth, "healthy");
  });

  await t.step("TrendDrillDown interface", () => {
    const trend: TrendDrillDown = {
      metric: "privacy_score",
      period: "30d",
      dataPoints: [{ timestamp: "2026-06-13", value: 72 }],
      changePercent: 8.5,
      changeDirection: "up",
    };
    assertEquals(trend.changeDirection, "up");
  });

  await t.step("ActivityEntry interface", () => {
    const entry: ActivityEntry = {
      id: "ae1",
      workspaceId: "w1",
      category: "consent",
      severity: "warning",
      title: "Consent expiring",
      description: "KYC consent for client X expires in 3 days",
      occurredAt: "2026-07-13T00:00:00Z",
    };
    assertEquals(entry.category, "consent");
    assertEquals(entry.actorId, undefined);
  });

  await t.step("ActivityFilter interface", () => {
    const filter: ActivityFilter = {
      categories: ["consent", "security"],
      severities: ["warning", "critical"],
      search: "KYC",
    };
    assertEquals(filter.categories?.length, 2);
  });

  await t.step("OrgStatusSnapshot interface", () => {
    const snap: OrgStatusSnapshot = {
      workspaceId: "w1",
      totalMembers: 25,
      activeMembers: 22,
      pendingInvitations: 3,
      roleDistribution: { owner: 1, admin: 3, member: 18, viewer: 3 },
      health: "healthy",
      lastUpdatedAt: "2026-07-13T00:00:00Z",
    };
    assertEquals(snap.totalMembers, 25);
    assertEquals(snap.health, "healthy");
  });

  await t.step("DashboardConfig interface", () => {
    const config: DashboardConfig = {
      workspaceId: "w1",
      mode: "standard",
      defaultWidgets: D12_DEFAULT_WIDGET_IDS,
      pinnedWidgets: ["privacy_score"],
      hiddenWidgets: [],
    };
    assertEquals(config.mode, "standard");
    assertEquals(config.defaultWidgets.length, 5);
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 198 entries", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 198, true);
  });

  await t.step("10 new dashboard/activity/org events", () => {
    const newEvents = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("dashboard.hero") ||
      e.type.startsWith("dashboard.my_day") ||
      e.type.startsWith("dashboard.trend") ||
      e.type.startsWith("dashboard.mode") ||
      e.type.startsWith("activity.entry") ||
      e.type.startsWith("activity.export") ||
      e.type.startsWith("org.status")
    );
    assertEquals(newEvents.length, 10);
  });

  await t.step("new events use valid lanes", () => {
    const newEvents = EVENT_CATALOG_V1.filter((e) =>
      e.type.startsWith("dashboard.hero") ||
      e.type.startsWith("dashboard.my_day") ||
      e.type.startsWith("dashboard.trend") ||
      e.type.startsWith("dashboard.mode") ||
      e.type.startsWith("activity.entry") ||
      e.type.startsWith("activity.export") ||
      e.type.startsWith("org.status")
    );
    for (const ev of newEvents) {
      assertEquals(
        ["domain", "audit", "analytics"].includes(ev.lane),
        true,
        `${ev.type} has invalid lane ${ev.lane}`,
      );
    }
  });
});
