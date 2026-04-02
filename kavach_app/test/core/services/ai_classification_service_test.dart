import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/core/services/ai_classification_service.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  late AIClassificationService classificationService;

  setUp(() {
    classificationService = AIClassificationService();
  });

  tearDown(() async {
    await classificationService.dispose();
  });

  group('AIClassificationService Text Matching', () {
    test('Identifies Aadhaar pattern correctly', () async {
      const text = 'Here is my document. The number is 1234 5678 9012. Please verify.';
      
      final result = await classificationService.classifyText(text);

      expect(result.piiType, equals(PIIType.aadhaar));
      expect(result.confidence, equals(0.95));
    });

    test('Identifies PAN pattern correctly', () async {
      const text = 'My PAN number is ABCDE1234F.';
      
      final result = await classificationService.classifyText(text);

      expect(result.piiType, equals(PIIType.pan));
      expect(result.confidence, equals(0.95));
    });

    test('Returns None for safe text', () async {
      const text = 'This is a normal grocery list: milk, eggs, bread.';
      
      final result = await classificationService.classifyText(text);

      expect(result.piiType, equals(PIIType.none));
    });

    test('Identifies PAN pattern correctly even with lowercase', () async {
      const text = 'my pan number is abcde1234f.';
      
      final result = await classificationService.classifyText(text);

      expect(result.piiType, equals(PIIType.pan));
      expect(result.confidence, equals(0.95));
    });
  });
}
