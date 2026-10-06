import 'package:test/test.dart';
import 'package:kavach_app/features/compliance/compliance_model.dart';

void main() {
  group('GrievanceStatus', () {
    test('has 6 values', () { expect(GrievanceStatus.values.length, 6); });
  });
  group('BreachSeverity', () {
    test('has 4 values', () { expect(BreachSeverity.values.length, 4); });
  });
  group('BreachStatus', () {
    test('has 7 values', () { expect(BreachStatus.values.length, 7); });
  });
  group('NotificationChannel', () {
    test('has 5 values', () { expect(NotificationChannel.values.length, 5); });
  });
  group('RopaCategory', () {
    test('has 6 values', () { expect(RopaCategory.values.length, 6); });
  });
  group('PolicyDocStatus', () {
    test('has 5 values', () { expect(PolicyDocStatus.values.length, 5); });
  });
  group('ConsentChannel', () {
    test('has 6 values incl whatsapp+guardian', () {
      expect(ConsentChannel.values.length, 6);
      expect(ConsentChannel.values, contains(ConsentChannel.whatsapp));
      expect(ConsentChannel.values, contains(ConsentChannel.guardian));
    });
  });
  group('TemplateLanguage', () {
    test('has 8 values', () { expect(TemplateLanguage.values.length, 8); });
  });
  group('StatutoryTimerType', () {
    test('has 6 values', () { expect(StatutoryTimerType.values.length, 6); });
  });

  group('Grievance', () {
    test('overdue grievance', () {
      final g = Grievance(id: 'g1', workspaceId: 'w1', status: GrievanceStatus.submitted, submitterEmail: 'a@b.com', subject: 'Issue', description: '', deadlineAt: DateTime(2020, 1, 1));
      expect(g.isOverdue, true);
      expect(g.isResolved, false);
    });
    test('resolved grievance', () {
      final g = Grievance(id: 'g2', workspaceId: 'w1', status: GrievanceStatus.resolved, submitterEmail: 'a@b.com', subject: 'Done', description: '', deadlineAt: DateTime(2026, 12, 1), resolvedAt: DateTime(2026, 7, 14));
      expect(g.isResolved, true);
      expect(g.isOverdue, false);
    });
  });

  group('BreachAssessment', () {
    test('critical breach requires regulator', () {
      final b = BreachAssessment(id: 'b1', workspaceId: 'w1', severity: BreachSeverity.critical, status: BreachStatus.notifying, affectedCount: 5000, dataCategories: ['aadhaar'], detectedAt: DateTime(2026, 7, 14), notificationChannels: [NotificationChannel.email], regulatorNotified: false);
      expect(b.isCritical, true);
      expect(b.requiresRegulatorNotification, true);
      expect(b.isContained, false);
    });
    test('contained breach', () {
      final b = BreachAssessment(id: 'b2', workspaceId: 'w1', severity: BreachSeverity.low, status: BreachStatus.contained, affectedCount: 10, dataCategories: [], detectedAt: DateTime(2026, 7, 14), containedAt: DateTime(2026, 7, 14), notificationChannels: [], regulatorNotified: false);
      expect(b.isContained, true);
      expect(b.requiresRegulatorNotification, false);
    });
  });

  group('PolicyDocument', () {
    test('published policy', () {
      final p = PolicyDocument(id: 'p1', workspaceId: 'w1', title: 'Privacy Policy', version: 2, status: PolicyDocStatus.published, language: TemplateLanguage.en, contentHash: 'abc', publishedAt: DateTime(2026, 7, 14), approvedBy: 'u1');
      expect(p.isPublished, true);
      expect(p.isApproved, true);
    });
  });

  group('ConsentTemplate', () {
    test('WhatsApp guardian consent', () {
      final c = ConsentTemplate(id: 'ct1', workspaceId: 'w1', channel: ConsentChannel.whatsapp, language: TemplateLanguage.hi, purpose: 'marketing', templateBody: 'text', guardianRequired: true, version: 1);
      expect(c.isWhatsApp, true);
      expect(c.isGuardianConsent, true);
    });
  });

  group('StatutoryTimer', () {
    test('active timer', () {
      final s = StatutoryTimer(id: 'st1', workspaceId: 'w1', timerType: StatutoryTimerType.breachNotification72h, entityId: 'b1', startedAt: DateTime(2026, 7, 14), deadlineAt: DateTime(2026, 7, 17), breached: false);
      expect(s.isActive, true);
      expect(s.isBreached, false);
    });
    test('breached timer', () {
      final s = StatutoryTimer(id: 'st2', workspaceId: 'w1', timerType: StatutoryTimerType.dsarResponse30d, entityId: 'r1', startedAt: DateTime(2026, 6, 1), deadlineAt: DateTime(2026, 7, 1), breached: true);
      expect(s.isBreached, true);
      expect(s.isActive, false);
    });
  });
}
