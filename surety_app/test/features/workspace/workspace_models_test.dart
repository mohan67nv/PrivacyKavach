import 'package:flutter_test/flutter_test.dart';
import 'package:surety_app/features/workspace/data/workspace_models.dart';

void main() {
  group('WorkspaceMembership.fromJson', () {
    test('parses a membership with a role and organization', () {
      final membership = WorkspaceMembership.fromJson({
        'id': 'm1',
        'workspace_id': 'ws1',
        'status': 'active',
        'workspaces': {
          'name': 'Acme CA',
          'organizations': {'name': 'Acme & Co'},
        },
        'membership_role_assignments': [
          {
            'roles': {'name': 'owner'},
          },
        ],
      });
      expect(membership.workspaceName, 'Acme CA');
      expect(membership.organizationName, 'Acme & Co');
      expect(membership.roleLabel, 'owner');
      expect(membership.isActive, isTrue);
    });

    test('defaults to "Member" when no role assignment is present', () {
      final membership = WorkspaceMembership.fromJson({
        'id': 'm1',
        'workspace_id': 'ws1',
        'status': 'invited',
        'workspaces': {'name': 'Acme CA', 'organizations': null},
        'membership_role_assignments': <Object?>[],
      });
      expect(membership.roleLabel, 'Member');
      expect(membership.organizationName, isEmpty);
      expect(membership.isActive, isFalse);
    });

    test('joins multiple assigned role names', () {
      final membership = WorkspaceMembership.fromJson({
        'id': 'm1',
        'workspace_id': 'ws1',
        'status': 'active',
        'workspaces': {'name': 'Acme CA', 'organizations': null},
        'membership_role_assignments': [
          {
            'roles': {'name': 'admin'},
          },
          {
            'roles': {'name': 'billing'},
          },
        ],
      });
      expect(membership.roleLabel, 'admin, billing');
    });

    test('rejects a malformed row rather than guessing', () {
      expect(
        () => WorkspaceMembership.fromJson({'id': 'm1'}),
        throwsFormatException,
      );
    });
  });
}
