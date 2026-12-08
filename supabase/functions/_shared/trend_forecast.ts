/**
 * Real, plain-statistics forecasting -- ordinary least-squares linear
 * regression over a per-tenant metric's daily snapshot history. Not an ML
 * model (no training data needed, nothing to calibrate against a labeled
 * dataset the way Sprint 5's PII classifier would) and not an LLM call --
 * a deterministic, auditable formula. "Rules decide, AI explains": the
 * only judgment call here is a fixed numeric threshold applied to this
 * forecast's output (see evaluateRiskThreshold below), never a free-form
 * AI decision about whether to alert.
 */

export interface SnapshotPoint {
  /** Days since the first point in the series (0, 1, 2, ...). */
  dayOffset: number;
  value: number;
}

export interface ForecastResult {
  hasSufficientData: boolean;
  dataPointCount: number;
  currentValue: number;
  slopePerDay: number;
  projectedValue: number;
  forecastDays: number;
}

/**
 * Minimum historical points before trusting a regression at all -- with
 * fewer than this, a "trend" is just noise. Below this threshold the
 * forecast degrades honestly to "flat, no extrapolation" rather than
 * projecting off 1-2 data points.
 */
export const MIN_DATA_POINTS = 5;

export function linearRegressionForecast(
  points: SnapshotPoint[],
  forecastDays = 30,
  minDataPoints = MIN_DATA_POINTS
): ForecastResult {
  const sorted = [...points].sort((a, b) => a.dayOffset - b.dayOffset);
  const n = sorted.length;
  const lastValue = n > 0 ? sorted[n - 1].value : 0;

  if (n < minDataPoints) {
    return {
      hasSufficientData: false,
      dataPointCount: n,
      currentValue: lastValue,
      slopePerDay: 0,
      projectedValue: lastValue,
      forecastDays,
    };
  }

  // Ordinary least squares: slope = (n*Sum(xy) - Sum(x)*Sum(y)) / (n*Sum(x^2) - Sum(x)^2)
  let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
  for (const p of sorted) {
    sumX += p.dayOffset;
    sumY += p.value;
    sumXY += p.dayOffset * p.value;
    sumXX += p.dayOffset * p.dayOffset;
  }

  const denominator = n * sumXX - sumX * sumX;
  // All points share the same dayOffset (shouldn't happen with real daily
  // snapshots, but a defensive divide-by-zero guard) -- treat as flat.
  const slope = denominator === 0 ? 0 : (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slope * sumX) / n;

  const lastDayOffset = sorted[n - 1].dayOffset;
  const projectedDayOffset = lastDayOffset + forecastDays;
  const rawProjection = intercept + slope * projectedDayOffset;
  // A count can't go negative.
  const projectedValue = Math.max(0, Math.round(rawProjection));

  return {
    hasSufficientData: true,
    dataPointCount: n,
    currentValue: lastValue,
    slopePerDay: slope,
    projectedValue,
    forecastDays,
  };
}

export interface RiskThresholdResult {
  triggered: boolean;
  reason?: string;
}

/**
 * The deterministic gate: a forecast alone never fires a notification.
 * Both conditions must hold --
 *   1. The trend is genuinely worsening (positive slope), not flat/improving.
 *   2. The projected value crosses an absolute threshold above the current
 *      value (minDelta) -- so a metric hovering at a stable low count
 *      doesn't fire on marginal noise.
 */
export function evaluateRiskThreshold(
  forecast: ForecastResult,
  minDelta = 3
): RiskThresholdResult {
  if (!forecast.hasSufficientData) {
    return { triggered: false, reason: 'insufficient_data' };
  }
  if (forecast.slopePerDay <= 0) {
    return { triggered: false, reason: 'not_worsening' };
  }
  const delta = forecast.projectedValue - forecast.currentValue;
  if (delta < minDelta) {
    return { triggered: false, reason: 'below_threshold' };
  }
  return { triggered: true };
}
