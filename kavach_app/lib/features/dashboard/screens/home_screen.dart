import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../dashboard/providers/dashboard_controller.dart';
import '../../../../core/providers/theme_provider.dart'; // Added
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'package:kavach_app/features/shared/widgets/action_grid.dart';
import 'package:kavach_app/features/shared/widgets/feature_card.dart';
import '../../shared/widgets/enhanced_illustrations.dart';
import '../../../core/theme/app_theme.dart';
import '../../shared/widgets/modern_card.dart';
import '../../shared/widgets/feature_card.dart'; // Added
import '../../shared/widgets/action_grid.dart';

class HomeScreen extends ConsumerStatefulWidget {
  const HomeScreen({super.key});

  @override
  ConsumerState<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends ConsumerState<HomeScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: AppTheme.spaceLg),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SizedBox(height: AppTheme.spaceMd),
              // Header
              _buildHeader(),
              const SizedBox(height: AppTheme.space2Xl),
              
              // Privacy Shield Status (Hero)
              _buildPrivacyStatusHero(),
              const SizedBox(height: AppTheme.space2Xl),

              // Quick Actions Grid
              const SizedBox(height: 0), // Title moved inside card
              _buildQuickActions(),
              const SizedBox(height: 24), // Tighter Grid-Activity spacing

              // Recent Activity
              _buildRecentActivity(),
              const SizedBox(height: 80), // Bottom padding
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: Theme.of(context).primaryColor.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(Icons.security, color: Theme.of(context).primaryColor, size: 24),
            ),
            const SizedBox(width: 12),
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Privacy Kavach',
                  style: AppTheme.h3.copyWith(color: AppTheme.textColorOnBg(context)),
                ),
                Text(
                  'SME Edition',
                  style: AppTheme.bodyXs.copyWith(color: AppTheme.secondaryTextColor(context)),
                ),
              ],
            ),
          ],
        ),
        Row(
          children: [
            IconButton(
              onPressed: () {},
              icon: Icon(Icons.notifications_outlined, color: AppTheme.textColorOnBg(context)),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildPrivacyStatusHero() {
    return ModernCard(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // 1. Header: Title + Scan Time
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(6),
                    decoration: BoxDecoration(
                      color: Theme.of(context).primaryColor.withValues(alpha: 0.1),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(Icons.shield_rounded, color: Theme.of(context).primaryColor, size: 16),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    'Privacy Trust Score',
                    style: AppTheme.label.copyWith(color: AppTheme.secondaryTextColor(context)),
                  ),
                ],
              ),
              Row(
                children: [
                   Icon(Icons.access_time_rounded, size: 12, color: AppTheme.textSecondary),
                   const SizedBox(width: 4),
                   Text(
                    'Last scan: 2m ago',
                    style: AppTheme.bodyXs.copyWith(color: AppTheme.secondaryTextColor(context)),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 20),

          // 2. Main Score Row
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '94%',
                        style: TextStyle(
                          fontSize: 42,
                          fontWeight: FontWeight.w800,
                          color: AppTheme.primaryTextColor(context),
                          height: 1,
                          letterSpacing: -1.5,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                        decoration: BoxDecoration(
                          color: AppTheme.success.withValues(alpha: 0.1),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Row(
                          children: [
                            Icon(Icons.trending_up_rounded, size: 14, color: AppTheme.success),
                            const SizedBox(width: 4),
                            Text(
                              '+2% this week',
                              style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: AppTheme.success),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Container(
                        width: 8,
                        height: 8,
                        decoration: BoxDecoration(color: Theme.of(context).primaryColor, shape: BoxShape.circle),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        'Excellent',
                        style: TextStyle(fontWeight: FontWeight.bold, color: AppTheme.primaryTextColor(context)),
                      ),
                      Text(
                        ' • Your business is safe',
                        style: TextStyle(color: AppTheme.secondaryTextColor(context)),
                      ),
                    ],
                  ),
                ],
              ),
              // Ring
              SizedBox(
                height: 72,
                width: 72,
                child: Stack(
                  children: [
                    SizedBox(
                      height: 72,
                      width: 72,
                      child: CircularProgressIndicator(
                        value: 0.94,
                        strokeWidth: 6,
                        backgroundColor: AppTheme.borderColor(context),
                        color: Theme.of(context).primaryColor,
                        strokeCap: StrokeCap.round,
                      ),
                    ),
                    Center(
                      child: Icon(Icons.check_circle_rounded, color: Theme.of(context).primaryColor, size: 32),
                    ),
                  ],
                ),
              ),
            ],
          ),

          const SizedBox(height: 24),

          // 3. Evidence Row (Chips)
          SingleChildScrollView( // Safety mainly for small screens
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _buildTrustChip(Icons.lock_outline_rounded, 'Encrypted'),
                const SizedBox(width: 8),
                _buildTrustChip(Icons.history_rounded, 'Audit Logs Active'),
                const SizedBox(width: 8),
                _buildTrustChip(Icons.verified_user_outlined, 'DPDP Ready'),
              ],
            ),
          ),

          const SizedBox(height: 24),
          Divider(height: 1, color: AppTheme.borderColor(context).withValues(alpha: 0.6)),
          const SizedBox(height: 16),

          // 4. Breakdown Section (Mini Bars)
          Row(
            children: [
              Expanded(child: _buildScoreMeter('Documents', 0.9, AppTheme.primaryGreen)),
              const SizedBox(width: 16),
              Expanded(child: _buildScoreMeter('Consents', 0.7, AppTheme.warning)),
              const SizedBox(width: 16),
              Expanded(child: _buildScoreMeter('Risks', 0.1, AppTheme.success)), // Low risk is green
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildTrustChip(IconData icon, String label) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: AppTheme.surfaceColor(context), // Use surface
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppTheme.borderColor(context)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 14, color: AppTheme.secondaryTextColor(context)),
          const SizedBox(width: 6),
          Text(
            label,
            style: TextStyle(
              fontSize: 11,
              fontWeight: FontWeight.w600,
              color: AppTheme.secondaryTextColor(context),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildScoreMeter(String label, double value, Color color) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w500, color: AppTheme.secondaryTextColor(context))),
            Text('${(value * 100).toInt()}%', style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppTheme.primaryTextColor(context))),
          ],
        ),
        const SizedBox(height: 6),
        LinearProgressIndicator(
          value: value,
          backgroundColor: AppTheme.borderColor(context),
          color: color,
          minHeight: 4,
          borderRadius: BorderRadius.circular(2),
        ),
      ],
    );
  }

  Widget _buildMiniStat(String label, String value, IconData icon, {bool isGood = false}) {
    return Row(
      children: [
        Icon(icon, size: 16, color: AppTheme.secondaryTextColor(context)),
        const SizedBox(width: 8),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              value,
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w700,
                color: AppTheme.primaryTextColor(context),
              ),
            ),
            Text(
              label,
              style: TextStyle(
                fontSize: 11,
                color: AppTheme.secondaryTextColor(context),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildQuickActions() {
    // Unified Feature Cards Design for ALL themes

    final actions = [
      {
        'title': 'Upload',
        'sub': 'Add documents',
        'asset': 'assets/illus/kavach_upload.svg', // Keep as fallback
        'illustration': UploadEnhancedIllustration(),
        'route': '/upload',
      },
      {
        'title': 'DigiLocker',
        'sub': 'Import docs',
        'asset': 'assets/illus/kavach_digilocker.svg',
        'illustration': DigiLockerEnhancedIllustration(),
        'route': '/digilocker',
      },
      {
        'title': 'Certificates',
        'sub': 'Compliance certs',
        'asset': 'assets/illus/kavach_certificates.svg',
        'illustration': CertificatesEnhancedIllustration(),
        'route': '/certificates',
      },
      {
        'title': 'Scanner',
        'sub': 'Scan ID & docs',
        'asset': 'assets/illus/kavach_scanner.svg',
         // No specific enhanced illustration for Scanner yet, fallback to SVG? 
         // Or use DocumentsEnhancedIllustration as closest fit
        'illustration': DocumentsEnhancedIllustration(), 
        'route': '/scanner',
        'chip': 'New'
      },
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Quick Services',
          style: AppTheme.h3.copyWith(color: AppTheme.textColorOnBg(context)),
        ),
        const SizedBox(height: 12),
        GridView.builder(
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            mainAxisSpacing: 10, // Tighter spacing
            crossAxisSpacing: 10,
            childAspectRatio: 2.8, // VERY Flatter cards for compact vertical size
          ),
          itemCount: actions.length,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemBuilder: (context, index) {
            final action = actions[index];
            return FeatureCard(
              title: action['title'] as String,
              subtext: action['sub'] as String,
              svgAsset: action['asset'] as String,
              illustration: action['illustration'] as Widget?,
              chipLabel: action['chip'] as String?,
              onTap: () {
                if (action['route'] != null) {
                  context.push(action['route'] as String);
                }
              },
            );
          },
        ),
      ],
    );
  }

  // Legacy/Unused methods removed or commented out to ensure unification
  /*
  Widget _buildLightHomeActions() ...
  Widget _buildDefaultHomeActions() ...
  */

  Widget _buildRecentActivity() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Recent Activity',
              style: AppTheme.h3.copyWith(color: AppTheme.textColorOnBg(context)),
            ),
            TextButton(
              onPressed: () {},
              child: const Text('View All'),
            ),
          ],
        ),
        const SizedBox(height: AppTheme.spaceSm),
        
        _buildActivityItem(
          title: 'You logged in',
          subtitle: 'Web • Just now',
          icon: Icons.login,
          color: AppTheme.info,
        ),
        _buildActivityItem(
          title: 'Subscription Renewed',
          subtitle: 'SME Plan • 2 days ago',
          icon: Icons.subscriptions,
          color: AppTheme.success,
        ),
        _buildActivityItem(
          title: 'Profile Updated',
          subtitle: 'You • 1 week ago',
          icon: Icons.person,
          color: AppTheme.warning,
        ),
      ],
    );
  }

  Widget _buildActivityItem({
    required String title,
    required String subtitle,
    required IconData icon,
    required Color color,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: ModernCard(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        onTap: () {},
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: color.withValues(alpha: 0.1),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: color, size: 20),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: AppTheme.primaryTextColor(context),
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    style: TextStyle(
                      fontSize: 12,
                      color: AppTheme.secondaryTextColor(context),
                    ),
                  ),
                ],
              ),
            ),
            Icon(Icons.chevron_right, color: AppTheme.lightBorderHover, size: 20),
          ],
        ),
      ),
    );
  }
}
