# ADR-0032: Scanner + On-Device Pipeline

**Status:** Accepted  
**Sprint:** S2.1  
**Date:** 2026-07-13

## Context

The frozen plan (§11.2 S2.1) requires camera/gallery/file/PDF adapters to perform preprocessing, deskew, language detection, OCR, classify, PII detection, metadata/person matching, and dedup entirely on-device under device-tier budgets (D8). Confidence must be calibrated; decisions are Protect/Delete/Ignore/Move/Encrypt/Archive — but the pipeline recommends, a human decides (D8).

## Decision

1. **Scanner Sources (4):** camera, gallery, file, PDF. All device-local; cloud connectors are handled by §A3's connector adapters separately.

2. **Pipeline Stages (11):** capture → preprocess → deskew → language detect → OCR → classify → PII detect → metadata extract → person match → dedup → recommend. All run on-device under tier budgets.

3. **Preprocessing (6 ops):** auto_crop, perspective_correct, contrast_enhance, noise_reduce, binarize, rotate_correct. Applied automatically (configurable via `scanner_auto_deskew` preference).

4. **Document Types (16):** Mirrors the existing `PIIType` enum plus `unknown`. Covers Aadhaar, PAN, passport, voter ID, driving license, bank statement, medical report, insurance card, student ID, biodata, address/income proof, phone/email, bulk PII list.

5. **PII Fields (15):** name, DOB, address, phone, email, Aadhaar/PAN/passport/voter/license numbers, account/IFSC/UPI/GSTIN, photo. Detected fields are stored per scan item.

6. **Confidence Calibration:** Per-workspace thresholds (high ≥ 0.90, medium ≥ 0.70, low ≥ 0.50, reject < 0.30). Adjustable by admin. Drives recommendation: high → protect, medium → review, low/uncertain → ignore. Pipeline recommends; user decides.

7. **Device Tier Budgets (3 tiers):** low (5s/128MB/3 batch/tiny model), mid (3s/256MB/10 batch/small model), high (1.5s/512MB/25 batch/full model). Scanner adapts pipeline to device capability. Budget exceedance is an analytics event, not a failure.

8. **Scanner Decisions (6):** protect, delete, ignore, move, encrypt, archive. Richer than the ingestion pipeline's 3-way recommendation because the user has more context.

9. **Languages (10):** en, hi, mr, ta, te, kn, bn, gu, ml, pa. India-first; OCR language detection routes to the appropriate model.

10. **DB Impact:** `scanner_sessions` (links to ingestion_sessions, RLS own), `scanner_items` (per-document results with pii_fields/confidence/preprocess_ops, RLS own), `confidence_calibration` (per-workspace, RLS workspace-scoped), `scan_statistics` (per-workspace aggregates, RLS workspace-scoped), `device_tier_budgets` (3 rows), 3 preference keys, 8 events on domain/audit/analytics lanes.

## Consequences

- Scanner is a feature surface atop §A3; it never bypasses the ingestion pipeline — approved scanner items hand off to vault via the existing approval gate.
- Adding a new document type requires a classifier update and an enum extension, not plumbing changes.
- Device tier budgets are data, not code; adjusting them requires only a DB update.
- Confidence calibration is per-workspace, allowing organizations to set their own risk tolerance.
