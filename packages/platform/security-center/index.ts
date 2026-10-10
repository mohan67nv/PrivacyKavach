// =============================================================================
// Platform · Security Center (S4.7)
//
// Device management, session management, key/encryption indicators,
// who-can-read visibility, security history timeline, security recommendations,
// cross-workspace security state, and offline state indicators.
// =============================================================================

// ─── Device Trust Levels ─────────────────────────────────────────────────────
export const DEVICE_TRUST_LEVELS = [
  "trusted",
  "verified",
  "unverified",
  "revoked",
  "wiped",
] as const;
export type DeviceTrustLevel = (typeof DEVICE_TRUST_LEVELS)[number];

// ─── Session Statuses ────────────────────────────────────────────────────────
export const SESSION_STATUSES = [
  "active",
  "idle",
  "expired",
  "revoked",
] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

// ─── Encryption Classes ──────────────────────────────────────────────────────
export const ENCRYPTION_CLASSES = [
  "class_1_server",
  "class_2_e2ee",
  "class_3_zero_knowledge",
  "unencrypted",
] as const;
export type EncryptionClass = (typeof ENCRYPTION_CLASSES)[number];

// ─── Key Recovery Statuses ───────────────────────────────────────────────────
export const KEY_RECOVERY_STATUSES = [
  "recoverable",
  "escrowed",
  "unrecoverable",
  "pending_escrow",
] as const;
export type KeyRecoveryStatus = (typeof KEY_RECOVERY_STATUSES)[number];

// ─── Security Recommendation Severities ──────────────────────────────────────
export const RECOMMENDATION_SEVERITIES = [
  "critical",
  "high",
  "medium",
  "low",
  "informational",
] as const;
export type RecommendationSeverity = (typeof RECOMMENDATION_SEVERITIES)[number];

// ─── Security Event Kinds ────────────────────────────────────────────────────
export const SECURITY_EVENT_KINDS = [
  "device_added",
  "device_revoked",
  "device_wiped",
  "session_started",
  "session_revoked",
  "key_rotated",
  "access_granted",
  "access_revoked",
  "recommendation_issued",
  "recommendation_actioned",
] as const;
export type SecurityEventKind = (typeof SECURITY_EVENT_KINDS)[number];

// ─── Wipe Statuses ───────────────────────────────────────────────────────────
export const WIPE_STATUSES = [
  "pending",
  "acknowledged",
  "completed",
  "failed",
] as const;
export type WipeStatus = (typeof WIPE_STATUSES)[number];

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface DeviceRecord {
  id: string;
  workspaceId: string;
  userId: string;
  name: string;
  trustLevel: DeviceTrustLevel;
  lastSeenAt: string;
  enrolledAt: string;
  publicKeyFingerprint: string;
  platform: string;
}

export interface SessionRecord {
  id: string;
  deviceId: string;
  userId: string;
  workspaceId: string;
  status: SessionStatus;
  startedAt: string;
  lastActiveAt: string;
  ipAddress: string;
  userAgent: string;
}

export interface EncryptionIndicator {
  documentId: string;
  workspaceId: string;
  encryptionClass: EncryptionClass;
  keyVersion: number;
  recoveryStatus: KeyRecoveryStatus;
}

export interface WhoCanRead {
  documentId: string;
  workspaceId: string;
  principalId: string;
  principalType: "user" | "group" | "service";
  grantedAt: string;
  expiresAt: string | null;
}

export interface SecurityHistoryEntry {
  id: string;
  workspaceId: string;
  eventKind: SecurityEventKind;
  actorId: string;
  targetId: string;
  occurredAt: string;
  metadata: Record<string, unknown>;
}

export interface SecurityRecommendation {
  id: string;
  workspaceId: string;
  severity: RecommendationSeverity;
  title: string;
  description: string;
  actionUrl: string | null;
  dismissed: boolean;
  createdAt: string;
}

export interface RemoteWipeOrder {
  id: string;
  deviceId: string;
  workspaceId: string;
  orderedBy: string;
  status: WipeStatus;
  orderedAt: string;
  acknowledgedAt: string | null;
  completedAt: string | null;
}

// ─── RPC ─────────────────────────────────────────────────────────────────────
export const SECURITY_CENTER_RPC = {
  listDevices: "platform.sc_list_devices",
  trustDevice: "platform.sc_trust_device",
  revokeDevice: "platform.sc_revoke_device",
  orderWipe: "platform.sc_order_wipe",
  listSessions: "platform.sc_list_sessions",
  revokeSession: "platform.sc_revoke_session",
  getEncryptionIndicators: "platform.sc_get_encryption_indicators",
  getWhoCanRead: "platform.sc_get_who_can_read",
  getSecurityHistory: "platform.sc_get_security_history",
  getRecommendations: "platform.sc_get_recommendations",
  dismissRecommendation: "platform.sc_dismiss_recommendation",
  getCrossWorkspaceState: "platform.sc_get_cross_workspace_state",
  getOfflineState: "platform.sc_get_offline_state",
  acknowledgeWipe: "platform.sc_acknowledge_wipe",
} as const;

export const SECURITY_CENTER_RPC_COUNT = Object.keys(SECURITY_CENTER_RPC).length;
