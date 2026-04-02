import 'package:flutter/material.dart';

import '../../../core/theme/app_theme.dart';

class RecentActivityList extends StatelessWidget {
  const RecentActivityList({super.key});

  @override
  Widget build(BuildContext context) {
    // Sample data - would come from provider
    final activities = [
      _Activity(
        icon: '🔒',
        title: 'Aadhaar Card vaulted',
        subtitle: 'WhatsApp • 2 min ago',
        status: 'Pending consent',
        statusColor: AppTheme.warning,
      ),
      _Activity(
        icon: '✅',
        title: 'PAN Card consent received',
        subtitle: 'Customer: +91 98***56789',
        status: 'Granted',
        statusColor: AppTheme.success,
      ),
      _Activity(
        icon: '📄',
        title: 'Bank Statement detected',
        subtitle: 'Downloads • 15 min ago',
        status: 'Processing',
        statusColor: AppTheme.accent,
      ),
      _Activity(
        icon: '⚠️',
        title: 'Screenshot attempt blocked',
        subtitle: 'Security Event',
        status: 'Resolved',
        statusColor: AppTheme.textTertiary,
      ),
    ];

    return Column(
      children: activities.map((activity) {
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppTheme.surfaceLight,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppTheme.border),
          ),
          child: Row(
            children: [
              Text(activity.icon, style: const TextStyle(fontSize: 24)),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(activity.title, style: AppTheme.titleMedium),
                    const SizedBox(height: 2),
                    Text(activity.subtitle, style: AppTheme.bodySmall),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: activity.statusColor.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  activity.status,
                  style: AppTheme.bodySmall.copyWith(
                    color: activity.statusColor,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
        );
      }).toList(),
    );
  }
}

class _Activity {
  final String icon;
  final String title;
  final String subtitle;
  final String status;
  final Color statusColor;

  _Activity({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.status,
    required this.statusColor,
  });
}
