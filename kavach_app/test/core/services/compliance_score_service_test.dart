import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:kavach_app/core/services/compliance_score_service.dart';

class MockSupabaseClient extends Mock implements SupabaseClient {}
class MockFunctionsClient extends Mock implements FunctionsClient {}
class MockFunctionResponse extends Mock implements FunctionResponse {}

void main() {
  late ComplianceScoreService service;
  late MockSupabaseClient mockClient;
  late MockFunctionsClient mockFunctions;

  setUp(() {
    mockClient = MockSupabaseClient();
    mockFunctions = MockFunctionsClient();
    when(() => mockClient.functions).thenReturn(mockFunctions);
    service = ComplianceScoreService(mockClient);
  });

  group('ComplianceScoreService', () {
    test('getComplianceScore returns data on success', () async {
      final mockResponse = MockFunctionResponse();
      when(() => mockResponse.status).thenReturn(200);
      when(() => mockResponse.data).thenReturn({'score': 85});

      when(() => mockFunctions.invoke('compute-compliance-score', method: HttpMethod.post))
          .thenAnswer((_) async => mockResponse);

      final result = await service.getComplianceScore();

      expect(result['score'], 85);
      verify(() => mockFunctions.invoke('compute-compliance-score', method: HttpMethod.post)).called(1);
    });

    test('getComplianceScore throws exception on failure', () async {
      final mockResponse = MockFunctionResponse();
      when(() => mockResponse.status).thenReturn(500);

      when(() => mockFunctions.invoke('compute-compliance-score', method: HttpMethod.post))
          .thenAnswer((_) async => mockResponse);

      expect(() => service.getComplianceScore(), throwsException);
    });

    test('generateRopaReport returns data on success', () async {
      final mockResponse = MockFunctionResponse();
      when(() => mockResponse.status).thenReturn(200);
      when(() => mockResponse.data).thenReturn({'report_id': '123'});

      when(() => mockFunctions.invoke('generate-ropa', method: HttpMethod.post))
          .thenAnswer((_) async => mockResponse);

      final result = await service.generateRopaReport();

      expect(result['report_id'], '123');
      verify(() => mockFunctions.invoke('generate-ropa', method: HttpMethod.post)).called(1);
    });

    test('generateRopaReport throws exception on failure', () async {
      final mockResponse = MockFunctionResponse();
      when(() => mockResponse.status).thenReturn(400);

      when(() => mockFunctions.invoke('generate-ropa', method: HttpMethod.post))
          .thenAnswer((_) async => mockResponse);

      expect(() => service.generateRopaReport(), throwsException);
    });
  });
}
