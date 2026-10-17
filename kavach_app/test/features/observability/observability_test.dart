import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/observability/observability_model.dart';

void main() {
  group('S6.1 Observability — Enums', () {
    test('SloType has 5 values', () {
      expect(SloType.values.length, kSloTypeCount);
    });

    test('BudgetDomain has 7 values', () {
      expect(BudgetDomain.values.length, kBudgetDomainCount);
    });

    test('BudgetStatus has 4 values', () {
      expect(BudgetStatus.values.length, 4);
    });

    test('TraceLevel has 4 values', () {
      expect(TraceLevel.values.length, 4);
    });

    test('CrashSeverity has 4 values', () {
      expect(CrashSeverity.values.length, 4);
    });

    test('LagSource has 5 values', () {
      expect(LagSource.values.length, kLagSourceCount);
    });

    test('LoadProfileTier has 5 values', () {
      expect(LoadProfileTier.values.length, kLoadProfileTierCount);
    });
  });

  group('S6.1 Observability — SloDefinition', () {
    final slo = SloDefinition(
      id: 'slo-1',
      workspaceId: 'ws-1',
      name: 'API Availability',
      sloType: SloType.availability,
      targetValue: 99.9,
      windowHours: 24,
      enabled: true,
      createdAt: DateTime(2026, 1, 1),
      updatedAt: DateTime(2026, 1, 1),
    );

    test('isActive when enabled', () {
      expect(slo.isActive, true);
    });

    test('isLatencyBased for p50/p99', () {
      expect(slo.isLatencyBased, false);
      final p99Slo = SloDefinition(
        id: 'slo-2',
        workspaceId: 'ws-1',
        name: 'P99 Latency',
        sloType: SloType.latencyP99,
        targetValue: 200.0,
        windowHours: 24,
        enabled: true,
        createdAt: DateTime(2026, 1, 1),
        updatedAt: DateTime(2026, 1, 1),
      );
      expect(p99Slo.isLatencyBased, true);
    });
  });

  group('S6.1 Observability — BudgetEntry', () {
    final budget = BudgetEntry(
      id: 'b-1',
      workspaceId: 'ws-1',
      domain: BudgetDomain.webLcp,
      thresholdMs: 2500,
      status: BudgetStatus.within,
      currentValue: 1800,
      measuredAt: DateTime(2026, 1, 1),
      createdAt: DateTime(2026, 1, 1),
      updatedAt: DateTime(2026, 1, 1),
    );

    test('isWithinBudget', () {
      expect(budget.isWithinBudget, true);
      expect(budget.isBreached, false);
    });

    test('usagePercent', () {
      expect(budget.usagePercent, 72.0);
    });

    test('isMobile detects mobile domains', () {
      expect(budget.isMobile, false);
      expect(budget.isWeb, true);
      final mobile = BudgetEntry(
        id: 'b-2',
        workspaceId: 'ws-1',
        domain: BudgetDomain.mobileColdStart,
        thresholdMs: 3000,
        status: BudgetStatus.breached,
        currentValue: 4000,
        measuredAt: DateTime(2026, 1, 1),
        createdAt: DateTime(2026, 1, 1),
        updatedAt: DateTime(2026, 1, 1),
      );
      expect(mobile.isMobile, true);
      expect(mobile.isBreached, true);
    });
  });

  group('S6.1 Observability — CrashReport', () {
    final crash = CrashReport(
      id: 'c-1',
      workspaceId: 'ws-1',
      severity: CrashSeverity.fatal,
      errorClass: 'NullPointerException',
      message: 'null ref in vault',
      stackTrace: 'at line 42...',
      resolved: false,
      createdAt: DateTime(2026, 1, 1),
    );

    test('isFatal and isOpen', () {
      expect(crash.isFatal, true);
      expect(crash.isOpen, true);
    });

    test('hasStackTrace', () {
      expect(crash.hasStackTrace, true);
    });
  });

  group('S6.1 Observability — LagMetric', () {
    final lag = LagMetric(
      id: 'l-1',
      workspaceId: 'ws-1',
      source: LagSource.eventBackbone,
      lagMs: 3000,
      thresholdMs: 5000,
      breached: false,
      measuredAt: DateTime(2026, 1, 1),
      createdAt: DateTime(2026, 1, 1),
    );

    test('isHealthy when not breached', () {
      expect(lag.isHealthy, true);
    });

    test('lagPercent', () {
      expect(lag.lagPercent, 60.0);
    });
  });

  group('S6.1 Observability — LoadProfile', () {
    final profile = LoadProfile(
      id: 'lp-1',
      workspaceId: 'ws-1',
      tier: LoadProfileTier.normal,
      concurrentUsers: 50,
      requestsPerSecond: 100,
      cpuPct: 35,
      memoryPct: 45,
      measuredAt: DateTime(2026, 1, 1),
      createdAt: DateTime(2026, 1, 1),
    );

    test('isHealthy for idle/normal', () {
      expect(profile.isHealthy, true);
      expect(profile.isOverloaded, false);
    });

    test('isUnderStress for stress/overload', () {
      final stressed = LoadProfile(
        id: 'lp-2',
        workspaceId: 'ws-1',
        tier: LoadProfileTier.stress,
        concurrentUsers: 500,
        requestsPerSecond: 1000,
        cpuPct: 90,
        memoryPct: 85,
        measuredAt: DateTime(2026, 1, 1),
        createdAt: DateTime(2026, 1, 1),
      );
      expect(stressed.isUnderStress, true);
    });
  });

  group('S6.1 Observability — AiCostMetric', () {
    final cost = AiCostMetric(
      id: 'ai-1',
      workspaceId: 'ws-1',
      dau: 1000,
      totalCostCents: 5000,
      costPerDauCents: 5.0,
      model: 'gemini-2.5-flash',
      periodStart: DateTime(2026, 1, 1),
      periodEnd: DateTime(2026, 1, 31),
      createdAt: DateTime(2026, 1, 1),
    );

    test('isCostEfficient when under 10 cents per DAU', () {
      expect(cost.isCostEfficient, true);
    });
  });

  group('S6.1 Observability — Constants', () {
    test('RPC count is 14', () {
      expect(kObservabilityRpcCount, 14);
    });

    test('Event count is 14', () {
      expect(kObservabilityEventCount, 14);
    });

    test('Preference count is 4', () {
      expect(kObservabilityPreferenceCount, 4);
    });
  });
}
