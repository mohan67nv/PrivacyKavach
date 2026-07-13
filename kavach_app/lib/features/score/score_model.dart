import 'package:flutter/foundation.dart';

// ─── Score Scopes ──────────────────────────────────────────────────────────

enum ScoreScope { personal, workspace, organization }

// ─── Score Signals ─────────────────────────────────────────────────────────

enum ScoreSignal {
  consentCoverage,
  consentExpiry,
  retentionCompliance,
  sharingExposure,
  encryptionCoverage,
  systemExposure,
  documentClassification,
  piiProtection,
  accessControl,
  auditCompleteness,
  policyCompliance,
  dataMinimization,
}

// ─── Signal Categories ─────────────────────────────────────────────────────

enum SignalCategory {
  consent,
  retention,
  sharing,
  encryption,
  classification,
  access,
  compliance,
}

const kSignalToCategory = <ScoreSignal, SignalCategory>{
  ScoreSignal.consentCoverage: SignalCategory.consent,
  ScoreSignal.consentExpiry: SignalCategory.consent,
  ScoreSignal.retentionCompliance: SignalCategory.retention,
  ScoreSignal.sharingExposure: SignalCategory.sharing,
  ScoreSignal.encryptionCoverage: SignalCategory.encryption,
  ScoreSignal.systemExposure: SignalCategory.sharing,
  ScoreSignal.documentClassification: SignalCategory.classification,
  ScoreSignal.piiProtection: SignalCategory.classification,
  ScoreSignal.accessControl: SignalCategory.access,
  ScoreSignal.auditCompleteness: SignalCategory.compliance,
  ScoreSignal.policyCompliance: SignalCategory.compliance,
  ScoreSignal.dataMinimization: SignalCategory.compliance,
};

// ─── Score Grades ──────────────────────────────────────────────────────────

enum ScoreGrade { A, B, C, D, F }

const kGradeThresholds = <ScoreGrade, int>{
  ScoreGrade.A: 90,
  ScoreGrade.B: 75,
  ScoreGrade.C: 60,
  ScoreGrade.D: 40,
  ScoreGrade.F: 0,
};

ScoreGrade gradeFromScore(double score) {
  if (score >= 90) return ScoreGrade.A;
  if (score >= 75) return ScoreGrade.B;
  if (score >= 60) return ScoreGrade.C;
  if (score >= 40) return ScoreGrade.D;
  return ScoreGrade.F;
}

// ─── Risk Levels ───────────────────────────────────────────────────────────

enum RiskLevel { low, medium, high, critical }

// ─── Recommendation Priorities ─────────────────────────────────────────────

enum RecommendationPriority { urgent, important, suggested }

// ─── Score Trends ──────────────────────────────────────────────────────────

enum ScoreTrend { improving, stable, declining }

// ─── Privacy Center Sections ───────────────────────────────────────────────

enum PrivacyCenterSection {
  scoreOverview,
  signalBreakdown,
  trendHistory,
  recommendations,
  risks,
  consentStatus,
  retentionStatus,
  sharingStatus,
  methodology,
}

// ─── Default Signal Weights ────────────────────────────────────────────────

const kDefaultSignalWeights = <ScoreSignal, int>{
  ScoreSignal.consentCoverage: 15,
  ScoreSignal.consentExpiry: 10,
  ScoreSignal.retentionCompliance: 12,
  ScoreSignal.sharingExposure: 10,
  ScoreSignal.encryptionCoverage: 12,
  ScoreSignal.systemExposure: 8,
  ScoreSignal.documentClassification: 8,
  ScoreSignal.piiProtection: 10,
  ScoreSignal.accessControl: 5,
  ScoreSignal.auditCompleteness: 3,
  ScoreSignal.policyCompliance: 5,
  ScoreSignal.dataMinimization: 2,
};

const kTotalWeight = 100;

// ─── Signal Result ─────────────────────────────────────────────────────────

@immutable
class SignalResult {
  final ScoreSignal signal;
  final SignalCategory category;
  final double subscore;
  final double weight;
  final double weightedScore;
  final String attribution;
  final String? recommendation;
  final RiskLevel riskLevel;

  const SignalResult({
    required this.signal,
    required this.category,
    required this.subscore,
    required this.weight,
    required this.weightedScore,
    required this.attribution,
    this.recommendation,
    this.riskLevel = RiskLevel.low,
  });
}

// ─── Score Snapshot ─────────────────────────────────────────────────────────

@immutable
class ScoreSnapshot {
  final String id;
  final String workspaceId;
  final ScoreScope scope;
  final double totalScore;
  final ScoreGrade grade;
  final List<SignalResult> signals;
  final double? previousScore;
  final ScoreGrade? previousGrade;
  final ScoreTrend trend;
  final String computedAt;

  const ScoreSnapshot({
    required this.id,
    required this.workspaceId,
    required this.scope,
    required this.totalScore,
    required this.grade,
    this.signals = const [],
    this.previousScore,
    this.previousGrade,
    this.trend = ScoreTrend.stable,
    required this.computedAt,
  });
}

// ─── Privacy Recommendation ────────────────────────────────────────────────

@immutable
class PrivacyRecommendation {
  final String id;
  final ScoreSignal signal;
  final RecommendationPriority priority;
  final String title;
  final String description;
  final double impact;
  final String? actionUrl;
  final bool dismissed;

  const PrivacyRecommendation({
    required this.id,
    required this.signal,
    required this.priority,
    required this.title,
    required this.description,
    required this.impact,
    this.actionUrl,
    this.dismissed = false,
  });
}

// ─── Score Trend Point ─────────────────────────────────────────────────────

@immutable
class ScoreTrendPoint {
  final double score;
  final ScoreGrade grade;
  final String computedAt;

  const ScoreTrendPoint({
    required this.score,
    required this.grade,
    required this.computedAt,
  });
}

// ─── Privacy Risk ──────────────────────────────────────────────────────────

@immutable
class PrivacyRisk {
  final String id;
  final String workspaceId;
  final ScoreSignal signal;
  final RiskLevel riskLevel;
  final String title;
  final String description;
  final int affectedItems;
  final bool mitigated;

  const PrivacyRisk({
    required this.id,
    required this.workspaceId,
    required this.signal,
    required this.riskLevel,
    required this.title,
    required this.description,
    this.affectedItems = 0,
    this.mitigated = false,
  });
}

// ─── Score Analytics Period ─────────────────────────────────────────────────

@immutable
class ScoreAnalyticsPeriod {
  final String id;
  final String workspaceId;
  final ScoreScope scope;
  final String period;
  final String periodStart;
  final String periodEnd;
  final double avgScore;
  final double minScore;
  final double maxScore;
  final int snapshotCount;
  final ScoreSignal? topSignal;
  final ScoreSignal? bottomSignal;

  const ScoreAnalyticsPeriod({
    required this.id,
    required this.workspaceId,
    required this.scope,
    required this.period,
    required this.periodStart,
    required this.periodEnd,
    required this.avgScore,
    required this.minScore,
    required this.maxScore,
    this.snapshotCount = 0,
    this.topSignal,
    this.bottomSignal,
  });
}

// ─── Score Methodology ─────────────────────────────────────────────────────

@immutable
class ScoreMethodology {
  final String id;
  final int version;
  final ScoreSignal signal;
  final String title;
  final String description;
  final String formula;
  final double defaultWeight;
  final List<String> dataSources;
  final bool active;

  const ScoreMethodology({
    required this.id,
    required this.version,
    required this.signal,
    required this.title,
    required this.description,
    required this.formula,
    required this.defaultWeight,
    this.dataSources = const [],
    this.active = true,
  });
}
