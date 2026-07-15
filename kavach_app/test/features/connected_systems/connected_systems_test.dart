import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/connected_systems/connected_systems_model.dart';

void main() {
  group('ConnectorProvider enum', () {
    test('has 6 providers', () {
      expect(ConnectorProvider.values.length, 6);
    });

    test('includes all expected providers', () {
      expect(ConnectorProvider.values, contains(ConnectorProvider.googleDrive));
      expect(ConnectorProvider.values, contains(ConnectorProvider.gmail));
      expect(ConnectorProvider.values, contains(ConnectorProvider.onedrive));
      expect(ConnectorProvider.values, contains(ConnectorProvider.dropbox));
      expect(ConnectorProvider.values, contains(ConnectorProvider.sharepoint));
      expect(ConnectorProvider.values, contains(ConnectorProvider.outlook));
    });
  });

  group('ConnectorMaturity enum', () {
    test('has 4 maturity levels', () {
      expect(ConnectorMaturity.values.length, 4);
    });
  });

  group('ConnectorStatus enum', () {
    test('has 6 statuses', () {
      expect(ConnectorStatus.values.length, 6);
    });
  });

  group('CredentialType enum', () {
    test('has 3 types', () {
      expect(CredentialType.values.length, 3);
    });
  });

  group('SyncFrequency enum', () {
    test('has 5 frequencies', () {
      expect(SyncFrequency.values.length, 5);
    });
  });

  group('HealthStatus enum', () {
    test('has 4 statuses', () {
      expect(HealthStatus.values.length, 4);
    });
  });

  group('DataFlowDirection enum', () {
    test('has 3 directions', () {
      expect(DataFlowDirection.values.length, 3);
    });
  });

  group('ProcessingPurpose enum', () {
    test('has 5 purposes', () {
      expect(ProcessingPurpose.values.length, 5);
    });
  });

  group('ResidencyRegion enum', () {
    test('has 5 regions', () {
      expect(ResidencyRegion.values.length, 5);
    });
  });

  group('RecoveryAction enum', () {
    test('has 4 actions', () {
      expect(RecoveryAction.values.length, 4);
    });
  });

  group('ConnectorConfig', () {
    final config = ConnectorConfig(
      id: 'test-id',
      workspaceId: 'ws-1',
      provider: ConnectorProvider.googleDrive,
      maturity: ConnectorMaturity.ready,
      status: ConnectorStatus.connected,
      credentialType: CredentialType.oauth2,
      syncFrequency: SyncFrequency.daily,
      residencyRegion: ResidencyRegion.india,
      connectedAt: DateTime(2026, 1, 1),
      errorCount: 0,
      metadata: {},
    );

    test('isConnected returns true when connected', () {
      expect(config.isConnected, true);
    });

    test('isConnected returns false when disconnected', () {
      final disconnected = ConnectorConfig(
        id: 'test-id',
        workspaceId: 'ws-1',
        provider: ConnectorProvider.gmail,
        maturity: ConnectorMaturity.beta,
        status: ConnectorStatus.disconnected,
        credentialType: CredentialType.oauth2,
        syncFrequency: SyncFrequency.hourly,
        residencyRegion: ResidencyRegion.eu,
        connectedAt: DateTime(2026, 1, 1),
        errorCount: 0,
        metadata: {},
      );
      expect(disconnected.isConnected, false);
    });

    test('isHealthy returns true when no errors', () {
      expect(config.isHealthy, true);
    });

    test('needsReauth when error status and high error count', () {
      final errorConfig = ConnectorConfig(
        id: 'test-id',
        workspaceId: 'ws-1',
        provider: ConnectorProvider.onedrive,
        maturity: ConnectorMaturity.preview,
        status: ConnectorStatus.error,
        credentialType: CredentialType.apiKey,
        syncFrequency: SyncFrequency.manual,
        residencyRegion: ResidencyRegion.us,
        connectedAt: DateTime(2026, 1, 1),
        errorCount: 5,
        metadata: {},
      );
      expect(errorConfig.needsReauth, true);
    });

    test('maturityLabel returns correct labels', () {
      expect(config.maturityLabel, 'Ready');
    });
  });

  group('SyncHistoryEntry', () {
    test('isSuccess returns true for success status', () {
      final entry = SyncHistoryEntry(
        id: 'sync-1',
        connectorId: 'c-1',
        workspaceId: 'ws-1',
        startedAt: DateTime(2026, 1, 1, 10, 0),
        completedAt: DateTime(2026, 1, 1, 10, 5),
        itemsSynced: 100,
        errorsCount: 0,
        status: 'success',
      );
      expect(entry.isSuccess, true);
    });

    test('duration computes correctly', () {
      final entry = SyncHistoryEntry(
        id: 'sync-1',
        connectorId: 'c-1',
        workspaceId: 'ws-1',
        startedAt: DateTime(2026, 1, 1, 10, 0),
        completedAt: DateTime(2026, 1, 1, 10, 5),
        itemsSynced: 100,
        errorsCount: 0,
        status: 'success',
      );
      expect(entry.duration, const Duration(minutes: 5));
    });
  });

  group('ConnectorHealth', () {
    test('isDegraded returns true for degraded status', () {
      final health = ConnectorHealth(
        connectorId: 'c-1',
        workspaceId: 'ws-1',
        status: HealthStatus.degraded,
        lastCheckedAt: DateTime(2026, 1, 1),
        uptimePercent: 95.0,
        responseTimeMs: 500,
        consecutiveFailures: 2,
      );
      expect(health.isDegraded, true);
      expect(health.isUnhealthy, false);
    });

    test('isUnhealthy returns true for unhealthy status', () {
      final health = ConnectorHealth(
        connectorId: 'c-1',
        workspaceId: 'ws-1',
        status: HealthStatus.unhealthy,
        lastCheckedAt: DateTime(2026, 1, 1),
        uptimePercent: 50.0,
        responseTimeMs: 3000,
        consecutiveFailures: 10,
      );
      expect(health.isUnhealthy, true);
    });
  });

  group('DataFlow', () {
    test('isInbound returns true for inbound direction', () {
      final flow = DataFlow(
        id: 'flow-1',
        connectorId: 'c-1',
        workspaceId: 'ws-1',
        direction: DataFlowDirection.inbound,
        purpose: ProcessingPurpose.compliance,
        dataCategories: ['documents'],
        volumePerDay: 1000,
        enabled: true,
      );
      expect(flow.isInbound, true);
      expect(flow.isBidirectional, false);
    });

    test('isBidirectional returns true for bidirectional', () {
      final flow = DataFlow(
        id: 'flow-2',
        connectorId: 'c-1',
        workspaceId: 'ws-1',
        direction: DataFlowDirection.bidirectional,
        purpose: ProcessingPurpose.backup,
        dataCategories: ['files'],
        volumePerDay: 500,
        enabled: true,
      );
      expect(flow.isBidirectional, true);
    });
  });

  group('VendorInfo', () {
    test('hasDataProcessingAgreement works', () {
      final vendor = VendorInfo(
        provider: ConnectorProvider.googleDrive,
        vendorName: 'Google LLC',
        dpaUrl: 'https://example.com/dpa',
        privacyPolicyUrl: 'https://example.com/privacy',
        residencyRegions: [ResidencyRegion.india, ResidencyRegion.us],
        certifications: ['SOC2'],
        hasDataProcessingAgreement: true,
      );
      expect(vendor.hasDataProcessingAgreement, true);
    });

    test('isIndiaResident returns true when india in regions', () {
      final vendor = VendorInfo(
        provider: ConnectorProvider.googleDrive,
        vendorName: 'Google LLC',
        privacyPolicyUrl: 'https://example.com/privacy',
        residencyRegions: [ResidencyRegion.india, ResidencyRegion.global],
        certifications: [],
        hasDataProcessingAgreement: false,
      );
      expect(vendor.isIndiaResident, true);
    });
  });
}
