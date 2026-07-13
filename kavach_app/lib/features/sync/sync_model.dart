// ─── Conflict Resolution Policies (§0.4) ────────────────────────────────────

enum ConflictStrategy { lww, appendOnly, immutableVersion, rebuildable }

class ConflictPolicy {
  final String entityClass;
  final ConflictStrategy strategy;
  final String rationale;

  const ConflictPolicy({
    required this.entityClass,
    required this.strategy,
    required this.rationale,
  });
}

const List<ConflictPolicy> kConflictPolicies = [
  ConflictPolicy(
    entityClass: 'mutable_metadata',
    strategy: ConflictStrategy.lww,
    rationale:
        'Tags, layout, preferences, display name — cheap, safe; a lost edit is recoverable',
  ),
  ConflictPolicy(
    entityClass: 'legal_artifact',
    strategy: ConflictStrategy.appendOnly,
    rationale:
        'Consents, deletion requests, audit, policy decisions — never silently reconciled',
  ),
  ConflictPolicy(
    entityClass: 'document_content',
    strategy: ConflictStrategy.immutableVersion,
    rationale:
        'Vaulted content & versions — a change is a new version, never in-place',
  ),
  ConflictPolicy(
    entityClass: 'derived_projection',
    strategy: ConflictStrategy.rebuildable,
    rationale:
        'KG, search index, score — single source of truth is the event log',
  ),
];

// ─── Sync State Machine ─────────────────────────────────────────────────────

enum SyncState {
  online,
  offline,
  reconnecting,
  replaying,
  reconciling,
  synced,
  conflictSurfaced,
}

class SyncTransition {
  final SyncState from;
  final SyncState to;
  final String trigger;

  const SyncTransition({
    required this.from,
    required this.to,
    required this.trigger,
  });
}

const List<SyncTransition> kSyncTransitions = [
  SyncTransition(
      from: SyncState.online,
      to: SyncState.offline,
      trigger: 'connection_lost'),
  SyncTransition(
      from: SyncState.offline,
      to: SyncState.reconnecting,
      trigger: 'connection_restored'),
  SyncTransition(
      from: SyncState.reconnecting,
      to: SyncState.replaying,
      trigger: 'handshake_complete'),
  SyncTransition(
      from: SyncState.replaying,
      to: SyncState.reconciling,
      trigger: 'queue_drained'),
  SyncTransition(
      from: SyncState.reconciling,
      to: SyncState.synced,
      trigger: 'no_conflicts'),
  SyncTransition(
      from: SyncState.reconciling,
      to: SyncState.conflictSurfaced,
      trigger: 'legal_conflict_detected'),
  SyncTransition(
      from: SyncState.conflictSurfaced,
      to: SyncState.synced,
      trigger: 'user_resolved'),
  SyncTransition(
      from: SyncState.synced,
      to: SyncState.online,
      trigger: 'realtime_subscribed'),
  SyncTransition(
      from: SyncState.online,
      to: SyncState.online,
      trigger: 'realtime_event'),
  SyncTransition(
      from: SyncState.offline,
      to: SyncState.offline,
      trigger: 'local_mutation'),
];

List<SyncState> validTransitions(SyncState from) {
  return kSyncTransitions
      .where((t) => t.from == from)
      .map((t) => t.to)
      .toList();
}

// ─── Mutation Queue ──────────────────────────────────────────────────────────

enum MutationStatus { queued, replaying, applied, conflict, rejected }

enum MutationOperation { create, update, delete }

class QueuedMutation {
  final String id;
  final String idempotencyKey;
  final String workspaceId;
  final String entityClass;
  final String entityId;
  final MutationOperation operation;
  final Map<String, dynamic> payload;
  final DateTime createdAt;
  final MutationStatus status;
  final int? version;

  const QueuedMutation({
    required this.id,
    required this.idempotencyKey,
    required this.workspaceId,
    required this.entityClass,
    required this.entityId,
    required this.operation,
    required this.payload,
    required this.createdAt,
    required this.status,
    this.version,
  });
}

// ─── Key Cache ───────────────────────────────────────────────────────────────

enum KeyCacheStatus { cached, expired, wiped }

// ─── Workspace Switch Contract ───────────────────────────────────────────────

enum SwitchClearTarget {
  realtimeSubscriptions,
  preferenceCache,
  capabilityCache,
  widgetState,
  searchContext,
  aiContext,
  syncCursor,
  keyCache,
}

const int kWorkspaceSwitchTargetMs = 300;

// ─── Confused-Deputy Checks ─────────────────────────────────────────────────

class ConfusedDeputyCheck {
  final String name;
  final String description;

  const ConfusedDeputyCheck({
    required this.name,
    required this.description,
  });
}

const List<ConfusedDeputyCheck> kConfusedDeputyChecks = [
  ConfusedDeputyCheck(
    name: 'subscription_isolation',
    description:
        'Realtime subscriptions from workspace A must not receive events from workspace B',
  ),
  ConfusedDeputyCheck(
    name: 'cache_clearing',
    description:
        'All cached preferences/capabilities from workspace A are cleared before workspace B loads',
  ),
  ConfusedDeputyCheck(
    name: 'key_isolation',
    description:
        'E2EE keys from workspace A are evicted from memory before workspace B context loads',
  ),
  ConfusedDeputyCheck(
    name: 'widget_state_isolation',
    description:
        'Widget state from workspace A does not bleed into workspace B dashboard',
  ),
  ConfusedDeputyCheck(
    name: 'search_context_isolation',
    description:
        'Search index/context from workspace A is not queryable in workspace B',
  ),
  ConfusedDeputyCheck(
    name: 'ai_context_isolation',
    description:
        'AI/copilot conversation context from workspace A is not carried into workspace B',
  ),
  ConfusedDeputyCheck(
    name: 'original_workspace_replay',
    description:
        'Queued mutations replay against their original workspace, not the current one',
  ),
  ConfusedDeputyCheck(
    name: 'capability_revalidation',
    description:
        'Capabilities are re-resolved from server after switch, not carried from previous workspace',
  ),
];

// ─── Offline Read ────────────────────────────────────────────────────────────

enum OfflineReadSource {
  localVaultCache,
  cachedPreferences,
  cachedCapabilities,
  cachedWidgetLayout,
  cachedNavManifest,
}

enum Staleness { fresh, stale, unknown }

class OfflineReadContract {
  final OfflineReadSource source;
  final Staleness staleness;
  final bool encrypted;
  final bool requiresKeyCache;

  const OfflineReadContract({
    required this.source,
    required this.staleness,
    required this.encrypted,
    required this.requiresKeyCache,
  });
}

const List<OfflineReadContract> kOfflineReadContracts = [
  OfflineReadContract(
    source: OfflineReadSource.localVaultCache,
    staleness: Staleness.stale,
    encrypted: true,
    requiresKeyCache: true,
  ),
  OfflineReadContract(
    source: OfflineReadSource.cachedPreferences,
    staleness: Staleness.stale,
    encrypted: false,
    requiresKeyCache: false,
  ),
  OfflineReadContract(
    source: OfflineReadSource.cachedCapabilities,
    staleness: Staleness.stale,
    encrypted: false,
    requiresKeyCache: false,
  ),
  OfflineReadContract(
    source: OfflineReadSource.cachedWidgetLayout,
    staleness: Staleness.stale,
    encrypted: false,
    requiresKeyCache: false,
  ),
  OfflineReadContract(
    source: OfflineReadSource.cachedNavManifest,
    staleness: Staleness.stale,
    encrypted: false,
    requiresKeyCache: false,
  ),
];

// ─── M1 Demo Steps ──────────────────────────────────────────────────────────

enum M1DemoStep {
  signInBiometric,
  completeOnboarding,
  workspaceRbacContext,
  acceptInvitationLinkVault,
  workspaceSwitchSafe,
  themedResponsiveShell,
  widgetCustomization,
  settingsLabsProfile,
  offlineRead,
  originalWorkspaceReplay,
}
