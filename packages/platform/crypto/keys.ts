// =============================================================================
// Platform · E2EE — key hierarchy + ceremony contracts
// Decision: FOUNDER_DECISIONS D7 · Spec: ADR-0019 · Implemented: S0.5 migration
//
// THE LOAD-BEARING INVARIANT (SK-1):
//   The server NEVER receives, stores, or returns an unwrapped symmetric key.
//   Every field below carrying key material is CIPHERTEXT (or a public key).
//   All generation, wrapping and unwrapping happens on the CLIENT.
//
//   Device key (X25519, private never leaves the device)
//     wraps -> Workspace key (ChaCha20-Poly1305, rotatable, one active version)
//       wraps -> Subject key   (per data principal — THE CRYPTO-SHRED UNIT)
//         wraps -> Document key (encrypts the Class-1 blob in R2)
// =============================================================================

import type { DataClassValue } from "./classes.ts";

/** The approved primitives. No home-rolled crypto (D7 risk note). */
export const CRYPTO_SUITE = {
  aead: "chacha20-poly1305",
  kdf: "hkdf-sha256",
  keyAgreement: "x25519",
  passphraseKdf: "argon2id",
  hash: "sha256",
  /** The composed wrap algorithm identifier stored alongside every wrapped key. */
  wrapAlgorithm: "x25519-hkdf-sha256-chacha20poly1305",
} as const;

/** How a workspace can be recovered if devices are lost (D7). */
export type RecoveryMode =
  /** No escrow. Recovery phrase only. Losing every device AND the phrase is permanent — by design. */
  | "strict"
  /** An escrow share exists (org can recover). Default for organisation workspaces. */
  | "recoverable";

export type KeyStatus = "active" | "rotated" | "destroyed";
export type MaterialStatus = "active" | "shredded";

/** A device's PUBLIC key. The private half never leaves hardware-backed storage. */
export interface DeviceKey {
  id: string;
  label: string;
  /** X25519 public key (base64). Public by nature — safe at rest. */
  publicKey: string;
  algorithm: string;
  status: "active" | "revoked";
}

/** Workspace key METADATA. The key itself is never stored server-side. */
export interface WorkspaceKey {
  id: string;
  workspaceId: string;
  version: number;
  recoveryMode: RecoveryMode;
  status: KeyStatus;
}

/** The workspace key, encrypted TO one device's public key. Ciphertext only. */
export interface WrappedWorkspaceKey {
  workspaceKeyId: string;
  deviceKeyId: string;
  /** CIPHERTEXT. Useless without the device private key. */
  wrappedKey: string;
  wrapAlgorithm: string;
}

// -----------------------------------------------------------------------------
// Ceremony contracts (each maps 1:1 to a SECURITY DEFINER RPC in the S0.5
// migration). Every `wrapped*` field MUST already be ciphertext when it reaches
// these calls — wrapping happens client-side, before the request is made.
// -----------------------------------------------------------------------------

export interface EnrollDeviceInput {
  label: string;
  /** X25519 PUBLIC key only. */
  publicKey: string;
  algorithm?: string;
}

export interface CreateWorkspaceKeyInput {
  workspaceId: string;
  deviceKeyId: string;
  /** The client-generated workspace key, wrapped to the caller's device. CIPHERTEXT. */
  wrappedKey: string;
  recoveryMode: RecoveryMode;
  /** Required iff recoveryMode === "recoverable"; forbidden when "strict". CIPHERTEXT. */
  escrowWrappedKey?: string;
}

/** SK-2: only a member who can already unwrap the key may grant it to another device. */
export interface GrantWorkspaceKeyAccessInput {
  workspaceKeyId: string;
  /** The recipient device; must belong to an active member of the same workspace. */
  deviceKeyId: string;
  /** The workspace key re-wrapped to the recipient's public key. CIPHERTEXT. */
  wrappedKey: string;
}

/** SK-3: revocation destroys wrapped copies but is not cryptographically complete until rotation. */
export interface RevokeDeviceResult {
  deviceKeyId: string;
  wrappedKeysDestroyed: number;
  /** True when the revoked device held key material: the workspace key MUST now be rotated. */
  rotationRequired: boolean;
  rotationRequiredForWorkspaces: string[];
}

export interface RotateWorkspaceKeyInput {
  workspaceId: string;
  deviceKeyId: string;
  /** The NEW key version, wrapped to the caller's device. CIPHERTEXT. */
  wrappedKey: string;
  /** Required when the workspace is "recoverable". CIPHERTEXT. */
  escrowWrappedKey?: string;
}

export interface RegisterSubjectKeyInput {
  workspaceId: string;
  /** PSEUDONYMOUS subject reference. Never raw PII (this ends up in the audit log). */
  subjectRef: string;
  /** The subject key wrapped under the workspace key. CIPHERTEXT. */
  wrappedKey: string;
}

export interface RegisterDocumentKeyInput {
  workspaceId: string;
  documentId: string;
  /** The document key wrapped under the workspace/subject key. CIPHERTEXT. */
  wrappedKey: string;
  /** Links the document to a data principal so erasure cascades to it. */
  subjectKeyId?: string;
  /** D7 class of the protected content. Class 3 requires the workspace opt-in. */
  dataClass?: DataClassValue;
}

/**
 * CRYPTO-SHRED (right-to-erasure). Destroys the subject key and cascades to
 * every document key beneath it. The R2 ciphertext survives but is now
 * cryptographically unrecoverable BY ANY PARTY, INCLUDING US — while the
 * immutable audit chain remains intact and verifiable (ADR-0019 §6).
 *
 * IRREVERSIBLE. A shredded subject can never be re-keyed.
 */
export interface ShredSubjectResult {
  subjectKeyId: string;
  documentKeysShredded: number;
  irreversible: true;
}

/** The Class-3 opt-in: server-side processing of Class-1 content. Logged, revocable. */
export interface WorkspacePrivacyPolicy {
  workspaceId: string;
  serverProcessingEnabled: boolean;
  recoveryMode: RecoveryMode;
}

/** The RPC names exposed by the S0.5 migration (the ceremony surface). */
export const KEY_CEREMONY_RPC = {
  enrollDevice: "enroll_device_key",
  createWorkspaceKey: "create_workspace_key",
  grantAccess: "grant_workspace_key_access",
  revokeDevice: "revoke_device_key",
  rotateWorkspaceKey: "rotate_workspace_key",
  registerSubjectKey: "register_subject_key",
  registerDocumentKey: "register_document_key",
  shredSubject: "shred_subject_key",
  setPrivacyPolicy: "set_workspace_privacy_policy",
} as const;
