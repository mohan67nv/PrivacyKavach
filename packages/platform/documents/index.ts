// =============================================================================
// Platform · A6 Document Lifecycle (ADR-0017)
//
// The SPINE ENTITY. Content is Class-1 E2EE (the server holds ciphertext + a
// wrapped key only); the document row is Class-2 metadata. Versions are
// IMMUTABLE-after-commit. Sharing is purpose-gated (INV-4). Legal hold overrides
// retention and deletion. ERASURE = CRYPTO-SHRED: destroying the key makes the
// content unrecoverable while the immutable AUDIT CHAIN SURVIVES.
// =============================================================================

/** The frozen document state machine (§A6). */
export type DocumentState =
  | "draft"
  | "classified"
  | "pending_approval"
  | "discarded"
  | "vaulted"
  | "retention_warned"
  | "retention_grace"
  | "deletion_requested"
  | "deletion_validated"
  | "deleting"
  | "deleted"
  | "certified"
  | "erased";

/** Legal hold is ORTHOGONAL to state: it overrides retention/deletion from any state. */
export interface Document {
  id: string;
  workspaceId: string;
  /** Pseudonymous data-principal reference; ties the doc to its S0.5 subject key. */
  subjectRef: string;
  state: DocumentState;
  legalHold: boolean;
  dataClass: 1 | 2 | 3;
  currentVersion: number;
  classification?: string;
  confidence?: number;
}

/** Immutable-after-commit. A change is a NEW version, never an in-place edit. */
export interface DocumentVersion {
  documentId: string;
  version: number;
  /** SHA-256 of the CIPHERTEXT. The server never sees plaintext. */
  contentHash: string;
  /** R2 object key. */
  storagePath: string;
}

/** Both deletion and erasure seal a tamper-evident certificate: the compliance deliverable. */
export interface DeletionCertificate {
  id: string;
  deletionRequestId: string;
  /** SHA-256 over the payload. */
  certificateHash: string;
  method: "crypto_shred";
}

export interface EraseSubjectResult {
  deletionRequestId: string;
  documentsErased: number;
  documentKeysShredded: number;
  certificateId: string;
  certificateHash: string;
  /** Erasure destroys key material. There is no undo. */
  irreversible: true;
}

export const DOCUMENT_RPC = {
  vault: "vault_document",
  addVersion: "add_document_version",
  /** Purpose-gated (INV-4): raises unless a lawful basis exists for the share purpose. */
  share: "share_document",
  revokeShare: "revoke_document_share",
  setLegalHold: "set_legal_hold",
  requestDeletion: "request_document_deletion",
  completeDeletion: "complete_document_deletion",
  /** Right to erasure: crypto-shreds the subject key + cascades. Audit survives. */
  eraseSubject: "erase_subject",
} as const;

/**
 * Revocation is an ACCESS-CONTROL action, not a cryptographic one: content already
 * disclosed to a recipient cannot be cryptographically recalled (ADR-0019 §8).
 * The UI must never claim otherwise.
 */
export const SHARE_REVOCATION_IS_NOT_CRYPTOGRAPHIC = true;
