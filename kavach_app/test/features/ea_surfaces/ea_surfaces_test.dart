import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:kavach_app/features/ea_surfaces/ea_surfaces_model.dart';

void main() {
  group('EaFeature', () {
    test('has 5 values', () => expect(EaFeature.values.length, 5));
    test('includes eSign', () => expect(EaFeature.values.map((e) => e.name), contains('eSign')));
  });

  group('EaStatus', () {
    test('has 5 values', () => expect(EaStatus.values.length, 5));
    test('starts announced', () => expect(EaStatus.values.first, EaStatus.announced));
  });

  group('WaitlistStatus', () {
    test('has 5 values', () => expect(WaitlistStatus.values.length, 5));
    test('includes declined', () => expect(WaitlistStatus.values.last, WaitlistStatus.declined));
  });

  group('AutomationTrigger', () {
    test('has 4 values', () => expect(AutomationTrigger.values.length, 4));
  });

  group('AutomationAction', () {
    test('has 5 values', () => expect(AutomationAction.values.length, 5));
    test('includes autoRemediate', () => expect(AutomationAction.values.map((e) => e.name), contains('autoRemediate')));
  });

  group('EaFeatureRecord', () {
    final feature = EaFeatureRecord(
      id: 'f1', feature: EaFeature.eSign, status: EaStatus.waitlistOpen,
      title: 'E-Sign', description: 'Digital signatures', createdAt: DateTime(2026),
    );
    test('isWaitlistOpen true', () => expect(feature.isWaitlistOpen, true));
    test('isAvailable false for waitlist', () => expect(feature.isAvailable, false));
    test('isAvailable true for limited_access', () {
      final avail = EaFeatureRecord(
        id: 'f2', feature: EaFeature.desktopAgent, status: EaStatus.limitedAccess,
        title: 'Desktop', description: '', createdAt: DateTime(2026),
      );
      expect(avail.isAvailable, true);
    });
    test('isComingSoon true for announced', () {
      final soon = EaFeatureRecord(
        id: 'f3', feature: EaFeature.browserExtension, status: EaStatus.announced,
        title: 'Extension', description: '', createdAt: DateTime(2026),
      );
      expect(soon.isComingSoon, true);
    });
  });

  group('WaitlistEntry', () {
    final entry = WaitlistEntry(
      id: 'w1', workspaceId: 'ws1', feature: EaFeature.eSign,
      userId: 'u1', status: WaitlistStatus.joined, position: 42, joinedAt: DateTime(2026),
    );
    test('isJoined true', () => expect(entry.isJoined, true));
    test('position is 42', () => expect(entry.position, 42));
    test('isApproved false', () => expect(entry.isApproved, false));
  });

  group('AutomationRule', () {
    final rule = AutomationRule(
      id: 'r1', workspaceId: 'ws1', name: 'Auto-quarantine',
      trigger: AutomationTrigger.policyViolation,
      action: AutomationAction.quarantine,
      approvalRequirement: ApprovalRequirement.singleApprover,
      policyId: 'p1', enabled: true, createdBy: 'u1', createdAt: DateTime(2026),
    );
    test('isActive true', () => expect(rule.isActive, true));
    test('requiresApproval true', () => expect(rule.requiresApproval, true));
    test('isPolicyGated true', () => expect(rule.isPolicyGated, true));
    test('no approval when none', () {
      final noApproval = AutomationRule(
        id: 'r2', workspaceId: 'ws1', name: 'Notify',
        trigger: AutomationTrigger.schedule, action: AutomationAction.notify,
        approvalRequirement: ApprovalRequirement.none,
        enabled: false, createdBy: 'u1', createdAt: DateTime(2026),
      );
      expect(noApproval.requiresApproval, false);
      expect(noApproval.isActive, false);
    });
  });

  group('AutomationExecution', () {
    final exec = AutomationExecution(
      id: 'e1', workspaceId: 'ws1', ruleId: 'r1',
      triggerEvent: 'policy.violated', action: AutomationAction.quarantine,
      status: 'pending_approval', createdAt: DateTime(2026),
    );
    test('isPendingApproval true', () => expect(exec.isPendingApproval, true));
    test('wasBlocked false', () => expect(exec.wasBlocked, false));
  });

  group('EaCard', () {
    final card = EaCard(
      id: 'c1', feature: EaFeature.eSign, displayMode: CardDisplayMode.waitlistForm,
      title: 'E-Sign', subtitle: 'Coming soon', ctaLabel: 'Join Waitlist', priority: 1, active: true,
    );
    test('isWaitlistForm true', () => expect(card.isWaitlistForm, true));
    test('isTeaser false', () => expect(card.isTeaser, false));
    test('isComingSoon false', () => expect(card.isComingSoon, false));
  });

  group('Providers', () {
    test('availableFeaturesProvider filters', () {
      final container = ProviderContainer();
      container.read(eaFeaturesProvider.notifier).state = [
        EaFeatureRecord(id: '1', feature: EaFeature.eSign, status: EaStatus.limitedAccess, title: 'E-Sign', description: '', createdAt: DateTime(2026)),
        EaFeatureRecord(id: '2', feature: EaFeature.desktopAgent, status: EaStatus.announced, title: 'Desktop', description: '', createdAt: DateTime(2026)),
      ];
      expect(container.read(availableFeaturesProvider).length, 1);
      container.dispose();
    });
    test('activeAutomationsProvider filters', () {
      final container = ProviderContainer();
      container.read(automationRulesProvider.notifier).state = [
        AutomationRule(id: '1', workspaceId: 'ws1', name: 'R1', trigger: AutomationTrigger.manual, action: AutomationAction.notify, approvalRequirement: ApprovalRequirement.none, enabled: true, createdBy: 'u1', createdAt: DateTime(2026)),
        AutomationRule(id: '2', workspaceId: 'ws1', name: 'R2', trigger: AutomationTrigger.schedule, action: AutomationAction.flag, approvalRequirement: ApprovalRequirement.adminOnly, enabled: false, createdBy: 'u1', createdAt: DateTime(2026)),
      ];
      expect(container.read(activeAutomationsProvider).length, 1);
      container.dispose();
    });
  });
}
