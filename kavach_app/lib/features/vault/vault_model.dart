// ─── Folder Depth ───────────────────────────────────────────────────────────

const int kVaultFolderDepthLimit = 5;

// ─── Tag Colors ─────────────────────────────────────────────────────────────

enum TagColor { red, orange, amber, green, teal, blue, indigo, purple, pink, gray }

const List<TagColor> kTagColorPalette = TagColor.values;

class VaultTag {
  final String id;
  final String workspaceId;
  final String label;
  final TagColor color;

  const VaultTag({
    required this.id,
    required this.workspaceId,
    required this.label,
    required this.color,
  });
}

// ─── Vault Categories ──────────────────────────────────────────────────────

enum VaultCategory {
  aadhaar,
  pan,
  passport,
  voterId,
  drivingLicense,
  bankStatement,
  medicalReport,
  insuranceCard,
  studentId,
  biodata,
  addressProof,
  incomeProof,
  phoneNumber,
  emailAddress,
  bulkPiiList,
  unknown,
}

// ─── Smart Collection ──────────────────────────────────────────────────────

enum SmartCollectionOperator {
  eq, neq, contains, notContains,
  gt, gte, lt, lte,
  isIn, notIn,
  isNull, isNotNull,
  between,
}

enum SmartCollectionField {
  category, tag, folder, dataClass, state,
  confidence, source, createdAt, updatedAt,
  hasShares, hasLegalHold, piiFields,
  language, owner,
}

class SmartCollectionFilter {
  final SmartCollectionField field;
  final SmartCollectionOperator operator;
  final dynamic value;

  const SmartCollectionFilter({
    required this.field,
    required this.operator,
    required this.value,
  });
}

class SmartCollection {
  final String id;
  final String workspaceId;
  final String name;
  final List<SmartCollectionFilter> filters;
  final bool matchAll;

  const SmartCollection({
    required this.id,
    required this.workspaceId,
    required this.name,
    required this.filters,
    this.matchAll = true,
  });
}

// ─── Document Relationships ────────────────────────────────────────────────

enum DocumentRelationshipType {
  duplicate,
  parentChild,
  related,
  supersedes,
  references,
}

class DocumentRelationship {
  final String id;
  final String sourceDocumentId;
  final String targetDocumentId;
  final DocumentRelationshipType relationshipType;
  final double? confidence;

  const DocumentRelationship({
    required this.id,
    required this.sourceDocumentId,
    required this.targetDocumentId,
    required this.relationshipType,
    this.confidence,
  });
}

// ─── Vault Sources ─────────────────────────────────────────────────────────

enum VaultSource {
  scannerCamera,
  scannerGallery,
  scannerFile,
  scannerPdf,
  connectorImport,
  manualUpload,
  migration,
}

// ─── Vault Actions ─────────────────────────────────────────────────────────

enum VaultAction {
  viewed, downloaded, previewed,
  tagged, untagged,
  moved, categorized,
  shared, unshared,
  holdApplied, holdReleased,
  versionAdded,
  deletionRequested, deleted, erased,
  relationshipCreated, relationshipRemoved,
  metadataUpdated,
}

// ─── Data Class ────────────────────────────────────────────────────────────

const Map<int, String> kDataClassLabels = {
  1: 'E2EE',
  2: 'Encrypted',
  3: 'Standard',
};

// ─── Access Indicators ─────────────────────────────────────────────────────

enum AccessLevel { owner, workspaceMember, sharedRecipient }

class AccessIndicator {
  final bool canRead;
  final bool canWrite;
  final bool canShare;
  final bool canDelete;
  final AccessLevel accessLevel;
  final int sharedWith;
  final int activeShares;

  const AccessIndicator({
    required this.canRead,
    required this.canWrite,
    required this.canShare,
    required this.canDelete,
    required this.accessLevel,
    this.sharedWith = 0,
    this.activeShares = 0,
  });
}

class ClassIndicator {
  final int dataClass;
  final String label;
  final bool legalHold;
  final String? retentionState;
  final String? consentStatus;

  const ClassIndicator({
    required this.dataClass,
    required this.label,
    this.legalHold = false,
    this.retentionState,
    this.consentStatus,
  });
}

// ─── Document Summary ──────────────────────────────────────────────────────

class DocumentSummary {
  final String id;
  final String workspaceId;
  final String state;
  final VaultCategory? category;
  final String? classification;
  final double? confidence;
  final int currentVersion;
  final bool legalHold;
  final int dataClass;
  final String? folderId;
  final List<VaultTag> tags;
  final VaultSource? source;
  final String? originalFilename;
  final String createdAt;
  final String updatedAt;
  final AccessIndicator accessIndicator;
  final ClassIndicator classIndicator;
  final int duplicateCount;
  final int relationshipCount;
  final int shareCount;
  final int versionCount;

  const DocumentSummary({
    required this.id,
    required this.workspaceId,
    required this.state,
    this.category,
    this.classification,
    this.confidence,
    required this.currentVersion,
    this.legalHold = false,
    required this.dataClass,
    this.folderId,
    this.tags = const [],
    this.source,
    this.originalFilename,
    required this.createdAt,
    required this.updatedAt,
    required this.accessIndicator,
    required this.classIndicator,
    this.duplicateCount = 0,
    this.relationshipCount = 0,
    this.shareCount = 0,
    this.versionCount = 1,
  });
}

// ─── Document Metadata ─────────────────────────────────────────────────────

class DocumentMetadata {
  final String documentId;
  final VaultSource? source;
  final String? originalFilename;
  final String? mimeType;
  final String? ocrText;
  final String? ocrLanguage;
  final List<String> piiFields;
  final String? scannerSessionId;
  final String? connectorId;
  final int? pageCount;
  final String? thumbnailPath;

  const DocumentMetadata({
    required this.documentId,
    this.source,
    this.originalFilename,
    this.mimeType,
    this.ocrText,
    this.ocrLanguage,
    this.piiFields = const [],
    this.scannerSessionId,
    this.connectorId,
    this.pageCount,
    this.thumbnailPath,
  });
}

// ─── Vault View Preferences ───────────────────────────────────────────────

enum VaultViewMode { list, grid, detail }

enum VaultSortField {
  createdAt, updatedAt, name, category,
  confidence, dataClass, state,
}

enum VaultSortOrder { asc, desc }

// ─── Vault Page Sections ──────────────────────────────────────────────────

enum VaultPageSection {
  overview, details, versions, shares,
  relationships, consent, retention, history,
}

// ─── Vault Folder ─────────────────────────────────────────────────────────

class VaultFolder {
  final String id;
  final String workspaceId;
  final String? parentId;
  final String name;
  final int depth;
  final int documentCount;

  const VaultFolder({
    required this.id,
    required this.workspaceId,
    this.parentId,
    required this.name,
    required this.depth,
    this.documentCount = 0,
  });
}
