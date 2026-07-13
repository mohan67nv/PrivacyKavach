// =============================================================================
// Platform · Vault + Document Page (S2.2)
//
// The FEATURE SURFACE atop A6 Document Lifecycle (S0.6). A6 owns the state
// machine, keys, and erasure. This package owns folders, tags, categories,
// smart collections, relationships, access indicators, and the vault page
// actions — everything the user sees and touches in the document vault.
// =============================================================================

// ─── Folders ────────────────────────────────────────────────────────────────

export const VAULT_FOLDER_DEPTH_LIMIT = 5 as const;

export interface VaultFolder {
  id: string;
  workspaceId: string;
  parentId: string | null;
  name: string;
  depth: number;
  documentCount: number;
  createdBy: string;
}

// ─── Tags ───────────────────────────────────────────────────────────────────

export const TAG_COLOR_PALETTE = [
  "red", "orange", "amber", "green", "teal", "blue", "indigo", "purple",
  "pink", "gray",
] as const;
export type TagColor = typeof TAG_COLOR_PALETTE[number];

export interface VaultTag {
  id: string;
  workspaceId: string;
  label: string;
  color: TagColor;
}

// ─── Categories ─────────────────────────────────────────────────────────────
// Mirrors scanner's DocumentType (S2.1) so classification flows straight
// into the vault. Workspace-customizable but seeded from the scanner catalog.

export const VAULT_CATEGORIES = [
  "aadhaar", "pan", "passport", "voter_id", "driving_license",
  "bank_statement", "medical_report", "insurance_card", "student_id",
  "biodata", "address_proof", "income_proof", "phone_number",
  "email_address", "bulk_pii_list", "unknown",
] as const;
export type VaultCategory = typeof VAULT_CATEGORIES[number];

// ─── Smart Collections ─────────────────────────────────────────────────────

export const SMART_COLLECTION_OPERATORS = [
  "eq", "neq", "contains", "not_contains",
  "gt", "gte", "lt", "lte",
  "in", "not_in",
  "is_null", "is_not_null",
  "between",
] as const;
export type SmartCollectionOperator = typeof SMART_COLLECTION_OPERATORS[number];

export const SMART_COLLECTION_FIELDS = [
  "category", "tag", "folder", "data_class", "state",
  "confidence", "source", "created_at", "updated_at",
  "has_shares", "has_legal_hold", "pii_fields",
  "language", "owner",
] as const;
export type SmartCollectionField = typeof SMART_COLLECTION_FIELDS[number];

export interface SmartCollectionFilter {
  field: SmartCollectionField;
  operator: SmartCollectionOperator;
  value: unknown;
}

export interface SmartCollection {
  id: string;
  workspaceId: string;
  name: string;
  filters: SmartCollectionFilter[];
  matchAll: boolean;
  createdBy: string;
}

// ─── Document Relationships ─────────────────────────────────────────────────

export const DOCUMENT_RELATIONSHIP_TYPES = [
  "duplicate",
  "parent_child",
  "related",
  "supersedes",
  "references",
] as const;
export type DocumentRelationshipType = typeof DOCUMENT_RELATIONSHIP_TYPES[number];

export interface DocumentRelationship {
  id: string;
  sourceDocumentId: string;
  targetDocumentId: string;
  relationshipType: DocumentRelationshipType;
  confidence?: number;
  createdBy: string;
}

// ─── Document Source (provenance) ───────────────────────────────────────────

export const VAULT_SOURCES = [
  "scanner_camera", "scanner_gallery", "scanner_file", "scanner_pdf",
  "connector_import", "manual_upload", "migration",
] as const;
export type VaultSource = typeof VAULT_SOURCES[number];

// ─── Document Metadata (the extended surface) ──────────────────────────────

export interface DocumentMetadata {
  documentId: string;
  source: VaultSource;
  originalFilename?: string;
  mimeType?: string;
  ocrText?: string;
  ocrLanguage?: string;
  piiFields?: string[];
  scannerSessionId?: string;
  connectorId?: string;
  pageCount?: number;
  thumbnailPath?: string;
}

// ─── Vault Actions (audit trail) ───────────────────────────────────────────

export const VAULT_ACTIONS = [
  "viewed", "downloaded", "previewed",
  "tagged", "untagged",
  "moved", "categorized",
  "shared", "unshared",
  "hold_applied", "hold_released",
  "version_added",
  "deletion_requested", "deleted", "erased",
  "relationship_created", "relationship_removed",
  "metadata_updated",
] as const;
export type VaultAction = typeof VAULT_ACTIONS[number];

// ─── Access & Class Indicators ─────────────────────────────────────────────

export const DATA_CLASS_LABELS = {
  1: "E2EE",
  2: "Encrypted",
  3: "Standard",
} as const;

export const ACCESS_LEVELS = [
  "owner", "workspace_member", "shared_recipient",
] as const;
export type AccessLevel = typeof ACCESS_LEVELS[number];

export interface AccessIndicator {
  canRead: boolean;
  canWrite: boolean;
  canShare: boolean;
  canDelete: boolean;
  accessLevel: AccessLevel;
  sharedWith: number;
  activeShares: number;
}

export interface ClassIndicator {
  dataClass: 1 | 2 | 3;
  label: string;
  legalHold: boolean;
  retentionState?: string;
  consentStatus?: string;
}

// ─── Document Summary (vault list card model) ──────────────────────────────

export interface DocumentSummary {
  id: string;
  workspaceId: string;
  state: string;
  category: VaultCategory | null;
  classification: string | null;
  confidence: number | null;
  currentVersion: number;
  legalHold: boolean;
  dataClass: 1 | 2 | 3;
  folderId: string | null;
  tags: VaultTag[];
  source: VaultSource | null;
  originalFilename: string | null;
  createdAt: string;
  updatedAt: string;
  accessIndicator: AccessIndicator;
  classIndicator: ClassIndicator;
  duplicateCount: number;
  relationshipCount: number;
  shareCount: number;
  versionCount: number;
}

// ─── Vault View Preferences ────────────────────────────────────────────────

export const VAULT_VIEW_MODES = ["list", "grid", "detail"] as const;
export type VaultViewMode = typeof VAULT_VIEW_MODES[number];

export const VAULT_SORT_FIELDS = [
  "created_at", "updated_at", "name", "category",
  "confidence", "data_class", "state",
] as const;
export type VaultSortField = typeof VAULT_SORT_FIELDS[number];

export const VAULT_SORT_ORDERS = ["asc", "desc"] as const;
export type VaultSortOrder = typeof VAULT_SORT_ORDERS[number];

// ─── Vault Page Sections ───────────────────────────────────────────────────

export const VAULT_PAGE_SECTIONS = [
  "overview", "details", "versions", "shares",
  "relationships", "consent", "retention", "history",
] as const;
export type VaultPageSection = typeof VAULT_PAGE_SECTIONS[number];

// ─── Vault RPC ─────────────────────────────────────────────────────────────

export const VAULT_RPC = {
  // Folders
  createFolder: "create_vault_folder",
  moveFolder: "move_vault_folder",
  renameFolder: "rename_vault_folder",
  deleteFolder: "delete_vault_folder",
  // Tags
  createTag: "create_vault_tag",
  assignTag: "assign_document_tag",
  removeTag: "remove_document_tag",
  deleteTag: "delete_vault_tag",
  // Moves & categorization
  moveToFolder: "move_document_to_folder",
  categorize: "categorize_document",
  // Smart collections
  createCollection: "create_smart_collection",
  updateCollection: "update_smart_collection",
  deleteCollection: "delete_smart_collection",
  // Relationships
  createRelationship: "create_document_relationship",
  removeRelationship: "remove_document_relationship",
  // Metadata
  updateMetadata: "update_document_metadata",
  // View actions (read events)
  recordView: "record_document_view",
  recordDownload: "record_document_download",
} as const;

export const VAULT_RPC_COUNT = Object.keys(VAULT_RPC).length;
