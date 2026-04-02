import 'dart:io';
import 'dart:typed_data';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:cryptography/cryptography.dart';
import 'package:kavach_app/core/services/encryption_service.dart';
import 'package:kavach_app/core/services/key_management_service.dart';

class MockKeyManagementService extends Mock implements KeyManagementService {}

void main() {
  late EncryptionService encryptionService;
  late MockKeyManagementService mockKeyManagementService;

  setUp(() {
    mockKeyManagementService = MockKeyManagementService();
    encryptionService = EncryptionService(mockKeyManagementService);
  });

  group('EncryptionService', () {
    const tenantId = 'test-tenant-456';
    late SecretKey dummyMasterKey;

    setUpAll(() async {
      // Create a real SecretKey to use as our "dummy" master key for the mock
      final algorithm = Chacha20.poly1305Aead();
      dummyMasterKey = await algorithm.newSecretKey();
    });

    test('encryptFile and decryptToMemory round-trip successfully', () async {
      when(() => mockKeyManagementService.hasMasterKey(tenantId))
          .thenAnswer((_) async => true);
      when(() => mockKeyManagementService.getMasterKey(tenantId))
          .thenAnswer((_) async => dummyMasterKey);

      // Create a temporary file with some dummy plaintext
      final tempDir = Directory.systemTemp.createTempSync('kavach_test_');
      final file = File('${tempDir.path}/test_file.txt');
      await file.writeAsString('Confidential DPDP Data for MSME');

      // 1. Encrypt
      final encryptedFile = await encryptionService.encryptFile(file, tenantId);

      expect(encryptedFile.ciphertext, isNotEmpty);
      expect(encryptedFile.nonce.length, 12); // ChaCha20 nonce length is 12 bytes
      expect(encryptedFile.originalSize, 31); // Length of the string

      // 2. Decrypt
      final decryptedBytes = await encryptionService.decryptToMemory(
        ciphertextWithMac: encryptedFile.ciphertext,
        nonce: encryptedFile.nonce,
        tenantId: tenantId,
      );

      final decryptedString = String.fromCharCodes(decryptedBytes);
      expect(decryptedString, 'Confidential DPDP Data for MSME');

      // Cleanup
      tempDir.deleteSync(recursive: true);
    });

    test('decryptToMemory fails when data is tampered with', () async {
      when(() => mockKeyManagementService.hasMasterKey(tenantId))
          .thenAnswer((_) async => true);
      when(() => mockKeyManagementService.getMasterKey(tenantId))
          .thenAnswer((_) async => dummyMasterKey);

      final tempDir = Directory.systemTemp.createTempSync('kavach_test_');
      final file = File('${tempDir.path}/test_file.txt');
      await file.writeAsString('Data to be tampered with');

      final encryptedFile = await encryptionService.encryptFile(file, tenantId);

      // Tamper with the ciphertext (flip a bit in the first byte)
      final tamperedCiphertext = Uint8List.fromList(encryptedFile.ciphertext);
      tamperedCiphertext[0] ^= 0xFF;

      // Expect decryption to throw because Poly1305 authentication will fail
      expect(
        () => encryptionService.decryptToMemory(
          ciphertextWithMac: tamperedCiphertext,
          nonce: encryptedFile.nonce,
          tenantId: tenantId,
        ),
        throwsA(isA<EncryptionException>()),
      );

      tempDir.deleteSync(recursive: true);
    });
    
    test('calculateHash produces expected SHA-256', () {
      final data = Uint8List.fromList([1, 2, 3, 4, 5]);
      final hash = EncryptionService.calculateHash(data);
      // SHA-256 of [1, 2, 3, 4, 5]
      expect(hash, '74f81fe167d99b4cb41d6d0ccda82278caee9f3e2f25d5e5a3936ff3dcec60d0');
    });
  });
}
