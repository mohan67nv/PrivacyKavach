import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/localization/localization_model.dart';

void main() {
  group('S6.3 Localization — Enums', () {
    test('SupportedLocale has 10 values', () {
      expect(SupportedLocale.values.length, kSupportedLocalesCount);
    });

    test('LocaleStatus has 4 values', () {
      expect(LocaleStatus.values.length, kLocaleStatusCount);
    });

    test('TextDirection has 2 values', () {
      expect(TextDirection.values.length, kTextDirectionCount);
    });

    test('StringCategory has 6 values', () {
      expect(StringCategory.values.length, kStringCategoryCount);
    });

    test('TelemetrySchema has 5 values', () {
      expect(TelemetrySchema.values.length, kTelemetrySchemaCount);
    });

    test('TelemetryRetention has 4 values', () {
      expect(TelemetryRetention.values.length, kTelemetryRetentionCount);
    });

    test('PseudonymStrategy has 3 values', () {
      expect(PseudonymStrategy.values.length, kPseudonymStrategyCount);
    });

    test('OptOutLevel has 3 values', () {
      expect(OptOutLevel.values.length, kOptOutLevelCount);
    });
  });

  group('S6.3 Localization — LocaleConfig', () {
    final config = LocaleConfig(
      id: 'lc-1',
      workspaceId: 'ws-1',
      locale: SupportedLocale.hi,
      direction: TextDirection.ltr,
      fallbackLocale: SupportedLocale.enIn,
      status: LocaleStatus.complete,
      createdAt: DateTime(2026, 1, 1),
      updatedAt: DateTime(2026, 1, 1),
    );

    test('isComplete', () {
      expect(config.isComplete, true);
      expect(config.isMissing, false);
      expect(config.isRtl, false);
    });
  });

  group('S6.3 Localization — StringEntry', () {
    final entry = StringEntry(
      id: 'se-1',
      workspaceId: 'ws-1',
      locale: SupportedLocale.te,
      category: StringCategory.uiLabel,
      key: 'login.btn',
      value: 'లాగిన్',
      status: LocaleStatus.complete,
      createdAt: DateTime(2026, 1, 1),
      updatedAt: DateTime(2026, 1, 1),
    );

    test('isComplete', () {
      expect(entry.isComplete, true);
      expect(entry.isMachineTranslated, false);
    });
  });

  group('S6.3 Localization — TelemetryPolicy', () {
    final policy = TelemetryPolicy(
      id: 'tp-1',
      workspaceId: 'ws-1',
      schema: TelemetrySchema.interaction,
      retention: TelemetryRetention.thirtyDays,
      pseudonymStrategy: PseudonymStrategy.rotatingId,
      optOutLevel: OptOutLevel.essentialOnly,
      contentBlocked: true,
      published: true,
      createdAt: DateTime(2026, 1, 1),
      updatedAt: DateTime(2026, 1, 1),
    );

    test('isContentBlocked and isPublished', () {
      expect(policy.isContentBlocked, true);
      expect(policy.isPublished, true);
    });
  });

  group('S6.3 Localization — PseudonymRecord', () {
    final record = PseudonymRecord(
      id: 'pr-1',
      workspaceId: 'ws-1',
      userHash: 'hash-1',
      rotatingId: 'rot-1',
      strategy: PseudonymStrategy.rotatingId,
      rotatedAt: DateTime(2026, 1, 1),
      expiresAt: DateTime(2026, 1, 8),
      createdAt: DateTime(2026, 1, 1),
    );

    test('isExpired', () {
      expect(record.isExpired(DateTime(2026, 1, 7)), false);
      expect(record.isExpired(DateTime(2026, 1, 9)), true);
    });
  });

  group('S6.3 Localization — OptOutConfig', () {
    final config = OptOutConfig(
      id: 'oc-1',
      workspaceId: 'ws-1',
      level: OptOutLevel.custom,
      schemasOptedOut: [TelemetrySchema.featureUsage],
      createdAt: DateTime(2026, 1, 1),
      updatedAt: DateTime(2026, 1, 1),
    );

    test('isSchemaOptedOut', () {
      expect(config.isSchemaOptedOut(TelemetrySchema.featureUsage), true);
      expect(config.isSchemaOptedOut(TelemetrySchema.interaction), false);
    });

    test('fullOptOut opts out of all', () {
      final full = OptOutConfig(
        id: 'oc-2',
        workspaceId: 'ws-1',
        level: OptOutLevel.fullOptOut,
        schemasOptedOut: [],
        createdAt: DateTime(2026, 1, 1),
        updatedAt: DateTime(2026, 1, 1),
      );
      expect(full.isFullyOptedOut, true);
      expect(full.isSchemaOptedOut(TelemetrySchema.interaction), true);
    });
  });

  group('S6.3 Localization — Constants', () {
    test('RPC count is 14', () {
      expect(kLocalizationRpcCount, 14);
    });

    test('Event count is 14', () {
      expect(kLocalizationEventCount, 14);
    });
  });
}
