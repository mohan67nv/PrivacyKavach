/// Platform S6.1 — Observability + Capacity · Flutter domain model
library;

import 'package:flutter_riverpod/flutter_riverpod.dart';

// ─── Enums ───────────────────────────────────────────────────────────────────

enum SloType { availability, latencyP50, latencyP99, errorRate, throughput }

enum BudgetDomain {
  mobileColdStart,
  mobileFrame,
  webFcp,
  webLcp,
  webTtfb,
  bundleSize,
  aiInference,
}

enum BudgetStatus { within, warning, breached, exempted }

enum TraceLevel { info, warn, error, critical }

enum LagSource { eventBackbone, jobQueue, searchIndex, hydration, rlsCheck }

enum CrashSeverity { low, medium, high, fatal }

enum LoadProfileTier { idle, normal, peak, stress, overload }

// ─── Constants ───────────────────────────────────────────────────────────────

/// S6.1 §11.2: "SLOs/tracing/crash reporting live"
const kSloTypeCount = 5;
const kBudgetDomainCount = 7;
const kLagSourceCount = 5;
const kLoadProfileTierCount = 5;
const kObservabilityRpcCount = 14;
const kObservabilityEventCount = 14;
const kObservabilityPreferenceCount = 4;

// ─── Models ──────────────────────────────────────────────────────────────────

class SloDefinition {
  const SloDefinition({
    required this.id,
    required this.workspaceId,
    required this.name,
    required this.sloType,
    required this.targetValue,
    required this.windowHours,
    required this.enabled,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String workspaceId;
  final String name;
  final SloType sloType;
  final double targetValue;
  final int windowHours;
  final bool enabled;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isActive => enabled;
  bool get isLatencyBased =>
      sloType == SloType.latencyP50 || sloType == SloType.latencyP99;
}

class BudgetEntry {
  const BudgetEntry({
    required this.id,
    required this.workspaceId,
    required this.domain,
    required this.thresholdMs,
    required this.status,
    required this.currentValue,
    required this.measuredAt,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String workspaceId;
  final BudgetDomain domain;
  final double thresholdMs;
  final BudgetStatus status;
  final double currentValue;
  final DateTime measuredAt;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isWithinBudget => status == BudgetStatus.within;
  bool get isBreached => status == BudgetStatus.breached;
  bool get isWarning => status == BudgetStatus.warning;
  bool get isExempted => status == BudgetStatus.exempted;
  double get usagePercent =>
      thresholdMs > 0 ? (currentValue / thresholdMs) * 100.0 : 0.0;
  bool get isMobile =>
      domain == BudgetDomain.mobileColdStart ||
      domain == BudgetDomain.mobileFrame;
  bool get isWeb =>
      domain == BudgetDomain.webFcp ||
      domain == BudgetDomain.webLcp ||
      domain == BudgetDomain.webTtfb;
}

class CrashReport {
  const CrashReport({
    required this.id,
    required this.workspaceId,
    required this.severity,
    required this.errorClass,
    required this.message,
    this.stackTrace,
    this.deviceInfo,
    required this.resolved,
    this.resolvedAt,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final CrashSeverity severity;
  final String errorClass;
  final String message;
  final String? stackTrace;
  final String? deviceInfo;
  final bool resolved;
  final DateTime? resolvedAt;
  final DateTime createdAt;

  bool get isFatal => severity == CrashSeverity.fatal;
  bool get isHigh => severity == CrashSeverity.high;
  bool get isOpen => !resolved;
  bool get hasStackTrace => stackTrace != null && stackTrace!.isNotEmpty;
}

class LagMetric {
  const LagMetric({
    required this.id,
    required this.workspaceId,
    required this.source,
    required this.lagMs,
    required this.thresholdMs,
    required this.breached,
    required this.measuredAt,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final LagSource source;
  final double lagMs;
  final double thresholdMs;
  final bool breached;
  final DateTime measuredAt;
  final DateTime createdAt;

  bool get isHealthy => !breached;
  double get lagPercent =>
      thresholdMs > 0 ? (lagMs / thresholdMs) * 100.0 : 0.0;
}

class LoadProfile {
  const LoadProfile({
    required this.id,
    required this.workspaceId,
    required this.tier,
    required this.concurrentUsers,
    required this.requestsPerSecond,
    required this.cpuPct,
    required this.memoryPct,
    required this.measuredAt,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final LoadProfileTier tier;
  final int concurrentUsers;
  final double requestsPerSecond;
  final double cpuPct;
  final double memoryPct;
  final DateTime measuredAt;
  final DateTime createdAt;

  bool get isHealthy =>
      tier == LoadProfileTier.idle || tier == LoadProfileTier.normal;
  bool get isOverloaded => tier == LoadProfileTier.overload;
  bool get isUnderStress =>
      tier == LoadProfileTier.stress || tier == LoadProfileTier.overload;
}

class AiCostMetric {
  const AiCostMetric({
    required this.id,
    required this.workspaceId,
    required this.dau,
    required this.totalCostCents,
    required this.costPerDauCents,
    required this.model,
    required this.periodStart,
    required this.periodEnd,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final int dau;
  final int totalCostCents;
  final double costPerDauCents;
  final String model;
  final DateTime periodStart;
  final DateTime periodEnd;
  final DateTime createdAt;

  bool get isCostEfficient => costPerDauCents < 10.0;
}

// ─── Providers ───────────────────────────────────────────────────────────────

final sloDefinitionsProvider =
    StateProvider<List<SloDefinition>>((_) => []);
final budgetEntriesProvider =
    StateProvider<List<BudgetEntry>>((_) => []);
final crashReportsProvider =
    StateProvider<List<CrashReport>>((_) => []);
final lagMetricsProvider =
    StateProvider<List<LagMetric>>((_) => []);
final loadProfilesProvider =
    StateProvider<List<LoadProfile>>((_) => []);
final aiCostMetricsProvider =
    StateProvider<List<AiCostMetric>>((_) => []);

final activeSlosProvider = Provider<List<SloDefinition>>((ref) {
  return ref.watch(sloDefinitionsProvider).where((s) => s.isActive).toList();
});

final breachedBudgetsProvider = Provider<List<BudgetEntry>>((ref) {
  return ref.watch(budgetEntriesProvider).where((b) => b.isBreached).toList();
});

final openCrashesProvider = Provider<List<CrashReport>>((ref) {
  return ref.watch(crashReportsProvider).where((c) => c.isOpen).toList();
});

final fatalCrashesProvider = Provider<List<CrashReport>>((ref) {
  return ref.watch(crashReportsProvider).where((c) => c.isFatal).toList();
});

final breachedLagsProvider = Provider<List<LagMetric>>((ref) {
  return ref.watch(lagMetricsProvider).where((l) => l.breached).toList();
});
