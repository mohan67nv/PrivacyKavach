# ADR-0019: Three-Class E2EE Boundary and Key Hierarchy

**Status:** Accepted — implemented in Sprint S0.5
**Decided:** 2026-07-11
**Engine:** D7 boundary · consumed by A6 Document Lifecycle, B4 Search, B6 AI Gateway, B9 Sync
**Authoritative decision:** `FOUNDER_DECISIONS.md` **D7** (approved 2026-07-11) · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §A6, §B9
**Audience:** this document is the **externally reviewable crypto spec** required by the Phase-0 / M0 exit gate. It is written to be handed to an external cryptography reviewer before GA.

---

## 1. Context

Surety promises both **end-to-end encryption** of vault content and **cloud intelligence** (semantic search, AI summaries, server OCR fallback). Those two promises are mutually exclusive if applied to the same bytes: a server cannot index or summarise what it structurally cannot read. D7 resolves this with a **tiered, policy-driven** boundary rather than an all-or-nothing choice, and this ADR specifies it precisely enough to implement, test, and audit.

Two hard constraints shape everything below:

- **Right-to-erasure vs immutable audit.** DPDP/GDPR require a data principal's personal data be destroyed; the audit ledger must remain immutable and verifiable. Both cannot hold if audit rows contain recoverable PII. Resolved by **crypto-shredding** (§6).
- **B2B reality.** An organisation legally owns its documents; its DPO/admin must be able to recover them. Absolute E2EE with no escrow fights our own workspace model. Resolved by **per-workspace recovery mode** (§5).

## 2. Data classes (the boundary)

| Class | What | Server can read? | Where processed |
|---|---|---|---|
| **Class 1 — E2EE** | Vault document **content**: originals, previews, OCR text, thumbnails | **No.** Server holds ciphertext only; it never holds the key in plaintext. | Client only (mobile on-device; web via WebCrypto) |
| **Class 2 — server-readable by design** | Derived **metadata**: classification, risk, confidence, hashes, entity *references*, graph edges, scores, audit records, pseudonymous subject refs | Yes — protected by RLS + at-rest encryption, never by E2EE | Server |
| **Class 3 — opt-in server content processing** | Class-1 content **temporarily** disclosed to the server for a named purpose (cloud OCR fallback, content summarisation, semantic content indexing) | Only when the workspace **explicitly opts in** (org-admin decision, logged, revocable) | Server, evented, process-then-delete |

**Class-2 is not "safe", it is "less raw".** Derived metadata can itself be sensitive (e.g. *"this subject has a document classified `medical/oncology`"*). Therefore special-category classification labels are treated as **sensitive metadata**: RLS-scoped, minimised, and never emitted to the analytics lane (D15). This nuance is binding on B4/B6.

**Class 3 is a consent feature, not a silent behaviour.** Enabling it is a workspace policy change; every Class-3 processing act emits `processing.performed` (audit lane) under a declared purpose (INV-4 / A5).

## 3. Cryptographic primitives (no home-rolled crypto)

Reusing the stack already shipped in the mobile app (D7 risk note):

| Purpose | Primitive |
|---|---|
| Symmetric AEAD (content, and all key-wrapping) | **ChaCha20-Poly1305** (256-bit key, 96-bit nonce, never reused) |
| Key derivation | **HKDF-SHA-256** |
| Asymmetric key agreement (wrapping to a device) | **X25519** ECDH → HKDF-SHA-256 → ChaCha20-Poly1305 wrap |
| Recovery-phrase stretching | **Argon2id** (client-side; memory-hard) |
| Content/identity hashing, audit chain | **SHA-256** |
| Randomness | Platform CSPRNG only (`crypto.getRandomValues` / `SecureRandom`) |

All key generation, wrapping, and unwrapping happen **on the client**. The server performs **no cryptographic operation on key material** — it is a custodian of ciphertext.

## 4. Key hierarchy

```
Device Key (X25519 keypair)                 private key NEVER leaves the device
  │                                          (hardware-backed: Keystore / Secure Enclave)
  │  wraps ▼
Workspace Key (ChaCha20-Poly1305, 256-bit)   one active version per workspace; rotatable
  │        stored ONLY as ciphertext, wrapped once per authorised device
  │  wraps ▼
Subject Key (per data principal)             the CRYPTO-SHRED UNIT
  │  wraps ▼
Document Key (per document)                  encrypts the Class-1 content blob in R2
```

**Server-side storage, by table (all ciphertext or public material only):**

| Table | Holds | Plaintext key? |
|---|---|---|
| `platform.device_keys` | device **public** key, label, status | never (public key only) |
| `platform.workspace_keys` | key **metadata**: version, status, algorithm, recovery mode | **never** — the key itself is not stored |
| `platform.wrapped_workspace_keys` | the workspace key **wrapped to a device public key** | never (ciphertext) |
| `platform.escrow_shares` | the workspace key **wrapped to an escrow/recovery target** | never (ciphertext) |
| `platform.subject_keys` | subject key **wrapped under the workspace key** | never (ciphertext) |
| `platform.document_keys` | document key **wrapped under the workspace/subject key** + its `data_class` | never (ciphertext) |

**Invariant SK-1 (the load-bearing one):** *no column in any schema ever contains an unwrapped symmetric key.* A server breach yields ciphertext and public keys only. This is enforced structurally (the ceremonies accept only wrapped material) and asserted by test.

**Invariant SK-2:** the workspace key is wrapped **once per authorised device**. Granting a member access = wrapping the existing workspace key to their device's public key (done by a member who can already unwrap it). The server never mints access.

**Invariant SK-3:** revoking a device deletes its wrapped copies. Because a revoked device may have cached plaintext, revocation **must** be followed by a workspace-key **rotation** to be cryptographically meaningful (§7). The ceremony records this obligation.

## 5. Recovery modes (per workspace)

Chosen at workspace-key creation; recorded on the key and in the workspace privacy policy.

- **`strict`** — no escrow. The only recovery path is a client-held **recovery phrase** (Argon2id-stretched, wraps the workspace key). **If every device and the phrase are lost, the data is unrecoverable — by design.** Escrow shares are *forbidden* by constraint in this mode.
- **`recoverable`** — an **escrow share** exists: the workspace key wrapped to an organisation escrow key. This is the default for **organisation** workspaces (the org legally owns its documents) and is what lets a DPO/admin recover. Escrow shares are the **crown jewels**: they live in their own table with the tightest access control (service-role/administrative path only, never a normal member read), and every deposit/use is audit-lane evented.

Personal workspaces choose at creation. Organisation workspaces default to `recoverable`.

## 6. Erasure by crypto-shredding (resolves erasure ⟷ immutable audit)

Right-to-erasure is executed by **destroying key material, not by mutating history**:

1. Personal data in audit/events is referenced by a **pseudonymous subject ref**, never raw PII.
2. Any retained PII, and all Class-1 content, is encrypted under a **subject key** / **document key**.
3. **Erasure = destroy the wrapped subject key and its dependent document keys.** The ciphertext in R2 remains but is now **cryptographically unrecoverable** — no party, including us, can decrypt it.
4. The **audit chain, hashes, and event log remain intact and verifiable.** An auditor can still prove *that* an erasure occurred, when, and by whom.

**Residual disclosure (stated honestly):** the audit retains that an event occurred and its shape (type, timestamps, pseudonymous refs) — not recoverable content or identity. Class-2 derived metadata rows referencing the subject are separately deleted/anonymised by the Document Lifecycle erasure path (A6); crypto-shredding covers the content and any encrypted PII.

**Shred is irreversible.** There is no "undo". The ceremony requires the caller to hold the erasure capability and emits `key.subject_shredded` on the audit lane.

## 7. Rotation

- A rotation mints a **new workspace key version** (client-generated), wrapped to every currently-authorised device, plus a new escrow share if `recoverable`. The previous version is marked `rotated` (retained so existing subject/document keys wrapped under it can still be unwrapped and re-wrapped lazily) or `destroyed` (forward-secrecy hard cut, at the cost of re-wrapping everything eagerly).
- Rotation is **mandatory after device revocation** (SK-3) and after any suspected compromise.
- Rotation never requires the server to see a key: it receives only the new wrapped copies.

## 8. Consequences

**Positive.** Server breach exposes ciphertext + public keys only. Erasure is *provable* (the key is gone) without breaking immutable audit. Enterprises retain lawful recovery. Cloud AI/search remain possible on Class-2 always and on Class-1 only with explicit, revocable, evented consent (Class 3) — an honest architecture we can defend publicly.

**Negative / accepted costs.**
- **Web Class-1 access is expensive** — the dashboard must do WebCrypto client-side decryption, or the workspace must opt into Class 3. Accepted and sequenced after mobile (D7).
- **`strict` mode can lose data permanently.** This is the promise, and the UX must say so unmistakably at creation.
- **Escrow is a high-value target.** Its access control, and eventual KMS/HSM custody of the escrow key, is the single most security-sensitive surface in the platform.
- Cross-workspace sharing requires an explicit **re-encryption grant** (wrap to the recipient workspace's key); cryptographic *revocation* of already-shared content is impossible — revocation is an access-control action, not a cryptographic one. This must never be misrepresented in the UI.

## 9. Verification (S0.5)

`supabase/tests/platform_s0_5_key_ceremonies.sql` asserts:
- **SK-1** no plaintext key material is stored or returned by any ceremony;
- workspace-key create / device grant / revoke / rotate ceremonies behave per SK-2 / SK-3;
- `strict` mode **rejects** escrow shares; `recoverable` mode requires one;
- **crypto-shred** destroys the subject key *and* cascades to its document keys, leaving content unrecoverable;
- **the audit trail survives erasure** (the `key.subject_shredded` event and prior events remain in the immutable log) — the A4 property this whole design exists to deliver;
- RLS: a non-member cannot read another workspace's wrapped keys; escrow shares are not member-readable.

## 10. Open items for the external reviewer

1. Escrow-key custody: application-managed today; **KMS/HSM custody required before GA**.
2. Nonce management for content encryption (per-blob random 96-bit; re-encryption on rotation must not reuse a nonce under the same key).
3. Recovery-phrase entropy and Argon2id parameters (to be fixed with the client implementation in the Vault sprint).
4. Forward secrecy policy: whether `rotated` keys are retained (lazy re-wrap) or `destroyed` (eager re-wrap). Currently retained; revisit with real vault volumes.
