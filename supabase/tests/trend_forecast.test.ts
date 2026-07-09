import { assertEquals, assertAlmostEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import { linearRegressionForecast, evaluateRiskThreshold, MIN_DATA_POINTS } from "../functions/_shared/trend_forecast.ts";

Deno.test("recovers exact slope/intercept from a perfect line (y = 2x + 3)", () => {
  const points = Array.from({ length: 10 }, (_, i) => ({ dayOffset: i, value: 2 * i + 3 }));
  const f = linearRegressionForecast(points, 30, 5);
  assertAlmostEquals(f.slopePerDay, 2, 0.0001);
  // last dayOffset=9, projected at day 39: y = 2*39+3 = 81
  assertAlmostEquals(f.projectedValue, 81, 1);
});

Deno.test("flat/constant data produces ~zero slope and does not trigger", () => {
  const points = Array.from({ length: 10 }, (_, i) => ({ dayOffset: i, value: 5 }));
  const f = linearRegressionForecast(points, 30, 5);
  assertAlmostEquals(f.slopePerDay, 0, 0.0001);
  const risk = evaluateRiskThreshold(f);
  assertEquals(risk.triggered, false);
  assertEquals(risk.reason, "not_worsening");
});

Deno.test("declining (improving) trend does not trigger even though it's a real trend", () => {
  const points = Array.from({ length: 10 }, (_, i) => ({ dayOffset: i, value: 20 - i }));
  const f = linearRegressionForecast(points, 30, 5);
  assertAlmostEquals(f.slopePerDay, -1, 0.0001);
  const risk = evaluateRiskThreshold(f);
  assertEquals(risk.triggered, false);
  assertEquals(risk.reason, "not_worsening");
});

Deno.test("fewer than MIN_DATA_POINTS does not extrapolate", () => {
  const points = [{ dayOffset: 0, value: 1 }, { dayOffset: 1, value: 5 }, { dayOffset: 2, value: 20 }];
  const f = linearRegressionForecast(points, 30, MIN_DATA_POINTS);
  assertEquals(f.hasSufficientData, false);
  assertEquals(f.projectedValue, f.currentValue);
  const risk = evaluateRiskThreshold(f);
  assertEquals(risk.triggered, false);
  assertEquals(risk.reason, "insufficient_data");
});

Deno.test("synthetic declining-trend tenant (rising SLA breaches) correctly triggers", () => {
  const values = [2, 3, 5, 6, 8, 9, 11, 12, 14, 15];
  const points = values.map((v, i) => ({ dayOffset: i, value: v }));
  const f = linearRegressionForecast(points, 30, 5);
  assertEquals(f.hasSufficientData, true);
  assertEquals(f.slopePerDay > 0, true);
  const risk = evaluateRiskThreshold(f, 3);
  assertEquals(risk.triggered, true);
});

Deno.test("worsening trend below minDelta threshold does not trigger", () => {
  const values = [1, 1, 1, 2, 1, 2, 2, 2, 2, 3];
  const points = values.map((v, i) => ({ dayOffset: i, value: v }));
  const f = linearRegressionForecast(points, 5, 5);
  const risk = evaluateRiskThreshold(f, 100);
  assertEquals(risk.triggered, false);
  assertEquals(risk.reason, "below_threshold");
});

Deno.test("projected value never goes negative", () => {
  const values = [10, 8, 6, 4, 2];
  const points = values.map((v, i) => ({ dayOffset: i, value: v }));
  const f = linearRegressionForecast(points, 60, 5);
  assertEquals(f.projectedValue >= 0, true);
});
