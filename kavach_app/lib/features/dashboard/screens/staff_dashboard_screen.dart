import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'package:go_router/go_router.dart';
import '../../../core/theme/app_theme.dart';
import '../../../core/services/document_scanner_service.dart';
/// Staff-only dashboard with limited features
class StaffDashboardScreen extends ConsumerWidget {
  const StaffDashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(AppTheme.spaceLg),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header
              Row(
                children: [
                  CircleAvatar(
                    backgroundColor: AppTheme.accent.withValues(alpha: 0.1),
                    child: const Icon(Icons.person, color: AppTheme.accent),
                  ),
                  const SizedBox(width: AppTheme.spaceMd),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Good morning',
                        style: AppTheme.bodyMd.copyWith(
                          color: AppTheme.secondaryTextColor(context),
                        ),
                      ),
                      Text(
                        'Staff Dashboard',
                        style: AppTheme.h2.copyWith(
                          color: AppTheme.primaryTextColor(context),
                        ),
                      ),
                    ],
                  ),
                ],
              ),

              const SizedBox(height: AppTheme.space2Xl),

              // Scanner Status
              Container(
                padding: const EdgeInsets.all(AppTheme.spaceLg),
                decoration: BoxDecoration(
                  color: AppTheme.accent.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(AppTheme.radiusLg),
                  border: Border.all(color: AppTheme.accent.withValues(alpha: 0.3)),
                ),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(AppTheme.spaceMd),
                      decoration: BoxDecoration(
                        color: AppTheme.accent.withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(AppTheme.radiusMd),
                      ),
                      child: const Icon(Icons.radar, color: AppTheme.accent, size: 22),
                    ),
                    const SizedBox(width: AppTheme.spaceLg),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Scanner Active',
                            style: AppTheme.h3.copyWith(color: AppTheme.accent),
                          ),
                          Text(
                            'Tap to start scanning documents',
                            style: AppTheme.bodySm.copyWith(
                              color: AppTheme.secondaryTextColor(context),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const Icon(Icons.chevron_right, color: AppTheme.accent),
                  ],
                ),
              ),

              const SizedBox(height: AppTheme.space2Xl),

              // Today's Stats
              Text(
                'Today\'s Activity',
                style: AppTheme.h3.copyWith(
                  color: AppTheme.primaryTextColor(context),
                ),
              ),
              const SizedBox(height: AppTheme.spaceMd),

              const Row(
                children: [
                  Expanded(
                    child: _StatCard(
                      icon: Icons.document_scanner,
                      label: 'Scanned',
                      value: '12',
                      color: AppTheme.accent,
                    ),
                  ),
                  SizedBox(width: AppTheme.spaceMd),
                  Expanded(
                    child: _StatCard(
                      icon: Icons.cloud_upload,
                      label: 'Uploaded',
                      value: '10',
                      color: AppTheme.accent,
                    ),
                  ),
                ],
              ),

              const SizedBox(height: AppTheme.space2Xl),

              // Quick Actions
              Text(
                'Quick Actions',
                style: AppTheme.h3.copyWith(
                  color: AppTheme.primaryTextColor(context),
                ),
              ),
              const SizedBox(height: AppTheme.spaceMd),

              GridView.count(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                crossAxisCount: 2,
                mainAxisSpacing: AppTheme.spaceMd,
                crossAxisSpacing: AppTheme.spaceMd,
                childAspectRatio: 1.5,
                children: [
                  _ActionCard(
                    icon: Icons.camera_alt,
                    label: 'Scan Document',
                    onTap: () async {
                      final scanner = ref.read(documentScannerProvider);
                      final result = await scanner.scanDocument();
                      
                      if (result != null && result.pdf != null) {
                         // Forward the resulting PDF path to the scanner result screen
                         if (context.mounted) {
                            context.push('/scanner/result', extra: result.pdf!.uri);
                         }
                      } else if (result != null && result.images != null && result.images!.isNotEmpty) {
                         if (context.mounted) {
                            context.push('/scanner/result', extra: result.images!.first);
                         }
                      }
                    },
                  ),
                  _ActionCard(
                    icon: Icons.folder,
                    label: 'My Scans',
                    onTap: () {},
                  ),
                  _ActionCard(
                    icon: Icons.sync,
                    label: 'Sync Now',
                    onTap: () {},
                  ),
                  _ActionCard(
                    icon: Icons.help,
                    label: 'Get Help',
                    onTap: () {},
                  ),
                ],
              ),

              const SizedBox(height: AppTheme.space2Xl),

              // Access Notice
              Container(
                padding: const EdgeInsets.all(AppTheme.spaceLg),
                decoration: BoxDecoration(
                  color: AppTheme.warning.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(AppTheme.radiusLg),
                  border: Border.all(color: AppTheme.warning.withValues(alpha: 0.3)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.info_outline, color: AppTheme.warning, size: 18),
                    const SizedBox(width: AppTheme.spaceMd),
                    Expanded(
                      child: Text(
                        'As staff, you have limited access. Contact your admin for full vault access.',
                        style: AppTheme.bodySm.copyWith(color: AppTheme.warning),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  final Color color;

  const _StatCard({
    required this.icon,
    required this.label,
    required this.value,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.surfaceLight,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppTheme.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(8),
            ),
            child: Icon(icon, color: color, size: 20),
          ),
          const SizedBox(height: 12),
          Text(value, style: AppTheme.headlineMedium),
          Text(label, style: AppTheme.bodySmall),
        ],
      ),
    );
  }
}

class _ActionCard extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const _ActionCard({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: AppTheme.surfaceLight,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppTheme.border),
        ),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, color: AppTheme.primary, size: 28),
            const SizedBox(height: 8),
            Text(label, style: AppTheme.labelMedium),
          ],
        ),
      ),
    );
  }
}
