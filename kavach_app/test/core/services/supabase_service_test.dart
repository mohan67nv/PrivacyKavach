import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/core/services/supabase_service.dart';

void main() {
  group('SupabaseService Consent Hash Chain', () {
    test('Computes correct SHA-256 hash', () {
      final hash = SupabaseService.computeConsentHash(
        'GENESIS',
        'document_scanned',
        '2026-07-05T12:00:00Z',
      );
      
      expect(hash.length, equals(64));
      expect(hash, isA<String>());
    });

    test('Hashes are deterministic', () {
      final hash1 = SupabaseService.computeConsentHash('prev', 'action', 'time');
      final hash2 = SupabaseService.computeConsentHash('prev', 'action', 'time');
      expect(hash1, equals(hash2));
    });

    test('Different inputs produce different hashes', () {
      final hash1 = SupabaseService.computeConsentHash('prev', 'action1', 'time');
      final hash2 = SupabaseService.computeConsentHash('prev', 'action2', 'time');
      expect(hash1, isNot(equals(hash2)));
    });

    test('Simulate an unbroken hash chain of 5 events', () {
      final events = [
        {'action': 'login', 'time': 'T1'},
        {'action': 'scan', 'time': 'T2'},
        {'action': 'vault', 'time': 'T3'},
        {'action': 'share', 'time': 'T4'},
        {'action': 'delete', 'time': 'T5'},
      ];

      final chain = <String>[];
      var currentHash = 'GENESIS';

      for (final event in events) {
        currentHash = SupabaseService.computeConsentHash(
          currentHash,
          event['action']!,
          event['time']!,
        );
        chain.add(currentHash);
      }

      expect(chain.length, equals(5));

      // Verify the chain manually
      var verifyHash = 'GENESIS';
      for (var i = 0; i < events.length; i++) {
        verifyHash = SupabaseService.computeConsentHash(
          verifyHash,
          events[i]['action']!,
          events[i]['time']!,
        );
        expect(chain[i], equals(verifyHash));
      }

      // Tamper with event 2
      events[2]['action'] = 'TAMPERED';
      var tamperedVerifyHash = 'GENESIS';
      bool isBroken = false;
      for (var i = 0; i < events.length; i++) {
        tamperedVerifyHash = SupabaseService.computeConsentHash(
          tamperedVerifyHash,
          events[i]['action']!,
          events[i]['time']!,
        );
        if (chain[i] != tamperedVerifyHash) {
          isBroken = true;
          break;
        }
      }

      expect(isBroken, isTrue, reason: 'Tampering should break the hash chain');
    });
  });
}
