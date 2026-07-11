import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Stores the tenant's Consent SDK publishable API key on-device, so a
/// staff member pastes it in once (generated from Dashboard -> Settings ->
/// Consent SDK, the same key used to embed <kavach-consent> on a website)
/// and it survives app restarts. There is deliberately no backend
/// "retrieve my key" endpoint (see sdk-create-api-key's own doc comment --
/// only a hash is ever stored server-side), so this on-device copy is the
/// only place the plaintext key lives after the one-time creation screen.
class ConsentSdkKeyService {
  final FlutterSecureStorage _storage;

  ConsentSdkKeyService({FlutterSecureStorage? storage})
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

  static const String _storageKey = 'kavach_consent_sdk_api_key';

  Future<String?> getKey() => _storage.read(key: _storageKey);

  Future<void> saveKey(String apiKey) => _storage.write(key: _storageKey, value: apiKey.trim());

  Future<void> clearKey() => _storage.delete(key: _storageKey);
}
