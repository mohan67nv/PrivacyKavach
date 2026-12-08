/**
 * packages/platform/settings — Settings, Profile & Trust Center contract
 *
 * Defines the declarative settings/profile screen registry and the
 * public Trust Center data model. Sprint S1.8.
 */

// ─── Settings Sections ───────────────────────────────────────────────────────

export type SettingsSection =
  | 'appearance'
  | 'labs'
  | 'privacy_ai'
  | 'security'
  | 'notifications'
  | 'storage'
  | 'connectors'
  | 'billing'
  | 'members'
  | 'audit'
  | 'support';

export const SETTINGS_SECTIONS: readonly SettingsSection[] = [
  'appearance',
  'labs',
  'privacy_ai',
  'security',
  'notifications',
  'storage',
  'connectors',
  'billing',
  'members',
  'audit',
  'support',
] as const;

export type SettingsMaturity = 'ready' | 'preview';

export interface SettingsSectionDef {
  readonly id: SettingsSection;
  readonly label: string;
  readonly description: string;
  readonly icon: string;
  readonly maturity: SettingsMaturity;
  readonly requiredCapability?: string;
  readonly order: number;
}

export const SETTINGS_REGISTRY: readonly SettingsSectionDef[] = [
  { id: 'appearance', label: 'Appearance', description: 'Theme, colors, and display preferences', icon: 'palette', maturity: 'ready', order: 0 },
  { id: 'labs', label: 'Labs', description: 'Experimental features and early access', icon: 'science', maturity: 'ready', order: 1 },
  { id: 'privacy_ai', label: 'Privacy & AI', description: 'Data processing, AI usage, and consent settings', icon: 'shield', maturity: 'ready', order: 2 },
  { id: 'security', label: 'Security', description: 'Authentication, sessions, and device management', icon: 'lock', maturity: 'ready', order: 3 },
  { id: 'notifications', label: 'Notifications', description: 'Channel preferences and quiet hours', icon: 'notifications', maturity: 'ready', order: 4 },
  { id: 'storage', label: 'Storage', description: 'Vault storage usage and limits', icon: 'storage', maturity: 'ready', requiredCapability: 'vault.read', order: 5 },
  { id: 'connectors', label: 'Connected Services', description: 'Manage integrations and data sources', icon: 'extension', maturity: 'ready', requiredCapability: 'integrations.read', order: 6 },
  { id: 'billing', label: 'Billing & Plan', description: 'Subscription, usage, and invoices', icon: 'credit_card', maturity: 'ready', order: 7 },
  { id: 'members', label: 'Members', description: 'Team members, roles, and invitations', icon: 'group', maturity: 'ready', requiredCapability: 'team.read', order: 8 },
  { id: 'audit', label: 'Audit Log', description: 'Activity history and security events', icon: 'history', maturity: 'ready', requiredCapability: 'audit.read', order: 9 },
  { id: 'support', label: 'Support & About', description: 'Help, documentation, and app info', icon: 'help', maturity: 'ready', order: 10 },
] as const;

// ─── Labs (preview features) ─────────────────────────────────────────────────

export interface LabsFeature {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly maturity: 'beta' | 'preview' | 'early_access';
  readonly gatedBy?: string;
  readonly enabledByDefault: boolean;
}

export const LABS_FEATURES: readonly LabsFeature[] = [
  { id: 'copilot_chat', name: 'AI Copilot Chat', description: 'Chat with an AI assistant about your privacy posture', maturity: 'beta', gatedBy: 'copilot.access', enabledByDefault: false },
  { id: 'data_map_viz', name: 'Data Map Visualization', description: 'Interactive visual map of data flows', maturity: 'beta', gatedBy: 'discovery.read', enabledByDefault: false },
  { id: 'smart_consent', name: 'Smart Consent Suggestions', description: 'AI-powered consent template recommendations', maturity: 'preview', gatedBy: 'consent.write', enabledByDefault: false },
  { id: 'batch_scanner', name: 'Batch Document Scanner', description: 'Scan multiple documents in rapid succession', maturity: 'beta', enabledByDefault: false },
  { id: 'widget_preview', name: 'Preview Widgets', description: 'Access upcoming widgets before general availability', maturity: 'preview', enabledByDefault: false },
] as const;

// ─── Profile Sections ────────────────────────────────────────────────────────

export type ProfileSection =
  | 'identity'
  | 'role_plan'
  | 'devices'
  | 'api_keys'
  | 'data_export'
  | 'account_deletion';

export const PROFILE_SECTIONS: readonly ProfileSection[] = [
  'identity',
  'role_plan',
  'devices',
  'api_keys',
  'data_export',
  'account_deletion',
] as const;

export interface ProfileSectionDef {
  readonly id: ProfileSection;
  readonly label: string;
  readonly description: string;
  readonly icon: string;
  readonly destructive: boolean;
  readonly requiresReauth: boolean;
  readonly order: number;
}

export const PROFILE_REGISTRY: readonly ProfileSectionDef[] = [
  { id: 'identity', label: 'Identity', description: 'Name, email, phone, and verified contacts', icon: 'person', destructive: false, requiresReauth: false, order: 0 },
  { id: 'role_plan', label: 'Role & Plan', description: 'Current role, workspace memberships, and subscription', icon: 'badge', destructive: false, requiresReauth: false, order: 1 },
  { id: 'devices', label: 'Devices', description: 'Registered devices and active sessions', icon: 'devices', destructive: false, requiresReauth: false, order: 2 },
  { id: 'api_keys', label: 'API Keys', description: 'Personal access tokens for integrations', icon: 'key', destructive: false, requiresReauth: true, order: 3 },
  { id: 'data_export', label: 'Export Data', description: 'Download all your data in portable format', icon: 'download', destructive: false, requiresReauth: true, order: 4 },
  { id: 'account_deletion', label: 'Delete Account', description: 'Permanently delete your account and all data', icon: 'delete_forever', destructive: true, requiresReauth: true, order: 5 },
] as const;

// ─── Trust Center ────────────────────────────────────────────────────────────

export interface ProcessingLocation {
  readonly region: string;
  readonly provider: string;
  readonly purpose: string;
  readonly dataTypes: readonly string[];
}

export interface EncryptionInfo {
  readonly atRest: string;
  readonly inTransit: string;
  readonly e2ee: string;
  readonly keyManagement: string;
}

export interface ProcessorInfo {
  readonly name: string;
  readonly purpose: string;
  readonly dataAccess: string;
  readonly location: string;
  readonly dpaUrl?: string;
}

export interface RetentionPolicy {
  readonly dataType: string;
  readonly period: string;
  readonly basis: string;
  readonly deletionMethod: string;
}

export interface IncidentRecord {
  readonly id: string;
  readonly date: string;
  readonly title: string;
  readonly severity: 'low' | 'medium' | 'high' | 'critical';
  readonly status: 'investigating' | 'resolved' | 'monitoring';
  readonly affectedServices: readonly string[];
  readonly summary: string;
}

export interface TrustCenterData {
  readonly processingLocations: readonly ProcessingLocation[];
  readonly encryption: EncryptionInfo;
  readonly uptime: { readonly current30d: number; readonly target: number };
  readonly processors: readonly ProcessorInfo[];
  readonly retentionPolicies: readonly RetentionPolicy[];
  readonly incidents: readonly IncidentRecord[];
  readonly lastUpdated: string;
}

export const TRUST_CENTER_SECTIONS = [
  'processing_locations',
  'encryption',
  'uptime',
  'processors',
  'retention',
  'incidents',
] as const;

export type TrustCenterSection = typeof TRUST_CENTER_SECTIONS[number];

// ─── Default Trust Center (seed data for launch) ─────────────────────────────

export const DEFAULT_TRUST_CENTER: TrustCenterData = {
  processingLocations: [
    { region: 'India (Mumbai)', provider: 'AWS ap-south-1', purpose: 'Primary application hosting', dataTypes: ['metadata', 'encrypted_content'] },
    { region: 'India (Hyderabad)', provider: 'AWS ap-south-2', purpose: 'Disaster recovery', dataTypes: ['metadata', 'encrypted_content'] },
  ],
  encryption: {
    atRest: 'AES-256-GCM',
    inTransit: 'TLS 1.3',
    e2ee: 'X25519 + AES-256-GCM (Class-1 documents)',
    keyManagement: 'Per-workspace keys, device-bound wrapping, cryptographic shredding',
  },
  uptime: { current30d: 99.95, target: 99.9 },
  processors: [
    { name: 'Supabase (AWS)', purpose: 'Database and authentication', dataAccess: 'Encrypted metadata', location: 'India (Mumbai)', dpaUrl: 'https://supabase.com/legal/dpa' },
    { name: 'Cloudflare', purpose: 'CDN and DDoS protection', dataAccess: 'Transit only (no storage)', location: 'Global edge' },
    { name: 'Gupshup', purpose: 'WhatsApp notifications', dataAccess: 'Phone number + message template', location: 'India' },
  ],
  retentionPolicies: [
    { dataType: 'Vaulted documents', period: 'Until user deletion or DSAR', basis: 'Consent / contract', deletionMethod: 'Cryptographic shredding' },
    { dataType: 'Audit logs', period: '7 years', basis: 'Legal obligation', deletionMethod: 'Scheduled purge' },
    { dataType: 'Session data', period: '30 days after logout', basis: 'Legitimate interest', deletionMethod: 'Hard delete' },
    { dataType: 'Analytics events', period: '90 days', basis: 'Legitimate interest (D15-compliant)', deletionMethod: 'Batch purge' },
  ],
  incidents: [],
  lastUpdated: '2026-07-12',
};

// ─── RPC Contracts ───────────────────────────────────────────────────────────

export const SETTINGS_RPC = {
  getSettings: 'GET /settings',
  updateSetting: 'PUT /settings/:section',
  getProfile: 'GET /profile',
  updateProfile: 'PUT /profile',
  getDevices: 'GET /profile/devices',
  revokeDevice: 'DELETE /profile/devices/:id',
  createApiKey: 'POST /profile/api-keys',
  revokeApiKey: 'DELETE /profile/api-keys/:id',
  requestExport: 'POST /profile/export',
  requestDeletion: 'POST /profile/delete',
  getTrustCenter: 'GET /trust-center',
  getLabsFeatures: 'GET /settings/labs',
  toggleLabsFeature: 'PUT /settings/labs/:id',
} as const;

// ─── Summary ─────────────────────────────────────────────────────────────────

export const SETTINGS_SECTION_COUNT = SETTINGS_SECTIONS.length;
export const PROFILE_SECTION_COUNT = PROFILE_SECTIONS.length;
export const LABS_FEATURE_COUNT = LABS_FEATURES.length;
export const TRUST_CENTER_SECTION_COUNT = TRUST_CENTER_SECTIONS.length;
