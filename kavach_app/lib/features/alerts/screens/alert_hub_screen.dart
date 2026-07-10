import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';

import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';
import '../providers/alert_provider.dart';

/// Fetches compliance_risk_alerts for the signed-in tenant, matching the
/// dashboard's /dashboard/alerts treatment. Previously a literal
/// `Text('Alert Hub Screen Stub')` with no data source and no way for a
/// Sprint 6 predictive-risk push (compliance_risk_alert FCM type) to
/// navigate anywhere real.
class AlertHubScreen extends ConsumerWidget {
  const AlertHubScreen({super.key});

  static const _metricLabels = {
    'consent_expiry': 'Consent Expiry Risk',
    'retention_overdue': 'Retention Overdue Risk',
    'sla_breach': 'SLA Breach Risk',
  };

  static const _metricIcons = {
    'consent_expiry': Icons.timer_outlined,
    'retention_overdue': Icons.folder_delete_outlined,
    'sla_breach': Icons.gavel_outlined,
  };

  Color _severityColor(Map<String, dynamic> alert) {
    // sla_breach alerts carry direct legal/regulatory exposure -- treat
    // as the highest severity regardless of the projected numbers.
    if (alert['metric'] == 'sla_breach') return AppTheme.error;
    final current = (alert['current_value'] as num?) ?? 0;
    final projected = (alert['projected_value'] as num?) ?? 0;
    if (projected > current * 1.5) return AppTheme.error;
    return AppTheme.warning;
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final alertsAsync = ref.watch(complianceRiskAlertsProvider);

    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      appBar: AppBar(title: const Text('Compliance Alerts')),
      body: RefreshIndicator(
        onRefresh: () async => ref.invalidate(complianceRiskAlertsProvider),
        child: alertsAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (err, _) => ListView(
            children: [
              Padding(
                padding: const EdgeInsets.all(24),
                child: Text('Failed to load alerts: $err', textAlign: TextAlign.center),
              ),
            ],
          ),
          data: (alerts) {
            if (alerts.isEmpty) {
              return ListView(
                children: [
                  SizedBox(
                    height: MediaQuery.of(context).size.height * 0.6,
                    child: Center(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.check_circle_outline, size: 48, color: AppTheme.success),
                          const SizedBox(height: 16),
                          Text(
                            'No active compliance risk alerts.',
                            style: AppTheme.bodyMd.copyWith(color: AppTheme.secondaryTextColor(context)),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              );
            }

            return ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: alerts.length,
              itemBuilder: (context, index) {
                final alert = alerts[index];
                final metric = alert['metric'] as String? ?? 'unknown';
                final color = _severityColor(alert);
                final targetDate = alert['target_date'] != null
                    ? DateTime.tryParse(alert['target_date'] as String)
                    : null;
                final actionHref = alert['action_href'] as String?;

                return Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: ModernCard(
                    onTap: (actionHref != null && actionHref.startsWith('/'))
                        ? () => context.push(actionHref)
                        : null,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Icon(_metricIcons[metric] ?? Icons.warning_amber_rounded, color: color, size: 20),
                            const SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                _metricLabels[metric] ?? 'Compliance Risk',
                                style: AppTheme.bodyMd.copyWith(fontWeight: FontWeight.bold, color: color),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Text(
                          alert['message'] as String? ?? '',
                          style: AppTheme.bodyMd.copyWith(color: AppTheme.primaryTextColor(context)),
                        ),
                        if (targetDate != null) ...[
                          const SizedBox(height: 8),
                          Text(
                            'Projected to breach by ${DateFormat.yMMMd().format(targetDate)}',
                            style: AppTheme.bodySm.copyWith(color: AppTheme.secondaryTextColor(context)),
                          ),
                        ],
                        const SizedBox(height: 12),
                        Align(
                          alignment: Alignment.centerRight,
                          child: TextButton(
                            onPressed: () => acknowledgeAlert(ref, alert['id'] as String),
                            child: const Text('Acknowledge'),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            );
          },
        ),
      ),
    );
  }
}
