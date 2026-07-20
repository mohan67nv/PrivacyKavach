// =============================================================================
// Platform · Connected Systems (S5.2)
//
// Google Drive READY, Gmail BETA, OneDrive/Dropbox/SharePoint/Outlook PREVIEW;
// management page covers permission, credentials, vendor/DPA/residency,
// processing activities/data flows, health, sync history/frequency,
// items/errors/logs, reconnect/remove and recovery; Labs gating passes.
// =============================================================================

// ─── Connector Providers ─────────────────────────────────────────────────────
export const CONNECTOR_PROVIDERS = [
  "google_drive",
  "gmail",
  "onedrive",
  "dropbox",
  "sharepoint",
  "outlook",
] as const;
export type ConnectorProvider = (typeof CONNECTOR_PROVIDERS)[number];

// ─── Connector Maturities ────────────────────────────────────────────────────
export const CONNECTOR_MATURITIES = [
  "ready",
  "beta",
  "preview",
  "early_access",
] as const;
export type ConnectorMaturity = (typeof CONNECTOR_MATURITIES)[number];

// ─── Connector Statuses ──────────────────────────────────────────────────────
export const CONNECTOR_STATUSES = [
  "connected",
  "disconnected",
  "error",
  "syncing",
  "paused",
  "removing",
] as const;
export type ConnectorStatus = (typeof CONNECTOR_STATUSES)[number];

// ─── Credential Types ────────────────────────────────────────────────────────
export const CREDENTIAL_TYPES = [
  "oauth2",
  "api_key",
  "service_account",
] as const;
export type CredentialType = (typeof CREDENTIAL_TYPES)[number];

// ─── Sync Frequencies ────────────────────────────────────────────────────────
export const SYNC_FREQUENCIES = [
  "realtime",
  "hourly",
  "daily",
  "weekly",
  "manual",
] as const;
export type SyncFrequency = (typeof SYNC_FREQUENCIES)[number];

// ─── Health Statuses ─────────────────────────────────────────────────────────
export const HEALTH_STATUSES = [
  "healthy",
  "degraded",
  "unhealthy",
  "unknown",
] as const;
export type HealthStatus = (typeof HEALTH_STATUSES)[number];

// ─── Data Flow Directions ────────────────────────────────────────────────────
export const DATA_FLOW_DIRECTIONS = [
  "inbound",
  "outbound",
  "bidirectional",
] as const;
export type DataFlowDirection = (typeof DATA_FLOW_DIRECTIONS)[number];

// ─── Processing Purposes ─────────────────────────────────────────────────────
export const PROCESSING_PURPOSES = [
  "compliance",
  "backup",
  "analysis",
  "sharing",
  "archival",
] as const;
export type ProcessingPurpose = (typeof PROCESSING_PURPOSES)[number];

// ─── Residency Regions ───────────────────────────────────────────────────────
export const RESIDENCY_REGIONS = [
  "india",
  "eu",
  "us",
  "ap_southeast",
  "global",
] as const;
export type ResidencyRegion = (typeof RESIDENCY_REGIONS)[number];

// ─── Recovery Actions ────────────────────────────────────────────────────────
export const RECOVERY_ACTIONS = [
  "reconnect",
  "reauthorize",
  "reset_credentials",
  "remove_and_readd",
] as const;
export type RecoveryAction = (typeof RECOVERY_ACTIONS)[number];

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface ConnectorConfig {
  id: string;
  workspaceId: string;
  provider: ConnectorProvider;
  maturity: ConnectorMaturity;
  status: ConnectorStatus;
  credentialType: CredentialType;
  syncFrequency: SyncFrequency;
  residencyRegion: ResidencyRegion;
  connectedAt: string;
  lastSyncAt: string | null;
  errorCount: number;
  metadata: Record<string, unknown>;
}

export interface SyncHistoryEntry {
  id: string;
  connectorId: string;
  workspaceId: string;
  startedAt: string;
  completedAt: string | null;
  itemsSynced: number;
  errorsCount: number;
  status: "success" | "failed" | "partial" | "cancelled";
}

export interface ConnectorHealth {
  connectorId: string;
  workspaceId: string;
  status: HealthStatus;
  lastCheckedAt: string;
  uptimePercent: number;
  responseTimeMs: number;
  consecutiveFailures: number;
}

export interface DataFlow {
  id: string;
  connectorId: string;
  workspaceId: string;
  direction: DataFlowDirection;
  purpose: ProcessingPurpose;
  dataCategories: string[];
  volumePerDay: number;
  enabled: boolean;
}

export interface VendorInfo {
  provider: ConnectorProvider;
  vendorName: string;
  dpaUrl: string | null;
  privacyPolicyUrl: string;
  residencyRegions: ResidencyRegion[];
  certifications: string[];
  hasDataProcessingAgreement: boolean;
}

export interface ProcessingActivity {
  id: string;
  connectorId: string;
  workspaceId: string;
  purpose: ProcessingPurpose;
  legalBasis: string;
  dataCategories: string[];
  retentionDays: number;
  crossBorder: boolean;
}

export interface CredentialState {
  connectorId: string;
  workspaceId: string;
  credentialType: CredentialType;
  isValid: boolean;
  expiresAt: string | null;
  lastRefreshedAt: string | null;
  scopes: string[];
}

// ─── RPC ─────────────────────────────────────────────────────────────────────
export const CONNECTED_SYSTEMS_RPC = {
  connectProvider: "platform.cs_connect_provider",
  disconnectProvider: "platform.cs_disconnect_provider",
  getProviderStatus: "platform.cs_get_provider_status",
  listConnectedSystems: "platform.cs_list_connected_systems",
  getSyncHistory: "platform.cs_get_sync_history",
  triggerSync: "platform.cs_trigger_sync",
  pauseSync: "platform.cs_pause_sync",
  resumeSync: "platform.cs_resume_sync",
  getHealth: "platform.cs_get_health",
  getDataFlows: "platform.cs_get_data_flows",
  updateFrequency: "platform.cs_update_frequency",
  getVendorInfo: "platform.cs_get_vendor_info",
  getProcessingActivities: "platform.cs_get_processing_activities",
  initiateRecovery: "platform.cs_initiate_recovery",
} as const;

export const CONNECTED_SYSTEMS_RPC_COUNT = Object.keys(CONNECTED_SYSTEMS_RPC).length;
