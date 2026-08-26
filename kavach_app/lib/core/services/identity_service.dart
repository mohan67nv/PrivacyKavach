import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:local_auth/local_auth.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Identity + biometric key-store integration (S1.1, ADR-0022).
///
/// The rule this file exists to enforce: **a biometric is not a credential.** It
/// is a gate in front of the device's secure key store, and the key store is
/// what holds the S0.5 device private key that unwraps the workspace key.
/// `didAuthenticate == true` is therefore *not* an authorization decision — it
/// is permission to read a secret. Everything that matters afterwards is checked
/// on the server, because a boolean returned by the phone in the attacker's hand
/// is a boolean the attacker controls.
class IdentityService {
  IdentityService(this._db, {LocalAuthentication? auth, FlutterSecureStorage? store})
      : _auth = auth ?? LocalAuthentication(),
        _store = store ??
            const FlutterSecureStorage(
              // Hardware-backed where the platform offers it. The private key
              // must not be readable by a backup, an ADB pull, or another app.
              aOptions: AndroidOptions(encryptedSharedPreferences: true),
              iOptions: IOSOptions(
                accessibility: KeychainAccessibility.first_unlock_this_device,
              ),
            );

  final SupabaseClient _db;
  final LocalAuthentication _auth;
  final FlutterSecureStorage _store;

  static const _deviceKeyIdKey = 'surety.device_key_id';
  static const _devicePrivKey = 'surety.device_private_key';

  /// Idempotent. Adopts the legacy profile's already-verified phone/email as
  /// contacts and OTP factors, so a migrated user never re-verifies what they
  /// verified years ago (strangler-fig, D1).
  Future<String> registerIdentity({String? displayName}) async {
    final id = await _db.rpc('register_identity',
        params: {'p_display_name': displayName});
    return id as String;
  }

  /// SF-2, mirrored client-side so the UI can *disable* the button rather than
  /// let the user press it and hit a server error they cannot act on. The server
  /// enforces it regardless — this is a courtesy, not the control.
  Future<bool> canEnrollBiometric() async {
    final rows = await _db
        .from('auth_factors')
        .select('kind,status')
        .eq('status', 'active');
    return (rows as List).any((r) => r['kind'] != 'biometric');
  }

  /// Bind a biometric to this device's S0.5 device key.
  ///
  /// The biometric never travels anywhere. It unlocks the local key store; the
  /// key store releases the device private key; the device private key unwraps
  /// the workspace key. Break that chain at any point and the ciphertext stays
  /// ciphertext.
  Future<String> enrollBiometric({required String deviceKeyId}) async {
    if (!await canEnrollBiometric()) {
      throw StateError(
        'A biometric needs a non-biometric fallback factor first (SF-2). '
        'Without one, losing this device would destroy the data, because the '
        'keys are on it.',
      );
    }
    final ok = await _auth.authenticate(
      localizedReason: 'Confirm it is you, to protect this device',
      options: const AuthenticationOptions(stickyAuth: true, biometricOnly: true),
    );
    if (!ok) throw StateError('Biometric enrollment was cancelled.');

    final factorId =
        await _db.rpc('enroll_biometric', params: {'p_device_key_id': deviceKeyId});
    await _store.write(key: _deviceKeyIdKey, value: deviceKeyId);
    return factorId as String;
  }

  /// Biometric unlock: prove liveness locally, then read the device private key
  /// out of the key store. Returns null if the user cancels or no key is held.
  ///
  /// Note what this does NOT do: it does not decide that you are authorized.
  /// It hands you a key. Authorization is [requireReauth] + the server session.
  Future<String?> unlockDeviceKey() async {
    final ok = await _auth.authenticate(
      localizedReason: 'Unlock your vault',
      // biometricOnly: false — the device passcode is a legitimate fallback.
      // Refusing it would strand users whose sensor fails, which is precisely
      // the lockout SF-2 exists to prevent.
      options: const AuthenticationOptions(stickyAuth: true, biometricOnly: false),
    );
    if (!ok) return null;
    return _store.read(key: _devicePrivKey);
  }

  Future<String> startSession({String? userAgent}) async {
    final deviceKeyId = await _store.read(key: _deviceKeyIdKey);
    final id = await _db.rpc('start_session', params: {
      'p_device_key_id': deviceKeyId,
      'p_user_agent': userAgent,
    });
    return id as String;
  }

  /// Ask the SERVER whether this session may do a dangerous thing. The server
  /// fails closed on an action it has never heard of — "not listed, therefore
  /// safe" is how a new destructive endpoint ships with no step-up at all.
  Future<bool> requireReauth(String sessionId, String action) async {
    final r = await _db.rpc('require_reauth',
        params: {'p_session_id': sessionId, 'p_action': action});
    return (r as Map)['allowed'] == true;
  }

  /// Step up to AAL2. The elevation EXPIRES — one step-up must not authorise
  /// every dangerous action for the rest of the session's life.
  Future<void> stepUp(String sessionId, String factorId) async {
    final ok = await _auth.authenticate(
      localizedReason: 'Confirm it is you to continue',
      options: const AuthenticationOptions(stickyAuth: true, biometricOnly: false),
    );
    if (!ok) throw StateError('Re-authentication was cancelled.');
    await _db.rpc('complete_reauth',
        params: {'p_session_id': sessionId, 'p_factor_id': factorId});
  }

  Future<void> revokeSession(String sessionId) =>
      _db.rpc('revoke_session', params: {'p_session_id': sessionId});

  Future<int> signOutEverywhere({String? except}) async {
    final n = await _db.rpc('revoke_all_sessions', params: {'p_except': except});
    return n as int;
  }

  /// Remote wipe. This does NOT ask the lost device to delete its files — an
  /// attacker holding it will simply not run the app. The server destroys the
  /// wrapped workspace keys that only that device could unwrap, so the phone in
  /// their hand becomes a brick full of ciphertext with or without its
  /// cooperation. Requires a fresh AAL2 proof (120s), because if the thief with
  /// your unlocked phone could wipe your *other* devices, we would have handed
  /// them a weapon.
  Future<Map<String, dynamic>> orderRemoteWipe({
    required String deviceKeyId,
    required String sessionId,
    String reason = 'device_lost',
  }) async {
    final r = await _db.rpc('order_remote_wipe', params: {
      'p_device_key_id': deviceKeyId,
      'p_session_id': sessionId,
      'p_reason': reason,
    });
    return Map<String, dynamic>.from(r as Map);
  }

  /// Local scrub, on a device that comes back online after being wiped. This is
  /// hygiene, not security: the security already happened server-side when the
  /// wrapped keys were destroyed. We never depend on the lost device cooperating.
  Future<void> acknowledgeRemoteWipe(String orderId) async {
    await _store.delete(key: _devicePrivKey);
    await _store.delete(key: _deviceKeyIdKey);
    await _db.rpc('acknowledge_remote_wipe', params: {'p_order_id': orderId});
  }
}
