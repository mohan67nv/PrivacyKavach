import 'package:flutter_test/flutter_test.dart';
import 'package:surety_app/features/workspace/data/workspace_models.dart';

void main() {
  group('role hierarchy mirrors (ADR-0024)', () {
    test('roleLevel orders owner highest, unknown roles last', () {
      expect(roleLevel('owner'), 0);
      expect(roleLevel('admin'), 1);
      expect(roleLevel('member'), 2);
      expect(roleLevel('viewer'), 3);
      expect(roleLevel('external'), 4);
      expect(roleLevel('made_up'), kRoleHierarchy.length);
    });

    test('canAssignRole: admin cannot assign owner', () {
      expect(canAssignRole('owner', 'owner'), isTrue);
      expect(canAssignRole('admin', 'owner'), isFalse);
      expect(canAssignRole('admin', 'admin'), isTrue);
      expect(canAssignRole('admin', 'member'), isTrue);
      expect(canAssignRole('member', 'admin'), isFalse);
    });

    test('isAdminRole recognizes only owner and admin', () {
      expect(isAdminRole('owner'), isTrue);
      expect(isAdminRole('admin'), isTrue);
      expect(isAdminRole('member'), isFalse);
      expect(isAdminRole(null), isFalse);
    });

    test('isLastOwner guards at the boundary', () {
      expect(isLastOwner(1), isTrue);
      expect(isLastOwner(0), isTrue);
      expect(isLastOwner(2), isFalse);
    });

    test('highestRole picks the most privileged system role', () {
      expect(highestRole(['member', 'owner']), 'owner');
      expect(highestRole(['viewer']), 'viewer');
      expect(highestRole(['custom_role_x']), isNull);
      expect(highestRole([]), isNull);
    });
  });

  group('WorkspaceMember.fromJson', () {
    test('parses a full roster row', () {
      final member = WorkspaceMember.fromJson({
        'membership_id': 'm1',
        'user_id': 'u1',
        'status': 'active',
        'joined_at': '2026-01-01T00:00:00Z',
        'display_name': 'Priya Sharma',
        'role_names': ['owner'],
      });
      expect(member.nameLabel, 'Priya Sharma');
      expect(member.roleLabel, 'owner');
    });

    test('falls back to "Member" when display_name is null', () {
      final member = WorkspaceMember.fromJson({
        'membership_id': 'm1',
        'user_id': 'u1',
        'status': 'invited',
        'joined_at': '2026-01-01T00:00:00Z',
        'display_name': null,
        'role_names': <Object?>[],
      });
      expect(member.nameLabel, 'Member');
      expect(member.roleLabel, 'No role');
    });

    test('rejects a malformed row', () {
      expect(
        () => WorkspaceMember.fromJson({'membership_id': 'm1'}),
        throwsFormatException,
      );
    });
  });

  group('WorkspaceRole.fromJson', () {
    test('parses system and custom roles', () {
      final system = WorkspaceRole.fromJson({
        'id': 'r1',
        'name': 'admin',
        'kind': 'system',
      });
      expect(system.isSystem, isTrue);

      final custom = WorkspaceRole.fromJson({
        'id': 'r2',
        'name': 'Billing Reviewer',
        'kind': 'custom',
      });
      expect(custom.isSystem, isFalse);
    });
  });
}
