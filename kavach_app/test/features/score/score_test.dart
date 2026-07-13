import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/score/score_model.dart';

void main() {
  group('Score Scopes', () {
    test('3 scopes', () {
      expect(ScoreScope.values.length, 3);
    });

    test('personal first, organization last', () {
      expect(ScoreScope.values.first, ScoreScope.personal);
      expect(ScoreScope.values.last, ScoreScope.organization);
    });
  });

  group('Score Signals', () {
    test('12 signals', () {
      expect(ScoreSignal.values.length, 12);
    });

    test('includes all expected signals', () {
      expect(ScoreSignal.values, contains(ScoreSignal.consentCoverage));
      expect(ScoreSignal.values, contains(ScoreSignal.consentExpiry));
      expect(ScoreSignal.values, contains(ScoreSignal.retentionCompliance));
      expect(ScoreSignal.values, contains(ScoreSignal.sharingExposure));
      expect(ScoreSignal.values, contains(ScoreSignal.encryptionCoverage));
      expect(ScoreSignal.values, contains(ScoreSignal.systemExposure));
      expect(ScoreSignal.values, contains(ScoreSignal.documentClassification));
      expect(ScoreSignal.values, contains(ScoreSignal.piiProtection));
      expect(ScoreSignal.values, contains(ScoreSignal.accessControl));
      expect(ScoreSignal.values, contains(ScoreSignal.auditCompleteness));
      expect(ScoreSignal.values, contains(ScoreSignal.policyCompliance));
      expect(ScoreSignal.values, contains(ScoreSignal.dataMinimization));
    });
  });

  group('Signal Categories', () {
    test('7 categories', () {
      expect(SignalCategory.values.length, 7);
    });

    test('every signal maps to a category', () {
      for (final signal in ScoreSignal.values) {
        expect(kSignalToCategory.containsKey(signal), true,
            reason: 'missing mapping for $signal');
      }
    });

    test('consent signals map to consent category', () {
      expect(kSignalToCategory[ScoreSignal.consentCoverage],
          SignalCategory.consent);
      expect(
          kSignalToCategory[ScoreSignal.consentExpiry], SignalCategory.consent);
    });
  });

  group('Score Grades', () {
    test('5 grades', () {
      expect(ScoreGrade.values.length, 5);
    });

    test('A first, F last', () {
      expect(ScoreGrade.values.first, ScoreGrade.A);
      expect(ScoreGrade.values.last, ScoreGrade.F);
    });

    test('thresholds has 5 entries', () {
      expect(kGradeThresholds.length, 5);
    });

    test('gradeFromScore returns correct grades', () {
      expect(gradeFromScore(100), ScoreGrade.A);
      expect(gradeFromScore(95), ScoreGrade.A);
      expect(gradeFromScore(90), ScoreGrade.A);
      expect(gradeFromScore(89), ScoreGrade.B);
      expect(gradeFromScore(75), ScoreGrade.B);
      expect(gradeFromScore(74), ScoreGrade.C);
      expect(gradeFromScore(60), ScoreGrade.C);
      expect(gradeFromScore(59), ScoreGrade.D);
      expect(gradeFromScore(40), ScoreGrade.D);
      expect(gradeFromScore(39), ScoreGrade.F);
      expect(gradeFromScore(0), ScoreGrade.F);
    });
  });

  group('Risk Levels', () {
    test('4 levels', () {
      expect(RiskLevel.values.length, 4);
    });

    test('low first, critical last', () {
      expect(RiskLevel.values.first, RiskLevel.low);
      expect(RiskLevel.values.last, RiskLevel.critical);
    });
  });

  group('Recommendation Priorities', () {
    test('3 priorities', () {
      expect(RecommendationPriority.values.length, 3);
    });

    test('urgent first, suggested last', () {
      expect(RecommendationPriority.values.first,
          RecommendationPriority.urgent);
      expect(RecommendationPriority.values.last,
          RecommendationPriority.suggested);
    });
  });

  group('Score Trends', () {
    test('3 trends', () {
      expect(ScoreTrend.values.length, 3);
    });

    test('includes improving/stable/declining', () {
      expect(ScoreTrend.values, contains(ScoreTrend.improving));
      expect(ScoreTrend.values, contains(ScoreTrend.stable));
      expect(ScoreTrend.values, contains(ScoreTrend.declining));
    });
  });

  group('Privacy Center Sections', () {
    test('9 sections', () {
      expect(PrivacyCenterSection.values.length, 9);
    });

    test('includes all expected sections', () {
      expect(PrivacyCenterSection.values,
          contains(PrivacyCenterSection.scoreOverview));
      expect(PrivacyCenterSection.values,
          contains(PrivacyCenterSection.signalBreakdown));
      expect(PrivacyCenterSection.values,
          contains(PrivacyCenterSection.trendHistory));
      expect(PrivacyCenterSection.values,
          contains(PrivacyCenterSection.recommendations));
      expect(PrivacyCenterSection.values,
          contains(PrivacyCenterSection.risks));
      expect(PrivacyCenterSection.values,
          contains(PrivacyCenterSection.consentStatus));
      expect(PrivacyCenterSection.values,
          contains(PrivacyCenterSection.retentionStatus));
      expect(PrivacyCenterSection.values,
          contains(PrivacyCenterSection.sharingStatus));
      expect(PrivacyCenterSection.values,
          contains(PrivacyCenterSection.methodology));
    });
  });

  group('Default Signal Weights', () {
    test('every signal has a weight', () {
      for (final signal in ScoreSignal.values) {
        expect(kDefaultSignalWeights.containsKey(signal), true,
            reason: 'missing weight for $signal');
        expect(kDefaultSignalWeights[signal]! > 0, true,
            reason: 'weight for $signal must be positive');
      }
    });

    test('total weight is 100', () {
      expect(kTotalWeight, 100);
      final sum = kDefaultSignalWeights.values.reduce((a, b) => a + b);
      expect(sum, 100);
    });
  });

  group('SignalResult', () {
    test('constructs with required fields', () {
      const sr = SignalResult(
        signal: ScoreSignal.consentCoverage,
        category: SignalCategory.consent,
        subscore: 85,
        weight: 15,
        weightedScore: 12.75,
        attribution: '14 of 16 purposes have active consent',
      );
      expect(sr.subscore, 85);
      expect(sr.recommendation, isNull);
      expect(sr.riskLevel, RiskLevel.low);
    });

    test('constructs with optional recommendation', () {
      const sr = SignalResult(
        signal: ScoreSignal.encryptionCoverage,
        category: SignalCategory.encryption,
        subscore: 50,
        weight: 12,
        weightedScore: 6.0,
        attribution: '6 of 12 docs encrypted',
        recommendation: 'Enable E2EE for remaining documents',
        riskLevel: RiskLevel.high,
      );
      expect(sr.recommendation, isNotNull);
      expect(sr.riskLevel, RiskLevel.high);
    });
  });

  group('ScoreSnapshot', () {
    test('constructs with defaults', () {
      const snap = ScoreSnapshot(
        id: 's1',
        workspaceId: 'w1',
        scope: ScoreScope.workspace,
        totalScore: 78,
        grade: ScoreGrade.B,
        computedAt: '2026-07-13T00:00:00Z',
      );
      expect(snap.grade, ScoreGrade.B);
      expect(snap.signals, isEmpty);
      expect(snap.previousScore, isNull);
      expect(snap.trend, ScoreTrend.stable);
    });

    test('constructs with previous score', () {
      const snap = ScoreSnapshot(
        id: 's2',
        workspaceId: 'w1',
        scope: ScoreScope.personal,
        totalScore: 85,
        grade: ScoreGrade.B,
        previousScore: 72,
        previousGrade: ScoreGrade.C,
        trend: ScoreTrend.improving,
        computedAt: '2026-07-13T00:00:00Z',
      );
      expect(snap.previousScore, 72);
      expect(snap.trend, ScoreTrend.improving);
    });
  });

  group('PrivacyRecommendation', () {
    test('constructs with defaults', () {
      const rec = PrivacyRecommendation(
        id: 'r1',
        signal: ScoreSignal.encryptionCoverage,
        priority: RecommendationPriority.important,
        title: 'Enable E2EE',
        description: '12 classified documents lack encryption',
        impact: 5.5,
      );
      expect(rec.dismissed, false);
      expect(rec.actionUrl, isNull);
    });
  });

  group('ScoreTrendPoint', () {
    test('holds score, grade, and timestamp', () {
      const tp = ScoreTrendPoint(
        score: 72,
        grade: ScoreGrade.C,
        computedAt: '2026-07-12T00:00:00Z',
      );
      expect(tp.grade, ScoreGrade.C);
      expect(tp.score, 72);
    });
  });

  group('PrivacyRisk', () {
    test('constructs with defaults', () {
      const risk = PrivacyRisk(
        id: 'risk1',
        workspaceId: 'w1',
        signal: ScoreSignal.sharingExposure,
        riskLevel: RiskLevel.high,
        title: 'Documents shared without consent',
        description: '3 documents shared with expired consent',
      );
      expect(risk.affectedItems, 0);
      expect(risk.mitigated, false);
    });

    test('constructs with affected items', () {
      const risk = PrivacyRisk(
        id: 'risk2',
        workspaceId: 'w1',
        signal: ScoreSignal.piiProtection,
        riskLevel: RiskLevel.critical,
        title: 'Unprotected PII',
        description: '5 documents with unmasked PII',
        affectedItems: 5,
      );
      expect(risk.affectedItems, 5);
    });
  });

  group('ScoreAnalyticsPeriod', () {
    test('constructs correctly', () {
      const period = ScoreAnalyticsPeriod(
        id: 'a1',
        workspaceId: 'w1',
        scope: ScoreScope.workspace,
        period: 'weekly',
        periodStart: '2026-07-07',
        periodEnd: '2026-07-13',
        avgScore: 78.5,
        minScore: 72.0,
        maxScore: 85.0,
        snapshotCount: 7,
        topSignal: ScoreSignal.consentCoverage,
        bottomSignal: ScoreSignal.encryptionCoverage,
      );
      expect(period.snapshotCount, 7);
      expect(period.topSignal, ScoreSignal.consentCoverage);
    });
  });

  group('ScoreMethodology', () {
    test('constructs correctly', () {
      const m = ScoreMethodology(
        id: 'm1',
        version: 1,
        signal: ScoreSignal.consentCoverage,
        title: 'Consent Coverage',
        description: 'Measures what fraction of purposes have active consent',
        formula: '(active_consents / total_purposes) * 100',
        defaultWeight: 15,
        dataSources: ['consents', 'purposes'],
      );
      expect(m.version, 1);
      expect(m.active, true);
      expect(m.dataSources.length, 2);
    });
  });
}
