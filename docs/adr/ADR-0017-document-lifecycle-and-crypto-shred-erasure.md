# ADR-0017: Document Lifecycle and Crypto-Shred Erasure

**Status:** Accepted — implemented in Sprint S0.6
**Decided:** 2026-07-12
**Engine:** A6 Document Lifecycle (Foundation, P0) · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §A6
**Depends on:** ADR-0019 (E2EE key hierarchy, S0.5) · ADR-0016 (purpose gate, S0.6) · ADR-0013 (event backbone, S0.1)

## Context

The Document is the **spine entity** of a document-privacy OS: its state machine constrains Ingestion, Consent, Policy, Vault, Sharing, Retention and Erasure. It also carries the platform's hardest contradiction:

> **Right-to-erasure** (DPDP/GDPR) requires a data principal's personal data be *destroyed*.
> **Immutable audit** requires the record of what happened *never change*.
> If audit rows contain recoverable PII, both cannot be true.

## Decision

**1. One canonical state machine** (frozen §A6), enforced in the database, not in application code:

```
draft → classified → pending_approval
pending_approval → vaulted | discarded
vaulted → shared/unshared · version_added → vaulted
vaulted → retention_warned → retention_grace → deletion_requested
deletion_requested → deletion_validated → deleting → deleted → certified
deleted → erased                    (crypto-shred; audit retained)
any     → legal_hold                (OVERRIDES retention/deletion) → release
```

**2. Content is Class-1 E2EE; the server stores only metadata.** `platform.documents` holds Class-2 derived metadata (classification, confidence, risk, state). The bytes live encrypted in R2; the server holds the *wrapped* document key (S0.5) and the hash **of the ciphertext**. Vaulting **requires an active subject key** — content that cannot be protected (and later shredded) is not allowed in.

**3. Versions are immutable-after-commit** (frozen §0.4), enforced by trigger: a change is a **new version**, never an in-place edit. Attempting to `UPDATE`/`DELETE` a committed version raises.

**4. Sharing is purpose-gated (INV-4).** `share_document` calls `enforce_purpose` before it does anything, and stores the returned evidence id on the share. A share is therefore *provably* justified. **Revocation is an access-control action, not a cryptographic one** — content already disclosed cannot be cryptographically recalled (ADR-0019 §8), and the UI must never claim otherwise.

**5. Legal hold overrides everything.** A held document cannot be deleted, and a subject with any held document cannot be erased. The law wins over the request; the refusal is audited.

**6. ERASURE = CRYPTO-SHRED.** This is the resolution of the contradiction above:
   - personal data in audit/events is referenced by a **pseudonymous `subject_ref`**, never raw PII;
   - content is encrypted under a **document key**, itself wrapped under a **subject key**;
   - **erasure destroys the subject key**, which cascades to every document key beneath it (S0.5).

   The R2 ciphertext survives but is **cryptographically unrecoverable by any party, including us**, while the **audit chain, hashes and event log remain intact and verifiable**. An auditor can still prove *that* an erasure happened, when, and by whom — with no recoverable content.

   A **sealed certificate** (SHA-256 over the payload) is issued for both document deletion and subject erasure: the compliance deliverable. Erasure is **irreversible** — a shredded subject can never be re-keyed.

## Consequences

**Positive.** Erasure is *provable* (the key is gone) without breaking immutable audit — the single hardest requirement in the product, now structurally satisfied. Deletion produces evidence automatically. Immutable versioning makes tampering detectable. Every state change emits an event, so the KG/search/score/inbox projections stay consistent by construction (ADR-0013).

**Negative / accepted.**
- **Residual disclosure:** the audit retains *that* an event occurred and its shape (type, timestamps, pseudonymous refs) — not identity or content. Stated honestly rather than hidden.
- **Erasure is irreversible.** No undo. The UX must be unmistakable.
- Orphaned ciphertext remains in R2 after a shred (harmless, unreadable). A garbage-collection sweep is an operational task, not a correctness one.
- Class-2 metadata rows referencing an erased subject are anonymised/removed on the A6 erasure path; crypto-shredding covers content and encrypted PII.

## Verification

`supabase/tests/platform_s0_6_document_consent.sql` (19 checks) asserts: vaulting is refused without a lawful basis (INV-4) **and** without an S0.5 subject key; the wrapped document key binds to the subject key; versions are immutable; sharing is purpose-gated and evidence-linked; **legal hold blocks deletion and erasure**; deletion crypto-shreds the key and seals a certificate; **end-to-end right-to-erasure** shreds the subject key + cascades to all document keys + marks documents erased + seals a certificate; and — the keystone — **the immutable audit chain survives the erasure**.
