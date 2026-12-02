# Workflow: Document Ingestion → Vault → Evidence

**Source:** Restructured from original architecture and workflow designs (Workflow 1).
**Date:** 2026-07-08

This is the primary value-creation workflow.

---

## Flow Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                  DOCUMENT INGESTION WORKFLOW                              │
│                                                                           │
│  ┌─────────┐    ┌───────────┐    ┌────────────┐    ┌──────────────────┐  │
│  │ Receive │ →  │  OCR /    │ →  │ Classify   │ →  │ Confidence       │  │
│  │ File    │    │  Extract  │    │ (TFLite +  │    │ ≥ threshold?     │  │
│  │ (Share/ │    │  Text     │    │  Regex)    │    │ YES → Vault      │  │
│  │  Upload)│    │           │    │            │    │ NO → Review Queue│  │
│  └─────────┘    └───────────┘    └────────────┘    └──────────────────┘  │
│                                                              ↓             │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │                     VAULT FLOW                                       │  │
│  │  1. Encrypt with ChaCha20 (client-side, HKDF key)                   │  │
│  │  2. Upload to R2 (presigned URL from edge function)                  │  │
│  │  3. Write pii_inventory record (metadata only, no PII)               │  │
│  │  4. Secure-wipe local file                                           │  │
│  │  5. Emit compliance_event: document.vaulted                          │  │
│  │  6. Trigger consent request (if phone available)                     │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                              ↓             │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │                   EVIDENCE CREATION                                  │  │
│  │  Auto-generate evidence item: type='vault_action', status='current'  │  │
│  │  Link to control: DPDP-S4-LAWFUL-PROCESSING                          │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## State Machine

| State | Transitions |
|---|---|
| received | → extracting (auto) |
| extracting | → classifying (success), → failed (error) |
| classifying | → pending_review (low confidence), → vaulting (high confidence) |
| pending_review | → vaulting (approved), → rejected (rejected) |
| vaulting | → vaulted (success), → vault_failed (error) |
| vaulted | → consent_pending (if phone available), → awaiting_consent (if no phone) |

---

## Events Emitted

1. `document.detected` → on classification
2. `document.vaulted` → on successful vault
3. `consent.requested` → on consent trigger

---

## Why This Workflow Exists

The single most common source of DPDP violation is documents that live in the wrong place — phones, shared drives, emails — without consent or audit trails. This workflow is the product's primary value creation path.

**Design constraint:** Completable in under 60 seconds from receiving the document to vaulting it.
