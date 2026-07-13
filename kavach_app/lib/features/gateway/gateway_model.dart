import 'package:flutter/foundation.dart';

// ─── Guardrail Types ──────────────────────────────────────────────────────────

enum GuardrailType {
  injectionDetection,
  hallucinationFlag,
  piiLeakPrevention,
  contentPolicy,
  purposeScopeCheck,
  costLimitCheck,
}

enum GuardrailVerdict { pass, warn, block }

// ─── Calibration Dimensions ───────────────────────────────────────────────────

enum CalibrationDimension { language, documentClass, deviceTier, modelVersion }

// ─── Cache Strategies ─────────────────────────────────────────────────────────

enum CacheStrategy { exactMatch, semanticSimilarity, noCache }

// ─── Cost Metrics ─────────────────────────────────────────────────────────────

enum CostMetric { inferenceCount, tokenCount, computeSeconds }

// ─── Deletion Attestation ─────────────────────────────────────────────────────

enum DeletionAttestationStatus { pending, attested, failed, expired }

// ─── KG Node Types ────────────────────────────────────────────────────────────

enum KGNodeType { person, document, organization, consent, purpose, device }

// ─── KG Edge Types ────────────────────────────────────────────────────────────

enum KGEdgeType {
  owns,
  sharedWith,
  consentedTo,
  classifiedAs,
  memberOf,
  scannedBy,
  requestedBy,
  relatedTo,
}

const kSensitiveEdges = [KGEdgeType.consentedTo, KGEdgeType.sharedWith];

// ─── Execution ────────────────────────────────────────────────────────────────

enum AIExecution { onDevice, cloud, refused }

// ─── Guardrail Result ─────────────────────────────────────────────────────────

@immutable
class GuardrailResult {
  final GuardrailType type;
  final GuardrailVerdict verdict;
  final String? reason;

  const GuardrailResult({
    required this.type,
    required this.verdict,
    this.reason,
  });
}

// ─── Gateway Response ─────────────────────────────────────────────────────────

@immutable
class GatewayResponse {
  final String requestId;
  final AIExecution execution;
  final String modelKey;
  final String modelVersion;
  final double calibratedConfidence;
  final double rawConfidence;
  final List<GuardrailResult> guardrails;
  final bool cached;
  final double costUnits;
  final int latencyMs;

  const GatewayResponse({
    required this.requestId,
    required this.execution,
    required this.modelKey,
    required this.modelVersion,
    required this.calibratedConfidence,
    required this.rawConfidence,
    this.guardrails = const [],
    this.cached = false,
    this.costUnits = 0,
    this.latencyMs = 0,
  });
}

// ─── Calibration Profile ──────────────────────────────────────────────────────

@immutable
class CalibrationProfile {
  final String id;
  final String modelKey;
  final CalibrationDimension dimension;
  final String dimensionValue;
  final double paramA;
  final double paramB;
  final int sampleCount;

  const CalibrationProfile({
    required this.id,
    required this.modelKey,
    required this.dimension,
    required this.dimensionValue,
    this.paramA = 1.0,
    this.paramB = 0.0,
    this.sampleCount = 0,
  });
}

// ─── Cost Budget ──────────────────────────────────────────────────────────────

@immutable
class CostBudget {
  final String workspaceId;
  final CostMetric metric;
  final double budgetLimit;
  final double currentUsage;

  const CostBudget({
    required this.workspaceId,
    required this.metric,
    required this.budgetLimit,
    this.currentUsage = 0,
  });

  double get remainingBudget => budgetLimit - currentUsage;
  bool get exceeded => currentUsage >= budgetLimit;
}

// ─── KG Node ──────────────────────────────────────────────────────────────────

@immutable
class KGNode {
  final String id;
  final String workspaceId;
  final KGNodeType type;
  final String entityId;
  final String projectedFromEvent;

  const KGNode({
    required this.id,
    required this.workspaceId,
    required this.type,
    required this.entityId,
    required this.projectedFromEvent,
  });
}

// ─── KG Edge ──────────────────────────────────────────────────────────────────

@immutable
class KGEdge {
  final String id;
  final String workspaceId;
  final KGEdgeType type;
  final String sourceNodeId;
  final String targetNodeId;
  final bool sensitive;
  final String projectedFromEvent;

  const KGEdge({
    required this.id,
    required this.workspaceId,
    required this.type,
    required this.sourceNodeId,
    required this.targetNodeId,
    required this.sensitive,
    required this.projectedFromEvent,
  });
}
