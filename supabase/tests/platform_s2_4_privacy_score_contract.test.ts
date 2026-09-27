// =============================================================================
// Platform S2.4 — Privacy Score + Privacy Center · Deno contract tests
// Validates the TS contract in packages/platform/score/index.ts.
// =============================================================================
import {
  assertEquals,
  assertExists,
} from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  SCORE_SCOPES,
  SCORE_SIGNALS,
  SIGNAL_CATEGORIES,
  SIGNAL_TO_CATEGORY,
  SCORE_GRADES,
  GRADE_THRESHOLDS,
  gradeFromScore,
  RISK_LEVELS,
  RECOMMENDATION_PRIORITIES,
  SCORE_TRENDS,
  PRIVACY_CENTER_SECTIONS,
  DEFAULT_SIGNAL_WEIGHTS,
  TOTAL_WEIGHT,
  SCORE_RPC,
  SCORE_RPC_COUNT,
  type ScoreScope,
  type ScoreSignal,
  type SignalCategory,
  type ScoreGrade,
  type RiskLevel,
  type ScoreTrend,
  type RecommendationPriority,
  type PrivacyCenterSection,
  type SignalResult,
  type ScoreSnapshot,
  type PrivacyRecommendation,
  type ScoreTrendPoint,
} from "../../packages/platform/score/index.ts";

// Also verify lockstep with the event catalog
import { EVENT_CATALOG_V1 } from "../../packages/platform/events/catalog.ts";

Deno.test("Score Scopes", async (t) => {
  await t.step("3 scopes: personal, workspace, organization", () => {
    assertEquals(SCORE_SCOPES.length, 3);
    assertEquals(SCORE_SCOPES[0], "personal");
    assertEquals(SCORE_SCOPES[1], "workspace");
    assertEquals(SCORE_SCOPES[2], "organization");
  });

  await t.step("type guard works", () => {
    const s: ScoreScope = "workspace";
    assertEquals(s, "workspace");
  });
});

Deno.test("Score Signals", async (t) => {
  await t.step("12 signals", () => {
    assertEquals(SCORE_SIGNALS.length, 12);
  });

  await t.step("includes consent/retention/sharing/encryption/classification/access/compliance signals", () => {
    const signals = SCORE_SIGNALS as readonly string[];
    for (const expected of [
      "consent_coverage", "consent_expiry", "retention_compliance",
      "sharing_exposure", "encryption_coverage", "system_exposure",
      "document_classification", "pii_protection", "access_control",
      "audit_completeness", "policy_compliance", "data_minimization",
    ]) {
      assertEquals(signals.includes(expected), true, `missing ${expected}`);
    }
  });

  await t.step("type guard works", () => {
    const s: ScoreSignal = "consent_coverage";
    assertEquals(s, "consent_coverage");
  });
});

Deno.test("Signal Categories", async (t) => {
  await t.step("7 categories", () => {
    assertEquals(SIGNAL_CATEGORIES.length, 7);
  });

  await t.step("every signal maps to a valid category", () => {
    const categories = SIGNAL_CATEGORIES as readonly string[];
    for (const signal of SCORE_SIGNALS) {
      const cat = SIGNAL_TO_CATEGORY[signal];
      assertExists(cat, `no category mapping for ${signal}`);
      assertEquals(categories.includes(cat), true, `${cat} not in SIGNAL_CATEGORIES`);
    }
  });

  await t.step("type guard works", () => {
    const c: SignalCategory = "consent";
    assertEquals(c, "consent");
  });
});

Deno.test("Score Grades and Thresholds", async (t) => {
  await t.step("5 grades A-F", () => {
    assertEquals(SCORE_GRADES.length, 5);
    assertEquals(SCORE_GRADES[0], "A");
    assertEquals(SCORE_GRADES[4], "F");
  });

  await t.step("thresholds are non-overlapping and descending", () => {
    assertEquals(GRADE_THRESHOLDS.A > GRADE_THRESHOLDS.B, true);
    assertEquals(GRADE_THRESHOLDS.B > GRADE_THRESHOLDS.C, true);
    assertEquals(GRADE_THRESHOLDS.C > GRADE_THRESHOLDS.D, true);
    assertEquals(GRADE_THRESHOLDS.D > GRADE_THRESHOLDS.F, true);
  });

  await t.step("gradeFromScore returns correct grades", () => {
    assertEquals(gradeFromScore(100), "A");
    assertEquals(gradeFromScore(95), "A");
    assertEquals(gradeFromScore(90), "A");
    assertEquals(gradeFromScore(89), "B");
    assertEquals(gradeFromScore(75), "B");
    assertEquals(gradeFromScore(74), "C");
    assertEquals(gradeFromScore(60), "C");
    assertEquals(gradeFromScore(59), "D");
    assertEquals(gradeFromScore(40), "D");
    assertEquals(gradeFromScore(39), "F");
    assertEquals(gradeFromScore(0), "F");
  });

  await t.step("type guard works", () => {
    const g: ScoreGrade = "B";
    assertEquals(g, "B");
  });
});

Deno.test("Risk Levels", async (t) => {
  await t.step("4 levels: low, medium, high, critical", () => {
    assertEquals(RISK_LEVELS.length, 4);
    assertEquals(RISK_LEVELS[0], "low");
    assertEquals(RISK_LEVELS[3], "critical");
  });

  await t.step("type guard works", () => {
    const r: RiskLevel = "high";
    assertEquals(r, "high");
  });
});

Deno.test("Recommendation Priorities", async (t) => {
  await t.step("3 priorities", () => {
    assertEquals(RECOMMENDATION_PRIORITIES.length, 3);
  });

  await t.step("urgent first, suggested last", () => {
    assertEquals(RECOMMENDATION_PRIORITIES[0], "urgent");
    assertEquals(RECOMMENDATION_PRIORITIES[2], "suggested");
  });

  await t.step("type guard works", () => {
    const p: RecommendationPriority = "important";
    assertEquals(p, "important");
  });
});

Deno.test("Score Trends", async (t) => {
  await t.step("3 trends", () => {
    assertEquals(SCORE_TRENDS.length, 3);
  });

  await t.step("includes improving/stable/declining", () => {
    const trends = SCORE_TRENDS as readonly string[];
    assertEquals(trends.includes("improving"), true);
    assertEquals(trends.includes("stable"), true);
    assertEquals(trends.includes("declining"), true);
  });

  await t.step("type guard works", () => {
    const tr: ScoreTrend = "declining";
    assertEquals(tr, "declining");
  });
});

Deno.test("Privacy Center Sections", async (t) => {
  await t.step("9 sections", () => {
    assertEquals(PRIVACY_CENTER_SECTIONS.length, 9);
  });

  await t.step("includes key sections", () => {
    const sections = PRIVACY_CENTER_SECTIONS as readonly string[];
    for (const expected of [
      "score_overview", "signal_breakdown", "trend_history",
      "recommendations", "risks", "consent_status",
      "retention_status", "sharing_status", "methodology",
    ]) {
      assertEquals(sections.includes(expected), true, `missing ${expected}`);
    }
  });

  await t.step("type guard works", () => {
    const s: PrivacyCenterSection = "methodology";
    assertEquals(s, "methodology");
  });
});

Deno.test("Signal Weights", async (t) => {
  await t.step("every signal has a weight", () => {
    for (const signal of SCORE_SIGNALS) {
      assertExists(DEFAULT_SIGNAL_WEIGHTS[signal], `no weight for ${signal}`);
      assertEquals(DEFAULT_SIGNAL_WEIGHTS[signal] > 0, true, `weight for ${signal} must be positive`);
    }
  });

  await t.step("total weight is 100", () => {
    assertEquals(TOTAL_WEIGHT, 100);
  });
});

Deno.test("Score RPC", async (t) => {
  await t.step("10 RPC endpoints", () => {
    assertEquals(SCORE_RPC_COUNT, 10);
  });

  await t.step("includes all expected endpoints", () => {
    assertExists(SCORE_RPC.getScore);
    assertExists(SCORE_RPC.getTrend);
    assertExists(SCORE_RPC.getSignals);
    assertExists(SCORE_RPC.recompute);
    assertExists(SCORE_RPC.getRecommendations);
    assertExists(SCORE_RPC.dismissRecommendation);
    assertExists(SCORE_RPC.getRisks);
    assertExists(SCORE_RPC.getMethodology);
    assertExists(SCORE_RPC.updateWeights);
    assertExists(SCORE_RPC.getAnalytics);
  });
});

Deno.test("Interface contracts compile", async (t) => {
  await t.step("SignalResult interface", () => {
    const sr: SignalResult = {
      signal: "consent_coverage",
      category: "consent",
      subscore: 85,
      weight: 15,
      weightedScore: 12.75,
      attribution: "14 of 16 purposes have active consent",
      riskLevel: "low",
    };
    assertEquals(sr.subscore, 85);
    assertEquals(sr.recommendation, undefined);
  });

  await t.step("ScoreSnapshot interface", () => {
    const snap: ScoreSnapshot = {
      id: "s1",
      workspaceId: "w1",
      scope: "workspace",
      totalScore: 78,
      grade: "B",
      signals: [],
      trend: "improving",
      computedAt: "2026-07-13T00:00:00Z",
    };
    assertEquals(snap.grade, "B");
    assertEquals(snap.previousScore, undefined);
  });

  await t.step("PrivacyRecommendation interface", () => {
    const rec: PrivacyRecommendation = {
      id: "r1",
      signal: "encryption_coverage",
      priority: "important",
      title: "Enable E2EE for sensitive documents",
      description: "12 classified documents lack encryption",
      impact: 5.5,
      dismissed: false,
    };
    assertEquals(rec.dismissed, false);
    assertEquals(rec.actionUrl, undefined);
  });

  await t.step("ScoreTrendPoint interface", () => {
    const tp: ScoreTrendPoint = {
      score: 72,
      grade: "C",
      computedAt: "2026-07-12T00:00:00Z",
    };
    assertEquals(tp.grade, "C");
  });
});

Deno.test("Event catalog lockstep", async (t) => {
  await t.step("catalog has >= 188 entries", () => {
    assertEquals(EVENT_CATALOG_V1.length >= 188, true);
  });

  await t.step("11 score.* events in catalog (1 prior + 10 S2.4)", () => {
    const scoreEvents = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("score."));
    assertEquals(scoreEvents.length, 11);
  });

  await t.step("score events use valid lanes (domain/audit/analytics)", () => {
    const scoreEvents = EVENT_CATALOG_V1.filter((e) => e.type.startsWith("score."));
    for (const ev of scoreEvents) {
      assertEquals(
        ["domain", "audit", "analytics"].includes(ev.lane),
        true,
        `${ev.type} has invalid lane ${ev.lane}`,
      );
    }
  });
});
