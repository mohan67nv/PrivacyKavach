import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/copilot/copilot_model.dart';

void main() {
  group('Copilot Scopes', () {
    test('6 scopes', () {
      expect(CopilotScope.values.length, 6);
    });
    test('includes workspace, document, consent, score', () {
      expect(CopilotScope.values, contains(CopilotScope.workspace));
      expect(CopilotScope.values, contains(CopilotScope.document));
      expect(CopilotScope.values, contains(CopilotScope.consent));
      expect(CopilotScope.values, contains(CopilotScope.score));
    });
  });

  group('Copilot Roles', () {
    test('3 roles', () {
      expect(CopilotRole.values.length, 3);
    });
    test('user first, system last', () {
      expect(CopilotRole.values.first, CopilotRole.user);
      expect(CopilotRole.values.last, CopilotRole.system);
    });
  });

  group('Citation Types', () {
    test('6 types', () {
      expect(CitationType.values.length, 6);
    });
    test('includes document, event, kgNode', () {
      expect(CitationType.values, contains(CitationType.document));
      expect(CitationType.values, contains(CitationType.event));
      expect(CitationType.values, contains(CitationType.kgNode));
    });
  });

  group('Response Statuses', () {
    test('4 statuses', () {
      expect(CopilotResponseStatus.values.length, 4);
    });
    test('answered first, error last', () {
      expect(CopilotResponseStatus.values.first, CopilotResponseStatus.answered);
      expect(CopilotResponseStatus.values.last, CopilotResponseStatus.error);
    });
  });

  group('Abstention Reasons', () {
    test('6 reasons', () {
      expect(AbstentionReason.values.length, 6);
    });
    test('includes insufficient, low confidence, guardrail', () {
      expect(AbstentionReason.values, contains(AbstentionReason.insufficientContext));
      expect(AbstentionReason.values, contains(AbstentionReason.lowConfidence));
      expect(AbstentionReason.values, contains(AbstentionReason.guardrailBlocked));
    });
  });

  group('Insight Types', () {
    test('8 types', () {
      expect(InsightType.values.length, 8);
    });
    test('includes risk, recommendation, compliance, anomaly', () {
      expect(InsightType.values, contains(InsightType.riskDetected));
      expect(InsightType.values, contains(InsightType.recommendation));
      expect(InsightType.values, contains(InsightType.complianceGap));
      expect(InsightType.values, contains(InsightType.anomaly));
    });
  });

  group('Insight Actions', () {
    test('3 actions: fix, ignore, learnMore', () {
      expect(InsightAction.values.length, 3);
      expect(InsightAction.values[0], InsightAction.fix);
      expect(InsightAction.values[1], InsightAction.ignore);
      expect(InsightAction.values[2], InsightAction.learnMore);
    });
  });

  group('Insight Priorities', () {
    test('4 priorities', () {
      expect(InsightPriority.values.length, 4);
    });
    test('critical first, low last', () {
      expect(InsightPriority.values.first, InsightPriority.critical);
      expect(InsightPriority.values.last, InsightPriority.low);
    });
  });

  group('Insight Statuses', () {
    test('5 statuses', () {
      expect(InsightStatus.values.length, 5);
    });
    test('active first, expired last', () {
      expect(InsightStatus.values.first, InsightStatus.active);
      expect(InsightStatus.values.last, InsightStatus.expired);
    });
  });

  group('Eval Metrics', () {
    test('6 metrics', () {
      expect(EvalMetric.values.length, 6);
    });
    test('includes accuracy, citationRecall, hallucinationRate', () {
      expect(EvalMetric.values, contains(EvalMetric.accuracy));
      expect(EvalMetric.values, contains(EvalMetric.citationRecall));
      expect(EvalMetric.values, contains(EvalMetric.hallucinationRate));
    });
  });

  group('Eval Verdicts', () {
    test('3 verdicts', () {
      expect(EvalVerdict.values.length, 3);
    });
    test('pass first, degraded last', () {
      expect(EvalVerdict.values.first, EvalVerdict.pass);
      expect(EvalVerdict.values.last, EvalVerdict.degraded);
    });
  });

  group('CopilotResponse', () {
    test('answered response', () {
      const resp = CopilotResponse(
        conversationId: 'c1',
        messageId: 'm1',
        status: CopilotResponseStatus.answered,
        content: 'Document classified as PAN because...',
        confidence: 0.92,
        modelKey: 'copilot',
        modelVersion: 'v1',
      );
      expect(resp.isAnswered, true);
      expect(resp.isAbstained, false);
      expect(resp.costUnits, 0);
      expect(resp.citations, isEmpty);
    });

    test('abstained response', () {
      const resp = CopilotResponse(
        conversationId: 'c1',
        messageId: 'm2',
        status: CopilotResponseStatus.abstained,
        content: '',
        abstentionReason: AbstentionReason.insufficientContext,
      );
      expect(resp.isAbstained, true);
      expect(resp.isAnswered, false);
      expect(resp.abstentionReason, AbstentionReason.insufficientContext);
    });
  });

  group('Insight', () {
    test('constructs with defaults', () {
      const i = Insight(
        id: 'i1',
        workspaceId: 'w1',
        type: InsightType.riskDetected,
        title: 'Unencrypted PII',
        explanation: '3 docs without E2EE',
        priority: InsightPriority.high,
      );
      expect(i.status, InsightStatus.active);
      expect(i.isActionable, true);
      expect(i.actionTaken, null);
      expect(i.citations, isEmpty);
    });

    test('not actionable when fixed', () {
      const i = Insight(
        id: 'i1',
        workspaceId: 'w1',
        type: InsightType.recommendation,
        title: 'Enable MFA',
        explanation: 'MFA reduces risk',
        priority: InsightPriority.medium,
        status: InsightStatus.fixed,
        actionTaken: InsightAction.fix,
      );
      expect(i.isActionable, false);
    });
  });

  group('EvalRun', () {
    test('pass verdict', () {
      const e = EvalRun(
        id: 'e1',
        modelKey: 'copilot',
        modelVersion: 'v2',
        datasetId: 'qa-v1',
        verdict: EvalVerdict.pass,
      );
      expect(e.passed, true);
      expect(e.metrics, isEmpty);
    });

    test('fail verdict', () {
      const e = EvalRun(
        id: 'e2',
        modelKey: 'copilot',
        modelVersion: 'v3',
        datasetId: 'qa-v1',
        verdict: EvalVerdict.fail,
      );
      expect(e.passed, false);
    });
  });

  group('Citation', () {
    test('constructs with defaults', () {
      const c = Citation(
        type: CitationType.document,
        entityId: 'd1',
        snippet: 'PAN: ABCDE1234F',
      );
      expect(c.confidence, 0.0);
    });

    test('constructs with confidence', () {
      const c = Citation(
        type: CitationType.kgNode,
        entityId: 'n1',
        snippet: 'Person node',
        confidence: 0.95,
      );
      expect(c.confidence, 0.95);
    });
  });
}
