import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/theme/design_tokens.dart';
import 'settings_model.dart';

/// Profile screen showing identity sections with destructive/reauth indicators.
class ProfileScreen extends ConsumerWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Profile'),
      ),
      body: ListView.separated(
        padding: const EdgeInsets.symmetric(
          horizontal: Spacing.lg,
          vertical: Spacing.xl,
        ),
        itemCount: kProfileRegistry.length,
        separatorBuilder: (_, __) => const SizedBox(height: Spacing.sm),
        itemBuilder: (context, index) {
          final section = kProfileRegistry[index];
          return _ProfileSectionTile(section: section, theme: theme);
        },
      ),
    );
  }
}

class _ProfileSectionTile extends StatelessWidget {
  const _ProfileSectionTile({
    required this.section,
    required this.theme,
  });

  final ProfileSectionDef section;
  final ThemeData theme;

  @override
  Widget build(BuildContext context) {
    final isDestructive = section.destructive;
    final iconColor = isDestructive
        ? theme.colorScheme.error
        : theme.colorScheme.primary;
    final labelColor = isDestructive
        ? theme.colorScheme.error
        : theme.textTheme.bodyLarge?.color;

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
                color: iconColor,
              ),
              const SizedBox(width: Spacing.lg),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      section.label,
                      style: TextStyle(
                        fontSize: TypeScale.bodyLg.size,
                        fontWeight: TypeScale.bodyLg.weight,
                        color: labelColor,
                      ),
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
              if (section.requiresReauth)
                Padding(
                  padding: const EdgeInsets.only(right: Spacing.sm),
                  child: Icon(
                    Icons.lock_rounded,
                    size: 18,
                    color: theme.colorScheme.onSurfaceVariant,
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
