import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/dashboard/mission_control_model.dart';

void main() {
  group('D12 Default Widgets', () {
    test('5 default widgets', () {
      expect(kD12DefaultWidgetIds.length, 5);
    });

    test('includes hero, my_day, recent_activity, quick_actions, role_status',
        () {
      expect(kD12DefaultWidgetIds, contains('hero_summary'));
      expect(kD12DefaultWidgetIds, contains('my_day'));
      expect(kD12DefaultWidgetIds, contains('recent_activity'));
      expect(kD12DefaultWidgetIds, contains('quick_actions'));
      expect(kD12DefaultWidgetIds, contains('role_status'));
    });
  });

  group('Dashboard Modes', () {
    test('3 modes', () {
      expect(DashboardMode.values.length, 3);
    });

    test('standard first, focus last', () {
      expect(DashboardMode.values.first, DashboardMode.standard);
      expect(DashboardMode.values.last, DashboardMode.focus);
    });
  });

  group('My Day Action Types', () {
    test('8 types', () {
      expect(MyDayActionType.values.length, 8);
    });

    test('includes all types', () {
      expect(MyDayActionType.values,
          contains(MyDayActionType.consentExpiring));
      expect(
          MyDayActionType.values, contains(MyDayActionType.documentReview));
      expect(
          MyDayActionType.values, contains(MyDayActionType.approvalPending));
      expect(
          MyDayActionType.values, contains(MyDayActionType.scanRecommended));
      expect(MyDayActionType.values, contains(MyDayActionType.retentionDue));
      expect(MyDayActionType.values, contains(MyDayActionType.riskAlert));
      expect(MyDayActionType.values,
          contains(MyDayActionType.invitationPending));
      expect(MyDayActionType.values, contains(MyDayActionType.reportReady));
    });
  });

  group('Action Priority', () {
    test('3 priorities', () {
      expect(ActionPriority.values.length, 3);
    });

    test('urgent first, low last', () {
      expect(ActionPriority.values.first, ActionPriority.urgent);
      expect(ActionPriority.values.last, ActionPriority.low);
    });
  });

  group('Hero Summary', () {
    test('constructs correctly', () {
      const hero = HeroSummary(
        workspaceId: 'w1',
        privacyScore: 85,
        privacyGrade: 'B',
        scoreTrend: 'improving',
        documentsTotal: 120,
        documentsProtected: 95,
        activeConsents: 8,
        pendingActions: 3,
      );
      expect(hero.privacyScore, 85);
      expect(hero.pendingActions, 3);
    });

    test('defaults to zero counts', () {
      const hero = HeroSummary(
        workspaceId: 'w1',
        privacyScore: 50,
        privacyGrade: 'D',
        scoreTrend: 'declining',
      );
      expect(hero.documentsTotal, 0);
      expect(hero.activeConsents, 0);
    });
  });

  group('My Day Summary', () {
    test('constructs with actions', () {
      const myDay = MyDaySummary(
        workspaceId: 'w1',
        greeting: 'Good morning',
        todayActions: [
          MyDayAction(
            id: 'a1',
            type: MyDayActionType.consentExpiring,
            title: 'KYC consent expires tomorrow',
            priority: ActionPriority.urgent,
          ),
        ],
        urgentCount: 1,
      );
      expect(myDay.todayActions.length, 1);
      expect(myDay.urgentCount, 1);
    });

    test('defaults to empty actions', () {
      const myDay = MyDaySummary(
        workspaceId: 'w1',
        greeting: 'Hello',
      );
      expect(myDay.todayActions, isEmpty);
      expect(myDay.recentScans, 0);
    });
  });

  group('Org Health Status', () {
    test('4 statuses', () {
      expect(OrgHealthStatus.values.length, 4);
    });

    test('healthy first, critical last', () {
      expect(OrgHealthStatus.values.first, OrgHealthStatus.healthy);
      expect(OrgHealthStatus.values.last, OrgHealthStatus.critical);
    });
  });

  group('Role Status', () {
    test('constructs correctly', () {
      const rs = RoleStatus(
        workspaceId: 'w1',
        role: 'admin',
        memberCount: 12,
        recentChanges: [
          RoleChange(
            userId: 'u1',
            action: RoleChangeAction.added,
            role: 'member',
            occurredAt: '2026-07-13T00:00:00Z',
          ),
        ],
        pendingInvitations: 3,
        orgHealth: OrgHealthStatus.healthy,
      );
      expect(rs.memberCount, 12);
      expect(rs.recentChanges.length, 1);
    });

    test('defaults to healthy', () {
      const rs = RoleStatus(
        workspaceId: 'w1',
        role: 'member',
      );
      expect(rs.orgHealth, OrgHealthStatus.healthy);
      expect(rs.memberCount, 0);
    });
  });

  group('Trend Drill-Down', () {
    test('5 periods', () {
      expect(kTrendPeriods.length, 5);
    });

    test('7d first, 1y last', () {
      expect(kTrendPeriods.first, '7d');
      expect(kTrendPeriods.last, '1y');
    });

    test('6 metrics', () {
      expect(TrendMetric.values.length, 6);
    });

    test('3 directions', () {
      expect(TrendDirection.values.length, 3);
    });

    test('TrendDrillDown constructs correctly', () {
      const trend = TrendDrillDown(
        metric: TrendMetric.privacyScore,
        period: '30d',
        dataPoints: [
          TrendDataPoint(timestamp: '2026-06-13', value: 72),
        ],
        changePercent: 8.5,
        changeDirection: TrendDirection.up,
      );
      expect(trend.dataPoints.length, 1);
      expect(trend.changeDirection, TrendDirection.up);
    });
  });

  group('Activity Center', () {
    test('8 categories', () {
      expect(ActivityCategory.values.length, 8);
    });

    test('all first for unfiltered view', () {
      expect(ActivityCategory.values.first, ActivityCategory.all);
    });

    test('4 severities', () {
      expect(ActivitySeverity.values.length, 4);
    });

    test('info first, critical last', () {
      expect(ActivitySeverity.values.first, ActivitySeverity.info);
      expect(ActivitySeverity.values.last, ActivitySeverity.critical);
    });

    test('3 export formats', () {
      expect(ActivityExportFormat.values.length, 3);
    });

    test('includes csv, json, pdf', () {
      expect(
          ActivityExportFormat.values, contains(ActivityExportFormat.csv));
      expect(
          ActivityExportFormat.values, contains(ActivityExportFormat.json));
      expect(
          ActivityExportFormat.values, contains(ActivityExportFormat.pdf));
    });

    test('ActivityEntry constructs correctly', () {
      const entry = ActivityEntry(
        id: 'ae1',
        workspaceId: 'w1',
        category: ActivityCategory.consent,
        severity: ActivitySeverity.warning,
        title: 'Consent expiring',
        description: 'KYC consent expires in 3 days',
        occurredAt: '2026-07-13T00:00:00Z',
      );
      expect(entry.read, false);
      expect(entry.dismissed, false);
      expect(entry.actorId, isNull);
    });

    test('ActivityFilter constructs with categories', () {
      const filter = ActivityFilter(
        categories: [ActivityCategory.consent, ActivityCategory.security],
        severities: [ActivitySeverity.warning, ActivitySeverity.critical],
        search: 'KYC',
      );
      expect(filter.categories!.length, 2);
      expect(filter.search, 'KYC');
    });
  });

  group('Org Status', () {
    test('6 sections', () {
      expect(OrgStatusSection.values.length, 6);
    });

    test('includes all expected sections', () {
      expect(OrgStatusSection.values,
          contains(OrgStatusSection.memberOverview));
      expect(OrgStatusSection.values,
          contains(OrgStatusSection.roleDistribution));
      expect(OrgStatusSection.values,
          contains(OrgStatusSection.workspaceHealth));
      expect(OrgStatusSection.values,
          contains(OrgStatusSection.complianceSummary));
    });

    test('OrgStatusSnapshot constructs correctly', () {
      const snap = OrgStatusSnapshot(
        workspaceId: 'w1',
        totalMembers: 25,
        activeMembers: 22,
        pendingInvitations: 3,
        roleDistribution: {'owner': 1, 'admin': 3, 'member': 18},
        health: OrgHealthStatus.healthy,
        lastUpdatedAt: '2026-07-13T00:00:00Z',
      );
      expect(snap.totalMembers, 25);
      expect(snap.health, OrgHealthStatus.healthy);
    });
  });

  group('Dashboard Config', () {
    test('constructs with defaults', () {
      const config = DashboardConfig(workspaceId: 'w1');
      expect(config.mode, DashboardMode.standard);
      expect(config.defaultWidgets, isEmpty);
      expect(config.pinnedWidgets, isEmpty);
      expect(config.hiddenWidgets, isEmpty);
    });

    test('constructs with d12 defaults', () {
      final config = DashboardConfig(
        workspaceId: 'w1',
        mode: DashboardMode.standard,
        defaultWidgets: kD12DefaultWidgetIds,
        pinnedWidgets: const ['privacy_score'],
        hiddenWidgets: const [],
      );
      expect(config.defaultWidgets.length, 5);
      expect(config.pinnedWidgets, contains('privacy_score'));
    });
  });

  group('MyDayAction', () {
    test('constructs with defaults', () {
      const action = MyDayAction(
        id: 'a1',
        type: MyDayActionType.consentExpiring,
        title: 'Consent expiring',
      );
      expect(action.priority, ActionPriority.normal);
      expect(action.dueAt, isNull);
    });

    test('constructs with due date', () {
      const action = MyDayAction(
        id: 'a2',
        type: MyDayActionType.retentionDue,
        title: 'Retention period ending',
        priority: ActionPriority.urgent,
        dueAt: '2026-07-14T00:00:00Z',
      );
      expect(action.dueAt, isNotNull);
      expect(action.priority, ActionPriority.urgent);
    });
  });

  group('RoleChange', () {
    test('3 actions', () {
      expect(RoleChangeAction.values.length, 3);
    });

    test('constructs correctly', () {
      const change = RoleChange(
        userId: 'u1',
        action: RoleChangeAction.roleChanged,
        role: 'admin',
        occurredAt: '2026-07-13T00:00:00Z',
      );
      expect(change.action, RoleChangeAction.roleChanged);
    });
  });

  group('TrendDataPoint', () {
    test('constructs without label', () {
      const dp = TrendDataPoint(
        timestamp: '2026-07-13',
        value: 85.5,
      );
      expect(dp.value, 85.5);
      expect(dp.label, isNull);
    });

    test('constructs with label', () {
      const dp = TrendDataPoint(
        timestamp: '2026-07-13',
        value: 85.5,
        label: 'Week 28',
      );
      expect(dp.label, 'Week 28');
    });
  });
}
