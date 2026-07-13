import 'package:flutter/material.dart';

// ─── Nav Groups ──────────────────────────────────────────────────────────────

/// Logical grouping for navigation items, mirroring
/// packages/platform/navigation/index.ts
enum NavGroup {
  core('Core'),
  intelligence('Intelligence'),
  governance('Governance'),
  platform('Platform');

  final String label;
  const NavGroup(this.label);
}

// ─── Item Maturity ───────────────────────────────────────────────────────────

/// Maturity gate for progressive feature disclosure.
enum NavItemMaturity {
  ready,
  beta,
  preview,
  earlyAccess,
}

// ─── Nav Item ────────────────────────────────────────────────────────────────

/// A single navigable destination in the Surety app.
class NavItem {
  final String id;
  final NavGroup group;
  final String label;
  final IconData icon;
  final String route;
  final String? requiredCapability;
  final NavItemMaturity maturity;
  final bool mobileBottomNav;
  final int? mobileBottomNavOrder;
  final int drawerOrder;
  final String? commandId;

  const NavItem({
    required this.id,
    required this.group,
    required this.label,
    required this.icon,
    required this.route,
    this.requiredCapability,
    this.maturity = NavItemMaturity.ready,
    this.mobileBottomNav = false,
    this.mobileBottomNavOrder,
    this.drawerOrder = 99,
    this.commandId,
  });
}

// ─── Command ─────────────────────────────────────────────────────────────────

enum CommandCategory { navigate, action, setting }

/// An executable command available in the command palette.
class Command {
  final String id;
  final String label;
  final List<String> keywords;
  final String? requiredCapability;
  final String action;
  final CommandCategory category;

  const Command({
    required this.id,
    required this.label,
    required this.keywords,
    this.requiredCapability,
    required this.action,
    required this.category,
  });
}

// ─── FAB Action ──────────────────────────────────────────────────────────────

/// Contextual floating action button definition.
class FabAction {
  final String id;
  final String label;
  final IconData icon;
  final String route;

  const FabAction({
    required this.id,
    required this.label,
    required this.icon,
    required this.route,
  });
}

// ─── NAV MANIFEST ────────────────────────────────────────────────────────────

/// The canonical list of all navigable destinations.
const List<NavItem> kNavManifest = [
  // ── Core ───────────────────────────────────────────────────────────────────
  NavItem(
    id: 'home',
    group: NavGroup.core,
    label: 'Home',
    icon: Icons.home_rounded,
    route: '/',
    maturity: NavItemMaturity.ready,
    mobileBottomNav: true,
    mobileBottomNavOrder: 0,
    drawerOrder: 0,
    commandId: 'nav.home',
  ),
  NavItem(
    id: 'vault',
    group: NavGroup.core,
    label: 'Vault',
    icon: Icons.lock_rounded,
    route: '/vault',
    requiredCapability: 'vault.read',
    maturity: NavItemMaturity.ready,
    mobileBottomNav: true,
    mobileBottomNavOrder: 1,
    drawerOrder: 1,
    commandId: 'nav.vault',
  ),
  NavItem(
    id: 'scanner',
    group: NavGroup.core,
    label: 'Scanner',
    icon: Icons.qr_code_scanner_rounded,
    route: '/scanner',
    maturity: NavItemMaturity.ready,
    mobileBottomNav: true,
    mobileBottomNavOrder: 2,
    drawerOrder: 2,
    commandId: 'nav.scanner',
  ),
  NavItem(
    id: 'discovery',
    group: NavGroup.core,
    label: 'Discovery',
    icon: Icons.search_rounded,
    route: '/discovery',
    requiredCapability: 'discovery.read',
    maturity: NavItemMaturity.ready,
    drawerOrder: 3,
    commandId: 'nav.discovery',
  ),
  NavItem(
    id: 'privacy_center',
    group: NavGroup.core,
    label: 'Privacy Center',
    icon: Icons.shield_rounded,
    route: '/privacy-center',
    maturity: NavItemMaturity.ready,
    drawerOrder: 4,
    commandId: 'nav.privacy_center',
  ),

  // ── Intelligence ───────────────────────────────────────────────────────────
  NavItem(
    id: 'copilot',
    group: NavGroup.intelligence,
    label: 'Copilot',
    icon: Icons.smart_toy_rounded,
    route: '/copilot',
    requiredCapability: 'copilot.access',
    maturity: NavItemMaturity.beta,
    drawerOrder: 10,
    commandId: 'nav.copilot',
  ),
  NavItem(
    id: 'search',
    group: NavGroup.intelligence,
    label: 'Search',
    icon: Icons.manage_search_rounded,
    route: '/search',
    maturity: NavItemMaturity.ready,
    drawerOrder: 11,
    commandId: 'nav.search',
  ),

  // ── Governance ─────────────────────────────────────────────────────────────
  NavItem(
    id: 'consent_center',
    group: NavGroup.governance,
    label: 'Consent Center',
    icon: Icons.handshake_rounded,
    route: '/consent',
    requiredCapability: 'consent.read',
    maturity: NavItemMaturity.ready,
    drawerOrder: 20,
    commandId: 'nav.consent_center',
  ),
  NavItem(
    id: 'compliance_center',
    group: NavGroup.governance,
    label: 'Compliance',
    icon: Icons.verified_rounded,
    route: '/compliance',
    requiredCapability: 'compliance.read',
    maturity: NavItemMaturity.ready,
    drawerOrder: 21,
    commandId: 'nav.compliance_center',
  ),
  NavItem(
    id: 'reports',
    group: NavGroup.governance,
    label: 'Reports',
    icon: Icons.summarize_rounded,
    route: '/reports',
    requiredCapability: 'reports.read',
    maturity: NavItemMaturity.ready,
    drawerOrder: 22,
    commandId: 'nav.reports',
  ),
  NavItem(
    id: 'audit',
    group: NavGroup.governance,
    label: 'Audit',
    icon: Icons.history_rounded,
    route: '/audit',
    requiredCapability: 'audit.read',
    maturity: NavItemMaturity.beta,
    drawerOrder: 23,
    commandId: 'nav.audit',
  ),
  NavItem(
    id: 'evidence',
    group: NavGroup.governance,
    label: 'Evidence',
    icon: Icons.fact_check_rounded,
    route: '/evidence',
    requiredCapability: 'evidence.read',
    maturity: NavItemMaturity.preview,
    drawerOrder: 24,
    commandId: 'nav.evidence',
  ),
  NavItem(
    id: 'policies',
    group: NavGroup.governance,
    label: 'Policies',
    icon: Icons.policy_rounded,
    route: '/policies',
    requiredCapability: 'policies.read',
    maturity: NavItemMaturity.earlyAccess,
    drawerOrder: 25,
    commandId: 'nav.policies',
  ),

  // ── Platform ───────────────────────────────────────────────────────────────
  NavItem(
    id: 'settings',
    group: NavGroup.platform,
    label: 'Settings',
    icon: Icons.settings_rounded,
    route: '/settings',
    maturity: NavItemMaturity.ready,
    mobileBottomNav: true,
    mobileBottomNavOrder: 4,
    drawerOrder: 30,
    commandId: 'nav.settings',
  ),
  NavItem(
    id: 'team',
    group: NavGroup.platform,
    label: 'Team',
    icon: Icons.group_rounded,
    route: '/team',
    requiredCapability: 'team.read',
    maturity: NavItemMaturity.ready,
    drawerOrder: 31,
    commandId: 'nav.team',
  ),
  NavItem(
    id: 'integrations',
    group: NavGroup.platform,
    label: 'Integrations',
    icon: Icons.extension_rounded,
    route: '/integrations',
    requiredCapability: 'integrations.read',
    maturity: NavItemMaturity.beta,
    drawerOrder: 32,
    commandId: 'nav.integrations',
  ),
  NavItem(
    id: 'widgets',
    group: NavGroup.platform,
    label: 'Widgets',
    icon: Icons.widgets_rounded,
    route: '/widgets',
    requiredCapability: 'widgets.read',
    maturity: NavItemMaturity.preview,
    drawerOrder: 33,
    commandId: 'nav.widgets',
  ),
  NavItem(
    id: 'notifications',
    group: NavGroup.platform,
    label: 'Notifications',
    icon: Icons.notifications_rounded,
    route: '/notifications',
    maturity: NavItemMaturity.ready,
    mobileBottomNav: true,
    mobileBottomNavOrder: 3,
    drawerOrder: 34,
    commandId: 'nav.notifications',
  ),
];

// ─── COMMAND REGISTRY ────────────────────────────────────────────────────────

/// Application-wide command registry for the command palette.
const List<Command> kCommandRegistry = [
  // navigate
  Command(
    id: 'nav.home',
    label: 'Go to Home',
    keywords: ['home', 'dashboard', 'overview'],
    action: '/',
    category: CommandCategory.navigate,
  ),
  Command(
    id: 'nav.vault',
    label: 'Go to Vault',
    keywords: ['vault', 'documents', 'files', 'storage'],
    requiredCapability: 'vault.read',
    action: '/vault',
    category: CommandCategory.navigate,
  ),
  Command(
    id: 'nav.scanner',
    label: 'Open Scanner',
    keywords: ['scan', 'camera', 'qr', 'document'],
    action: '/scanner',
    category: CommandCategory.navigate,
  ),
  Command(
    id: 'nav.consent_center',
    label: 'Go to Consent Center',
    keywords: ['consent', 'permissions', 'gdpr', 'dpdpa'],
    requiredCapability: 'consent.read',
    action: '/consent',
    category: CommandCategory.navigate,
  ),
  Command(
    id: 'nav.reports',
    label: 'Go to Reports',
    keywords: ['reports', 'analytics', 'charts'],
    requiredCapability: 'reports.read',
    action: '/reports',
    category: CommandCategory.navigate,
  ),
  Command(
    id: 'nav.settings',
    label: 'Go to Settings',
    keywords: ['settings', 'preferences', 'config'],
    action: '/settings',
    category: CommandCategory.navigate,
  ),
  // action
  Command(
    id: 'action.scan',
    label: 'Quick Scan',
    keywords: ['scan', 'quick', 'detect'],
    action: '/scanner/quick',
    category: CommandCategory.action,
  ),
  Command(
    id: 'action.upload',
    label: 'Upload Document',
    keywords: ['upload', 'add', 'import', 'file'],
    requiredCapability: 'vault.write',
    action: '/vault/upload',
    category: CommandCategory.action,
  ),
  Command(
    id: 'action.new_consent',
    label: 'Create New Consent',
    keywords: ['new', 'consent', 'create', 'add'],
    requiredCapability: 'consent.write',
    action: '/consent/new',
    category: CommandCategory.action,
  ),
  Command(
    id: 'action.invite',
    label: 'Invite Team Member',
    keywords: ['invite', 'team', 'member', 'add', 'user'],
    requiredCapability: 'team.write',
    action: '/team/invite',
    category: CommandCategory.action,
  ),
  // setting
  Command(
    id: 'setting.theme',
    label: 'Change Theme',
    keywords: ['theme', 'dark', 'light', 'appearance'],
    action: '/settings/theme',
    category: CommandCategory.setting,
  ),
  Command(
    id: 'setting.notifications',
    label: 'Notification Preferences',
    keywords: ['notification', 'alerts', 'push', 'email'],
    action: '/settings/notifications',
    category: CommandCategory.setting,
  ),
];

// ─── CONTEXTUAL FABs ─────────────────────────────────────────────────────────

/// Route-to-FAB mapping for contextual floating action buttons.
const Map<String, FabAction> kContextualFabs = {
  '/': FabAction(
    id: 'fab_scan',
    label: 'Scan',
    icon: Icons.qr_code_scanner_rounded,
    route: '/scanner',
  ),
  '/vault': FabAction(
    id: 'fab_upload',
    label: 'Upload',
    icon: Icons.upload_rounded,
    route: '/vault/upload',
  ),
  '/consent': FabAction(
    id: 'fab_new_consent',
    label: 'New Consent',
    icon: Icons.add_rounded,
    route: '/consent/new',
  ),
  '/team': FabAction(
    id: 'fab_invite',
    label: 'Invite',
    icon: Icons.person_add_rounded,
    route: '/team/invite',
  ),
  '/reports': FabAction(
    id: 'fab_generate',
    label: 'Generate',
    icon: Icons.summarize_rounded,
    route: '/reports/generate',
  ),
};

// ─── Public API ─────────────────────────────────────────────────────────────

const List<NavItem> navManifest = kNavManifest;
const List<Command> commandRegistry = kCommandRegistry;
const int workspaceSwitchTargetMs = 300;

FabAction? fabForRoute(String route) => kContextualFabs[route];

List<NavItem> resolveNavItems(Set<String> capabilities, {required bool showPreview}) {
  return navManifest.where((item) {
    if (item.requiredCapability != null && !capabilities.contains(item.requiredCapability)) {
      return false;
    }
    if (item.maturity == NavItemMaturity.preview && !showPreview) {
      return false;
    }
    return true;
  }).toList();
}

List<Command> resolveCommandItems(Set<String> capabilities) {
  return commandRegistry.where((cmd) {
    if (cmd.requiredCapability != null && !capabilities.contains(cmd.requiredCapability)) {
      return false;
    }
    return true;
  }).toList();
}

List<Command> searchCommandItems(String query, Set<String> capabilities) {
  final q = query.toLowerCase().trim();
  if (q.isEmpty) return [];
  final available = resolveCommandItems(capabilities);
  return available.where((cmd) =>
    cmd.label.toLowerCase().contains(q) ||
    cmd.keywords.any((kw) => kw.contains(q))
  ).toList();
}
