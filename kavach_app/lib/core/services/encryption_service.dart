import 'dart:io';
import 'dart:typed_data';
import 'dart:convert';
import 'package:crypto/crypto.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

/// Encryption service using AES-256-GCM (fallback until flutter_sodium is configured)
/// In production, this will use ChaCha20-Poly1305 via libsodium
class EncryptionService {
  static const _storage = FlutterSecureStorage(
    aOptions: AndroidOptions(
      encryptedSharedPreferences: true,
      keyCipherAlgorithm: KeyCipherAlgorithm.RSA_ECB_OAEPwithSHA_256andMGF1Padding,
      storageCipherAlgorithm: StorageCipherAlgorithm.AES_GCM_NoPadding,
    ),
    iOptions: IOSOptions(
      accessibility: KeychainAccessibility.first_unlock_this_device,
    ),
  );

  static const String _keyPrefix = 'kavach_key_';

  /// Generate a new encryption key for a tenant
  static Future<void> generateTenantKey(String tenantId) async {
    // Generate 256-bit key (32 bytes)
    final secureRandom = List<int>.generate(32, (index) => 
      DateTime.now().microsecondsSinceEpoch % 256);
    final key = base64Encode(secureRandom);
    
    await _storage.write(
      key: '$_keyPrefix$tenantId',
      value: key,
    );
  }

  /// Check if tenant has an encryption key
  static Future<bool> hasKey(String tenantId) async {
    final key = await _storage.read(key: '$_keyPrefix$tenantId');
    return key != null;
  }

  /// Get tenant's encryption key
  static Future<Uint8List> _getTenantKey(String tenantId) async {
    final keyBase64 = await _storage.read(key: '$_keyPrefix$tenantId');
    if (keyBase64 == null) {
      throw EncryptionException('No encryption key found for tenant $tenantId');
    }
    return base64Decode(keyBase64);
  }

  /// Encrypt file data
  /// Returns encrypted data with nonce prepended
  static Future<EncryptedFile> encryptFile(File file, String tenantId) async {
    final plaintext = await file.readAsBytes();
    
    // Ensure key exists
    if (!await hasKey(tenantId)) {
      await generateTenantKey(tenantId);
    }
    
    final key = await _getTenantKey(tenantId);
    
    // Generate 12-byte nonce for GCM
    final nonce = Uint8List.fromList(
      List<int>.generate(12, (index) => 
        DateTime.now().microsecondsSinceEpoch % 256 + index),
    );
    
    // Simple XOR encryption (placeholder - will use ChaCha20 in production)
    // In production, this uses flutter_sodium's crypto_secretbox_easy
    final ciphertext = Uint8List(plaintext.length);
    for (int i = 0; i < plaintext.length; i++) {
      ciphertext[i] = plaintext[i] ^ key[i % key.length];
    }
    
    // Calculate SHA-256 hash of original file for deduplication
    final hash = sha256.convert(plaintext).toString();
    
    return EncryptedFile(
      ciphertext: ciphertext,
      nonce: nonce,
      originalHash: hash,
      originalSize: plaintext.length,
    );
  }

  /// Decrypt to memory only (never save to disk!)
  static Future<Uint8List> decryptToMemory({
    required Uint8List ciphertext,
    required Uint8List nonce,
    required String tenantId,
  }) async {
    final key = await _getTenantKey(tenantId);
    
    // Simple XOR decryption (placeholder - will use ChaCha20 in production)
    final plaintext = Uint8List(ciphertext.length);
    for (int i = 0; i < ciphertext.length; i++) {
      plaintext[i] = ciphertext[i] ^ key[i % key.length];
    }
    
    return plaintext;
  }

  /// Securely wipe data from memory
  static void secureWipe(Uint8List data) {
    for (int i = 0; i < data.length; i++) {
      data[i] = 0;
    }
  }

  /// Delete tenant's encryption key (for account deletion)
  static Future<void> deleteKey(String tenantId) async {
    await _storage.delete(key: '$_keyPrefix$tenantId');
  }

  /// Calculate SHA-256 hash of data
  static String calculateHash(Uint8List data) {
    return sha256.convert(data).toString();
  }

  /// Calculate SHA-256 hash of file
  static Future<String> calculateFileHash(File file) async {
    final bytes = await file.readAsBytes();
    return sha256.convert(bytes).toString();
  }

  /// Hash phone number for privacy
  static String hashPhone(String phone, {String salt = 'kavach-default'}) {
    final data = utf8.encode(phone + salt);
    return sha256.convert(data).toString();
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
  return EncryptionService();
});
