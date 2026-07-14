import 'package:test/test.dart';
import 'package:kavach_app/features/reports/reports_model.dart';

void main() {
  group('ReportType', () { test('has 8 values', () { expect(ReportType.values.length, 8); }); });
  group('ReportFormat', () { test('has 4 values', () { expect(ReportFormat.values.length, 4); }); });
  group('ReportStatus', () { test('has 6 values', () { expect(ReportStatus.values.length, 6); }); });
  group('ScheduleFrequency', () { test('has 6 values', () { expect(ScheduleFrequency.values.length, 6); }); });
  group('EvidenceStatus', () { test('has 5 values', () { expect(EvidenceStatus.values.length, 5); }); });
  group('EvidenceBundleType', () { test('has 6 values', () { expect(EvidenceBundleType.values.length, 6); }); });

  group('Report', () {
    test('ready report with hash', () {
      final r = Report(id: 'r1', workspaceId: 'w1', type: ReportType.dpdpCompliance, format: ReportFormat.pdf, status: ReportStatus.ready, version: 2, title: 'DPDP Q3', contentHash: 'sha256:abc', sizeBytes: 1024);
      expect(r.isReady, true);
      expect(r.isReproducible, true);
      expect(r.hasFailed, false);
    });
    test('failed report', () {
      final r = Report(id: 'r2', workspaceId: 'w1', type: ReportType.auditTrail, format: ReportFormat.csv, status: ReportStatus.failed, version: 1, title: 'Audit');
      expect(r.hasFailed, true);
      expect(r.isReady, false);
    });
  });

  group('ReportSchedule', () {
    test('active recurring schedule', () {
      final s = ReportSchedule(id: 's1', workspaceId: 'w1', reportType: ReportType.privacySummary, format: ReportFormat.pdf, frequency: ScheduleFrequency.monthly, nextRunAt: DateTime(2026, 8, 1), recipientIds: ['u1'], purposeScope: 'compliance', enabled: true);
      expect(s.isActive, true);
      expect(s.isRecurring, true);
    });
    test('one-time disabled', () {
      final s = ReportSchedule(id: 's2', workspaceId: 'w1', reportType: ReportType.clientPortfolio, format: ReportFormat.json, frequency: ScheduleFrequency.once, nextRunAt: DateTime(2026, 8, 1), recipientIds: [], purposeScope: '', enabled: false);
      expect(s.isActive, false);
      expect(s.isRecurring, false);
    });
  });

  group('EvidenceBundle', () {
    test('sealed bundle', () {
      final e = EvidenceBundle(id: 'e1', workspaceId: 'w1', bundleType: EvidenceBundleType.dsarCompletion, entityId: 'r1', status: EvidenceStatus.sealed, artifacts: ['a.pdf', 'b.json'], sealHash: 'sha256:seal', sealedAt: DateTime(2026, 7, 14));
      expect(e.isSealed, true);
      expect(e.isIntact, true);
      expect(e.isTampered, false);
    });
    test('tampered bundle', () {
      final e = EvidenceBundle(id: 'e2', workspaceId: 'w1', bundleType: EvidenceBundleType.breachNotification, entityId: 'b1', status: EvidenceStatus.tampered, artifacts: [], sealHash: '', tamperedAt: DateTime(2026, 7, 14));
      expect(e.isTampered, true);
      expect(e.isIntact, false);
    });
  });

  group('EvidenceCertificate', () {
    test('valid certificate', () {
      final c = EvidenceCertificate(id: 'c1', bundleId: 'e1', workspaceId: 'w1', issuerFingerprint: 'fp1', signatureHash: 'sha256:sig', issuedAt: DateTime(2026, 7, 14), validUntil: DateTime(2027, 7, 14), chainOfCustody: ['sealed', 'verified']);
      expect(c.isValid, true);
      expect(c.hasChain, true);
    });
    test('expired certificate', () {
      final c = EvidenceCertificate(id: 'c2', bundleId: 'e2', workspaceId: 'w1', issuerFingerprint: 'fp2', signatureHash: 'sha256:sig2', issuedAt: DateTime(2020, 1, 1), validUntil: DateTime(2021, 1, 1), chainOfCustody: []);
      expect(c.isValid, false);
      expect(c.hasChain, false);
    });
  });
}
