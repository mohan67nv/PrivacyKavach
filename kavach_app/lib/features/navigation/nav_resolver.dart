import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'nav_model.dart';

// ─── Dependency Providers ────────────────────────────────────────────────────

/// The set of capabilities the current user holds.
/// In development mode all capabilities are enabled by default.
final userCapabilitiesProvider = StateProvider<Set<String>>((ref) => {
      'vault.read',
      'vault.write',
      'discovery.read',
      'copilot.access',
      'consent.read',
      'consent.write',
      'compliance.read',
      'reports.read',
      'audit.read',
      'evidence.read',
      'policies.read',
      'team.read',
      'team.write',
      'integrations.read',
      'widgets.read',
    });

/// Whether to show items with preview/earlyAccess maturity.
final showPreviewProvider = StateProvider<bool>((ref) => false);

/// The current route path, updated by the router observer.
final currentRouteProvider = StateProvider<String>((ref) => '/');

// ─── Resolved Nav ────────────────────────────────────────────────────────────

/// Filters the full [kNavManifest] down to items the current user can see,
/// based on their capabilities and whether preview features are shown.
final resolvedNavProvider = Provider<List<NavItem>>((ref) {
  final capabilities = ref.watch(userCapabilitiesProvider);
  final showPreview = ref.watch(showPreviewProvider);

  return kNavManifest.where((item) {
    // Capability gate
    if (item.requiredCapability != null &&
        !capabilities.contains(item.requiredCapability)) {
      return false;
    }
    // Maturity gate
    if (!showPreview &&
        (item.maturity == NavItemMaturity.preview ||
            item.maturity == NavItemMaturity.earlyAccess)) {
      return false;
    }
    return true;
  }).toList();
});

// ─── Bottom Nav ──────────────────────────────────────────────────────────────

/// The subset of resolved nav items designated for mobile bottom navigation,
/// sorted by their declared order.
final bottomNavProvider = Provider<List<NavItem>>((ref) {
  final resolved = ref.watch(resolvedNavProvider);
  final bottomItems =
      resolved.where((item) => item.mobileBottomNav).toList();
  bottomItems.sort((a, b) =>
      (a.mobileBottomNavOrder ?? 99).compareTo(b.mobileBottomNavOrder ?? 99));
  return bottomItems;
});

// ─── Drawer ──────────────────────────────────────────────────────────────────

/// Resolved nav items grouped by [NavGroup] for the navigation drawer,
/// sorted by drawer order within each group.
final drawerProvider = Provider<Map<NavGroup, List<NavItem>>>((ref) {
  final resolved = ref.watch(resolvedNavProvider);
  final grouped = <NavGroup, List<NavItem>>{
    for (final g in NavGroup.values) g: [],
  };

  for (final item in resolved) {
    grouped[item.group]!.add(item);
  }

  for (final items in grouped.values) {
    items.sort((a, b) => a.drawerOrder.compareTo(b.drawerOrder));
  }

  return grouped;
});

// ─── Commands ────────────────────────────────────────────────────────────────

/// Filters the command registry to commands the current user can execute.
final commandsProvider = Provider<List<Command>>((ref) {
  final capabilities = ref.watch(userCapabilitiesProvider);

  return kCommandRegistry.where((cmd) {
    if (cmd.requiredCapability != null &&
        !capabilities.contains(cmd.requiredCapability)) {
      return false;
    }
    return true;
  }).toList();
});

// ─── Search Commands ─────────────────────────────────────────────────────────

/// Fuzzy-search over available commands by matching against label and keywords.
final searchCommandsProvider =
    Provider.family<List<Command>, String>((ref, query) {
  final commands = ref.watch(commandsProvider);

  if (query.isEmpty) return commands;

  final lowerQuery = query.toLowerCase();

  return commands.where((cmd) {
    if (cmd.label.toLowerCase().contains(lowerQuery)) return true;
    return cmd.keywords.any((kw) => kw.toLowerCase().contains(lowerQuery));
  }).toList();
});

// ─── FAB ─────────────────────────────────────────────────────────────────────

/// The contextual FAB for a given route, or null if none is configured.
final fabProvider = Provider.family<FabAction?, String>((ref, route) {
  return kContextualFabs[route];
});
