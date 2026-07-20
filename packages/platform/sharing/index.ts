// =============================================================================
// Platform · Sharing + E2EE Lifecycle (S4.2)
//
// Incoming/outgoing/requested views; purpose/expiry/access audit/revoke;
// explicit cross-workspace re-encryption grants; rotation, recovery, escrow,
// member removal and cached-download limitations.
// =============================================================================

// ─── Share Directions ────────────────────────────────────────────────────────
export const SHARE_DIRECTIONS = ["incoming", "outgoing", "requested"] as const;
export type ShareDirection = (typeof SHARE_DIRECTIONS)[number];

// ─── Share Statuses ──────────────────────────────────────────────────────────
export const SHARE_STATUSES = [
  "pending",
  "active",
  "expired",
  "revoked",
  "rejected",
] as const;
export type ShareStatus = (typeof SHARE_STATUSES)[number];

// ─── Share Purposes ──────────────────────────────────────────────────────────
export const SHARE_PURPOSES = [
  "compliance",
  "collaboration",
  "audit",
  "legal_request",
  "export",
  "advisory",
] as const;
export type SharePurpose = (typeof SHARE_PURPOSES)[number];

// ─── Key Lifecycle Actions ───────────────────────────────────────────────────
export const KEY_LIFECYCLE_ACTIONS = [
  "rotation",
  "recovery",
  "escrow_deposit",
  "escrow_release",
  "member_removal",
  "grant_cross_workspace",
  "revoke_cross_workspace",
] as const;
export type KeyLifecycleAction = (typeof KEY_LIFECYCLE_ACTIONS)[number];

// ─── Access Audit Verdicts ───────────────────────────────────────────────────
export const ACCESS_AUDIT_VERDICTS = [
  "permitted",
  "denied",
  "expired",
  "revoked_after_access",
] as const;
export type AccessAuditVerdict = (typeof ACCESS_AUDIT_VERDICTS)[number];

// ─── Download Limitations ────────────────────────────────────────────────────
export const DOWNLOAD_LIMITATIONS = [
  "none",
  "view_only",
  "watermarked",
  "time_limited",
  "device_locked",
] as const;
export type DownloadLimitation = (typeof DOWNLOAD_LIMITATIONS)[number];

// ─── Re-encryption Grant Statuses ────────────────────────────────────────────
export const REENCRYPT_GRANT_STATUSES = [
  "pending_approval",
  "approved",
  "active",
  "expired",
  "revoked",
] as const;
export type ReencryptGrantStatus = (typeof REENCRYPT_GRANT_STATUSES)[number];

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface ShareRecord {
  id: string;
  workspaceId: string;
  documentId: string;
  direction: ShareDirection;
  status: ShareStatus;
  purpose: SharePurpose;
  recipientWorkspaceId?: string;
  recipientUserId?: string;
  expiresAt?: string;
  downloadLimitation: DownloadLimitation;
  accessCount: number;
  lastAccessedAt?: string;
}

export interface ReencryptionGrant {
  id: string;
  sourceWorkspaceId: string;
  targetWorkspaceId: string;
  documentId: string;
  status: ReencryptGrantStatus;
  grantedBy: string;
  approvedBy?: string;
  expiresAt?: string;
  sourceKeyFingerprint: string;
  targetKeyFingerprint: string;
}

export interface KeyLifecycleEvent {
  id: string;
  workspaceId: string;
  action: KeyLifecycleAction;
  keyFingerprint: string;
  actorId: string;
  affectedMembers?: string[];
  reason: string;
  performedAt: string;
}

export interface AccessAuditEntry {
  id: string;
  shareId: string;
  userId: string;
  verdict: AccessAuditVerdict;
  accessedAt: string;
  ipHash?: string;
  deviceFingerprint?: string;
}

// ─── RPC ─────────────────────────────────────────────────────────────────────
export const SHARING_RPC = {
  listShares: "platform.sharing_list",
  createShare: "platform.sharing_create",
  revokeShare: "platform.sharing_revoke",
  getShareAudit: "platform.sharing_get_audit",
  requestAccess: "platform.sharing_request_access",
  approveRequest: "platform.sharing_approve_request",
  rejectRequest: "platform.sharing_reject_request",
  createReencryptGrant: "platform.sharing_create_reencrypt_grant",
  approveReencryptGrant: "platform.sharing_approve_reencrypt_grant",
  revokeReencryptGrant: "platform.sharing_revoke_reencrypt_grant",
  rotateKey: "platform.sharing_rotate_key",
  recoverKey: "platform.sharing_recover_key",
  depositEscrow: "platform.sharing_deposit_escrow",
  releaseEscrow: "platform.sharing_release_escrow",
  removeMember: "platform.sharing_remove_member",
  getDownloadPolicy: "platform.sharing_get_download_policy",
} as const;

export const SHARING_RPC_COUNT = Object.keys(SHARING_RPC).length;
