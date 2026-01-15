import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/theme/app_theme.dart';

/// Certificates and badges screen showing compliance achievements
class CertificatesScreen extends ConsumerWidget {
  const CertificatesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        title: Text('Certificates', style: AppTheme.headlineMedium),
        centerTitle: false,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Compliance Badge
            _ComplianceBadgeCard(
              score: 85,
              status: 'Good',
              validUntil: 'Mar 2024',
            ),

            const SizedBox(height: 24),

            // Certificates section
            Text('Your Certificates', style: AppTheme.titleLarge),
            const SizedBox(height: 12),

            _CertificateCard(
              icon: '📜',
              title: 'DPDP Compliance Certificate',
              subtitle: 'Valid until March 31, 2024',
              status: 'Active',
              onDownload: () {},
              onShare: () {},
            ),

            _CertificateCard(
              icon: '🔒',
              title: 'Data Security Certificate',
              subtitle: 'ChaCha20-Poly1305 encryption verified',
              status: 'Active',
              onDownload: () {},
              onShare: () {},
            ),

            _CertificateCard(
              icon: '✅',
              title: 'Consent Compliance Report',
              subtitle: '94 consents collected this month',
              status: 'Generated',
              onDownload: () {},
              onShare: () {},
            ),

            const SizedBox(height: 24),

            // Badges section
            Text('Earned Badges', style: AppTheme.titleLarge),
            const SizedBox(height: 12),

            Wrap(
              spacing: 12,
              runSpacing: 12,
              children: [
                _BadgeItem(
                  icon: '🛡️',
                  title: 'Early Adopter',
                  earned: true,
                ),
                _BadgeItem(
                  icon: '💯',
                  title: '100% Compliance',
                  earned: true,
                ),
                _BadgeItem(
                  icon: '🚀',
                  title: 'Quick Starter',
                  earned: true,
                ),
                _BadgeItem(
                  icon: '📊',
                  title: '1000 Scans',
                  earned: false,
                ),
                _BadgeItem(
                  icon: '⭐',
                  title: 'Premium Member',
                  earned: false,
                ),
                _BadgeItem(
                  icon: '🏆',
                  title: 'Industry Leader',
                  earned: false,
                ),
              ],
            ),

            const SizedBox(height: 24),

            // ROPA Report
            Text('Reports', style: AppTheme.titleLarge),
            const SizedBox(height: 12),

            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: AppTheme.surfaceLight,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: AppTheme.border),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: AppTheme.primary.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Icon(Icons.description, color: AppTheme.primary),
                      ),
                      const SizedBox(width: 16),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('ROPA Report', style: AppTheme.titleMedium),
                            Text(
                              'Record of Processing Activities',
                              style: AppTheme.bodySmall,
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Text(
                    'Generate a comprehensive report of all data processing activities as required by DPDP Act.',
                    style: AppTheme.bodyMedium,
                  ),
                  const SizedBox(height: 16),
                  SizedBox(
                    width: double.infinity,
                    child: ElevatedButton.icon(
                      onPressed: () {
                        // TODO: Generate ROPA
                      },
                      icon: const Icon(Icons.download),
                      label: const Text('Generate ROPA Report'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppTheme.primary,
                        padding: const EdgeInsets.all(16),
                      ),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }
}

class _ComplianceBadgeCard extends StatelessWidget {
  final int score;
  final String status;
  final String validUntil;

  const _ComplianceBadgeCard({
    required this.score,
    required this.status,
    required this.validUntil,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: [
            AppTheme.primary.withOpacity(0.2),
            AppTheme.accent.withOpacity(0.2),
          ],
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        children: [
          // Badge icon
          Container(
            width: 100,
            height: 100,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(color: AppTheme.primary, width: 4),
              color: AppTheme.surface,
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text('$score%', style: AppTheme.headlineLarge),
                Text('Score', style: AppTheme.bodySmall),
              ],
            ),
          ),
          const SizedBox(width: 24),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: AppTheme.success,
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        status,
                        style: AppTheme.labelMedium.copyWith(color: Colors.white),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Icon(Icons.verified, color: AppTheme.success, size: 20),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  'DPDP Compliant',
                  style: AppTheme.titleLarge,
                ),
                const SizedBox(height: 4),
                Text(
                  'Valid until $validUntil',
                  style: AppTheme.bodyMedium,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _CertificateCard extends StatelessWidget {
  final String icon;
  final String title;
  final String subtitle;
  final String status;
  final VoidCallback onDownload;
  final VoidCallback onShare;

  const _CertificateCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.status,
    required this.onDownload,
    required this.onShare,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.surfaceLight,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppTheme.border),
      ),
      child: Row(
        children: [
          Text(icon, style: const TextStyle(fontSize: 32)),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: AppTheme.titleMedium),
                const SizedBox(height: 2),
                Text(subtitle, style: AppTheme.bodySmall),
              ],
            ),
          ),
          Column(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(
                  color: AppTheme.success.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  status,
                  style: AppTheme.bodySmall.copyWith(
                    color: AppTheme.success,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  IconButton(
                    onPressed: onDownload,
                    icon: Icon(Icons.download, color: AppTheme.primary, size: 20),
                    constraints: const BoxConstraints(),
                    padding: const EdgeInsets.all(8),
                  ),
                  IconButton(
                    onPressed: onShare,
                    icon: Icon(Icons.share, color: AppTheme.textTertiary, size: 20),
                    constraints: const BoxConstraints(),
                    padding: const EdgeInsets.all(8),
                  ),
                ],
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _BadgeItem extends StatelessWidget {
  final String icon;
  final String title;
  final bool earned;

  const _BadgeItem({
    required this.icon,
    required this.title,
    required this.earned,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 100,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: earned ? AppTheme.surfaceLight : AppTheme.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: earned ? AppTheme.primary.withOpacity(0.3) : AppTheme.border,
        ),
      ),
      child: Column(
        children: [
          Text(
            icon,
            style: TextStyle(
              fontSize: 32,
              color: earned ? null : Colors.grey,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            title,
            style: AppTheme.bodySmall.copyWith(
              color: earned ? AppTheme.textPrimary : AppTheme.textTertiary,
            ),
            textAlign: TextAlign.center,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
          ),
          if (!earned) ...[
            const SizedBox(height: 4),
            Icon(Icons.lock, color: AppTheme.textTertiary, size: 16),
          ],
        ],
      ),
    );
  }
}
