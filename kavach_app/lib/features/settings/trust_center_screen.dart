import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/theme/design_tokens.dart';
import 'settings_model.dart';

// ─── Seed Data ───────────────────────────────────────────────────────────────

const _kProcessingLocations = [
  'Mumbai, India (Primary)',
  'Pune, India (DR)',
];

const _kEncryptionDetails = {
  'At Rest': 'AES-256-GCM',
  'In Transit': 'TLS 1.3',
  'Client-Side': 'ChaCha20-Poly1305',
  'Key Management': 'Per-user envelope encryption',
};

const double _kUptimePercentage = 99.95;

const _kProcessors = [
  {'name': 'Supabase', 'role': 'Database & Auth', 'location': 'India'},
  {'name': 'Cloudflare R2', 'role': 'Object Storage', 'location': 'India'},
  {'name': 'Resend', 'role': 'Transactional Email', 'location': 'US'},
];

const _kRetentionPolicies = {
  'Vault Documents': 'Until user deletes',
  'Scan Results': '90 days',
  'Audit Logs': '1 year',
  'Account Data': '30 days after deletion',
};

const _kIncidents = <Map<String, String>>[];

// ─── Trust Center Screen ─────────────────────────────────────────────────────

/// Public Trust Center showing transparency data.
class TrustCenterScreen extends ConsumerWidget {
  const TrustCenterScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Trust Center'),
      ),
      body: ListView(
        padding: const EdgeInsets.symmetric(
          horizontal: Spacing.lg,
          vertical: Spacing.xl,
        ),
        children: [
          _buildSectionCard(
            theme: theme,
            section: TrustCenterSection.processingLocations,
            title: 'Processing Locations',
            icon: Icons.location_on_rounded,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: _kProcessingLocations
                  .map((loc) => Padding(
                        padding:
                            const EdgeInsets.only(bottom: Spacing.xs),
                        child: Row(
                          children: [
                            Icon(Icons.circle,
                                size: 8, color: theme.colorScheme.primary),
                            const SizedBox(width: Spacing.sm),
                            Text(loc,
                                style: TextStyle(
                                    fontSize: TypeScale.bodyMd.size)),
                          ],
                        ),
                      ))
                  .toList(),
            ),
          ),
          const SizedBox(height: Spacing.lg),
          _buildSectionCard(
            theme: theme,
            section: TrustCenterSection.encryption,
            title: 'Encryption',
            icon: Icons.enhanced_encryption_rounded,
            child: Column(
              children: _kEncryptionDetails.entries
                  .map((e) => Padding(
                        padding:
                            const EdgeInsets.only(bottom: Spacing.xs),
                        child: Row(
                          mainAxisAlignment:
                              MainAxisAlignment.spaceBetween,
                          children: [
                            Text(e.key,
                                style: TextStyle(
                                  fontSize: TypeScale.bodySm.size,
                                  color:
                                      theme.colorScheme.onSurfaceVariant,
                                )),
                            Text(e.value,
                                style: TextStyle(
                                  fontSize: TypeScale.bodySm.size,
                                  fontWeight: FontWeight.w600,
                                )),
                          ],
                        ),
                      ))
                  .toList(),
            ),
          ),
          const SizedBox(height: Spacing.lg),
          _buildSectionCard(
            theme: theme,
            section: TrustCenterSection.uptime,
            title: 'Uptime',
            icon: Icons.monitor_heart_rounded,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '${_kUptimePercentage.toStringAsFixed(2)}%',
                  style: TextStyle(
                    fontSize: TypeScale.h2.size,
                    fontWeight: TypeScale.h2.weight,
                    color: theme.colorScheme.primary,
                  ),
                ),
                const SizedBox(height: Spacing.sm),
                ClipRRect(
                  borderRadius: BorderRadius.circular(Radii.full),
                  child: LinearProgressIndicator(
                    value: _kUptimePercentage / 100,
                    minHeight: 8,
                    backgroundColor:
                        theme.colorScheme.surfaceContainerHighest,
                    valueColor: AlwaysStoppedAnimation<Color>(
                        theme.colorScheme.primary),
                  ),
                ),
                const SizedBox(height: Spacing.xs),
                Text(
                  'Last 30 days',
                  style: TextStyle(
                    fontSize: TypeScale.bodyXs.size,
                    color: theme.colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: Spacing.lg),
          _buildSectionCard(
            theme: theme,
            section: TrustCenterSection.processors,
            title: 'Sub-Processors',
            icon: Icons.cloud_rounded,
            child: Column(
              children: _kProcessors
                  .map((p) => Padding(
                        padding:
                            const EdgeInsets.only(bottom: Spacing.sm),
                        child: Row(
                          children: [
                            Expanded(
                              flex: 2,
                              child: Text(p['name']!,
                                  style: TextStyle(
                                    fontSize: TypeScale.bodyMd.size,
                                    fontWeight: FontWeight.w600,
                                  )),
                            ),
                            Expanded(
                              flex: 2,
                              child: Text(p['role']!,
                                  style: TextStyle(
                                    fontSize: TypeScale.bodySm.size,
                                    color: theme
                                        .colorScheme.onSurfaceVariant,
                                  )),
                            ),
                            Expanded(
                              child: Text(p['location']!,
                                  textAlign: TextAlign.end,
                                  style: TextStyle(
                                    fontSize: TypeScale.bodySm.size,
                                  )),
                            ),
                          ],
                        ),
                      ))
                  .toList(),
            ),
          ),
          const SizedBox(height: Spacing.lg),
          _buildSectionCard(
            theme: theme,
            section: TrustCenterSection.retention,
            title: 'Data Retention',
            icon: Icons.schedule_rounded,
            child: Column(
              children: _kRetentionPolicies.entries
                  .map((e) => Padding(
                        padding:
                            const EdgeInsets.only(bottom: Spacing.xs),
                        child: Row(
                          mainAxisAlignment:
                              MainAxisAlignment.spaceBetween,
                          children: [
                            Text(e.key,
                                style: TextStyle(
                                  fontSize: TypeScale.bodySm.size,
                                  color:
                                      theme.colorScheme.onSurfaceVariant,
                                )),
                            Text(e.value,
                                style: TextStyle(
                                  fontSize: TypeScale.bodySm.size,
                                  fontWeight: FontWeight.w600,
                                )),
                          ],
                        ),
                      ))
                  .toList(),
            ),
          ),
          const SizedBox(height: Spacing.lg),
          _buildSectionCard(
            theme: theme,
            section: TrustCenterSection.incidents,
            title: 'Incidents',
            icon: Icons.warning_rounded,
            child: _kIncidents.isEmpty
                ? Row(
                    children: [
                      Icon(Icons.check_circle_rounded,
                          size: 20, color: theme.colorScheme.primary),
                      const SizedBox(width: Spacing.sm),
                      Text(
                        'No incidents reported',
                        style: TextStyle(
                          fontSize: TypeScale.bodyMd.size,
                          color: theme.colorScheme.onSurfaceVariant,
                        ),
                      ),
                    ],
                  )
                : const SizedBox.shrink(),
          ),
          const SizedBox(height: Spacing.xxl),
        ],
      ),
    );
  }

  Widget _buildSectionCard({
    required ThemeData theme,
    required TrustCenterSection section,
    required String title,
    required IconData icon,
    required Widget child,
  }) {
    return Container(
      decoration: BoxDecoration(
        color: theme.colorScheme.surface,
        borderRadius: BorderRadius.circular(Radii.md),
        border: Border.all(
          color: theme.colorScheme.outlineVariant,
          width: 1,
        ),
      ),
      padding: const EdgeInsets.all(Spacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(icon, size: 20, color: theme.colorScheme.primary),
              const SizedBox(width: Spacing.sm),
              Text(
                title,
                style: TextStyle(
                  fontSize: TypeScale.h3.size,
                  fontWeight: TypeScale.h3.weight,
                ),
              ),
            ],
          ),
          const SizedBox(height: Spacing.md),
          child,
        ],
      ),
    );
  }
}
