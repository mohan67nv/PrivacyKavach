import 'package:flutter_test/flutter_test.dart';
import 'package:surety_app/core/platform/platform_failure.dart';
import 'package:surety_app/features/auth/data/phone_number.dart';

void main() {
  group('normalizeIndianMobile', () {
    test('accepts a bare 10-digit number', () {
      expect(normalizeIndianMobile('9876543210'), '9876543210');
    });

    test('strips a +91 country code', () {
      expect(normalizeIndianMobile('+91 98765 43210'), '9876543210');
    });

    test('strips a bare 91 prefix only at 12 digits', () {
      expect(normalizeIndianMobile('919876543210'), '9876543210');
    });

    test('rejects a too-short number', () {
      expect(
        () => normalizeIndianMobile('12345'),
        throwsA(isA<PlatformFailure>()),
      );
    });
  });
}
