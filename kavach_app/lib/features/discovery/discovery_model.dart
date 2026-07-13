import 'package:flutter/foundation.dart';

// ─── Policy Families ─────────────────────────────────────────────────────────

enum PolicyFamily { retention, consent, encryption, sharing, deletion, storage, audit, classification }

// ─── Policy Statuses ─────────────────────────────────────────────────────────

enum PolicyStatus { draft, active, retired, superseded }

// ─── Conflict Resolutions ────────────────────────────────────────────────────

enum ConflictResolution { mostRestrictive, mostPermissive, explicitPriority, newestWins }

// ─── Obligation Types ────────────────────────────────────────────────────────

enum ObligationType { retainUntil, deleteAfter, encrypt, requireConsent, restrictSharing, auditAccess, reclassify, notifyBreach }

// ─── Obligation Statuses ─────────────────────────────────────────────────────

enum ObligationStatus { pending, active, fulfilled, violated, overdue, waived }

// ─── Obligation Targets ──────────────────────────────────────────────────────

enum ObligationTarget { document, score, recommendation, notification, deletionRequest }

// ─── Evaluation Verdicts ─────────────────────────────────────────────────────

enum EvaluationVerdict { compliant, warning, violated, notApplicable }

// ─── Discovery Sources ───────────────────────────────────────────────────────

enum DiscoverySource { photosGallery, downloadsFolder, documentsFolder, customFolder, screenshots }

// ─── Discovery Statuses ──────────────────────────────────────────────────────

enum DiscoveryStatus { idle, scanning, paused, completed, error }

// ─── Discovery Cadences ──────────────────────────────────────────────────────

enum DiscoveryCadence { manual, daily, weekly, onChange }

// ─── Battery Modes ───────────────────────────────────────────────────────────

enum BatteryMode { unrestricted, chargingOnly, above50Percent }

// ─── Policy Rule ─────────────────────────────────────────────────────────────

@immutable
class PolicyRule {
  final String id;
  final String workspaceId;
  final PolicyFamily family;
  final String name;
  final int version;
  final PolicyStatus status;
  final ConflictResolution conflictResolution;
  final int priority;
  final String provenance;
  final String? citedRegulation;

  const PolicyRule({
    required this.id,
    required this.workspaceId,
    required this.family,
    required this.name,
    this.version = 1,
    this.status = PolicyStatus.draft,
    this.conflictResolution = ConflictResolution.mostRestrictive,
    this.priority = 100,
    this.provenance = 'workspace',
    this.citedRegulation,
  });

  bool get isActive => status == PolicyStatus.active;
}

// ─── Obligation ──────────────────────────────────────────────────────────────

@immutable
class Obligation {
  final String id;
  final ObligationType type;
  final ObligationTarget target;
  final ObligationStatus status;
  final DateTime? dueDate;

  const Obligation({
    required this.id,
    required this.type,
    required this.target,
    this.status = ObligationStatus.pending,
    this.dueDate,
  });

  bool get isOverdue => status == ObligationStatus.overdue;
  bool get isFulfilled => status == ObligationStatus.fulfilled;
}

// ─── Discovery Config ────────────────────────────────────────────────────────

@immutable
class DiscoveryConfig {
  final String id;
  final DiscoverySource source;
  final DiscoveryCadence cadence;
  final BatteryMode batteryMode;
  final bool permissionGranted;
  final bool enabled;

  const DiscoveryConfig({
    required this.id,
    required this.source,
    this.cadence = DiscoveryCadence.manual,
    this.batteryMode = BatteryMode.above50Percent,
    this.permissionGranted = false,
    this.enabled = true,
  });

  bool get canRun => permissionGranted && enabled;
}

// ─── Discovery Run ───────────────────────────────────────────────────────────

@immutable
class DiscoveryRun {
  final String id;
  final String configId;
  final DiscoveryStatus status;
  final int filesScanned;
  final int piiFound;
  final String? pausedReason;

  const DiscoveryRun({
    required this.id,
    required this.configId,
    this.status = DiscoveryStatus.idle,
    this.filesScanned = 0,
    this.piiFound = 0,
    this.pausedReason,
  });

  bool get isRunning => status == DiscoveryStatus.scanning;
  bool get isPaused => status == DiscoveryStatus.paused;
}
