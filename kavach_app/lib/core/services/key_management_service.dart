import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cryptography/cryptography.dart';

/// Secure Key Management Service
/// Handles the generation, storage, and retrieval of cryptographic keys using Android Keystore/iOS Keychain.
class KeyManagementService {
  final FlutterSecureStorage _storage;

  KeyManagementService({FlutterSecureStorage? storage})
      : _storage = storage ??
            const FlutterSecureStorage(
              aOptions: AndroidOptions(
                encryptedSharedPreferences: true,
                keyCipherAlgorithm: KeyCipherAlgorithm.RSA_ECB_OAEPwithSHA_256andMGF1Padding,
                storageCipherAlgorithm: StorageCipherAlgorithm.AES_GCM_NoPadding,
              ),
              iOptions: IOSOptions(
                accessibility: KeychainAccessibility.first_unlock_this_device,
              ),
            );

  static const String _keyPrefix = 'kavach_master_key_';

  /// Check if a master key exists for a specific tenant
  Future<bool> hasMasterKey(String tenantId) async {
    final key = await _storage.read(key: '$_keyPrefix$tenantId');
    return key != null;
  }

  /// Generate and store a secure 256-bit master key for a tenant
  Future<void> generateMasterKey(String tenantId) async {
    // We use the cryptography package's secure random generation
    final secretKey = await Chacha20.poly1305Aead().newSecretKey();
    final bytes = await secretKey.extractBytes();
    final keyBase64 = base64Encode(bytes);

    await _storage.write(
      key: '$_keyPrefix$tenantId',
      value: keyBase64,
    );
  }

  /// Retrieve the master key for a tenant
  Future<SecretKey> getMasterKey(String tenantId) async {
    final keyBase64 = await _storage.read(key: '$_keyPrefix$tenantId');
    if (keyBase64 == null) {
      throw KeyManagementException('No master key found for tenant: $tenantId');
    }
    
    final bytes = base64Decode(keyBase64);
    return SecretKey(bytes);
  }

  /// Delete the master key for a tenant (e.g., account deletion)
  Future<void> deleteMasterKey(String tenantId) async {
    await _storage.delete(key: '$_keyPrefix$tenantId');
  }
}

/// Key management exception
class KeyManagementException implements Exception {
  final String message;
  KeyManagementException(this.message);

  @override
  String toString() => 'KeyManagementException: $message';
}

/// Provider for KeyManagementService
final keyManagementServiceProvider = Provider<KeyManagementService>((ref) {
  return KeyManagementService();
});
