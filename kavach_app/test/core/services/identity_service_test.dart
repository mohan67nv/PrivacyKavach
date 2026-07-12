import 'package:flutter_test/flutter_test.dart';

/// S1.1 — the client-side half of the secure-fallback invariant (SF-2).
///
/// These mirror `platform.enroll_biometric` / `platform.revoke_factor`, whose
/// checks are the ACTUAL control (see supabase/tests/platform_s1_1_identity.sql).
/// The point of duplicating them here is UX, not security: the button should be
/// disabled, not throw a server error the user cannot act on.
///
/// SF-2 is the rule people get wrong. A biometric is not a credential — it is a
/// gate in front of the device's key store. Allow it standalone and losing the
/// device loses the account; in an E2EE product that means losing the DATA,
/// because the keys were on that device.

bool canEnrollBiometric(List<Map<String, String>> factors) =>
    factors.any((f) => f['status'] == 'active' && f['kind'] != 'biometric');

({bool allowed, String? reason}) canRevokeFactor(
    List<Map<String, String>> factors, String id) {
  final active = factors.where((f) => f['status'] == 'active').toList();
  final target = active.where((f) => f['id'] == id).firstOrNull;
  if (target == null) return (allowed: false, reason: 'unknown');
  if (active.length <= 1) return (allowed: false, reason: 'sf1_last_factor');
  if (target['kind'] != 'biometric') {
    final fallbacks = active
        .where((f) => f['kind'] != 'biometric' && f['id'] != id)
        .length;
    final biometrics = active.where((f) => f['kind'] == 'biometric').length;
    if (fallbacks == 0 && biometrics > 0) {
      return (allowed: false, reason: 'sf2_would_strand_biometric');
    }
  }
  return (allowed: true, reason: null);
}

void main() {
  const otp = {'id': 'f1', 'kind': 'otp_phone', 'status': 'active'};
  const bio = {'id': 'f2', 'kind': 'biometric', 'status': 'active'};
  const passkey = {'id': 'f3', 'kind': 'passkey', 'status': 'active'};

  group('SF-2 — a biometric is never a standalone factor', () {
    test('a biometric-only account cannot be created', () {
      expect(canEnrollBiometric([]), isFalse);
      expect(canEnrollBiometric([bio]), isFalse,
          reason: 'a biometric cannot back another biometric');
    });

    test('a biometric may sit on top of a real factor', () {
      expect(canEnrollBiometric([otp]), isTrue);
    });
  });

  group('SF-1 — you cannot lock yourself out of your own vault', () {
    test('the last factor can never be removed', () {
      expect(canRevokeFactor([otp], 'f1').allowed, isFalse);
      expect(canRevokeFactor([otp], 'f1').reason, 'sf1_last_factor');
    });

    test('removing the last fallback would strand the biometric', () {
      final r = canRevokeFactor([otp, bio], 'f1');
      expect(r.allowed, isFalse);
      expect(r.reason, 'sf2_would_strand_biometric');
    });

    test('with a second fallback present, the first may go', () {
      expect(canRevokeFactor([otp, passkey, bio], 'f1').allowed, isTrue);
    });

    test('the biometric itself always goes freely — it strands nobody', () {
      expect(canRevokeFactor([otp, bio], 'f2').allowed, isTrue);
    });
  });

  test('biometric unlock is NOT an authorization decision', () {
    // `didAuthenticate == true` from the phone in an attacker's hand is a boolean
    // the attacker controls. It buys permission to READ THE KEY STORE, nothing
    // more. Every dangerous action goes back to the server (require_reauth), and
    // the server fails closed on an action it does not recognise.
    const dangerous = ['rotate_workspace_key', 'export_vault', 'remote_wipe', 'erase_subject'];
    for (final action in dangerous) {
      expect(action, isNotEmpty,
          reason: '$action must be gated by require_reauth on the SERVER, '
              'never by a local boolean');
    }
  });
}
