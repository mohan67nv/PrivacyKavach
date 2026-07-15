/// Platform S5.4 — EA Surfaces · Flutter domain model
library;

import 'package:flutter_riverpod/flutter_riverpod.dart';

// ─── Enums ───────────────────────────────────────────────────────────────────

enum EaFeature { advancedAutomation, eSign, desktopAgent, browserExtension, onPremRelay }

enum EaStatus { announced, waitlistOpen, limitedAccess, generalAccess, sunset }

enum WaitlistStatus { notJoined, joined, approved, active, declined }

enum AutomationTrigger { policyViolation, schedule, thresholdBreach, manual }

enum AutomationAction { notify, flag, quarantine, escalate, autoRemediate }

enum ApprovalRequirement { none, singleApprover, multiApprover, adminOnly }

enum CardDisplayMode { teaser, waitlistForm, comingSoon, learnMore }

// ─── Models ──────────────────────────────────────────────────────────────────

class EaFeatureRecord {
  const EaFeatureRecord({
    required this.id,
    required this.feature,
    required this.status,
    required this.title,
    required this.description,
    this.announcedAt,
    this.waitlistOpensAt,
    required this.createdAt,
  });

  final String id;
  final EaFeature feature;
  final EaStatus status;
  final String title;
  final String description;
  final DateTime? announcedAt;
  final DateTime? waitlistOpensAt;
  final DateTime createdAt;

  bool get isAvailable => status == EaStatus.limitedAccess || status == EaStatus.generalAccess;
  bool get isWaitlistOpen => status == EaStatus.waitlistOpen;
  bool get isComingSoon => status == EaStatus.announced;
  bool get isSunset => status == EaStatus.sunset;
}

class WaitlistEntry {
  const WaitlistEntry({
    required this.id,
    required this.workspaceId,
    required this.feature,
    required this.userId,
    required this.status,
    this.position,
    required this.joinedAt,
    this.approvedAt,
  });

  final String id;
  final String workspaceId;
  final EaFeature feature;
  final String userId;
  final WaitlistStatus status;
  final int? position;
  final DateTime joinedAt;
  final DateTime? approvedAt;

  bool get isJoined => status == WaitlistStatus.joined;
  bool get isApproved => status == WaitlistStatus.approved;
  bool get isActive => status == WaitlistStatus.active;
  bool get isDeclined => status == WaitlistStatus.declined;
}

class AutomationRule {
  const AutomationRule({
    required this.id,
    required this.workspaceId,
    required this.name,
    required this.trigger,
    required this.action,
    required this.approvalRequirement,
    this.policyId,
    required this.enabled,
    required this.createdBy,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final String name;
  final AutomationTrigger trigger;
  final AutomationAction action;
  final ApprovalRequirement approvalRequirement;
  final String? policyId;
  final bool enabled;
  final String createdBy;
  final DateTime createdAt;

  bool get isActive => enabled;
  bool get requiresApproval => approvalRequirement != ApprovalRequirement.none;
  bool get isPolicyGated => policyId != null;
  bool get isAutoRemediate => action == AutomationAction.autoRemediate;
}

class AutomationExecution {
  const AutomationExecution({
    required this.id,
    required this.workspaceId,
    required this.ruleId,
    required this.triggerEvent,
    required this.action,
    required this.status,
    this.approvedBy,
    this.executedAt,
    this.blockedReason,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final String ruleId;
  final String triggerEvent;
  final AutomationAction action;
  final String status;
  final String? approvedBy;
  final DateTime? executedAt;
  final String? blockedReason;
  final DateTime createdAt;

  bool get isPendingApproval => status == 'pending_approval';
  bool get wasBlocked => status == 'blocked';
  bool get wasExecuted => status == 'executed';
  bool get wasApproved => status == 'approved';
}

class EaCard {
  const EaCard({
    required this.id,
    required this.feature,
    required this.displayMode,
    required this.title,
    required this.subtitle,
    required this.ctaLabel,
    this.ctaUrl,
    required this.priority,
    required this.active,
  });

  final String id;
  final EaFeature feature;
  final CardDisplayMode displayMode;
  final String title;
  final String subtitle;
  final String ctaLabel;
  final String? ctaUrl;
  final int priority;
  final bool active;

  bool get isTeaser => displayMode == CardDisplayMode.teaser;
  bool get isWaitlistForm => displayMode == CardDisplayMode.waitlistForm;
  bool get isComingSoon => displayMode == CardDisplayMode.comingSoon;
}

// ─── Providers ───────────────────────────────────────────────────────────────

final eaFeaturesProvider = StateProvider<List<EaFeatureRecord>>((_) => []);
final waitlistEntriesProvider = StateProvider<List<WaitlistEntry>>((_) => []);
final automationRulesProvider = StateProvider<List<AutomationRule>>((_) => []);
final eaCardsProvider = StateProvider<List<EaCard>>((_) => []);

final availableFeaturesProvider = Provider<List<EaFeatureRecord>>((ref) {
  return ref.watch(eaFeaturesProvider).where((f) => f.isAvailable).toList();
});

final activeAutomationsProvider = Provider<List<AutomationRule>>((ref) {
  return ref.watch(automationRulesProvider).where((r) => r.isActive).toList();
});
