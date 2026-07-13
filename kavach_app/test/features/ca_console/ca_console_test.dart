import 'package:test/test.dart';
import 'package:kavach_app/features/ca_console/ca_console_model.dart';

void main() {
  // ─── Client Statuses ─────────────────────────────────────────────────────
  group('ClientStatus', () {
    test('has 5 values', () {
      expect(ClientStatus.values.length, 5);
    });

    test('includes all expected statuses', () {
      expect(ClientStatus.values, contains(ClientStatus.active));
      expect(ClientStatus.values, contains(ClientStatus.onboarding));
      expect(ClientStatus.values, contains(ClientStatus.suspended));
      expect(ClientStatus.values, contains(ClientStatus.offboarded));
      expect(ClientStatus.values, contains(ClientStatus.archived));
    });
  });

  // ─── Staff Roles ─────────────────────────────────────────────────────────
  group('StaffRole', () {
    test('has 6 values', () {
      expect(StaffRole.values.length, 6);
    });

    test('partner and manager can approve', () {
      final partner = StaffMember(
        id: 's1', workspaceId: 'w1', userId: 'u1',
        role: StaffRole.partner, displayName: 'Partner', active: true,
      );
      final manager = StaffMember(
        id: 's2', workspaceId: 'w1', userId: 'u2',
        role: StaffRole.manager, displayName: 'Manager', active: true,
      );
      final associate = StaffMember(
        id: 's3', workspaceId: 'w1', userId: 'u3',
        role: StaffRole.associate, displayName: 'Assoc', active: true,
      );
      expect(partner.canApprove, true);
      expect(manager.canApprove, true);
      expect(associate.canApprove, false);
    });
  });

  // ─── Tax Categories ──────────────────────────────────────────────────────
  group('TaxCategory', () {
    test('has 12 values', () {
      expect(TaxCategory.values.length, 12);
    });
  });

  // ─── Assignment ──────────────────────────────────────────────────────────
  group('Assignment', () {
    test('has 6 statuses', () {
      expect(AssignmentStatus.values.length, 6);
    });

    test('has 4 priorities', () {
      expect(AssignmentPriority.values.length, 4);
    });

    test('isComplete returns true for completed', () {
      final a = Assignment(
        id: 'a1', workspaceId: 'w1', clientId: 'c1', staffId: 's1',
        taxCategory: TaxCategory.gstMonthly,
        status: AssignmentStatus.completed,
        priority: AssignmentPriority.normal,
        title: 'Test', dueDate: DateTime(2026, 8, 1),
        completedAt: DateTime(2026, 7, 15),
      );
      expect(a.isComplete, true);
      expect(a.isCancelled, false);
    });

    test('isOverdue returns true when past due and not complete', () {
      final a = Assignment(
        id: 'a1', workspaceId: 'w1', clientId: 'c1', staffId: 's1',
        taxCategory: TaxCategory.gstMonthly,
        status: AssignmentStatus.inProgress,
        priority: AssignmentPriority.high,
        title: 'Past Due', dueDate: DateTime(2020, 1, 1),
      );
      expect(a.isOverdue, true);
    });

    test('isUrgent returns true for urgent priority', () {
      final a = Assignment(
        id: 'a1', workspaceId: 'w1', clientId: 'c1', staffId: 's1',
        taxCategory: TaxCategory.tdsQuarterly,
        status: AssignmentStatus.assigned,
        priority: AssignmentPriority.urgent,
        title: 'Urgent', dueDate: DateTime(2026, 8, 1),
      );
      expect(a.isUrgent, true);
    });
  });

  // ─── Deadline ────────────────────────────────────────────────────────────
  group('Deadline', () {
    test('has 6 statuses', () {
      expect(DeadlineStatus.values.length, 6);
    });

    test('isOverdue and isDueSoon work', () {
      final overdue = Deadline(
        id: 'd1', workspaceId: 'w1', taxCategory: TaxCategory.gstMonthly,
        title: 'GSTR-3B', dueDate: DateTime(2026, 7, 20),
        status: DeadlineStatus.overdue,
        clientIds: ['c1'], assignmentIds: ['a1'], statutory: true,
      );
      expect(overdue.isOverdue, true);
      expect(overdue.isDueSoon, false);
      expect(overdue.isStatutory, true);
      expect(overdue.affectedClientCount, 1);
    });
  });

  // ─── Approval Template ───────────────────────────────────────────────────
  group('ApprovalTemplate', () {
    test('has 6 template types', () {
      expect(ApprovalTemplateType.values.length, 6);
    });

    test('requiresPartner works', () {
      final t = ApprovalTemplate(
        id: 'at1', workspaceId: 'w1',
        type: ApprovalTemplateType.filingSubmission,
        name: 'Partner Sign-off',
        requiredRole: StaffRole.partner,
        autoExpireDays: 3, reusable: true,
      );
      expect(t.requiresPartner, true);
      expect(t.isReusable, true);
    });
  });

  // ─── Vault Boundary ──────────────────────────────────────────────────────
  group('VaultBoundary', () {
    test('has 3 boundary types', () {
      expect(VaultBoundaryType.values.length, 3);
    });

    test('isPrivate returns true for clientPrivate', () {
      final v = VaultBoundary(
        clientId: 'c1', workspaceId: 'w1',
        boundaryType: VaultBoundaryType.clientPrivate,
        canAccessStaffIds: ['s1', 's2'],
        encryptionKeyFingerprint: 'sha256:abc123',
      );
      expect(v.isPrivate, true);
      expect(v.hasAccess, true);
      expect(v.staffHasAccess('s1'), true);
      expect(v.staffHasAccess('s99'), false);
    });

    test('staffWorkspace is not private', () {
      final v = VaultBoundary(
        clientId: 'c2', workspaceId: 'w1',
        boundaryType: VaultBoundaryType.staffWorkspace,
        canAccessStaffIds: [],
        encryptionKeyFingerprint: '',
      );
      expect(v.isPrivate, false);
      expect(v.hasAccess, false);
    });
  });

  // ─── ClientProfile ───────────────────────────────────────────────────────
  group('ClientProfile', () {
    test('isActive and isSuspended', () {
      final active = ClientProfile(
        id: 'c1', workspaceId: 'w1', name: 'Acme',
        status: ClientStatus.active,
        taxCategories: [TaxCategory.itrBusiness],
        assignedStaffId: 's1',
        vaultBoundary: VaultBoundaryType.clientPrivate,
        nextDeadline: DateTime(2026, 7, 31),
      );
      expect(active.isActive, true);
      expect(active.isSuspended, false);
      expect(active.hasUpcomingDeadline, true);
    });

    test('no deadline returns false for hasUpcomingDeadline', () {
      final c = ClientProfile(
        id: 'c2', workspaceId: 'w1', name: 'Beta',
        status: ClientStatus.onboarding,
        taxCategories: [],
        assignedStaffId: 's1',
        vaultBoundary: VaultBoundaryType.firmShared,
      );
      expect(c.hasUpcomingDeadline, false);
    });
  });
}
