/// Platform S5.2 — Connected Systems Management models

import 'package:flutter_riverpod/flutter_riverpod.dart';

// ─── Enums ───────────────────────────────────────────────────────────────────

enum ConnectorProvider { googleDrive, gmail, onedrive, dropbox, sharepoint, outlook }

enum ConnectorMaturity { ready, beta, preview, earlyAccess }

enum ConnectorStatus { connected, disconnected, error, syncing, paused, removing }

enum CredentialType { oauth2, apiKey, serviceAccount }

enum SyncFrequency { realtime, hourly, daily, weekly, manual }

enum HealthStatus { healthy, degraded, unhealthy, unknown }

enum DataFlowDirection { inbound, outbound, bidirectional }

enum ProcessingPurpose { compliance, backup, analysis, sharing, archival }

enum ResidencyRegion { india, eu, us, apSoutheast, global }

enum RecoveryAction { reconnect, reauthorize, resetCredentials, removeAndReadd }

// ─── Models ──────────────────────────────────────────────────────────────────

class ConnectorConfig {
  final String id;
  final String workspaceId;
  final ConnectorProvider provider;
  final ConnectorMaturity maturity;
  final ConnectorStatus status;
  final CredentialType credentialType;
  final SyncFrequency syncFrequency;
  final ResidencyRegion residencyRegion;
  final DateTime connectedAt;
  final DateTime? lastSyncAt;
  final int errorCount;
  final Map<String, dynamic> metadata;

  const ConnectorConfig({
    required this.id,
    required this.workspaceId,
    required this.provider,
    required this.maturity,
    required this.status,
    required this.credentialType,
    required this.syncFrequency,
    required this.residencyRegion,
    required this.connectedAt,
    this.lastSyncAt,
    required this.errorCount,
    required this.metadata,
  });

  // Computed properties
  bool get isConnected => status == ConnectorStatus.connected;
  bool get isHealthy => errorCount == 0 && status != ConnectorStatus.error;
  bool get needsReauth => status == ConnectorStatus.error && errorCount > 3;
  String get maturityLabel {
    switch (maturity) {
      case ConnectorMaturity.ready:
        return 'Ready';
      case ConnectorMaturity.beta:
        return 'Beta';
      case ConnectorMaturity.preview:
        return 'Preview';
      case ConnectorMaturity.earlyAccess:
        return 'Early Access';
    }
  }
}

class SyncHistoryEntry {
  final String id;
  final String connectorId;
  final String workspaceId;
  final DateTime startedAt;
  final DateTime? completedAt;
  final int itemsSynced;
  final int errorsCount;
  final String status;

  const SyncHistoryEntry({
    required this.id,
    required this.connectorId,
    required this.workspaceId,
    required this.startedAt,
    this.completedAt,
    required this.itemsSynced,
    required this.errorsCount,
    required this.status,
  });

  // Computed properties
  bool get isSuccess => status == 'success';
  Duration? get duration =>
      completedAt != null ? completedAt!.difference(startedAt) : null;
}

class ConnectorHealth {
  final String connectorId;
  final String workspaceId;
  final HealthStatus status;
  final DateTime lastCheckedAt;
  final double uptimePercent;
  final int responseTimeMs;
  final int consecutiveFailures;

  const ConnectorHealth({
    required this.connectorId,
    required this.workspaceId,
    required this.status,
    required this.lastCheckedAt,
    required this.uptimePercent,
    required this.responseTimeMs,
    required this.consecutiveFailures,
  });

  // Computed properties
  bool get isDegraded => status == HealthStatus.degraded;
  bool get isUnhealthy => status == HealthStatus.unhealthy;
}

class DataFlow {
  final String id;
  final String connectorId;
  final String workspaceId;
  final DataFlowDirection direction;
  final ProcessingPurpose purpose;
  final List<String> dataCategories;
  final int volumePerDay;
  final bool enabled;

  const DataFlow({
    required this.id,
    required this.connectorId,
    required this.workspaceId,
    required this.direction,
    required this.purpose,
    required this.dataCategories,
    required this.volumePerDay,
    required this.enabled,
  });

  // Computed properties
  bool get isInbound => direction == DataFlowDirection.inbound;
  bool get isBidirectional => direction == DataFlowDirection.bidirectional;
}

class VendorInfo {
  final ConnectorProvider provider;
  final String vendorName;
  final String? dpaUrl;
  final String privacyPolicyUrl;
  final List<ResidencyRegion> residencyRegions;
  final List<String> certifications;
  final bool hasDataProcessingAgreement;

  const VendorInfo({
    required this.provider,
    required this.vendorName,
    this.dpaUrl,
    required this.privacyPolicyUrl,
    required this.residencyRegions,
    required this.certifications,
    required this.hasDataProcessingAgreement,
  });

  // Computed properties
  bool get isIndiaResident => residencyRegions.contains(ResidencyRegion.india);
}

class ProcessingActivity {
  final String id;
  final String connectorId;
  final String workspaceId;
  final ProcessingPurpose purpose;
  final String legalBasis;
  final List<String> dataCategories;
  final int retentionDays;
  final bool crossBorder;

  const ProcessingActivity({
    required this.id,
    required this.connectorId,
    required this.workspaceId,
    required this.purpose,
    required this.legalBasis,
    required this.dataCategories,
    required this.retentionDays,
    required this.crossBorder,
  });
}

class CredentialState {
  final String connectorId;
  final String workspaceId;
  final CredentialType credentialType;
  final bool isValid;
  final DateTime? expiresAt;
  final DateTime? lastRefreshedAt;
  final List<String> scopes;

  const CredentialState({
    required this.connectorId,
    required this.workspaceId,
    required this.credentialType,
    required this.isValid,
    this.expiresAt,
    this.lastRefreshedAt,
    required this.scopes,
  });
}

// ─── Riverpod Providers ──────────────────────────────────────────────────────

final connectedSystemsProvider =
    StateProvider<List<ConnectorConfig>>((ref) => []);

final syncHistoryProvider =
    StateProvider<List<SyncHistoryEntry>>((ref) => []);

final connectorHealthProvider =
    StateProvider<Map<String, ConnectorHealth>>((ref) => {});

final dataFlowsProvider =
    StateProvider<List<DataFlow>>((ref) => []);

final vendorRegistryProvider =
    StateProvider<Map<ConnectorProvider, VendorInfo>>((ref) => {});

final processingActivitiesProvider =
    StateProvider<List<ProcessingActivity>>((ref) => []);

final selectedConnectorProvider =
    StateProvider<ConnectorConfig?>((ref) => null);
