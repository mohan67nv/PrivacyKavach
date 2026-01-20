import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/providers/theme_provider.dart';
import 'package:kavach_app/core/theme/app_theme.dart';
import 'package:kavach_app/features/shared/widgets/feature_card.dart';
import '../../shared/widgets/enhanced_illustrations.dart';
import '../../shared/widgets/modern_card.dart';
import '../../shared/widgets/action_grid.dart';

/// Simplified dashboard for Solo Business Owners
/// Shows essential compliance status with easy actions
class SoloOwnerDashboardScreen extends ConsumerStatefulWidget {
  const SoloOwnerDashboardScreen({super.key});

  @override
  ConsumerState<SoloOwnerDashboardScreen> createState() =>
      _SoloOwnerDashboardScreenState();
}

class _SoloOwnerDashboardScreenState
    extends ConsumerState<SoloOwnerDashboardScreen> {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.backgroundColor(context),
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: () async {
            // TODO: Refresh compliance data
            await Future.delayed(const Duration(seconds: 1));
          },
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.all(AppTheme.spaceLg),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Greeting
                Text(
                  'Good Morning',
                  style: AppTheme.bodyMd.copyWith(
                    color: AppTheme.textColorOnBg(context).withValues(alpha: 0.7),
                  ),
                ),
                const SizedBox(height: AppTheme.spaceXs),
                Text(
                  'Your Privacy Dashboard',
                  style: AppTheme.h1.copyWith(
                    color: AppTheme.textColorOnBg(context),
                  ),
                ),
                const SizedBox(height: AppTheme.space2Xl),

                // Business Health Score (New Hero)
                _buildBusinessHealthHero(),
                const SizedBox(height: AppTheme.spaceLg),

                // Key Stats Grid (2x2)
                _buildStatsGrid(),
                const SizedBox(height: AppTheme.space2Xl),

                // Quick Actions (Member of Premium Card)
                const SizedBox(height: 0), // Title moved inside card
                _buildDashboardActions(),
                const SizedBox(height: 24), // Tighter Grid-Activity spacing

                // Recent Activity
                _buildSectionTitle('Recent Activity', context),
                const SizedBox(height: AppTheme.spaceMd),
                _buildRecentActivity(),
                const SizedBox(height: AppTheme.space2Xl),

                // DPDP Compliance Tips
                _buildComplianceTips(),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildBusinessHealthHero() {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: AppTheme.surfaceColor(context),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: AppTheme.borderColor(context).withValues(alpha: 0.1)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.2),
            blurRadius: 12,
            offset: const Offset(0, 6),
          ),
        ],
      ),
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
                      color: Theme.of(context).primaryColor.withValues(alpha: 0.2),
                      shape: BoxShape.circle,
                    ),
                    child: Icon(Icons.business_center_rounded, color: Theme.of(context).primaryColor, size: 16),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    'Business Health Score',
                    style: AppTheme.label.copyWith(color: AppTheme.primaryTextColor(context)),
                  ),
                ],
              ),
              Row(
                children: [
                   Icon(Icons.access_time_rounded, size: 12, color: AppTheme.secondaryTextColor(context)),
                   const SizedBox(width: 4),
                   Text(
                    'Real-time',
                    style: AppTheme.bodyXs.copyWith(color: AppTheme.secondaryTextColor(context)),
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: 20),

          // 2. Main Score Row (Same as Home)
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
                          color: AppTheme.success.withValues(alpha: 0.2),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Row(
                          children: [
                            Icon(Icons.trending_up_rounded, size: 14, color: AppTheme.success),
                            const SizedBox(width: 4),
                            Text(
                              '+5pts',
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
                        'Compliant',
                        style: TextStyle(fontWeight: FontWeight.bold, color: AppTheme.primaryTextColor(context)),
                      ),
                      Text(
                        ' • Audit Logs Active',
                        style: TextStyle(color: AppTheme.secondaryTextColor(context)),
                      ),
                    ],
                  ),
                ],
              ),
              // Ring
              SizedBox(
                height: 80,
                width: 80,
                child: CustomPaint(
                  painter: GradientRingPainter(
                    progress: 0.94,
                    gradient: const LinearGradient(
                      colors: [Color(0xFF2DD4BF), Color(0xFF34D399)], // Teal 400 to Emerald 400
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    ),
                    backgroundColor: Colors.white.withValues(alpha: 0.1),
                    strokeWidth: 8,
                  ),
                  child: Center(
                    child: Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: Theme.of(context).primaryColor.withValues(alpha: 0.2),
                        shape: BoxShape.circle,
                      ),
                      child: Icon(Icons.verified_user_rounded, color: Theme.of(context).primaryColor, size: 24),
                    ),
                  ),
                ),
              ),
            ],
          ),

          const SizedBox(height: 24),

          // 3. Evidence Row (Chips)
          SingleChildScrollView( 
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _buildDarkTrustChip(Icons.people_outline, 'Staff Trained'),
                const SizedBox(width: 8),
                _buildDarkTrustChip(Icons.layers_outlined, 'Policies Set'),
                const SizedBox(width: 8),
                _buildDarkTrustChip(Icons.dns_outlined, 'Data Localized'),
              ],
            ),
          ),
          
          const SizedBox(height: 24),
          Divider(height: 1, color: AppTheme.borderColor(context).withValues(alpha: 0.2)),
          const SizedBox(height: 16),

          // 4. Breakdown Section (Mini Bars)
          Row(
            children: [
              Expanded(child: _buildDarkScoreMeter('Employee Data', 0.95, AppTheme.primaryGreen)),
              const SizedBox(width: 16),
              Expanded(child: _buildDarkScoreMeter('Vendor Risk', 0.8, AppTheme.warning)),
              const SizedBox(width: 16),
              Expanded(child: _buildDarkScoreMeter('Incidents', 0.0, AppTheme.success)), 
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildDarkTrustChip(IconData icon, String label) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: AppTheme.borderColor(context).withValues(alpha: 0.1),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppTheme.borderColor(context).withValues(alpha: 0.2)),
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

  Widget _buildDarkScoreMeter(String label, double value, Color color) {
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
          backgroundColor: AppTheme.borderColor(context).withValues(alpha: 0.2),
          color: color,
          minHeight: 4,
          borderRadius: BorderRadius.circular(2),
        ),
      ],
    );
  }

  Widget _buildTrustChip(IconData icon, String label) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: AppTheme.surfaceColor(context), 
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

  Widget _buildStatsGrid() {
    final stats = [
      {
        'label': 'Documents',
        'value': '256',
        'illustration': DocumentsEnhancedIllustration(),
      },
      {
        'label': 'Consents',
        'value': '198',
        'illustration': ConsentEnhancedIllustration(),
      },
      {
        'label': 'Pending',
        'value': '8',
        'illustration': PendingEnhancedIllustration(),
      },
      {
        'label': 'Erasure',
        'value': '2',
        'illustration': ErasureEnhancedIllustration(),
      },
    ];

    return GridView.builder(
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 8,
        crossAxisSpacing: 8,
        childAspectRatio: 2.8, // More compact, matching quick services
      ),
      itemCount: stats.length,
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemBuilder: (context, index) {
        final stat = stats[index];
        return _buildCompactStatCard(
          label: stat['label'] as String,
          value: stat['value'] as String,
          illustration: stat['illustration'] as Widget,
        );
      },
    );
  }

  Widget _buildCompactStatCard({
    required String label,
    required String value,
    required Widget illustration,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: AppTheme.surfaceColor(context),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppTheme.borderColor(context).withValues(alpha: 0.2)),
      ),
      child: Row(
        children: [
          // Text content on the left
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  value,
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: AppTheme.primaryTextColor(context),
                    height: 1.0,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  label,
                  style: TextStyle(
                    fontSize: 11,
                    color: AppTheme.secondaryTextColor(context),
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 8),
          // Illustration on the right (bigger)
          SizedBox(
            width: 48,
            height: 48,
            child: illustration,
          ),
        ],
      ),
    );
  }

  Widget _buildDashboardActions() {
    // Unified Feature Cards Design
    final actions = [
      {
        'title': 'Team',
        'sub': 'Staff access & roles',
        'asset': 'assets/illus/kavach_team.svg',
        'illustration': TeamEnhancedIllustration(),
        'route': '/dashboard/team',
      },
      {
        'title': 'Analytics',
        'sub': 'Trends & KPIs',
        'asset': 'assets/illus/kavach_analytics.svg',
        'illustration': AnalyticsEnhancedIllustration(),
        'route': '/dashboard/analytics',
      },
      {
        'title': 'Reports',
        'sub': 'DPDP compliance',
        'asset': 'assets/illus/kavach_reports.svg',
        'illustration': ReportsEnhancedIllustration(),
        'route': '/dashboard/reports',
      },
      {
        'title': 'Erasure',
        'sub': 'Delete requests',
        'asset': 'assets/illus/kavach_erasure.svg',
        'illustration': ErasureEnhancedIllustration(),
        'route': '/dashboard/erasure',
      },
      {
        'title': 'Consents',
        'sub': 'Approve & audit',
        'asset': 'assets/illus/kavach_consent.svg',
        'illustration': ConsentEnhancedIllustration(),
        'route': '/dashboard/consents',
      },
      {
        'title': 'Badges',
        'sub': 'Verified status',
        'asset': 'assets/illus/kavach_badges.svg',
        'illustration': BadgesEnhancedIllustration(),
        'route': '/certificates',
        'chip': 'DPDP'
      },
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        _buildSectionTitle('Dashboard', context), 
        const SizedBox(height: 10),
        GridView.builder(
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2, 
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 2.8, // VERY Flatter cards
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

  // Legacy/Unused methods removed
  /*
  Widget _buildLightQuickActions() ...
  Widget _buildDefaultQuickActions() ...
  */

  Widget _buildSectionTitle(String title, BuildContext context) {
    return Text(
      title,
      style: AppTheme.h3.copyWith(
        color: AppTheme.textColorOnBg(context),
      ),
    );
  }

  Widget _buildRecentActivity() {
    final activities = [
      {'icon': Icons.group_add, 'text': 'New Staff Member Added', 'time': '10 mins ago', 'color': AppTheme.info},
      {'icon': Icons.delete_forever, 'text': 'Erasure Request #2491', 'time': '1 hr ago', 'color': AppTheme.error},
      {'icon': Icons.verified_user, 'text': 'Security Audit Passed', 'time': 'Yesterday', 'color': AppTheme.success},
    ];

    return Container(
      decoration: BoxDecoration(
        color: AppTheme.surfaceColor(context),
        borderRadius: BorderRadius.circular(AppTheme.radiusLg),
        border: Border.all(color: AppTheme.borderColor(context).withValues(alpha: 0.2)),
      ),
      child: Column(
        children: activities.asMap().entries.map((entry) {
          final index = entry.key;
          final activity = entry.value;
          return Column(
            children: [
              ListTile(
                contentPadding: const EdgeInsets.symmetric(
                  horizontal: AppTheme.spaceLg,
                  vertical: AppTheme.spaceXs,
                ),
                leading: Container(
                  padding: const EdgeInsets.all(AppTheme.spaceSm),
                  decoration: BoxDecoration(
                    color: (activity['color'] as Color).withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(AppTheme.radiusMd),
                  ),
                  child: Icon(
                    activity['icon'] as IconData,
                    color: activity['color'] as Color,
                    size: 18,
                  ),
                ),
                title: Text(
                  activity['text'] as String,
                  style: AppTheme.bodyMd.copyWith(
                    color: AppTheme.primaryTextColor(context),
                  ),
                ),
                trailing: Text(
                  activity['time'] as String,
                  style: AppTheme.bodyXs.copyWith(
                    color: AppTheme.secondaryTextColor(context),
                  ),
                ),
              ),
              if (index < activities.length - 1)
                Divider(color: AppTheme.borderColor(context).withValues(alpha: 0.1), height: 1),
            ],
          );
        }).toList(),
      ),
    );
  }

  Widget _buildComplianceTips() {
    return Container(
      padding: const EdgeInsets.all(AppTheme.spaceLg),
      decoration: BoxDecoration(
        color: AppTheme.surfaceColor(context),
        borderRadius: BorderRadius.circular(AppTheme.radiusLg),
        border: Border.all(color: Theme.of(context).primaryColor.withValues(alpha: 0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(AppTheme.spaceSm),
                decoration: BoxDecoration(
                  color: Theme.of(context).primaryColor.withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(AppTheme.radiusMd),
                ),
                child: Icon(
                  Icons.lightbulb,
                  color: Theme.of(context).primaryColor,
                  size: 18,
                ),
              ),
              const SizedBox(width: AppTheme.spaceMd),
              Text(
                'DPDP Tip',
                style: AppTheme.label.copyWith(color: Theme.of(context).primaryColor),
              ),
            ],
          ),
          const SizedBox(height: AppTheme.spaceMd),
          Text(
            'Review pending consent requests regularly. Under DPDP Act, you must respond to data principal requests within 7 days.',
            style: AppTheme.bodySm.copyWith(
              color: AppTheme.secondaryTextColor(context),
            ),
          ),
        ],
      ),
    );
  }
}

class GradientRingPainter extends CustomPainter {
  final double progress;
  final Gradient gradient;
  final Color backgroundColor;
  final double strokeWidth;

  GradientRingPainter({
    required this.progress,
    required this.gradient,
    required this.backgroundColor,
    this.strokeWidth = 8.0,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = (size.width - strokeWidth) / 2;

    // Draw Background
    final bgPaint = Paint()
      ..color = backgroundColor
      ..style = PaintingStyle.stroke
      ..strokeWidth = strokeWidth
      ..strokeCap = StrokeCap.round;

    canvas.drawCircle(center, radius, bgPaint);

    // Draw Foreground (Gradient)
    final rect = Rect.fromCircle(center: center, radius: radius);
    final fgPaint = Paint()
      ..shader = gradient.createShader(rect)
      ..style = PaintingStyle.stroke
      ..strokeWidth = strokeWidth
      ..strokeCap = StrokeCap.round;

    // Start from top (-pi/2)
    canvas.drawArc(rect, -1.5708, 6.2832 * progress, false, fgPaint);
  }

  @override
  bool shouldRepaint(covariant GradientRingPainter oldDelegate) {
    return oldDelegate.progress != progress ||
        oldDelegate.gradient != gradient ||
        oldDelegate.backgroundColor != backgroundColor;
  }
}
