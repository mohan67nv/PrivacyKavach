# `@platform/crypto` — E2EE boundary & key hierarchy (D7)

Decision: `FOUNDER_DECISIONS.md` **D7** · Spec: `docs/adr/ADR-0019-three-class-e2ee-boundary-and-key-hierarchy.md` · Implemented: Sprint **S0.5** (`supabase/migrations/20260822000000_platform_s0_5_key_ceremonies.sql`).

## The invariant that matters (SK-1)

> **The server never receives, stores, or returns an unwrapped symmetric key.**
> It is a *custodian of ciphertext*. All key generation, wrapping and unwrapping happens on the **client**.
> A breach of the database yields ciphertext and public keys only.

## Three data classes (`classes.ts`)

| Class | Content | Server can read? |
|---|---|---|
| **1 — E2EE** | Vault content: originals, previews, OCR text | **No** (ciphertext only) |
| **2 — server-readable** | Derived metadata: classification, risk, hashes, entity refs, graph edges, scores, audit | Yes (RLS-scoped) |
| **3 — opt-in processing** | Class-1 content the workspace *explicitly* opted into server processing for | Only with the opt-in |

Class 2 is **"less raw", not "safe"** — `medical/oncology` is a *label*, and it is sensitive. Special-category labels are minimised and never emitted to the analytics lane (`isSensitiveMetadata`, `mayEmitToAnalytics`).

## Key hierarchy (`keys.ts`)

```
Device key (X25519; private key never leaves hardware-backed storage)
  wraps -> Workspace key (ChaCha20-Poly1305; rotatable; one active version)
    wraps -> Subject key   (per data principal — THE CRYPTO-SHRED UNIT)
      wraps -> Document key (encrypts the Class-1 blob in R2)
```

Primitives (`CRYPTO_SUITE`): ChaCha20-Poly1305 · HKDF-SHA-256 · X25519 · Argon2id · SHA-256. **No home-rolled crypto.**

## Ceremonies

`enroll_device_key` · `create_workspace_key` · `grant_workspace_key_access` · `revoke_device_key` · `rotate_workspace_key` · `register_subject_key` · `register_document_key` · **`shred_subject_key`** · `set_workspace_privacy_policy`

Enforced invariants (all asserted by `supabase/tests/platform_s0_5_key_ceremonies.sql`, 18 checks):
- **SK-2** — only a member who can *already unwrap* the key may grant it to another device. The server never mints access.
- **SK-3** — revoking a device destroys its wrapped copies and **demands rotation** (a revoked device may have cached plaintext).
- **D7** — `strict` mode forbids escrow; `recoverable` requires it. Class-3 content is refused without the workspace opt-in.
- **A4** — **crypto-shred**: erasure destroys the subject key and cascades to its document keys, so content is unrecoverable *by anyone, including us* — while the **immutable audit chain survives**, so an auditor can still prove *that* the erasure happened.

## Recovery (choose at workspace-key creation)

- **`strict`** — no escrow. Recovery phrase only. Losing every device *and* the phrase is **permanent, by design**. The UX must say so unmistakably.
- **`recoverable`** — an escrow share exists (the org can recover). Default for organisation workspaces; escrow shares are the **crown jewels** and are *not member-readable* (hard denial, administrative path only).

## Open items for the external crypto review

Listed in ADR-0019 §10 — escrow-key KMS/HSM custody (required before GA), nonce management on re-encryption, Argon2id parameters, and the forward-secrecy policy for rotated keys.
