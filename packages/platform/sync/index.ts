// =============================================================================
// Platform · §B9 Sync Engine — Contract v1
// Frozen architecture: PLATFORM_FOUNDATION_ARCHITECTURE.md §B9 (ADR-0031).
//
// Reconciles offline queues, realtime pushes, and E2EE keys into one coherent,
// conflict-safe synchronization model. Conflict resolution per §0.4.
// =============================================================================

// ─── Conflict Resolution Policies (§0.4) ────────────────────────────────────

export const CONFLICT_STRATEGIES = [
  "lww",
  "append_only",
  "immutable_version",
  "rebuildable",
] as const;
export type ConflictStrategy = (typeof CONFLICT_STRATEGIES)[number];

export interface ConflictPolicy {
  readonly entityClass: string;
  readonly strategy: ConflictStrategy;
  readonly rationale: string;
}

export const CONFLICT_POLICIES: readonly ConflictPolicy[] = [
  {
    entityClass: "mutable_metadata",
    strategy: "lww",
    rationale:
      "Tags, layout, preferences, display name — cheap, safe; a lost edit is recoverable",
  },
  {
    entityClass: "legal_artifact",
    strategy: "append_only",
    rationale:
      "Consents, deletion requests, audit, policy decisions — never silently reconciled",
  },
  {
    entityClass: "document_content",
    strategy: "immutable_version",
    rationale:
      "Vaulted content & versions — a change is a new version, never in-place",
  },
  {
    entityClass: "derived_projection",
    strategy: "rebuildable",
    rationale:
      "KG, search index, score — single source of truth is the event log",
  },
] as const;
export const CONFLICT_POLICY_COUNT = CONFLICT_POLICIES.length; // 4

// ─── Sync State Machine ─────────────────────────────────────────────────────

export const SYNC_STATES = [
  "online",
  "offline",
  "reconnecting",
  "replaying",
  "reconciling",
  "synced",
  "conflict_surfaced",
] as const;
export type SyncState = (typeof SYNC_STATES)[number];

export interface SyncTransition {
  readonly from: SyncState;
  readonly to: SyncState;
  readonly trigger: string;
}

export const SYNC_TRANSITIONS: readonly SyncTransition[] = [
  { from: "online", to: "offline", trigger: "connection_lost" },
  { from: "offline", to: "reconnecting", trigger: "connection_restored" },
  { from: "reconnecting", to: "replaying", trigger: "handshake_complete" },
  { from: "replaying", to: "reconciling", trigger: "queue_drained" },
  { from: "reconciling", to: "synced", trigger: "no_conflicts" },
  {
    from: "reconciling",
    to: "conflict_surfaced",
    trigger: "legal_conflict_detected",
  },
  { from: "conflict_surfaced", to: "synced", trigger: "user_resolved" },
  { from: "synced", to: "online", trigger: "realtime_subscribed" },
  { from: "online", to: "online", trigger: "realtime_event" },
  { from: "offline", to: "offline", trigger: "local_mutation" },
] as const;

export function validTransitions(from: SyncState): readonly SyncState[] {
  return SYNC_TRANSITIONS.filter((t) => t.from === from).map((t) => t.to);
}

// ─── Write Queue ─────────────────────────────────────────────────────────────

export const MUTATION_STATUSES = [
  "queued",
  "replaying",
  "applied",
  "conflict",
  "rejected",
] as const;
export type MutationStatus = (typeof MUTATION_STATUSES)[number];

export interface QueuedMutation {
  readonly id: string;
  readonly idempotencyKey: string;
  readonly workspaceId: string;
  readonly entityClass: string;
  readonly entityId: string;
  readonly operation: "create" | "update" | "delete";
  readonly payload: Record<string, unknown>;
  readonly createdAt: string;
  readonly status: MutationStatus;
  readonly version?: number;
}

// ─── Sync Cursor ─────────────────────────────────────────────────────────────

export interface SyncCursor {
  readonly deviceId: string;
  readonly workspaceId: string;
  readonly lastSeq: number;
  readonly updatedAt: string;
}

// ─── Tombstones ──────────────────────────────────────────────────────────────

export interface Tombstone {
  readonly entityClass: string;
  readonly entityId: string;
  readonly workspaceId: string;
  readonly deletedAt: string;
  readonly deletedBy: string;
  readonly retainUntil: string;
}

// ─── Key Cache (D7) ──────────────────────────────────────────────────────────

export const KEY_CACHE_STATUSES = [
  "cached",
  "expired",
  "wiped",
] as const;
export type KeyCacheStatus = (typeof KEY_CACHE_STATUSES)[number];

export interface WorkspaceKeyCache {
  readonly workspaceId: string;
  readonly deviceId: string;
  readonly keyFingerprint: string;
  readonly cachedAt: string;
  readonly expiresAt: string;
  readonly status: KeyCacheStatus;
}

// ─── Workspace Switch Contract ───────────────────────────────────────────────

export const SWITCH_CLEAR_TARGETS = [
  "realtime_subscriptions",
  "preference_cache",
  "capability_cache",
  "widget_state",
  "search_context",
  "ai_context",
  "sync_cursor",
  "key_cache",
] as const;
export type SwitchClearTarget = (typeof SWITCH_CLEAR_TARGETS)[number];
export const SWITCH_CLEAR_COUNT = SWITCH_CLEAR_TARGETS.length; // 8

export interface WorkspaceSwitchContract {
  readonly fromWorkspace: string;
  readonly toWorkspace: string;
  readonly clearedTargets: readonly SwitchClearTarget[];
  readonly revalidatedCapabilities: boolean;
  readonly targetDurationMs: number;
}

export const WORKSPACE_SWITCH_TARGET_MS = 300;

// ─── Confused-Deputy Prevention ──────────────────────────────────────────────

export interface ConfusedDeputyCheck {
  readonly name: string;
  readonly description: string;
}

export const CONFUSED_DEPUTY_CHECKS: readonly ConfusedDeputyCheck[] = [
  {
    name: "subscription_isolation",
    description:
      "Realtime subscriptions from workspace A must not receive events from workspace B",
  },
  {
    name: "cache_clearing",
    description:
      "All cached preferences/capabilities from workspace A are cleared before workspace B loads",
  },
  {
    name: "key_isolation",
    description:
      "E2EE keys from workspace A are evicted from memory before workspace B context loads",
  },
  {
    name: "widget_state_isolation",
    description:
      "Widget state from workspace A does not bleed into workspace B dashboard",
  },
  {
    name: "search_context_isolation",
    description:
      "Search index/context from workspace A is not queryable in workspace B",
  },
  {
    name: "ai_context_isolation",
    description:
      "AI/copilot conversation context from workspace A is not carried into workspace B",
  },
  {
    name: "original_workspace_replay",
    description:
      "Queued mutations replay against their original workspace, not the current one",
  },
  {
    name: "capability_revalidation",
    description:
      "Capabilities are re-resolved from server after switch, not carried from previous workspace",
  },
] as const;
export const CONFUSED_DEPUTY_CHECK_COUNT = CONFUSED_DEPUTY_CHECKS.length; // 8

// ─── Offline Read Contract ───────────────────────────────────────────────────

export const OFFLINE_READ_SOURCES = [
  "local_vault_cache",
  "cached_preferences",
  "cached_capabilities",
  "cached_widget_layout",
  "cached_nav_manifest",
] as const;
export type OfflineReadSource = (typeof OFFLINE_READ_SOURCES)[number];

export interface OfflineReadContract {
  readonly source: OfflineReadSource;
  readonly staleness: "fresh" | "stale" | "unknown";
  readonly encrypted: boolean;
  readonly requiresKeyCache: boolean;
}

export const OFFLINE_READ_CONTRACTS: readonly OfflineReadContract[] = [
  {
    source: "local_vault_cache",
    staleness: "stale",
    encrypted: true,
    requiresKeyCache: true,
  },
  {
    source: "cached_preferences",
    staleness: "stale",
    encrypted: false,
    requiresKeyCache: false,
  },
  {
    source: "cached_capabilities",
    staleness: "stale",
    encrypted: false,
    requiresKeyCache: false,
  },
  {
    source: "cached_widget_layout",
    staleness: "stale",
    encrypted: false,
    requiresKeyCache: false,
  },
  {
    source: "cached_nav_manifest",
    staleness: "stale",
    encrypted: false,
    requiresKeyCache: false,
  },
] as const;

// ─── Sync RPC ────────────────────────────────────────────────────────────────

export const SYNC_RPC = {
  push_mutations: "POST /sync/push",
  pull_delta: "GET /sync/pull",
  get_cursor: "GET /sync/cursor",
  reset_cursor: "POST /sync/cursor/reset",
  list_conflicts: "GET /sync/conflicts",
  resolve_conflict: "POST /sync/conflicts/:id/resolve",
  list_tombstones: "GET /sync/tombstones",
  cache_key: "POST /sync/keys/cache",
  evict_key: "POST /sync/keys/evict",
  switch_workspace: "POST /sync/switch",
  get_offline_manifest: "GET /sync/offline-manifest",
} as const;
export const SYNC_RPC_COUNT = Object.keys(SYNC_RPC).length; // 11

// ─── M1 Demo Steps ──────────────────────────────────────────────────────────

export const M1_DEMO_STEPS = [
  "sign_in_biometric",
  "complete_onboarding",
  "workspace_rbac_context",
  "accept_invitation_link_vault",
  "workspace_switch_safe",
  "themed_responsive_shell",
  "widget_customization",
  "settings_labs_profile",
  "offline_read",
  "original_workspace_replay",
] as const;
export type M1DemoStep = (typeof M1_DEMO_STEPS)[number];
export const M1_DEMO_STEP_COUNT = M1_DEMO_STEPS.length; // 10

// =============================================================================
// S4.8 — Sync Hardening Extensions
// Offline×realtime×keys matrix; legal conflicts; offboarding eviction;
// event propagation SLOs across vault/score/activity/search/AI/reports/notifications.
// =============================================================================

// ─── Propagation Targets ─────────────────────────────────────────────────────
export const PROPAGATION_TARGETS = [
  "vault",
  "score",
  "activity",
  "search",
  "ai",
  "reports",
  "notifications",
] as const;
export type PropagationTarget = (typeof PROPAGATION_TARGETS)[number];

// ─── Propagation Statuses ────────────────────────────────────────────────────
export const PROPAGATION_STATUSES = [
  "pending",
  "in_flight",
  "delivered",
  "failed",
  "retrying",
] as const;
export type PropagationStatus = (typeof PROPAGATION_STATUSES)[number];

// ─── Offboarding Stages ──────────────────────────────────────────────────────
export const OFFBOARDING_STAGES = [
  "initiated",
  "keys_revoked",
  "sessions_terminated",
  "cache_wiped",
  "access_evicted",
  "completed",
] as const;
export type OffboardingStage = (typeof OFFBOARDING_STAGES)[number];

// ─── Device Connectivity ─────────────────────────────────────────────────────
export const DEVICE_CONNECTIVITY = [
  "online",
  "offline",
  "intermittent",
  "airplane_mode",
] as const;
export type DeviceConnectivity = (typeof DEVICE_CONNECTIVITY)[number];

// ─── Hardening Interfaces ────────────────────────────────────────────────────

export interface EventPropagation {
  id: string;
  eventId: string;
  target: PropagationTarget;
  status: PropagationStatus;
  attempts: number;
  lastAttemptAt?: string;
  deliveredAt?: string;
  sloMs: number;
  actualMs?: number;
}

export interface OffboardingProcess {
  id: string;
  workspaceId: string;
  userId: string;
  stage: OffboardingStage;
  keysRevoked: boolean;
  sessionsTerminated: boolean;
  cacheWiped: boolean;
  accessEvicted: boolean;
  initiatedAt: string;
  completedAt?: string;
}

export interface SyncHardeningState {
  deviceId: string;
  workspaceId: string;
  connectivity: DeviceConnectivity;
  pendingOpsCount: number;
  conflictCount: number;
  lastSyncedAt: string;
  offlineQueueSize: number;
}

// ─── S4.8 RPC (extends SYNC_RPC above) ──────────────────────────────────────
export const SYNC_HARDENING_RPC = {
  getPropagationStatus: "platform.sync_get_propagation",
  retryPropagation: "platform.sync_retry_propagation",
  initiateOffboarding: "platform.sync_initiate_offboarding",
  getOffboardingStatus: "platform.sync_get_offboarding",
  getDeviceConnectivity: "platform.sync_get_connectivity",
  flushOfflineQueue: "platform.sync_flush_queue",
  getSloMetrics: "platform.sync_get_slo_metrics",
  forceSync: "platform.sync_force",
  getHardeningState: "platform.sync_get_hardening_state",
  listPropagationFailures: "platform.sync_list_propagation_failures",
} as const;
export const SYNC_HARDENING_RPC_COUNT = Object.keys(SYNC_HARDENING_RPC).length;
