import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/vault/vault_model.dart';

void main() {
  group('Folder Depth', () {
    test('depth limit is 5', () {
      expect(kVaultFolderDepthLimit, 5);
    });
  });

  group('Tag Colors', () {
    test('10 tag colors', () {
      expect(TagColor.values.length, 10);
    });

    test('includes red, blue, gray', () {
      expect(TagColor.values, contains(TagColor.red));
      expect(TagColor.values, contains(TagColor.blue));
      expect(TagColor.values, contains(TagColor.gray));
    });

    test('palette matches enum', () {
      expect(kTagColorPalette.length, 10);
    });
  });

  group('Vault Categories', () {
    test('16 categories', () {
      expect(VaultCategory.values.length, 16);
    });

    test('includes aadhaar, pan, unknown', () {
      expect(VaultCategory.values, contains(VaultCategory.aadhaar));
      expect(VaultCategory.values, contains(VaultCategory.pan));
      expect(VaultCategory.values, contains(VaultCategory.unknown));
    });

    test('includes all ID types', () {
      expect(VaultCategory.values, contains(VaultCategory.passport));
      expect(VaultCategory.values, contains(VaultCategory.voterId));
      expect(VaultCategory.values, contains(VaultCategory.drivingLicense));
    });
  });

  group('Smart Collections', () {
    test('13 operators', () {
      expect(SmartCollectionOperator.values.length, 13);
    });

    test('14 filterable fields', () {
      expect(SmartCollectionField.values.length, 14);
    });

    test('fields include category, tag, folder, state, confidence', () {
      expect(SmartCollectionField.values,
          contains(SmartCollectionField.category));
      expect(
          SmartCollectionField.values, contains(SmartCollectionField.tag));
      expect(SmartCollectionField.values,
          contains(SmartCollectionField.folder));
      expect(SmartCollectionField.values,
          contains(SmartCollectionField.state));
      expect(SmartCollectionField.values,
          contains(SmartCollectionField.confidence));
    });

    test('SmartCollection has matchAll', () {
      final c = SmartCollection(
        id: 'sc1',
        workspaceId: 'w1',
        name: 'Test',
        filters: const [],
      );
      expect(c.matchAll, true);
    });
  });

  group('Document Relationships', () {
    test('5 relationship types', () {
      expect(DocumentRelationshipType.values.length, 5);
    });

    test('includes duplicate and supersedes', () {
      expect(DocumentRelationshipType.values,
          contains(DocumentRelationshipType.duplicate));
      expect(DocumentRelationshipType.values,
          contains(DocumentRelationshipType.supersedes));
      expect(DocumentRelationshipType.values,
          contains(DocumentRelationshipType.parentChild));
      expect(DocumentRelationshipType.values,
          contains(DocumentRelationshipType.related));
      expect(DocumentRelationshipType.values,
          contains(DocumentRelationshipType.references));
    });

    test('confidence is optional', () {
      final r = DocumentRelationship(
        id: 'r1',
        sourceDocumentId: 'd1',
        targetDocumentId: 'd2',
        relationshipType: DocumentRelationshipType.duplicate,
      );
      expect(r.confidence, isNull);
    });
  });

  group('Vault Sources', () {
    test('7 sources', () {
      expect(VaultSource.values.length, 7);
    });

    test('includes all scanner sources', () {
      expect(VaultSource.values, contains(VaultSource.scannerCamera));
      expect(VaultSource.values, contains(VaultSource.scannerGallery));
      expect(VaultSource.values, contains(VaultSource.scannerFile));
      expect(VaultSource.values, contains(VaultSource.scannerPdf));
    });

    test('includes non-scanner sources', () {
      expect(VaultSource.values, contains(VaultSource.connectorImport));
      expect(VaultSource.values, contains(VaultSource.manualUpload));
      expect(VaultSource.values, contains(VaultSource.migration));
    });
  });

  group('Vault Actions', () {
    test('18 actions', () {
      expect(VaultAction.values.length, 18);
    });

    test('includes view/download/preview', () {
      expect(VaultAction.values, contains(VaultAction.viewed));
      expect(VaultAction.values, contains(VaultAction.downloaded));
      expect(VaultAction.values, contains(VaultAction.previewed));
    });

    test('includes tag/move/categorize', () {
      expect(VaultAction.values, contains(VaultAction.tagged));
      expect(VaultAction.values, contains(VaultAction.moved));
      expect(VaultAction.values, contains(VaultAction.categorized));
    });

    test('includes share/delete/erase', () {
      expect(VaultAction.values, contains(VaultAction.shared));
      expect(VaultAction.values, contains(VaultAction.deleted));
      expect(VaultAction.values, contains(VaultAction.erased));
    });
  });

  group('Data Class Labels', () {
    test('3 data class labels', () {
      expect(kDataClassLabels.length, 3);
    });

    test('correct labels', () {
      expect(kDataClassLabels[1], 'E2EE');
      expect(kDataClassLabels[2], 'Encrypted');
      expect(kDataClassLabels[3], 'Standard');
    });
  });

  group('Access Indicators', () {
    test('3 access levels', () {
      expect(AccessLevel.values.length, 3);
    });

    test('includes owner, workspace_member, shared_recipient', () {
      expect(AccessLevel.values, contains(AccessLevel.owner));
      expect(AccessLevel.values, contains(AccessLevel.workspaceMember));
      expect(AccessLevel.values, contains(AccessLevel.sharedRecipient));
    });

    test('AccessIndicator has permissions', () {
      const indicator = AccessIndicator(
        canRead: true,
        canWrite: true,
        canShare: false,
        canDelete: false,
        accessLevel: AccessLevel.workspaceMember,
      );
      expect(indicator.canRead, true);
      expect(indicator.canShare, false);
      expect(indicator.sharedWith, 0);
    });
  });

  group('Class Indicators', () {
    test('ClassIndicator has dataClass and legalHold', () {
      const ci = ClassIndicator(
        dataClass: 1,
        label: 'E2EE',
      );
      expect(ci.dataClass, 1);
      expect(ci.label, 'E2EE');
      expect(ci.legalHold, false);
      expect(ci.retentionState, isNull);
    });
  });

  group('Document Summary', () {
    test('carries access and class indicators', () {
      final summary = DocumentSummary(
        id: 'doc1',
        workspaceId: 'w1',
        state: 'vaulted',
        currentVersion: 2,
        dataClass: 1,
        createdAt: '2026-07-13',
        updatedAt: '2026-07-13',
        accessIndicator: const AccessIndicator(
          canRead: true,
          canWrite: true,
          canShare: true,
          canDelete: true,
          accessLevel: AccessLevel.owner,
        ),
        classIndicator: const ClassIndicator(
          dataClass: 1,
          label: 'E2EE',
        ),
        tags: [
          const VaultTag(
            id: 't1',
            workspaceId: 'w1',
            label: 'Important',
            color: TagColor.red,
          ),
        ],
      );
      expect(summary.tags.length, 1);
      expect(summary.accessIndicator.canRead, true);
      expect(summary.classIndicator.label, 'E2EE');
      expect(summary.duplicateCount, 0);
    });
  });

  group('View Preferences', () {
    test('3 view modes', () {
      expect(VaultViewMode.values.length, 3);
    });

    test('7 sort fields', () {
      expect(VaultSortField.values.length, 7);
    });

    test('2 sort orders', () {
      expect(VaultSortOrder.values.length, 2);
    });
  });

  group('Vault Page Sections', () {
    test('8 page sections', () {
      expect(VaultPageSection.values.length, 8);
    });

    test('includes overview, versions, shares, consent, retention, history',
        () {
      expect(VaultPageSection.values, contains(VaultPageSection.overview));
      expect(VaultPageSection.values, contains(VaultPageSection.versions));
      expect(VaultPageSection.values, contains(VaultPageSection.shares));
      expect(VaultPageSection.values, contains(VaultPageSection.consent));
      expect(VaultPageSection.values, contains(VaultPageSection.retention));
      expect(VaultPageSection.values, contains(VaultPageSection.history));
      expect(
          VaultPageSection.values, contains(VaultPageSection.relationships));
    });
  });

  group('Document Metadata', () {
    test('captures OCR and scanner provenance', () {
      const meta = DocumentMetadata(
        documentId: 'd1',
        source: VaultSource.scannerCamera,
        originalFilename: 'scan_001.jpg',
        mimeType: 'image/jpeg',
        ocrText: 'GOVERNMENT OF INDIA',
        ocrLanguage: 'en',
        piiFields: ['aadhaar_number', 'name', 'photo'],
        pageCount: 1,
      );
      expect(meta.ocrText, isNotNull);
      expect(meta.piiFields.length, 3);
      expect(meta.source, VaultSource.scannerCamera);
    });
  });

  group('VaultFolder', () {
    test('root folder has depth 0 and null parent', () {
      const f = VaultFolder(
        id: 'f1',
        workspaceId: 'w1',
        name: 'Root',
        depth: 0,
      );
      expect(f.parentId, isNull);
      expect(f.depth, 0);
      expect(f.documentCount, 0);
    });

    test('child folder has parent and depth > 0', () {
      const f = VaultFolder(
        id: 'f2',
        workspaceId: 'w1',
        parentId: 'f1',
        name: 'Child',
        depth: 1,
      );
      expect(f.parentId, 'f1');
      expect(f.depth, 1);
    });
  });
}
