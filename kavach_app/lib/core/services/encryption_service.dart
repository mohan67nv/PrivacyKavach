import 'dart:io';
import 'dart:typed_data';
import 'dart:convert';
import 'package:crypto/crypto.dart' as crypto;
import 'package:cryptography/cryptography.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'key_management_service.dart';

/// Encryption service using ChaCha20-Poly1305 and HKDF
class EncryptionService {
  final KeyManagementService _keyManagementService;

  EncryptionService(this._keyManagementService);

  /// Get or create the master key for the tenant
  Future<SecretKey> _getOrCreateMasterKey(String tenantId) async {
    if (!await _keyManagementService.hasMasterKey(tenantId)) {
      await _keyManagementService.generateMasterKey(tenantId);
    }
    return await _keyManagementService.getMasterKey(tenantId);
  }

  /// Derive a file-specific encryption key using HKDF
  /// This ensures that even if one file key is compromised, others are safe.
  Future<SecretKey> _deriveFileKey(SecretKey masterKey, Uint8List fileNonce) async {
    final hkdf = Hkdf(
      hmac: Hmac.sha256(),
      outputLength: 32, // 256 bits for ChaCha20
    );
    
    return await hkdf.deriveKey(
      secretKey: masterKey,
      nonce: fileNonce,
      info: utf8.encode('kavach-file-encryption'),
    );
  }

  /// Encrypt file data
  Future<EncryptedFile> encryptFile(File file, String tenantId) async {
    final plaintext = await file.readAsBytes();
    
    final masterKey = await _getOrCreateMasterKey(tenantId);
    
    // Generate secure random 12-byte nonce for ChaCha20-Poly1305
    final algorithm = Chacha20.poly1305Aead();
    final nonce = algorithm.newNonce();
    
    // Derive file specific key
    final fileKey = await _deriveFileKey(masterKey, Uint8List.fromList(nonce));

    // Encrypt the plaintext
    final secretBox = await algorithm.encrypt(
      plaintext,
      secretKey: fileKey,
      nonce: nonce,
    );
    
    // The secretBox.mac represents the Poly1305 authentication tag.
    // The cryptography package keeps them separated in the SecretBox object, 
    // but typically we append the MAC to the ciphertext for storage.
    final ciphertextWithMac = Uint8List.fromList([...secretBox.cipherText, ...secretBox.mac.bytes]);

    // Calculate SHA-256 hash of original file for deduplication
    final hash = crypto.sha256.convert(plaintext).toString();
    
    return EncryptedFile(
      ciphertext: ciphertextWithMac,
      nonce: Uint8List.fromList(nonce),
      originalHash: hash,
      originalSize: plaintext.length,
    );
  }

  /// Decrypt to memory only (never save to disk!)
  Future<Uint8List> decryptToMemory({
    required Uint8List ciphertextWithMac,
    required Uint8List nonce,
    required String tenantId,
  }) async {
    final masterKey = await _getOrCreateMasterKey(tenantId);
    final fileKey = await _deriveFileKey(masterKey, nonce);
    
    final algorithm = Chacha20.poly1305Aead();

    // Reconstruct the SecretBox
    // The MAC is the last 16 bytes of our payload.
    if (ciphertextWithMac.length < 16) {
      throw EncryptionException('Ciphertext is too short to contain a MAC.');
    }

    final cipherTextLength = ciphertextWithMac.length - 16;
    final cipherText = ciphertextWithMac.sublist(0, cipherTextLength);
    final macBytes = ciphertextWithMac.sublist(cipherTextLength);

    final secretBox = SecretBox(
      cipherText,
      nonce: nonce,
      mac: Mac(macBytes),
    );

    try {
      final plaintext = await algorithm.decrypt(
        secretBox,
        secretKey: fileKey,
      );
      return Uint8List.fromList(plaintext);
    } on SecretBoxAuthenticationError {
      throw EncryptionException('Data integrity check failed! The file may have been tampered with or the key is incorrect.');
    } catch (e) {
      throw EncryptionException('Decryption failed: $e');
    }
  }

  /// Securely wipe data from memory
  static void secureWipe(Uint8List data) {
    for (int i = 0; i < data.length; i++) {
      data[i] = 0;
    }
  }

  /// Calculate SHA-256 hash of data
  static String calculateHash(Uint8List data) {
    return crypto.sha256.convert(data).toString();
  }

  /// Calculate SHA-256 hash of file
  static Future<String> calculateFileHash(File file) async {
    final bytes = await file.readAsBytes();
    return crypto.sha256.convert(bytes).toString();
  }

  /// Hash phone number for privacy
  static String hashPhone(String phone, {String salt = 'kavach-default'}) {
    final data = utf8.encode(phone + salt);
    return crypto.sha256.convert(data).toString();
  }
}

/// Encrypted file result
class EncryptedFile {
  final Uint8List ciphertext;
  final Uint8List nonce;
  final String originalHash;
  final int originalSize;

  EncryptedFile({
    required this.ciphertext,
    required this.nonce,
    required this.originalHash,
    required this.originalSize,
  });

  /// Get nonce as base64 string for storage
  String get nonceBase64 => base64Encode(nonce);
}

/// Encryption exception
class EncryptionException implements Exception {
  final String message;
  EncryptionException(this.message);

  @override
  String toString() => 'EncryptionException: $message';
}

/// Encryption service provider
final encryptionServiceProvider = Provider<EncryptionService>((ref) {
  final keyManagementService = ref.watch(keyManagementServiceProvider);
  return EncryptionService(keyManagementService);
});
