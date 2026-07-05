import 'dart:convert';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:kavach_app/core/services/key_management_service.dart';

class MockFlutterSecureStorage extends Mock implements FlutterSecureStorage {}

void main() {
  late KeyManagementService service;
  late MockFlutterSecureStorage mockStorage;

  setUp(() {
    mockStorage = MockFlutterSecureStorage();
    service = KeyManagementService(storage: mockStorage);
  });

  group('KeyManagementService', () {
    const tenantId = 'test-tenant-123';
    const keyPrefix = 'kavach_master_key_';

    test('generateMasterKey stores a valid base64 key', () async {
      when(() => mockStorage.write(
            key: any(named: 'key'),
            value: any(named: 'value'),
          )).thenAnswer((_) async {});

      await service.generateMasterKey(tenantId);

      verify(() => mockStorage.write(
            key: '$keyPrefix$tenantId',
            value: any(named: 'value', that: isA<String>()),
          )).called(1);
    });

    test('hasMasterKey returns true if key exists', () async {
      when(() => mockStorage.read(key: '$keyPrefix$tenantId'))
          .thenAnswer((_) async => 'some-base64-string');

      final result = await service.hasMasterKey(tenantId);
      expect(result, isTrue);
    });

    test('hasMasterKey returns false if key does not exist', () async {
      when(() => mockStorage.read(key: '$keyPrefix$tenantId'))
          .thenAnswer((_) async => null);

      final result = await service.hasMasterKey(tenantId);
      expect(result, isFalse);
    });

    test('getMasterKey throws exception if key not found', () async {
      when(() => mockStorage.read(key: '$keyPrefix$tenantId'))
          .thenAnswer((_) async => null);

      expect(
        () => service.getMasterKey(tenantId),
        throwsA(isA<KeyManagementException>()),
      );
    });

    test('deleteMasterKey deletes the key from storage', () async {
      when(() => mockStorage.delete(key: '$keyPrefix$tenantId'))
          .thenAnswer((_) async {});

      await service.deleteMasterKey(tenantId);

      verify(() => mockStorage.delete(key: '$keyPrefix$tenantId')).called(1);
    });
  });
}
