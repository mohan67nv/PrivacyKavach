import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/theme/design_tokens.dart';
import 'settings_model.dart';
import 'settings_resolver.dart';

/// Main Settings screen showing capability-filtered section tiles.
class SettingsMainScreen extends ConsumerWidget {
  const SettingsMainScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final sections = ref.watch(settingsSectionsProvider);
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Settings'),
      ),
      body: ListView.separated(
        padding: const EdgeInsets.symmetric(
          horizontal: Spacing.lg,
          vertical: Spacing.xl,
        ),
        itemCount: sections.length,
        separatorBuilder: (_, __) => const SizedBox(height: Spacing.sm),
        itemBuilder: (context, index) {
          final section = sections[index];
          return _SettingsSectionTile(section: section, theme: theme);
        },
      ),
    );
  }
}

class _SettingsSectionTile extends StatelessWidget {
  const _SettingsSectionTile({
    required this.section,
    required this.theme,
  });

  final SettingsSectionDef section;
  final ThemeData theme;

  @override
  Widget build(BuildContext context) {
    return Material(
      borderRadius: BorderRadius.circular(Radii.md),
      color: theme.colorScheme.surface,
      child: InkWell(
        borderRadius: BorderRadius.circular(Radii.md),
        onTap: () {
          // Navigate to section detail
        },
        child: Container(
          constraints: const BoxConstraints(minHeight: TouchTarget.min),
          padding: const EdgeInsets.symmetric(
            horizontal: Spacing.lg,
            vertical: Spacing.md,
          ),
          child: Row(
            children: [
              Icon(
                section.icon,
                size: 24,
                color: theme.colorScheme.primary,
              ),
              const SizedBox(width: Spacing.lg),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          section.label,
                          style: TextStyle(
                            fontSize: TypeScale.bodyLg.size,
                            fontWeight: TypeScale.bodyLg.weight,
                          ),
                        ),
                        if (section.maturity == SettingsMaturity.preview) ...[
                          const SizedBox(width: Spacing.sm),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: Spacing.xs,
                              vertical: Spacing.xxs,
                            ),
                            decoration: BoxDecoration(
                              color: theme.colorScheme.primaryContainer,
                              borderRadius: BorderRadius.circular(Radii.sm),
                            ),
                            child: Text(
                              'Preview',
                              style: TextStyle(
                                fontSize: TypeScale.labelSm.size,
                                fontWeight: TypeScale.labelSm.weight,
                                color: theme.colorScheme.onPrimaryContainer,
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                    const SizedBox(height: Spacing.xxs),
                    Text(
                      section.description,
                      style: TextStyle(
                        fontSize: TypeScale.bodySm.size,
                        color: theme.colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
              ),
              Icon(
                Icons.chevron_right_rounded,
                color: theme.colorScheme.onSurfaceVariant,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
