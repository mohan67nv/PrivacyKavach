import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/scanner/scanner_model.dart';

void main() {
  group('Scanner Sources', () {
    test('4 scanner sources', () {
      expect(ScannerSource.values.length, 4);
    });
  });

  group('Pipeline Stages', () {
    test('11 pipeline stages', () {
      expect(PipelineStage.values.length, 11);
    });

    test('capture first, recommend last', () {
      expect(PipelineStage.values.first, PipelineStage.capture);
      expect(PipelineStage.values.last, PipelineStage.recommend);
    });

    test('OCR before classify before PII', () {
      final ocrIdx = PipelineStage.values.indexOf(PipelineStage.ocr);
      final classifyIdx = PipelineStage.values.indexOf(PipelineStage.classify);
      final piiIdx = PipelineStage.values.indexOf(PipelineStage.piiDetect);
      expect(ocrIdx, lessThan(classifyIdx));
      expect(classifyIdx, lessThan(piiIdx));
    });

    test('dedup before recommend', () {
      final dedupIdx = PipelineStage.values.indexOf(PipelineStage.dedup);
      final recIdx = PipelineStage.values.indexOf(PipelineStage.recommend);
      expect(dedupIdx, lessThan(recIdx));
    });
  });

  group('Preprocessing', () {
    test('6 preprocess operations', () {
      expect(PreprocessOp.values.length, 6);
    });
  });

  group('Document Types', () {
    test('16 document types', () {
      expect(DocumentType.values.length, 16);
    });

    test('includes aadhaar, pan, unknown', () {
      expect(DocumentType.values, contains(DocumentType.aadhaar));
      expect(DocumentType.values, contains(DocumentType.pan));
      expect(DocumentType.values, contains(DocumentType.unknown));
    });
  });

  group('PII Fields', () {
    test('15 PII fields', () {
      expect(PIIField.values.length, 15);
    });

    test('includes aadhaar_number, pan_number, photo', () {
      expect(PIIField.values, contains(PIIField.aadhaarNumber));
      expect(PIIField.values, contains(PIIField.panNumber));
      expect(PIIField.values, contains(PIIField.photo));
    });
  });

  group('Confidence', () {
    test('thresholds are ordered', () {
      expect(kDefaultConfidenceThresholds.high,
          greaterThan(kDefaultConfidenceThresholds.medium));
      expect(kDefaultConfidenceThresholds.medium,
          greaterThan(kDefaultConfidenceThresholds.low));
      expect(kDefaultConfidenceThresholds.low,
          greaterThan(kDefaultConfidenceThresholds.reject));
    });

    test('classifyConfidence returns correct levels', () {
      expect(classifyConfidence(0.95), ConfidenceLevel.high);
      expect(classifyConfidence(0.80), ConfidenceLevel.medium);
      expect(classifyConfidence(0.60), ConfidenceLevel.low);
      expect(classifyConfidence(0.20), ConfidenceLevel.uncertain);
    });

    test('boundary values', () {
      expect(classifyConfidence(0.90), ConfidenceLevel.high);
      expect(classifyConfidence(0.70), ConfidenceLevel.medium);
      expect(classifyConfidence(0.50), ConfidenceLevel.low);
      expect(classifyConfidence(0.30), ConfidenceLevel.uncertain);
    });
  });

  group('Decisions', () {
    test('6 scanner decisions', () {
      expect(ScannerDecision.values.length, 6);
    });
  });

  group('Recommendations', () {
    test('3 recommendations', () {
      expect(ScannerRecommendation.values.length, 3);
    });

    test('recommendFromConfidence maps correctly', () {
      expect(
          recommendFromConfidence(0.95), ScannerRecommendation.protect);
      expect(
          recommendFromConfidence(0.75), ScannerRecommendation.review);
      expect(
          recommendFromConfidence(0.40), ScannerRecommendation.ignore);
      expect(
          recommendFromConfidence(0.10), ScannerRecommendation.ignore);
    });

    test('high confidence always recommends protect', () {
      expect(
          recommendFromConfidence(0.90), ScannerRecommendation.protect);
      expect(
          recommendFromConfidence(0.99), ScannerRecommendation.protect);
      expect(
          recommendFromConfidence(1.0), ScannerRecommendation.protect);
    });
  });

  group('Device Tier Budgets', () {
    test('3 tier budgets', () {
      expect(kTierBudgets.length, 3);
      expect(DeviceTier.values.length, 3);
    });

    test('decreasing scan times (low > mid > high)', () {
      final low = budgetForTier(DeviceTier.low);
      final mid = budgetForTier(DeviceTier.mid);
      final high = budgetForTier(DeviceTier.high);
      expect(low.maxScanTimeMs, greaterThan(mid.maxScanTimeMs));
      expect(mid.maxScanTimeMs, greaterThan(high.maxScanTimeMs));
    });

    test('increasing capabilities (low < high)', () {
      final low = budgetForTier(DeviceTier.low);
      final high = budgetForTier(DeviceTier.high);
      expect(high.maxMemoryMb, greaterThan(low.maxMemoryMb));
      expect(high.maxBatchSize, greaterThan(low.maxBatchSize));
      expect(high.ocrConcurrency, greaterThan(low.ocrConcurrency));
    });

    test('low uses tiny model, high uses full', () {
      expect(budgetForTier(DeviceTier.low).modelSize, ModelSize.tiny);
      expect(budgetForTier(DeviceTier.high).modelSize, ModelSize.full);
    });
  });

  group('Session Status', () {
    test('5 session statuses', () {
      expect(ScanSessionStatus.values.length, 5);
    });
  });

  group('Languages', () {
    test('10 supported languages', () {
      expect(kSupportedLanguages.length, 10);
    });

    test('includes English and Hindi', () {
      expect(kSupportedLanguages, contains('en'));
      expect(kSupportedLanguages, contains('hi'));
    });
  });
}
