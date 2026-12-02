import 'package:flutter_test/flutter_test.dart';
import 'package:surety_app/features/auth/data/identity_models.dart';

AuthFactorInfo _factor(String id, AuthFactorKind kind) => AuthFactorInfo(
  id: id,
  kind: kind,
  enrolledAt: DateTime.utc(2026, 1, 1),
);

void main() {
  group('secure-fallback invariant (SF-1/SF-2 mirror)', () {
    test('SF-1: the last active factor cannot be revoked', () {
      final factors = [_factor('f1', AuthFactorKind.otpPhone)];
      expect(
        blockedReasonForRevoke(factors, 'f1'),
        FactorRevokeBlockReason.lastFactor,
      );
    });

    test('a non-last factor with no biometric dependents can be revoked', () {
      final factors = [
        _factor('f1', AuthFactorKind.otpPhone),
        _factor('f2', AuthFactorKind.otpEmail),
      ];
      expect(blockedReasonForRevoke(factors, 'f1'), isNull);
    });

    test(
      'SF-2: removing the last non-biometric fallback is blocked when a '
      'biometric factor depends on it',
      () {
        final factors = [
          _factor('f1', AuthFactorKind.otpPhone),
          _factor('f2', AuthFactorKind.biometric),
        ];
        expect(
          blockedReasonForRevoke(factors, 'f1'),
          FactorRevokeBlockReason.wouldStrandBiometric,
        );
      },
    );

    test('the biometric factor itself can always be removed', () {
      final factors = [
        _factor('f1', AuthFactorKind.otpPhone),
        _factor('f2', AuthFactorKind.biometric),
      ];
      expect(blockedReasonForRevoke(factors, 'f2'), isNull);
    });
  });

  group('AuthSessionInfo.fromJson', () {
    test('parses a well-formed row', () {
      final session = AuthSessionInfo.fromJson({
        'id': 's1',
        'status': 'active',
        'created_at': '2026-01-01T00:00:00Z',
        'last_seen_at': '2026-01-02T00:00:00Z',
        'expires_at': '2026-02-01T00:00:00Z',
        'user_agent': 'surety-mobile',
      });
      expect(session.id, 's1');
      expect(session.isActive, isTrue);
    });

    test('rejects a malformed row rather than guessing', () {
      expect(
        () => AuthSessionInfo.fromJson({'id': 's1'}),
        throwsFormatException,
      );
    });
  });

  group('AuthFactorInfo.fromJson', () {
    test('parses each known factor kind', () {
      for (final entry in {
        'otp_phone': AuthFactorKind.otpPhone,
        'otp_email': AuthFactorKind.otpEmail,
        'passkey': AuthFactorKind.passkey,
        'biometric': AuthFactorKind.biometric,
      }.entries) {
        final factor = AuthFactorInfo.fromJson({
          'id': 'f1',
          'kind': entry.key,
          'enrolled_at': '2026-01-01T00:00:00Z',
        });
        expect(factor.kind, entry.value);
      }
    });

    test('rejects an unknown factor kind', () {
      expect(
        () => AuthFactorInfo.fromJson({
          'id': 'f1',
          'kind': 'ussd_pin',
          'enrolled_at': '2026-01-01T00:00:00Z',
        }),
        throwsFormatException,
      );
    });
  });
}
