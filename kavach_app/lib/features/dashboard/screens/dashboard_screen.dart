import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/theme/app_theme.dart';
import '../widgets/stat_card.dart';
import '../widgets/recent_activity.dart';
import '../widgets/scanner_status.dart';

/// Main dashboard screen showing overview stats
class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: () async {
            // TODO: Refresh data
          },
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Header
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Good morning',
                          style: AppTheme.bodyLarge,
                        ),
                        Text(
                          'Dashboard',
                          style: AppTheme.headlineLarge,
                        ),
                      ],
                    ),
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: AppTheme.surfaceLight,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(Icons.notifications_outlined,
                          color: AppTheme.textSecondary),
                    ),
                  ],
                ),

                const SizedBox(height: 24),

                // Scanner status
                const ScannerStatusCard(),

                const SizedBox(height: 16),

                // Compliance score
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      colors: [
                        AppTheme.primary.withValues(alpha: 0.2),
                        AppTheme.primary.withValues(alpha: 0.1),
                      ],
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    ),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Row(
                    children: [
                      const SizedBox(
                        width: 80,
                        height: 80,
                        child: Stack(
                          alignment: Alignment.center,
                          children: [
                            CircularProgressIndicator(
                              value: 0.85,
                              strokeWidth: 8,
                              backgroundColor: AppTheme.border,
                              valueColor: AlwaysStoppedAnimation(AppTheme.primary),
                            ),
                            Text(
                              '85%',
                              style: TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.bold,
                                color: AppTheme.primary,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 20),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Compliance Score',
                              style: AppTheme.titleLarge,
                            ),
                            const SizedBox(height: 4),
                            const Text(
                              'Good! 3 items need attention',
                              style: AppTheme.bodyMedium,
                            ),
                            const SizedBox(height: 12),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 12,
                                vertical: 6,
                              ),
                              decoration: BoxDecoration(
                                color: AppTheme.primary.withValues(alpha: 0.2),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Text(
                                'View Details →',
                                style: AppTheme.labelMedium.copyWith(
                                  color: AppTheme.primary,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),

                const SizedBox(height: 24),

                // Stats grid
                const Row(
                  children: [
                    Expanded(
                      child: StatCard(
                        icon: Icons.lock,
                        iconColor: AppTheme.primary,
                        title: '128',
                        subtitle: 'Documents Vaulted',
                      ),
                    ),
                    SizedBox(width: 12),
                    Expanded(
                      child: StatCard(
                        icon: Icons.check_circle,
                        iconColor: AppTheme.success,
                        title: '94',
                        subtitle: 'Consents Collected',
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 12),

                const Row(
                  children: [
                    Expanded(
                      child: StatCard(
                        icon: Icons.warning,
                        iconColor: AppTheme.warning,
                        title: '3',
                        subtitle: 'Pending Consents',
                      ),
                    ),
                    SizedBox(width: 12),
                    Expanded(
                      child: StatCard(
                        icon: Icons.error,
                        iconColor: AppTheme.error,
                        title: '1',
                        subtitle: 'Anomalies',
                      ),
                    ),
                  ],
                ),

                const SizedBox(height: 24),

                // Recent activity
                const Text('Recent Activity', style: AppTheme.titleLarge),
                const SizedBox(height: 12),
                const RecentActivityList(),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
