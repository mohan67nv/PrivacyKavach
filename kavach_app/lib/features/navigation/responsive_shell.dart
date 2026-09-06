import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/theme/design_tokens.dart';
import 'command_palette.dart';
import 'grouped_drawer.dart';
import 'nav_model.dart';
import 'nav_resolver.dart';

enum ShellLayout { mobile, tablet, desktop }

ShellLayout layoutFor(double width) {
  if (width >= 1200) return ShellLayout.desktop;
  if (width >= 600) return ShellLayout.tablet;
  return ShellLayout.mobile;
}

class ResponsiveShell extends ConsumerWidget {
  final Widget child;

  const ResponsiveShell({super.key, required this.child});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final width = MediaQuery.sizeOf(context).width;
    final layout = layoutFor(width);

    return switch (layout) {
      ShellLayout.mobile => _MobileShell(child: child),
      ShellLayout.tablet => _TabletShell(child: child),
      ShellLayout.desktop => _DesktopShell(child: child),
    };
  }
}

// ─── Mobile Shell ─────────────────────────────────────────────────────────────

class _MobileShell extends ConsumerWidget {
  final Widget child;
  const _MobileShell({required this.child});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final bottomItems = ref.watch(bottomNavProvider);
    final currentRoute = GoRouterState.of(context).matchedLocation;
    final fab = ref.watch(fabProvider(currentRoute));

    final currentIndex = _indexForRoute(currentRoute, bottomItems);

    return Scaffold(
      drawer: const GroupedDrawer(),
      body: child,
      floatingActionButton: fab != null
          ? FloatingActionButton(
              onPressed: () => context.push(fab.route),
              child: Icon(fab.icon),
            )
          : null,
      bottomNavigationBar: _MobileBottomBar(
        items: bottomItems,
        currentIndex: currentIndex,
        onTap: (index) => context.go(bottomItems[index].route),
      ),
    );
  }

  int _indexForRoute(String route, List<NavItem> items) {
    final idx = items.indexWhere((i) => route.startsWith(i.route) && i.route != '/' || route == i.route);
    return idx >= 0 ? idx : 0;
  }
}

class _MobileBottomBar extends StatelessWidget {
  final List<NavItem> items;
  final int currentIndex;
  final ValueChanged<int> onTap;

  const _MobileBottomBar({
    required this.items,
    required this.currentIndex,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return NavigationBar(
      selectedIndex: currentIndex,
      onDestinationSelected: onTap,
      height: 64,
      destinations: [
        for (final item in items)
          NavigationDestination(
            icon: Icon(item.icon),
            selectedIcon: Icon(item.icon),
            label: item.label,
          ),
      ],
    );
  }
}

// ─── Tablet Shell ─────────────────────────────────────────────────────────────

class _TabletShell extends ConsumerWidget {
  final Widget child;
  const _TabletShell({required this.child});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final bottomItems = ref.watch(bottomNavProvider);
    final currentRoute = GoRouterState.of(context).matchedLocation;
    final currentIndex = bottomItems.indexWhere(
        (i) => currentRoute.startsWith(i.route) && i.route != '/' || currentRoute == i.route);

    return Scaffold(
      body: Row(
        children: [
          NavigationRail(
            selectedIndex: currentIndex >= 0 ? currentIndex : 0,
            onDestinationSelected: (i) => context.go(bottomItems[i].route),
            labelType: NavigationRailLabelType.all,
            leading: IconButton(
              icon: const Icon(Icons.menu),
              onPressed: () => Scaffold.of(context).openDrawer(),
            ),
            destinations: [
              for (final item in bottomItems)
                NavigationRailDestination(
                  icon: Icon(item.icon),
                  selectedIcon: Icon(item.icon),
                  label: Text(item.label),
                ),
            ],
          ),
          const VerticalDivider(width: 1),
          Expanded(child: child),
        ],
      ),
      drawer: const GroupedDrawer(),
    );
  }
}

// ─── Desktop Shell ────────────────────────────────────────────────────────────

class _DesktopShell extends ConsumerStatefulWidget {
  final Widget child;
  const _DesktopShell({required this.child});

  @override
  ConsumerState<_DesktopShell> createState() => _DesktopShellState();
}

class _DesktopShellState extends ConsumerState<_DesktopShell> {
  @override
  Widget build(BuildContext context) {
    final grouped = ref.watch(drawerProvider);
    final currentRoute = GoRouterState.of(context).matchedLocation;

    return CallbackShortcuts(
      bindings: <ShortcutActivator, VoidCallback>{
        const SingleActivator(LogicalKeyboardKey.keyK, meta: true): _openPalette,
        const SingleActivator(LogicalKeyboardKey.keyK, control: true): _openPalette,
      },
      child: Focus(
        autofocus: true,
        child: Scaffold(
          body: Row(
            children: [
              SizedBox(
                width: 240,
                child: _DesktopSidebar(grouped: grouped, currentRoute: currentRoute),
              ),
              const VerticalDivider(width: 1),
              Expanded(child: widget.child),
            ],
          ),
        ),
      ),
    );
  }

  void _openPalette() {
    showCommandPalette(context);
  }
}

class _DesktopSidebar extends StatelessWidget {
  final Map<NavGroup, List<NavItem>> grouped;
  final String currentRoute;

  const _DesktopSidebar({required this.grouped, required this.currentRoute});

  @override
  Widget build(BuildContext context) {
    return Container(
      color: Theme.of(context).colorScheme.surface,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.all(Spacing.lg),
            child: Row(
              children: [
                Container(
                  width: 28,
                  height: 28,
                  decoration: BoxDecoration(
                    color: Theme.of(context).colorScheme.primary,
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: const Icon(Icons.shield_rounded, color: Colors.white, size: 16),
                ),
                const SizedBox(width: Spacing.sm),
                Text('Surety', style: Theme.of(context).textTheme.titleSmall),
              ],
            ),
          ),
          const Divider(height: 1),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.symmetric(vertical: Spacing.sm),
              children: [
                for (final group in NavGroup.values)
                  if (grouped[group]!.isNotEmpty) ...[
                    Padding(
                      padding: const EdgeInsets.fromLTRB(Spacing.lg, Spacing.md, Spacing.lg, Spacing.xs),
                      child: Text(
                        group.label.toUpperCase(),
                        style: TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 1.2,
                          color: Theme.of(context).colorScheme.onSurfaceVariant,
                        ),
                      ),
                    ),
                    for (final item in grouped[group]!)
                      _SidebarItem(item: item, isActive: currentRoute == item.route),
                  ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _SidebarItem extends StatelessWidget {
  final NavItem item;
  final bool isActive;

  const _SidebarItem({required this.item, required this.isActive});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: Spacing.sm, vertical: 1),
      child: Material(
        color: isActive
            ? Theme.of(context).colorScheme.primary.withValues(alpha: 0.1)
            : Colors.transparent,
        borderRadius: BorderRadius.circular(Radii.sm),
        child: InkWell(
          borderRadius: BorderRadius.circular(Radii.sm),
          onTap: () => context.go(item.route),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: Spacing.md, vertical: Spacing.sm),
            child: Row(
              children: [
                Icon(
                  item.icon,
                  size: 18,
                  color: isActive
                      ? Theme.of(context).colorScheme.primary
                      : Theme.of(context).colorScheme.onSurfaceVariant,
                ),
                const SizedBox(width: Spacing.sm),
                Expanded(
                  child: Text(
                    item.label,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: isActive ? FontWeight.w600 : FontWeight.w400,
                      color: isActive
                          ? Theme.of(context).colorScheme.primary
                          : Theme.of(context).colorScheme.onSurface,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
