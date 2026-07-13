import 'package:flutter/foundation.dart';

// ─── Copilot Scopes ──────────────────────────────────────────────────────────

enum CopilotScope { workspace, document, consent, score, policy, activity }

// ─── Copilot Roles ───────────────────────────────────────────────────────────

enum CopilotRole { user, assistant, system }

// ─── Citation Types ──────────────────────────────────────────────────────────

enum CitationType { document, event, policy, consentRecord, scoreSignal, kgNode }

// ─── Response Statuses ───────────────────────────────────────────────────────

enum CopilotResponseStatus { answered, abstained, partial, error }

// ─── Abstention Reasons ──────────────────────────────────────────────────────

enum AbstentionReason {
  insufficientContext,
  outOfScope,
  lowConfidence,
  purposeDenied,
  costExceeded,
  guardrailBlocked,
}

// ─── Insight Types ───────────────────────────────────────────────────────────

enum InsightType {
  riskDetected,
  recommendation,
  complianceGap,
  scoreChange,
  consentExpiry,
  retentionDue,
  anomaly,
  trendAlert,
}

// ─── Insight Actions ─────────────────────────────────────────────────────────

enum InsightAction { fix, ignore, learnMore }

// ─── Insight Priorities ──────────────────────────────────────────────────────

enum InsightPriority { critical, high, medium, low }

// ─── Insight Statuses ────────────────────────────────────────────────────────

enum InsightStatus { active, acknowledged, fixed, ignored, expired }

// ─── Eval Metrics ────────────────────────────────────────────────────────────

enum EvalMetric {
  accuracy,
  citationRecall,
  abstentionRate,
  hallucinationRate,
  latencyP95,
  costPerQuery,
}

// ─── Eval Verdicts ───────────────────────────────────────────────────────────

enum EvalVerdict { pass, fail, degraded }

// ─── Citation ────────────────────────────────────────────────────────────────

@immutable
class Citation {
  final CitationType type;
  final String entityId;
  final String snippet;
  final double confidence;

  const Citation({
    required this.type,
    required this.entityId,
    required this.snippet,
    this.confidence = 0.0,
  });
}

// ─── Copilot Message ─────────────────────────────────────────────────────────

@immutable
class CopilotMessage {
  final String id;
  final String conversationId;
  final CopilotRole role;
  final String content;
  final List<Citation> citations;

  const CopilotMessage({
    required this.id,
    required this.conversationId,
    required this.role,
    required this.content,
    this.citations = const [],
  });
}

// ─── Copilot Response ────────────────────────────────────────────────────────

@immutable
class CopilotResponse {
  final String conversationId;
  final String messageId;
  final CopilotResponseStatus status;
  final String content;
  final List<Citation> citations;
  final double confidence;
  final AbstentionReason? abstentionReason;
  final double costUnits;
  final int latencyMs;
  final String modelKey;
  final String modelVersion;

  const CopilotResponse({
    required this.conversationId,
    required this.messageId,
    required this.status,
    required this.content,
    this.citations = const [],
    this.confidence = 0.0,
    this.abstentionReason,
    this.costUnits = 0,
    this.latencyMs = 0,
    this.modelKey = '',
    this.modelVersion = '',
  });

  bool get isAnswered => status == CopilotResponseStatus.answered;
  bool get isAbstained => status == CopilotResponseStatus.abstained;
}

// ─── Insight ─────────────────────────────────────────────────────────────────

@immutable
class Insight {
  final String id;
  final String workspaceId;
  final InsightType type;
  final String title;
  final String explanation;
  final List<Citation> citations;
  final InsightPriority priority;
  final InsightStatus status;
  final InsightAction? actionTaken;

  const Insight({
    required this.id,
    required this.workspaceId,
    required this.type,
    required this.title,
    required this.explanation,
    this.citations = const [],
    required this.priority,
    this.status = InsightStatus.active,
    this.actionTaken,
  });

  bool get isActionable => status == InsightStatus.active;
}

// ─── Eval Run ────────────────────────────────────────────────────────────────

@immutable
class EvalRun {
  final String id;
  final String modelKey;
  final String modelVersion;
  final String datasetId;
  final Map<EvalMetric, double> metrics;
  final EvalVerdict verdict;

  const EvalRun({
    required this.id,
    required this.modelKey,
    required this.modelVersion,
    required this.datasetId,
    this.metrics = const {},
    required this.verdict,
  });

  bool get passed => verdict == EvalVerdict.pass;
}
