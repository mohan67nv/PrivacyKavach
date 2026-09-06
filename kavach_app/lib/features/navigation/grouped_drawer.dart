import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/theme/design_tokens.dart';
import 'nav_model.dart';
import 'nav_resolver.dart';

class GroupedDrawer extends ConsumerWidget {
  const GroupedDrawer({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final grouped = ref.watch(drawerProvider);
    final currentRoute = GoRouterState.of(context).matchedLocation;

    return Drawer(
      child: SafeArea(
        child: Column(
          children: [
            const _DrawerHeader(),
            Expanded(
              child: ListView(
                padding: const EdgeInsets.symmetric(vertical: Spacing.sm),
                children: [
                  for (final group in NavGroup.values)
                    if (grouped[group]!.isNotEmpty)
                      _GroupSection(
                        group: group,
                        items: grouped[group]!,
                        currentRoute: currentRoute,
                      ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DrawerHeader extends StatelessWidget {
  const _DrawerHeader();

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(Spacing.lg),
      child: Row(
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.primary,
              borderRadius: BorderRadius.circular(Radii.sm),
            ),
            child: const Icon(Icons.shield_rounded, color: Colors.white, size: 20),
          ),
          const SizedBox(width: Spacing.md),
          Text('Surety', style: Theme.of(context).textTheme.titleMedium),
        ],
      ),
    );
  }
}

class _GroupSection extends StatelessWidget {
  final NavGroup group;
  final List<NavItem> items;
  final String currentRoute;

  const _GroupSection({
    required this.group,
    required this.items,
    required this.currentRoute,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(Spacing.lg, Spacing.md, Spacing.lg, Spacing.xs),
          child: Text(
            group.label.toUpperCase(),
            style: TextStyle(
              fontSize: TypeScale.labelSm.size,
              fontWeight: TypeScale.labelSm.weight,
              letterSpacing: 1.0,
              color: Theme.of(context).colorScheme.onSurfaceVariant,
            ),
          ),
        ),
        for (final item in items)
          _DrawerItem(item: item, isActive: currentRoute == item.route),
      ],
    );
  }
}

class _DrawerItem extends StatelessWidget {
  final NavItem item;
  final bool isActive;

  const _DrawerItem({required this.item, required this.isActive});

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(
        item.icon,
        color: isActive
            ? Theme.of(context).colorScheme.primary
            : Theme.of(context).colorScheme.onSurfaceVariant,
        size: 22,
      ),
      title: Row(
        children: [
          Text(
            item.label,
            style: TextStyle(
              fontSize: TypeScale.bodyMd.size,
              fontWeight: isActive ? FontWeight.w600 : FontWeight.w400,
              color: isActive
                  ? Theme.of(context).colorScheme.primary
                  : Theme.of(context).colorScheme.onSurface,
            ),
          ),
          if (item.maturity != NavItemMaturity.ready) ...[
            const SizedBox(width: Spacing.xs),
            _MaturityChip(maturity: item.maturity),
          ],
        ],
      ),
      selected: isActive,
      selectedTileColor: Theme.of(context).colorScheme.primary.withValues(alpha: 0.08),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.sm)),
      contentPadding: const EdgeInsets.symmetric(horizontal: Spacing.lg),
      minTileHeight: TouchTarget.min,
      onTap: () {
        Navigator.of(context).pop();
        context.go(item.route);
      },
    );
  }
}

class _MaturityChip extends StatelessWidget {
  final NavItemMaturity maturity;
  const _MaturityChip({required this.maturity});

  @override
  Widget build(BuildContext context) {
    final (label, color) = switch (maturity) {
      NavItemMaturity.beta => ('BETA', Colors.orange),
      NavItemMaturity.preview => ('PREVIEW', Colors.purple),
      NavItemMaturity.earlyAccess => ('EA', Colors.blue),
      NavItemMaturity.ready => ('', Colors.transparent),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.15),
        borderRadius: BorderRadius.circular(4),
      ),
      child: Text(
        label,
        style: TextStyle(fontSize: 9, fontWeight: FontWeight.w700, color: color),
      ),
    );
  }
}
