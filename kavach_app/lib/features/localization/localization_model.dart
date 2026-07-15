/// Platform S6.3 — Localization + Telemetry Completion · Flutter domain model
library;

import 'package:flutter_riverpod/flutter_riverpod.dart';

// ─── Enums ───────────────────────────────────────────────────────────────────

enum SupportedLocale { enIn, hi, mr, ta, te, kn, gu, bn, ml, pa }

enum LocaleStatus { complete, partial, machineTranslated, missing }

enum TextDirection { ltr, rtl }

enum StringCategory { uiLabel, errorMessage, notification, legal, onboarding, help }

enum TelemetrySchema { interaction, navigation, performance, error, featureUsage }

enum TelemetryRetention { sessionOnly, sevenDays, thirtyDays, ninetyDays }

enum PseudonymStrategy { rotatingId, workspaceHash, none }

enum OptOutLevel { fullOptOut, essentialOnly, custom }

// ─── Constants ───────────────────────────────────────────────────────────────

const kSupportedLocalesCount = 10;
const kLocaleStatusCount = 4;
const kTextDirectionCount = 2;
const kStringCategoryCount = 6;
const kTelemetrySchemaCount = 5;
const kTelemetryRetentionCount = 4;
const kPseudonymStrategyCount = 3;
const kOptOutLevelCount = 3;
const kLocalizationRpcCount = 14;
const kLocalizationEventCount = 14;

// ─── Models ──────────────────────────────────────────────────────────────────

class LocaleConfig {
  const LocaleConfig({
    required this.id,
    required this.workspaceId,
    required this.locale,
    required this.direction,
    required this.fallbackLocale,
    required this.status,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String workspaceId;
  final SupportedLocale locale;
  final TextDirection direction;
  final SupportedLocale fallbackLocale;
  final LocaleStatus status;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isComplete => status == LocaleStatus.complete;
  bool get isMissing => status == LocaleStatus.missing;
  bool get isRtl => direction == TextDirection.rtl;
}

class StringEntry {
  const StringEntry({
    required this.id,
    required this.workspaceId,
    required this.locale,
    required this.category,
    required this.key,
    required this.value,
    required this.status,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String workspaceId;
  final SupportedLocale locale;
  final StringCategory category;
  final String key;
  final String value;
  final LocaleStatus status;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isComplete => status == LocaleStatus.complete;
  bool get isMachineTranslated => status == LocaleStatus.machineTranslated;
}

class LocaleCompleteness {
  const LocaleCompleteness({
    required this.locale,
    required this.totalStrings,
    required this.translatedStrings,
    required this.percentage,
    required this.status,
  });

  final SupportedLocale locale;
  final int totalStrings;
  final int translatedStrings;
  final double percentage;
  final LocaleStatus status;
}

class TelemetryEvent {
  const TelemetryEvent({
    required this.id,
    required this.workspaceId,
    required this.schema,
    required this.pseudonymId,
    required this.retention,
    required this.containsContent,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final TelemetrySchema schema;
  final String pseudonymId;
  final TelemetryRetention retention;
  final bool containsContent;
  final DateTime createdAt;
}

class TelemetryPolicy {
  const TelemetryPolicy({
    required this.id,
    required this.workspaceId,
    required this.schema,
    required this.retention,
    required this.pseudonymStrategy,
    required this.optOutLevel,
    required this.contentBlocked,
    required this.published,
    this.publishedAt,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String workspaceId;
  final TelemetrySchema schema;
  final TelemetryRetention retention;
  final PseudonymStrategy pseudonymStrategy;
  final OptOutLevel optOutLevel;
  final bool contentBlocked;
  final bool published;
  final DateTime? publishedAt;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isContentBlocked => contentBlocked;
  bool get isPublished => published;
}

class PseudonymRecord {
  const PseudonymRecord({
    required this.id,
    required this.workspaceId,
    required this.userHash,
    required this.rotatingId,
    required this.strategy,
    required this.rotatedAt,
    required this.expiresAt,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final String userHash;
  final String rotatingId;
  final PseudonymStrategy strategy;
  final DateTime rotatedAt;
  final DateTime expiresAt;
  final DateTime createdAt;

  bool isExpired(DateTime now) => now.isAfter(expiresAt);
}

class OptOutConfig {
  const OptOutConfig({
    required this.id,
    required this.workspaceId,
    required this.level,
    required this.schemasOptedOut,
    this.retentionOverride,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String workspaceId;
  final OptOutLevel level;
  final List<TelemetrySchema> schemasOptedOut;
  final TelemetryRetention? retentionOverride;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isFullyOptedOut => level == OptOutLevel.fullOptOut;
  bool isSchemaOptedOut(TelemetrySchema schema) =>
      schemasOptedOut.contains(schema) || level == OptOutLevel.fullOptOut;
}

// ─── Providers ───────────────────────────────────────────────────────────────

final localeConfigsProvider = StateProvider<List<LocaleConfig>>((_) => []);
final stringEntriesProvider = StateProvider<List<StringEntry>>((_) => []);
final telemetryPoliciesProvider = StateProvider<List<TelemetryPolicy>>((_) => []);
final optOutConfigsProvider = StateProvider<List<OptOutConfig>>((_) => []);

final activeLocalesProvider = Provider<List<LocaleConfig>>((ref) {
  return ref.watch(localeConfigsProvider).where((c) => c.isComplete).toList();
});

final publishedPoliciesProvider = Provider<List<TelemetryPolicy>>((ref) {
  return ref.watch(telemetryPoliciesProvider).where((p) => p.isPublished).toList();
});
