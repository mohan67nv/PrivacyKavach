import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/gateway/gateway_model.dart';

void main() {
  group('Guardrail Types', () {
    test('6 types', () {
      expect(GuardrailType.values.length, 6);
    });
    test('includes injection, hallucination, pii leak', () {
      expect(GuardrailType.values, contains(GuardrailType.injectionDetection));
      expect(GuardrailType.values, contains(GuardrailType.hallucinationFlag));
      expect(GuardrailType.values, contains(GuardrailType.piiLeakPrevention));
    });
  });

  group('Guardrail Verdicts', () {
    test('3 verdicts', () {
      expect(GuardrailVerdict.values.length, 3);
    });
    test('pass first, block last', () {
      expect(GuardrailVerdict.values.first, GuardrailVerdict.pass);
      expect(GuardrailVerdict.values.last, GuardrailVerdict.block);
    });
  });

  group('Calibration Dimensions', () {
    test('4 dimensions', () {
      expect(CalibrationDimension.values.length, 4);
    });
    test('includes language, documentClass, deviceTier', () {
      expect(CalibrationDimension.values, contains(CalibrationDimension.language));
      expect(CalibrationDimension.values, contains(CalibrationDimension.documentClass));
      expect(CalibrationDimension.values, contains(CalibrationDimension.deviceTier));
    });
  });

  group('Cost Metrics', () {
    test('3 metrics', () {
      expect(CostMetric.values.length, 3);
    });
  });

  group('KG Node Types', () {
    test('6 types', () {
      expect(KGNodeType.values.length, 6);
    });
    test('includes person, document, consent', () {
      expect(KGNodeType.values, contains(KGNodeType.person));
      expect(KGNodeType.values, contains(KGNodeType.document));
      expect(KGNodeType.values, contains(KGNodeType.consent));
    });
  });

  group('KG Edge Types', () {
    test('8 types', () {
      expect(KGEdgeType.values.length, 8);
    });
    test('2 sensitive edges', () {
      expect(kSensitiveEdges.length, 2);
      expect(kSensitiveEdges, contains(KGEdgeType.consentedTo));
      expect(kSensitiveEdges, contains(KGEdgeType.sharedWith));
    });
  });

  group('GatewayResponse', () {
    test('constructs with defaults', () {
      const resp = GatewayResponse(
        requestId: 'r1',
        execution: AIExecution.onDevice,
        modelKey: 'classify',
        modelVersion: 'v2',
        calibratedConfidence: 0.92,
        rawConfidence: 0.88,
      );
      expect(resp.cached, false);
      expect(resp.costUnits, 0);
      expect(resp.guardrails, isEmpty);
    });
  });

  group('CalibrationProfile', () {
    test('constructs with defaults', () {
      const p = CalibrationProfile(
        id: 'cp1',
        modelKey: 'ocr',
        dimension: CalibrationDimension.language,
        dimensionValue: 'hi',
      );
      expect(p.paramA, 1.0);
      expect(p.paramB, 0.0);
      expect(p.sampleCount, 0);
    });
  });

  group('CostBudget', () {
    test('computes remaining and exceeded', () {
      const b = CostBudget(
        workspaceId: 'w1',
        metric: CostMetric.inferenceCount,
        budgetLimit: 1000,
        currentUsage: 450,
      );
      expect(b.remainingBudget, 550);
      expect(b.exceeded, false);
    });

    test('exceeded when at limit', () {
      const b = CostBudget(
        workspaceId: 'w1',
        metric: CostMetric.tokenCount,
        budgetLimit: 100,
        currentUsage: 100,
      );
      expect(b.exceeded, true);
      expect(b.remainingBudget, 0);
    });
  });

  group('KGNode', () {
    test('constructs correctly', () {
      const n = KGNode(
        id: 'n1',
        workspaceId: 'w1',
        type: KGNodeType.document,
        entityId: 'd1',
        projectedFromEvent: 'document.classified',
      );
      expect(n.type, KGNodeType.document);
    });
  });

  group('KGEdge', () {
    test('constructs with sensitive flag', () {
      const e = KGEdge(
        id: 'e1',
        workspaceId: 'w1',
        type: KGEdgeType.consentedTo,
        sourceNodeId: 'n1',
        targetNodeId: 'n2',
        sensitive: true,
        projectedFromEvent: 'consent.granted',
      );
      expect(e.sensitive, true);
    });
  });
}
