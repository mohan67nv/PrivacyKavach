import 'package:flutter/material.dart';

// ─── Settings Section ────────────────────────────────────────────────────────

enum SettingsSection {
  appearance,
  labs,
  privacyAi,
  security,
  notifications,
  storage,
  connectors,
  billing,
  members,
  audit,
  support,
}

enum SettingsMaturity { ready, preview }

class SettingsSectionDef {
  final SettingsSection id;
  final String label;
  final String description;
  final IconData icon;
  final SettingsMaturity maturity;
  final String? requiredCapability;
  final int order;

  const SettingsSectionDef({
    required this.id,
    required this.label,
    required this.description,
    required this.icon,
    required this.maturity,
    this.requiredCapability,
    required this.order,
  });
}

const List<SettingsSectionDef> kSettingsRegistry = [
  SettingsSectionDef(
    id: SettingsSection.appearance,
    label: 'Appearance',
    description: 'Theme, colors, and display preferences',
    icon: Icons.palette_rounded,
    maturity: SettingsMaturity.ready,
    order: 0,
  ),
  SettingsSectionDef(
    id: SettingsSection.labs,
    label: 'Labs',
    description: 'Experimental features and previews',
    icon: Icons.science_rounded,
    maturity: SettingsMaturity.ready,
    order: 1,
  ),
  SettingsSectionDef(
    id: SettingsSection.privacyAi,
    label: 'Privacy AI',
    description: 'AI model settings and data processing controls',
    icon: Icons.psychology_rounded,
    maturity: SettingsMaturity.preview,
    requiredCapability: 'copilot.access',
    order: 2,
  ),
  SettingsSectionDef(
    id: SettingsSection.security,
    label: 'Security',
    description: 'Authentication, biometrics, and session controls',
    icon: Icons.security_rounded,
    maturity: SettingsMaturity.ready,
    order: 3,
  ),
  SettingsSectionDef(
    id: SettingsSection.notifications,
    label: 'Notifications',
    description: 'Push, email, and in-app alert preferences',
    icon: Icons.notifications_rounded,
    maturity: SettingsMaturity.ready,
    order: 4,
  ),
  SettingsSectionDef(
    id: SettingsSection.storage,
    label: 'Storage',
    description: 'Vault storage, cache, and data limits',
    icon: Icons.storage_rounded,
    maturity: SettingsMaturity.ready,
    requiredCapability: 'vault.read',
    order: 5,
  ),
  SettingsSectionDef(
    id: SettingsSection.connectors,
    label: 'Connectors',
    description: 'Third-party integrations and data sources',
    icon: Icons.extension_rounded,
    maturity: SettingsMaturity.preview,
    requiredCapability: 'integrations.read',
    order: 6,
  ),
  SettingsSectionDef(
    id: SettingsSection.billing,
    label: 'Billing',
    description: 'Plan, invoices, and payment methods',
    icon: Icons.receipt_long_rounded,
    maturity: SettingsMaturity.ready,
    order: 7,
  ),
  SettingsSectionDef(
    id: SettingsSection.members,
    label: 'Members',
    description: 'Team roles, invitations, and access control',
    icon: Icons.group_rounded,
    maturity: SettingsMaturity.ready,
    requiredCapability: 'team.read',
    order: 8,
  ),
  SettingsSectionDef(
    id: SettingsSection.audit,
    label: 'Audit',
    description: 'Activity logs and compliance audit trail',
    icon: Icons.history_rounded,
    maturity: SettingsMaturity.ready,
    requiredCapability: 'audit.read',
    order: 9,
  ),
  SettingsSectionDef(
    id: SettingsSection.support,
    label: 'Support',
    description: 'Help center, feedback, and contact options',
    icon: Icons.support_agent_rounded,
    maturity: SettingsMaturity.ready,
    order: 10,
  ),
];

// ─── Profile Section ─────────────────────────────────────────────────────────

enum ProfileSection {
  identity,
  rolePlan,
  devices,
  apiKeys,
  dataExport,
  accountDeletion,
}

class ProfileSectionDef {
  final ProfileSection id;
  final String label;
  final String description;
  final IconData icon;
  final bool destructive;
  final bool requiresReauth;
  final int order;

  const ProfileSectionDef({
    required this.id,
    required this.label,
    required this.description,
    required this.icon,
    this.destructive = false,
    this.requiresReauth = false,
    required this.order,
  });
}

const List<ProfileSectionDef> kProfileRegistry = [
  ProfileSectionDef(
    id: ProfileSection.identity,
    label: 'Identity',
    description: 'Name, email, and avatar',
    icon: Icons.person_rounded,
    order: 0,
  ),
  ProfileSectionDef(
    id: ProfileSection.rolePlan,
    label: 'Role & Plan',
    description: 'Current plan, role, and usage limits',
    icon: Icons.badge_rounded,
    order: 1,
  ),
  ProfileSectionDef(
    id: ProfileSection.devices,
    label: 'Devices',
    description: 'Trusted devices and active sessions',
    icon: Icons.devices_rounded,
    order: 2,
  ),
  ProfileSectionDef(
    id: ProfileSection.apiKeys,
    label: 'API Keys',
    description: 'Manage API keys and tokens',
    icon: Icons.vpn_key_rounded,
    requiresReauth: true,
    order: 3,
  ),
  ProfileSectionDef(
    id: ProfileSection.dataExport,
    label: 'Data Export',
    description: 'Download a copy of all your data',
    icon: Icons.download_rounded,
    requiresReauth: true,
    order: 4,
  ),
  ProfileSectionDef(
    id: ProfileSection.accountDeletion,
    label: 'Delete Account',
    description: 'Permanently delete your account and all data',
    icon: Icons.delete_forever_rounded,
    destructive: true,
    requiresReauth: true,
    order: 5,
  ),
];

// ─── Labs Features ───────────────────────────────────────────────────────────

class LabsFeature {
  final String id;
  final String name;
  final String description;
  final SettingsMaturity maturity;
  final String? gatedBy;
  final bool enabledByDefault;

  const LabsFeature({
    required this.id,
    required this.name,
    required this.description,
    required this.maturity,
    this.gatedBy,
    this.enabledByDefault = false,
  });
}

const List<LabsFeature> kLabsFeatures = [
  LabsFeature(
    id: 'copilot_chat',
    name: 'Copilot Chat',
    description: 'AI-powered privacy assistant with contextual suggestions',
    maturity: SettingsMaturity.ready,
    gatedBy: 'copilot.access',
  ),
  LabsFeature(
    id: 'data_map_viz',
    name: 'Data Map Visualization',
    description: 'Interactive visualization of data flows and processing',
    maturity: SettingsMaturity.ready,
    gatedBy: 'discovery.read',
  ),
  LabsFeature(
    id: 'smart_consent',
    name: 'Smart Consent',
    description: 'AI-drafted consent templates based on your data practices',
    maturity: SettingsMaturity.preview,
    gatedBy: 'consent.write',
  ),
  LabsFeature(
    id: 'batch_scanner',
    name: 'Batch Scanner',
    description: 'Scan multiple documents in one session',
    maturity: SettingsMaturity.ready,
  ),
  LabsFeature(
    id: 'widget_preview',
    name: 'Widget Preview',
    description: 'Preview embeddable consent and privacy widgets',
    maturity: SettingsMaturity.preview,
    gatedBy: 'widgets.read',
  ),
];

// ─── Trust Center ────────────────────────────────────────────────────────────

enum TrustCenterSection {
  processingLocations,
  encryption,
  uptime,
  processors,
  retention,
  incidents,
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

List<SettingsSectionDef> resolveSettingsSections(Set<String> capabilities) {
  return kSettingsRegistry.where((section) {
    if (section.requiredCapability != null &&
        !capabilities.contains(section.requiredCapability)) {
      return false;
    }
    return true;
  }).toList();
}
