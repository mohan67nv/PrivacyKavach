import 'package:test/test.dart';
import 'package:kavach_app/features/audit_center/audit_center_model.dart';

void main() {
  // ─── AuditAction ──────────────────────────────────────────────────────────
  group('AuditAction', () {
    test('has 12 values', () {
      expect(AuditAction.values.length, 12);
    });

    test('includes core actions', () {
      expect(AuditAction.values, contains(AuditAction.create));
      expect(AuditAction.values, contains(AuditAction.read));
      expect(AuditAction.values, contains(AuditAction.update));
      expect(AuditAction.values, contains(AuditAction.delete));
      expect(AuditAction.values, contains(AuditAction.export));
      expect(AuditAction.values, contains(AuditAction.login));
    });
  });

  // ─── AuditResult ──────────────────────────────────────────────────────────
  group('AuditResult', () {
    test('has 5 values', () {
      expect(AuditResult.values.length, 5);
    });
  });

  // ─── FilterOperator ───────────────────────────────────────────────────────
  group('FilterOperator', () {
    test('has 8 values', () {
      expect(FilterOperator.values.length, 8);
    });
  });

  // ─── ExportFormat ─────────────────────────────────────────────────────────
  group('ExportFormat', () {
    test('has 3 values', () {
      expect(ExportFormat.values.length, 3);
    });
  });

  // ─── TamperStatus ─────────────────────────────────────────────────────────
  group('TamperStatus', () {
    test('has 4 values', () {
      expect(TamperStatus.values.length, 4);
    });
  });

  // ─── RoleScope ────────────────────────────────────────────────────────────
  group('RoleScope', () {
    test('has 5 values', () {
      expect(RoleScope.values.length, 5);
    });
  });

  // ─── ReplayStatus ─────────────────────────────────────────────────────────
  group('ReplayStatus', () {
    test('has 5 values', () {
      expect(ReplayStatus.values.length, 5);
    });
  });

  // ─── AuditEntry ───────────────────────────────────────────────────────────
  group('AuditEntry', () {
    test('isSuccess returns true for success result', () {
      final entry = AuditEntry(
        id: 'e1', workspaceId: 'w1', actor: 'user@test.com',
        role: RoleScope.admin, device: 'Chrome/Linux', ip: '192.168.1.1',
        time: DateTime(2026, 7, 14), action: AuditAction.create,
        result: AuditResult.success, reason: 'Created document',
        evidence: 'sha256:abc', resourceType: 'document', resourceId: 'doc1',
        prevHash: 'sha256:prev', entryHash: 'sha256:entry',
      );
      expect(entry.isSuccess, true);
      expect(entry.isDenied, false);
      expect(entry.hasEvidence, true);
      expect(entry.isChainLinked, true);
    });

    test('isDenied returns true for denied result', () {
      final entry = AuditEntry(
        id: 'e2', workspaceId: 'w1', actor: 'attacker@test.com',
        role: RoleScope.viewer, device: 'Firefox/Win', ip: '10.0.0.1',
        time: DateTime(2026, 7, 14), action: AuditAction.delete,
        result: AuditResult.denied, reason: 'Insufficient permissions',
        evidence: '', resourceType: 'document', resourceId: 'doc2',
        prevHash: 'sha256:prev2', entryHash: 'sha256:entry2',
      );
      expect(entry.isDenied, true);
      expect(entry.isSuccess, false);
      expect(entry.hasEvidence, false);
    });
  });

  // ─── AuditFilter ──────────────────────────────────────────────────────────
  group('AuditFilter', () {
    test('isRangeFilter works', () {
      final range = AuditFilter(
        field: 'time', operator: FilterOperator.between,
        value: ['2026-07-01', '2026-07-14'],
      );
      expect(range.isRangeFilter, true);

      final exact = AuditFilter(
        field: 'actor', operator: FilterOperator.eq,
        value: 'user@test.com',
      );
      expect(exact.isRangeFilter, false);
    });
  });

  // ─── AuditQuery ───────────────────────────────────────────────────────────
  group('AuditQuery', () {
    test('hasTimeRange and hasFilters', () {
      final q = AuditQuery(
        workspaceId: 'w1',
        filters: [AuditFilter(field: 'actor', operator: FilterOperator.eq, value: 'u1')],
        timeFrom: DateTime(2026, 7, 1),
        timeTo: DateTime(2026, 7, 14),
        limit: 50, offset: 0, orderBy: 'time', ascending: false,
      );
      expect(q.hasTimeRange, true);
      expect(q.hasFilters, true);
      expect(q.filterCount, 1);
    });

    test('no time range returns false', () {
      final q = AuditQuery(
        workspaceId: 'w1', filters: [],
        limit: 50, offset: 0, orderBy: 'time', ascending: true,
      );
      expect(q.hasTimeRange, false);
      expect(q.hasFilters, false);
    });
  });

  // ─── AuditExport ──────────────────────────────────────────────────────────
  group('AuditExport', () {
    test('isReady and hasDownload', () {
      final x = AuditExport(
        id: 'x1', workspaceId: 'w1', format: ExportFormat.csv,
        status: 'ready', downloadUrl: 'https://cdn/export.csv',
        requestedAt: DateTime(2026, 7, 14), entryCount: 500,
      );
      expect(x.isReady, true);
      expect(x.isFailed, false);
      expect(x.hasDownload, true);
    });

    test('isFailed works', () {
      final x = AuditExport(
        id: 'x2', workspaceId: 'w1', format: ExportFormat.json,
        status: 'failed',
        requestedAt: DateTime(2026, 7, 14), entryCount: 0,
      );
      expect(x.isFailed, true);
      expect(x.isReady, false);
      expect(x.hasDownload, false);
    });
  });

  // ─── AuditReplay ──────────────────────────────────────────────────────────
  group('AuditReplay', () {
    test('progress calculation', () {
      final r = AuditReplay(
        id: 'r1', workspaceId: 'w1', status: ReplayStatus.running,
        fromTime: DateTime(2026, 7, 1), toTime: DateTime(2026, 7, 14),
        entryCount: 100, processedCount: 50,
      );
      expect(r.isRunning, true);
      expect(r.progress, 0.5);
      expect(r.isComplete, false);
    });

    test('completed replay', () {
      final r = AuditReplay(
        id: 'r2', workspaceId: 'w1', status: ReplayStatus.completed,
        fromTime: DateTime(2026, 7, 1), toTime: DateTime(2026, 7, 14),
        entryCount: 100, processedCount: 100,
        completedAt: DateTime(2026, 7, 14),
      );
      expect(r.isComplete, true);
      expect(r.progress, 1.0);
      expect(r.hasError, false);
    });

    test('failed replay with error', () {
      final r = AuditReplay(
        id: 'r3', workspaceId: 'w1', status: ReplayStatus.failed,
        fromTime: DateTime(2026, 7, 1), toTime: DateTime(2026, 7, 14),
        entryCount: 100, processedCount: 30,
        error: 'Chain broken at entry 31',
      );
      expect(r.isFailed, true);
      expect(r.hasError, true);
    });
  });

  // ─── TamperCheck ──────────────────────────────────────────────────────────
  group('TamperCheck', () {
    test('intact check', () {
      final tc = TamperCheck(
        id: 't1', workspaceId: 'w1', status: TamperStatus.intact,
        checkedAt: DateTime(2026, 7, 14), totalChecked: 1000, totalBroken: 0,
      );
      expect(tc.isIntact, true);
      expect(tc.isTampered, false);
      expect(tc.hasBrokenEntries, false);
      expect(tc.integrityPercent, 1.0);
    });

    test('tampered check', () {
      final tc = TamperCheck(
        id: 't2', workspaceId: 'w1', status: TamperStatus.tampered,
        checkedAt: DateTime(2026, 7, 14),
        brokenAt: DateTime(2026, 7, 14),
        brokenEntryId: 'e99',
        totalChecked: 1000, totalBroken: 5,
      );
      expect(tc.isTampered, true);
      expect(tc.hasBrokenEntries, true);
      expect(tc.integrityPercent, 0.995);
    });
  });

  // ─── RoleScopeView ────────────────────────────────────────────────────────
  group('RoleScopeView', () {
    test('owner has full access', () {
      final v = RoleScopeView(
        roleScope: RoleScope.owner,
        allowedActions: AuditAction.values,
        allowedFields: ['actor', 'action', 'time', 'result', 'ip', 'device'],
        maxRetentionDays: 730,
      );
      expect(v.isFullAccess, true);
      expect(v.canPerform(AuditAction.delete), true);
      expect(v.canSeeField('ip'), true);
    });

    test('viewer has restricted access', () {
      final v = RoleScopeView(
        roleScope: RoleScope.viewer,
        allowedActions: [AuditAction.read],
        allowedFields: ['action', 'time', 'result'],
        maxRetentionDays: 90,
      );
      expect(v.isFullAccess, false);
      expect(v.canPerform(AuditAction.read), true);
      expect(v.canPerform(AuditAction.export), false);
      expect(v.canSeeField('ip'), false);
    });
  });
}
