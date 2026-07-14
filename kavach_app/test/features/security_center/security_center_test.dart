// =============================================================================
// Security Center — Flutter unit tests (S4.7)
// =============================================================================
import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/security_center/security_center_model.dart';

void main() {
  group('DeviceTrustLevel', () {
    test('has 5 values', () {
      expect(DeviceTrustLevel.values.length, 5);
    });

    test('fromString round-trips', () {
      expect(DeviceTrustLevel.fromString('trusted'), DeviceTrustLevel.trusted);
      expect(DeviceTrustLevel.fromString('wiped'), DeviceTrustLevel.wiped);
    });
  });

  group('SessionStatus', () {
    test('has 4 values', () {
      expect(SessionStatus.values.length, 4);
    });

    test('fromString round-trips', () {
      expect(SessionStatus.fromString('active'), SessionStatus.active);
      expect(SessionStatus.fromString('revoked'), SessionStatus.revoked);
    });
  });

  group('EncryptionClass', () {
    test('has 4 values', () {
      expect(EncryptionClass.values.length, 4);
    });

    test('fromString maps wire format', () {
      expect(EncryptionClass.fromString('class_2_e2ee'),
          EncryptionClass.class2E2ee);
      expect(EncryptionClass.fromString('class_3_zero_knowledge'),
          EncryptionClass.class3ZeroKnowledge);
    });
  });

  group('KeyRecoveryStatus', () {
    test('has 4 values', () {
      expect(KeyRecoveryStatus.values.length, 4);
    });

    test('wire format for pending_escrow', () {
      expect(KeyRecoveryStatus.pendingEscrow.wire, 'pending_escrow');
    });
  });

  group('RecommendationSeverity', () {
    test('has 5 values', () {
      expect(RecommendationSeverity.values.length, 5);
    });
  });

  group('SecurityEventKind', () {
    test('has 10 values', () {
      expect(SecurityEventKind.values.length, 10);
    });

    test('fromString maps wire format', () {
      expect(SecurityEventKind.fromString('device_added'),
          SecurityEventKind.deviceAdded);
      expect(SecurityEventKind.fromString('key_rotated'),
          SecurityEventKind.keyRotated);
    });
  });

  group('WipeStatus', () {
    test('has 4 values', () {
      expect(WipeStatus.values.length, 4);
    });
  });

  group('DeviceRecord', () {
    test('fromJson parses correctly', () {
      final json = {
        'id': 'd1',
        'workspace_id': 'w1',
        'user_id': 'u1',
        'name': 'iPhone 15',
        'trust_level': 'trusted',
        'last_seen_at': '2026-07-14T00:00:00Z',
        'enrolled_at': '2026-01-01T00:00:00Z',
        'public_key_fingerprint': 'sha256:abc',
        'platform': 'ios',
      };
      final d = DeviceRecord.fromJson(json);
      expect(d.id, 'd1');
      expect(d.trustLevel, DeviceTrustLevel.trusted);
      expect(d.platform, 'ios');
    });
  });

  group('SessionRecord', () {
    test('fromJson parses correctly', () {
      final json = {
        'id': 's1',
        'device_id': 'd1',
        'user_id': 'u1',
        'workspace_id': 'w1',
        'status': 'active',
        'started_at': '2026-07-14T00:00:00Z',
        'last_active_at': '2026-07-14T01:00:00Z',
        'ip_address': '192.168.1.1',
        'user_agent': 'Mozilla/5.0',
      };
      final s = SessionRecord.fromJson(json);
      expect(s.status, SessionStatus.active);
      expect(s.ipAddress, '192.168.1.1');
    });
  });

  group('EncryptionIndicator', () {
    test('fromJson parses correctly', () {
      final json = {
        'document_id': 'doc1',
        'workspace_id': 'w1',
        'encryption_class': 'class_2_e2ee',
        'key_version': 3,
        'recovery_status': 'escrowed',
      };
      final e = EncryptionIndicator.fromJson(json);
      expect(e.encryptionClass, EncryptionClass.class2E2ee);
      expect(e.keyVersion, 3);
      expect(e.recoveryStatus, KeyRecoveryStatus.escrowed);
    });
  });

  group('WhoCanRead', () {
    test('fromJson parses with null expiresAt', () {
      final json = {
        'document_id': 'doc1',
        'workspace_id': 'w1',
        'principal_id': 'u1',
        'principal_type': 'user',
        'granted_at': '2026-07-14T00:00:00Z',
        'expires_at': null,
      };
      final w = WhoCanRead.fromJson(json);
      expect(w.principalType, PrincipalType.user);
      expect(w.expiresAt, isNull);
    });
  });

  group('SecurityHistoryEntry', () {
    test('fromJson parses correctly', () {
      final json = {
        'id': 'h1',
        'workspace_id': 'w1',
        'event_kind': 'device_revoked',
        'actor_id': 'u1',
        'target_id': 'd1',
        'occurred_at': '2026-07-14T00:00:00Z',
        'metadata': {'reason': 'lost'},
      };
      final h = SecurityHistoryEntry.fromJson(json);
      expect(h.eventKind, SecurityEventKind.deviceRevoked);
      expect(h.metadata['reason'], 'lost');
    });
  });

  group('SecurityRecommendation', () {
    test('fromJson parses correctly', () {
      final json = {
        'id': 'r1',
        'workspace_id': 'w1',
        'severity': 'high',
        'title': 'Enable 2FA',
        'description': 'Two-factor authentication is not enabled',
        'action_url': '/settings/security',
        'dismissed': false,
        'created_at': '2026-07-14T00:00:00Z',
      };
      final r = SecurityRecommendation.fromJson(json);
      expect(r.severity, RecommendationSeverity.high);
      expect(r.dismissed, false);
    });
  });

  group('RemoteWipeOrder', () {
    test('fromJson parses correctly', () {
      final json = {
        'id': 'rw1',
        'device_id': 'd1',
        'workspace_id': 'w1',
        'ordered_by': 'u1',
        'status': 'pending',
        'ordered_at': '2026-07-14T00:00:00Z',
        'acknowledged_at': null,
        'completed_at': null,
      };
      final w = RemoteWipeOrder.fromJson(json);
      expect(w.status, WipeStatus.pending);
      expect(w.acknowledgedAt, isNull);
    });
  });
}
