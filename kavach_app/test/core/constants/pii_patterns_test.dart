import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/core/constants/pii_patterns.dart';

void main() {
  group('PIIPatterns', () {
    group('Aadhaar', () {
      test('matches valid Aadhaar formats', () {
        expect(PIIPatterns.aadhaar.hasMatch('1234 5678 9012'), false); // Starts with 1
        expect(PIIPatterns.aadhaar.hasMatch('2234 5678 9012'), true);
        expect(PIIPatterns.aadhaar.hasMatch('987654321098'), true);
        expect(PIIPatterns.aadhaar.hasMatch('2345 6789 0123'), true);
        expect(PIIPatterns.aadhaar.hasMatch('My aadhaar is 3456 7890 1234 here.'), true);
      });

      test('rejects invalid Aadhaar formats', () {
        expect(PIIPatterns.aadhaar.hasMatch('0123 4567 8901'), false);
        expect(PIIPatterns.aadhaar.hasMatch('12345678901'), false); // Too short
        expect(PIIPatterns.aadhaar.hasMatch('1234 5678 9012 3'), false); // Too long
      });
    });

    group('PAN', () {
      test('matches valid PAN formats', () {
        expect(PIIPatterns.pan.hasMatch('ABCPD1234F'), true);
        expect(PIIPatterns.pan.hasMatch('abcpd1234f'), true); // case insensitive
        expect(PIIPatterns.pan.hasMatch('ABCPT1234Z'), true); // 4th letter P
      });

      test('rejects invalid PAN formats', () {
        expect(PIIPatterns.pan.hasMatch('ABCDE12345'), false); // Ends with digit
        expect(PIIPatterns.pan.hasMatch('1BCDE1234F'), false); // Starts with digit
        expect(PIIPatterns.pan.hasMatch('ABCZ1234A'), false); // 4th letter Z is invalid for holder type
      });
    });

    group('Passport', () {
      test('matches valid Passport formats', () {
        expect(PIIPatterns.passport.hasMatch('A1234567'), true);
        expect(PIIPatterns.passport.hasMatch('Z9876543'), true);
        expect(PIIPatterns.passport.hasMatch('a1234567'), true);
      });

      test('rejects invalid Passport formats', () {
        expect(PIIPatterns.passport.hasMatch('I1234567'), false); // I is excluded
        expect(PIIPatterns.passport.hasMatch('O1234567'), false); // O is excluded
        expect(PIIPatterns.passport.hasMatch('Q1234567'), false); // Q is excluded
        expect(PIIPatterns.passport.hasMatch('A123456'), false); // Too short
        expect(PIIPatterns.passport.hasMatch('AA123456'), false); // Two letters
      });
    });

    group('Voter ID', () {
      test('matches valid Voter ID formats', () {
        expect(PIIPatterns.voterId.hasMatch('ABC1234567'), true);
        expect(PIIPatterns.voterId.hasMatch('abc9876543'), true);
      });

      test('rejects invalid Voter ID formats', () {
        expect(PIIPatterns.voterId.hasMatch('AB12345678'), false);
        expect(PIIPatterns.voterId.hasMatch('ABCD123456'), false);
      });
    });

    group('Driving License', () {
      test('matches valid DL formats', () {
        expect(PIIPatterns.drivingLicense.hasMatch('MH-20201234567'), true);
        expect(PIIPatterns.drivingLicense.hasMatch('KA0120221234567'), true);
        expect(PIIPatterns.drivingLicense.hasMatch('DL-1420110012345'), true);
      });
    });
  });
}
