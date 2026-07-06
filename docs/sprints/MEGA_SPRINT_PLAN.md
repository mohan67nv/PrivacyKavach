# 🚀 Privacy Kavach — Mega Sprint Plan

**Version:** 1.0  
**Created:** July 5, 2026  
**Based on:** [Audit Report](../../docs/privacy_kavach_audit_report.md) | [Strategic Assessment](../../docs/strategic_assessment.md)  
**Product Vision:** India's DPDP Compliance Operating System for MSMEs  
**Framework:** Discover → Protect → Prove  
**Timeline:** 20 Weeks (10 Sprints × 2 Weeks)

---

## Overview

```
Sprint 1-2  │ 🔴 SECURITY FOUNDATION          │ Weeks 1-4    │ "Make it safe"
Sprint 3-4  │ 🟠 CORE PIPELINE REBUILD         │ Weeks 5-8    │ "Make it work"
Sprint 5-6  │ 🟡 DISCOVER & PROTECT FEATURES   │ Weeks 9-12   │ "Make it useful"
Sprint 7-8  │ 🟢 PROVE & ENGAGEMENT FEATURES   │ Weeks 13-16  │ "Make it valuable"
Sprint 9    │ 🔵 ALPHA & BETA TESTING          │ Weeks 17-18  │ "Make it reliable"
Sprint 10   │ 🟣 PUBLIC RELEASE PREP           │ Weeks 19-20  │ "Make it live"
Sprint 11   │ 💠 ENTERPRISE SCALABILITY        │ Weeks 21-22  │ "Make it scale"
Sprint 12   │ 💠 ZERO-TOUCH CRYPTOGRAPHY       │ Weeks 23-24  │ "Make it mathematically secure"
Sprint 13   │ 💠 AUTONOMOUS AGENTS             │ Weeks 25-26  │ "Make it future-proof"
```

---

## Sprint Index

| Sprint | Name | Focus | Status |
|--------|------|-------|--------|
| [Sprint 1](#sprint-1) | 🔴 Code Red: Credential Purge & Crypto | Security critical fixes | `COMPLETED` |
| [Sprint 2](#sprint-2) | 🔴 Secure Upload Pipeline & Auth | R2 auth, consent hash chain, permissions | `COMPLETED` |
| [Sprint 3](#sprint-3) | 🟠 Core Pipeline: Encryption & AI | Real ChaCha20, TFLite integration | `COMPLETED` |
| [Sprint 4](#sprint-4) | 🟠 Offline-First & Consent Flow Redesign | WorkManager queue, consent-before-processing | `COMPLETED` |
| [Sprint 5](#sprint-5) | 🟡 DISCOVER Pillar: Share Sheet & Quick Scan | Android Share Sheet, Quick Scan Camera | `COMPLETED` |
| [Sprint 6](#sprint-6) | 🟡 PROTECT Pillar: Smart Vault & Secure Wipe | Vault UX, secure deletion, retention timers | `COMPLETED` |
| [Sprint 7](#sprint-7) | 🟢 PROVE Pillar: Compliance Score & ROPA | Score engine, ROPA generator, auditor view | `NOT STARTED` |
| [Sprint 8](#sprint-8) | 🟢 Surety Secure Share & Daily Engagement | Secure links, widget, notification nudges | `NOT STARTED` |
| [Sprint 9](#sprint-9) | 🔵 Dashboard Hardening & Testing | Auth fixes, CA workflow, 60% test coverage | `COMPLETED` |
| [Sprint 10](#sprint-10) | 🟣 Alpha/Beta & Launch Prep | Play Store, payments, DLT templates, launch | `COMPLETED` |
| [Sprint 10.5](#sprint-105) | 🟣 Tech Debt Purge | TFLite, Grievance UI, Data Rights Portal | `COMPLETED` |
| [Sprint 10.8](#sprint-108) | 🟣 Verification & Execution | Surety Sign, OCR, Auto-Redaction, DigiLocker | `COMPLETED` |
| [Sprint 11](#sprint-11) | 💠 Enterprise Scalability | 10k users, async hash chain, smart scan | `COMPLETED` |
| [Sprint 12](#sprint-12) | 💠 Zero-Touch Cryptography | Time-lock encryption, ambient edge AI | `COMPLETED` |
| [Sprint 13](#sprint-13) | 💠 Autonomous Agents | AI deletion, Zero-Knowledge Proofs, DigiLocker | `COMPLETED` |
| [Sprint 14](#sprint-14) | 🌐 Zero-Install Web Portal | Remote WASM AI, WebCrypto, HTML5 Glass Pad | `NOT STARTED` |

---

## Sprint 1: 🔴 Code Red — Credential Purge & Crypto Foundation

**Duration:** Weeks 1-2 (July 7 – July 20, 2026)  
**Theme:** _"Nothing else matters until secrets are safe and encryption is real."_  
**Status:** `NOT STARTED`

> [!CAUTION]
> No code should be deployed, demoed, or shared until Sprint 1 is complete.

### Tickets

#### S1-01: Rotate ALL Production Credentials 🔴 P0
**Source:** Audit CRITICAL-1  
**Files:**
- `.env.securepasswords`
- `CREDENTIALS.md`
- `kavach_app/lib/core/constants/app_constants.dart`

**Tasks:**
- [ ] Rotate Supabase database password in Supabase Dashboard
- [ ] Regenerate Supabase Anon Key and Service Role Key
- [ ] Rotate Cloudflare R2 Access Key, Secret Key, and API Token
- [ ] Regenerate Vercel deployment token
- [ ] Rotate 2Factor.in SMS API key
- [ ] Rotate Firebase credentials
- [ ] Update all services (Edge Functions, dashboard env) with new keys
- [ ] Verify all services work with new credentials

**Acceptance:** All old credentials are invalidated. All services operational with new ones.

---

#### S1-02: Purge Secrets from Git History 🔴 P0
**Source:** Audit CRITICAL-1

**Tasks:**
- [ ] Install BFG Repo Cleaner
- [ ] Create backup of full repo
- [ ] Remove `.env.securepasswords` from entire Git history
- [ ] Remove `CREDENTIALS.md` from entire Git history
- [ ] Remove any hardcoded keys from `app_constants.dart` in history
- [ ] Force-push cleaned history
- [ ] Notify all contributors to re-clone
- [ ] Update `.gitignore` to block:
  ```
  .env.securepasswords
  CREDENTIALS.md
  .env.local
  .env.production
  *.key
  *.pem
  ```

**Acceptance:** `git log --all -p | grep -i "supabase\|r2_access\|service_role"` returns zero results.

---

#### S1-03: Implement Proper Credential Management 🔴 P0
**Source:** Audit CRITICAL-1, Design Flaw 2

**Files to modify:**
- `kavach_app/lib/core/constants/app_constants.dart`
- `.env.example` (update as reference)

**Tasks:**
- [ ] Remove ALL `defaultValue` parameters from `String.fromEnvironment()` in `app_constants.dart`
- [ ] Make app fail-fast if required env vars are missing (dev-mode check)
- [ ] Create `kavach_app/lib/core/config/env_config.dart` with:
  ```dart
  class EnvConfig {
    static String get supabaseUrl => _require('SUPABASE_URL');
    static String get supabaseAnonKey => _require('SUPABASE_ANON_KEY');
    static String _require(String key) {
      const value = String.fromEnvironment(key);
      if (value.isEmpty) throw StateError('Missing env: $key');
      return value;
    }
  }
  ```
- [ ] Create `scripts/build_dev.sh` and `scripts/build_prod.sh` with correct `--dart-define` flags
- [ ] Update `.env.example` with placeholder format (no real values)
- [ ] Document build process in `docs/BUILD.md`

**Acceptance:** App crashes with clear error if built without `--dart-define`. No real credentials in any tracked file.

---

#### S1-04: Replace XOR Encryption with ChaCha20-Poly1305 🔴 P0
**Source:** Audit CRITICAL-2, CRITICAL-5

**Files to modify:**
- `kavach_app/lib/core/services/encryption_service.dart`

**Tasks:**
- [ ] Rewrite `EncryptionService` using `package:cryptography`:
  ```dart
  import 'package:cryptography/cryptography.dart';
  
  final algorithm = Chacha20.poly1305Aead();
  ```
- [ ] Implement proper key generation using `SecretKeyData.random(length: 32)`
- [ ] Implement proper nonce generation using `algorithm.newNonce()`
- [ ] Implement key derivation using HKDF:
  ```dart
  final hkdf = Hkdf(hmac: Hmac.sha256(), outputLength: 32);
  ```
- [ ] Add per-tenant key derivation (tenant_id as info parameter)
- [ ] Implement `encrypt(Uint8List plaintext, SecretKey key) → EncryptedData`
- [ ] Implement `decrypt(EncryptedData data, SecretKey key) → Uint8List`
- [ ] Add MAC verification on decryption (Poly1305 does this automatically)
- [ ] Migrate `EncryptedFile` model to include proper nonce + MAC storage
- [ ] Write unit tests for:
  - Encrypt → decrypt roundtrip
  - Different keys produce different ciphertext
  - Tampered ciphertext fails verification
  - Empty input handling
  - Large file handling (10MB+)

**Acceptance:** All 5+ unit tests pass. XOR code completely removed. `grep -r "XOR\|xor" lib/` returns zero results.

---

#### S1-05: Implement Secure Key Storage 🟠 P1
**Source:** Audit CRITICAL-2 (key management)

**New files:**
- `kavach_app/lib/core/services/key_management_service.dart`

**Tasks:**
- [ ] Create `KeyManagementService` using `flutter_secure_storage`:
  ```dart
  class KeyManagementService {
    Future<SecretKey> getOrCreateTenantKey(String tenantId);
    Future<void> rotateTenantKey(String tenantId);
    Future<void> deleteTenantKey(String tenantId);
  }
  ```
- [ ] Store encryption keys in Android Keystore (via flutter_secure_storage)
- [ ] Implement key rotation support (re-encrypt vault with new key)
- [ ] Add biometric protection for key access
- [ ] Write unit tests for key lifecycle

**Acceptance:** Keys stored in Android Keystore. Cannot be extracted from APK.

---

#### S1-06: Security Unit Test Suite 🟠 P1

**New files:**
- `kavach_app/test/core/services/encryption_service_test.dart`
- `kavach_app/test/core/services/key_management_service_test.dart`

**Tasks:**
- [ ] Write encryption roundtrip tests
- [ ] Write nonce uniqueness tests
- [ ] Write key derivation tests
- [ ] Write tamper detection tests
- [ ] Write edge case tests (empty file, large file, binary file)
- [ ] Ensure all tests pass with `flutter test`

**Acceptance:** Minimum 15 security-focused tests passing.

---

### Sprint 1 Definition of Done
- [ ] All production credentials rotated
- [ ] Git history clean of all secrets
- [ ] Real ChaCha20-Poly1305 encryption working with proper key/nonce generation
- [ ] Keys stored in Android Keystore
- [ ] 15+ security unit tests passing
- [ ] No `defaultValue` with real credentials in any Dart file

---

## Sprint 2: 🔴 Secure Upload Pipeline & Auth Hardening

**Duration:** Weeks 3-4 (July 21 – August 3, 2026)  
**Theme:** _"Secure the data pipeline from device to cloud."_  
**Status:** `NOT STARTED`

### Tickets

#### S2-01: R2 Upload via Presigned URLs (Remove Client-Side Secrets) 🔴 P0
**Source:** Audit CRITICAL-3, Architecture Flaw 2

**Files to modify:**
- `kavach_app/lib/core/services/r2_storage_service.dart`

**New files:**
- `supabase/functions/generate-upload-url/index.ts`

**Tasks:**
- [ ] Create Supabase Edge Function `generate-upload-url`:
  ```typescript
  // 1. Verify JWT from request
  // 2. Validate tenant_id matches JWT user
  // 3. Generate S3 presigned PUT URL (15 min expiry)
  // 4. Return { uploadUrl, s3Key }
  ```
- [ ] Implement AWS Signature V4 in Edge Function using `@aws-sdk/s3-request-presigner`
- [ ] Rewrite `R2StorageService.uploadEncryptedFile()`:
  ```dart
  // 1. Call Edge Function to get presigned URL
  // 2. PUT encrypted data to presigned URL
  // 3. Return s3Key to caller
  ```
- [ ] Remove `accessKey` and `secretKey` from `R2StorageService` constructor
- [ ] Remove R2 credentials from `AppConstants` and any `--dart-define` usage
- [ ] Create `generate-download-url` Edge Function for secure downloads
- [ ] Write integration test for upload → download roundtrip

**Acceptance:** R2 credentials exist ONLY in Edge Functions (server-side). Client app has zero cloud storage secrets.

---

#### S2-02: Fix Consent Log Hash Chain 🔴 P0
**Source:** Audit CRITICAL-4

**Files to modify:**
- `kavach_app/lib/core/services/supabase_service.dart`
- `supabase/migrations/` (new migration for consent_logs trigger)

**Tasks:**
- [ ] Option A (Recommended): Create database trigger for `consent_logs` table:
  ```sql
  CREATE OR REPLACE FUNCTION trigger_consent_log_hash_chain()
  RETURNS TRIGGER AS $$
  -- Same pattern as audit_ledger hash chain in migration 017
  $$;
  ```
- [ ] Remove `log_hash_sha256` and `previous_log_hash` from client-side insert (let trigger compute)
- [ ] OR Option B: Compute hash chain in `SupabaseService.createConsentLog()`:
  ```dart
  // 1. Fetch previous hash for this tenant
  // 2. Compute SHA-256(prev_hash + action + timestamp)
  // 3. Include in insert payload
  ```
- [ ] Write test to verify hash chain integrity (insert 10 logs, verify chain)
- [ ] Add hash chain verification function for consent_logs (like `verify_complete_hash_chain`)

**Acceptance:** `consent_logs` table has valid hash chain. Verification function returns chain_intact=true.

---

#### S2-03: Android Manifest Permissions & Runtime Requests 🟠 P1
**Source:** Audit HIGH-1

**Files to modify:**
- `kavach_app/android/app/src/main/AndroidManifest.xml`

**New files:**
- `kavach_app/lib/core/services/permission_service.dart`

**Tasks:**
- [ ] Add permissions to AndroidManifest.xml:
  ```xml
  <uses-permission android:name="android.permission.INTERNET" />
  <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
  <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
  <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />
  <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
  <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />
  <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE"
      android:maxSdkVersion="32" />
  <uses-permission android:name="android.permission.USE_BIOMETRIC" />
  <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
  ```
- [ ] Register foreground service in manifest:
  ```xml
  <service android:name=".ScannerService"
      android:foregroundServiceType="dataSync"
      android:exported="false" />
  ```
- [ ] Create `PermissionService` with `permission_handler` package:
  ```dart
  class PermissionService {
    Future<bool> requestStoragePermissions();
    Future<bool> requestNotificationPermission();
    Future<bool> requestBiometricPermission();
    Future<PermissionStatus> checkAllRequired();
  }
  ```
- [ ] Build permission onboarding screen (first-launch flow):
  - Screen 1: "Why Kavach needs these permissions" (trust building)
  - Screen 2: Storage access request
  - Screen 3: Notification permission
  - Screen 4: Biometric setup
- [ ] Handle permission denied gracefully (app still functional with reduced features)

**Acceptance:** App requests permissions at first launch. All permissions granted on test device. App handles denials gracefully.

---

#### S2-04: Dashboard Auth Hardening 🟠 P1
**Source:** Audit HIGH-2

**Files to modify:**
- `kavach-dashboard/src/middleware.ts`

**Tasks:**
- [ ] Remove development bypass:
  ```diff
  - if (!supabaseUrl || !supabaseAnonKey) {
  -     console.warn('Supabase credentials not configured...')
  -     return NextResponse.next()
  - }
  + if (!supabaseUrl || !supabaseAnonKey) {
  +     return NextResponse.redirect(new URL('/error/config', request.url))
  + }
  ```
- [ ] Add `/error/config` page: "Application not configured. Contact administrator."
- [ ] Add session refresh logic (prevent stale sessions)
- [ ] Add CSRF token to state-changing requests
- [ ] Add security headers in `next.config.js`:
  ```javascript
  headers: [
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=()' },
  ]
  ```
- [ ] Write middleware test verifying unauthenticated users are redirected

**Acceptance:** No route accessible without valid session. Security headers present on all responses.

---

#### S2-05: Edge Function Rate Limiting 🟡 P1
**Source:** Audit Design Flaw 4

**Files to modify:**
- `supabase/functions/send-otp/index.ts`
- `supabase/functions/verify-otp/index.ts`
- `supabase/functions/trigger-consent-bot/index.ts`

**Tasks:**
- [ ] Create shared rate limiter utility:
  ```typescript
  // Rate limit by IP + phone for OTP endpoints
  // Rate limit by tenant_id for consent-bot
  // Use Supabase KV or in-memory Map with TTL
  ```
- [ ] Apply limits:
  - `send-otp`: Max 5 per phone per 15 minutes
  - `verify-otp`: Max 10 attempts per session
  - `trigger-consent-bot`: Max 100 per tenant per hour
- [ ] Return `429 Too Many Requests` with `Retry-After` header
- [ ] Log rate limit violations to `anomaly_events` table

**Acceptance:** Exceeding rate limit returns 429. Anomaly events logged for violations.

---

### Sprint 2 Definition of Done
- [ ] R2 uploads use presigned URLs from Edge Function — zero client secrets
- [ ] Consent logs have valid hash chain via DB trigger
- [ ] Android permissions declared and requested at runtime
- [ ] Dashboard middleware hardened — no dev bypass
- [ ] Edge functions rate-limited

---

## Sprint 3: 🟠 Core Pipeline — Real AI & Encryption Integration

**Duration:** Weeks 5-6 (August 4 – August 17, 2026)  
**Theme:** _"Make the core detect → encrypt → vault pipeline actually work."_  
**Status:** `NOT STARTED`

### Tickets

#### S3-01: Fix TFLite Integration for On-Device PII Detection 🔴 P0
**Source:** Audit Design Flaw 1 (disabled dependency)

**Files to modify:**
- `kavach_app/pubspec.yaml`
- `kavach_app/lib/core/services/ai_classification_service.dart`

**Tasks:**
- [ ] Resolve `tflite_flutter` NDK license issue:
  - Option A: Use `tflite_flutter: ^0.11.0` (latest with AGP namespace fix)
  - Option B: Use `google_mlkit_document_scanner` as alternative
  - Option C: Use `google_mlkit_text_recognition` for OCR + regex-based PII detection
- [ ] If TFLite route:
  - [ ] Bundle PII classification model (`kavach_pii_classifier.tflite`)
  - [ ] Create `AIClassificationService`:
    ```dart
    class AIClassificationService {
      Future<PIIDetectionResult> classifyImage(File imageFile);
      Future<PIIDetectionResult> classifyText(String extractedText);
      Future<void> loadModel();
      void dispose();
    }
    ```
  - [ ] Implement image preprocessing pipeline (resize, normalize)
  - [ ] Map model output to `PIIType` enum
- [ ] If ML Kit route:
  - [ ] Use ML Kit Text Recognition to extract text from images
  - [ ] Pass extracted text through `PIIPatternMatcher` (regex-based)
  - [ ] Combine confidence scores from text recognition + pattern matching
- [ ] Add provider for `AIClassificationService`
- [ ] Write tests with sample images (Aadhaar, PAN, generic photos)

**Acceptance:** Given an image of an Aadhaar card, classifier returns `PIIType.AADHAAR` with confidence > 0.8.

---

#### S3-02: Connect PDF/Excel Processing to Scanner Pipeline 🟡 P1
**Source:** Audit Design Flaw 5

**Files to modify:**
- `kavach_app/android/app/src/main/cpp/native_scanner.cpp`
- `kavach_app/android/app/src/main/cpp/jni_bridge.cpp`

**Tasks:**
- [ ] In `native_scanner.cpp` `processorLoop()`, route files by type:
  ```cpp
  if (FileTypeDetector::isPDF(result.file_type)) {
      // Call pdf_extractor to extract text
      // Run PIIPatternMatcher on extracted text
  } else if (FileTypeDetector::isExcel(result.file_type)) {
      // Call excel_scanner to parse rows
      // Check headers against PII column headers
      // Run PIIPatternMatcher on cell values
  }
  ```
- [ ] Wire `pdf_extractor.cpp` functions into the processing loop
- [ ] Wire `excel_scanner.cpp` functions into the processing loop
- [ ] Update `DetectionResult` to include extracted PII details for text-based files
- [ ] Update JNI bridge to pass enriched detection results to Flutter
- [ ] Write test with sample PDF containing Aadhaar number
- [ ] Write test with sample Excel file with PII column headers

**Acceptance:** Scanner correctly detects PII in PDF and Excel files, not just images.

---

#### S3-03: Implement File Hash Computation 🟡 P1

**Files to modify:**
- `kavach_app/lib/core/services/vault_service.dart`

**Tasks:**
- [ ] Add SHA-256 file hash computation before upload:
  ```dart
  import 'package:crypto/crypto.dart';
  
  Future<String> computeFileHash(File file) async {
    final bytes = await file.readAsBytes();
    return sha256.convert(bytes).toString();
  }
  ```
- [ ] Use hash for duplicate detection (query Supabase before uploading)
- [ ] Store hash in `pii_inventory.file_hash_sha256`
- [ ] Write test for hash consistency (same file → same hash)

**Acceptance:** Duplicate files are detected and skipped. Hash stored correctly.

---

#### S3-04: Implement Secure File Deletion (Overwrite-Before-Delete) 🟠 P1
**Source:** Audit HIGH-3

**Files to modify:**
- `kavach_app/lib/core/services/vault_service.dart`

**Tasks:**
- [ ] Replace simple `file.delete()` with secure wipe:
  ```dart
  Future<bool> secureDelete(String filePath) async {
    final file = File(filePath);
    if (!await file.exists()) return false;
    
    // Overwrite with random bytes
    final length = await file.length();
    final random = Random.secure();
    final zeros = Uint8List(length);
    for (int i = 0; i < length; i++) {
      zeros[i] = random.nextInt(256);
    }
    await file.writeAsBytes(zeros, flush: true);
    
    // Then delete
    await file.delete();
    return true;
  }
  ```
- [ ] Also remove from Android MediaStore (so it disappears from gallery):
  ```dart
  // Use platform channel to call MediaScannerConnection.scanFile
  ```
- [ ] Write test verifying file is overwritten then deleted

**Acceptance:** After vault + wipe, original file cannot be recovered. File removed from gallery.

---

### Sprint 3 Definition of Done
- [ ] AI-based PII detection working on device (image → classification)
- [ ] PDF/Excel text extraction connected to scanner
- [ ] Duplicate files detected via SHA-256 hash
- [ ] Local files securely wiped (overwrite + delete + gallery removal)

---

## Sprint 4: 🟠 Offline-First & Consent Flow Redesign

**Duration:** Weeks 7-8 (August 18 – August 31, 2026)  
**Theme:** _"Work on 2G networks. Get consent right."_  
**Status:** `NOT STARTED`

### Tickets

#### S4-01: Offline Upload Queue with WorkManager 🔴 P0
**Source:** Audit Architecture Flaw 3

**New files:**
- `kavach_app/lib/core/services/upload_queue_service.dart`
- `kavach_app/lib/core/models/queued_upload.dart`

**Tasks:**
- [ ] Add `workmanager` package to pubspec.yaml
- [ ] Create local SQLite queue for pending uploads:
  ```dart
  class QueuedUpload {
    final String id;
    final String localEncryptedPath;  // Encrypted file stored locally
    final String tenantId;
    final String documentType;
    final String fileHash;
    final int retryCount;
    final DateTime queuedAt;
    final UploadStatus status; // pending, uploading, failed, completed
  }
  ```
- [ ] Implement `UploadQueueService`:
  ```dart
  class UploadQueueService {
    Future<void> enqueue(QueuedUpload upload);
    Future<void> processQueue();  // Called by WorkManager
    Future<void> retryFailed();
    Stream<QueueStats> watchQueueStats();
  }
  ```
- [ ] Register WorkManager callback for background processing
- [ ] Implement exponential backoff (1s, 2s, 4s, 8s, max 5 retries)
- [ ] Handle network connectivity changes (process queue when back online)
- [ ] Show queue status in UI:
  ```
  📤 3 documents uploading | 2 queued | 1 failed (tap to retry)
  ```
- [ ] Write tests for:
  - Enqueue while offline → process when online
  - Retry on failure with backoff
  - Queue persistence across app restarts

**Acceptance:** Files encrypted and queued locally. Background upload succeeds when network returns. Survives app restart.

---

#### S4-02: Redesign Consent Flow — Consent Before Processing 🔴 P0
**Source:** Audit DPDP §6 compliance gap, Strategic Assessment Part 3

**Files to modify:**
- `kavach_app/lib/core/services/vault_service.dart`
- `supabase/functions/trigger-consent-bot/index.ts`

**Tasks:**
- [ ] Redesign the vault pipeline to a 3-stage flow:

  **Stage 1: DETECT** (immediate, on-device)
  ```
  File detected → AI classifies → PII type determined → NO encryption yet
  Create pii_inventory record with consent_status='detection_pending'
  ```

  **Stage 2: CONSENT** (before any processing)
  ```
  If data_principal phone known → WhatsApp consent request sent
  If phone unknown → business owner manually confirms purpose
  consent_status → 'consent_requested' / 'owner_confirmed'
  ```

  **Stage 3: PROTECT** (only after consent/confirmation)
  ```
  consent_status → 'granted' or 'owner_confirmed'
  → Encrypt file → Upload to R2 → Wipe local → consent_status='vaulted'
  ```

- [ ] Update `processDetection()` to split into `detectPII()`, `requestConsent()`, `vaultFile()`:
  ```dart
  // In vault_service.dart
  Future<DetectionResult> detectPII(String filePath);
  Future<void> requestConsent(DetectionResult detection);
  Future<void> vaultFile(String inventoryId);  // Only after consent
  ```
- [ ] Add "pending consent" UI state in scan results
- [ ] Allow business owner to "vault without consent" with explicit acknowledgment:
  ```
  ⚠️ Consent not yet received. Vault anyway?
  This will be logged as "legitimate interest" in your audit trail.
  [Vault with Legitimate Interest] [Wait for Consent]
  ```
- [ ] Log consent timing in audit ledger (proves consent-before-processing)

**Acceptance:** No file is encrypted/uploaded until consent status is 'granted' or 'owner_confirmed'. Audit trail shows consent timestamp before vault timestamp.

---

#### S4-03: Data Retention Enforcement Engine 🟡 P1
**Source:** Audit DPDP §8 gap

**New files:**
- `kavach_app/lib/core/services/retention_service.dart`
- `supabase/functions/enforce-retention/index.ts`

**Tasks:**
- [ ] Create Edge Function `enforce-retention` (runs on cron):
  ```typescript
  // 1. Query pii_inventory WHERE retention_until < NOW()
  // 2. For each expired record:
  //    a. Delete from R2
  //    b. Update pii_inventory.deleted_at
  //    c. Log to audit_ledger as 'RETENTION_EXPIRED'
  // 3. Notify tenant of auto-deletions
  ```
- [ ] Set default retention periods by industry:
  | Industry | Default Retention | Reason |
  |----------|-------------------|--------|
  | Diagnostic Lab | 3 years | Medical records requirement |
  | CA Firm | 8 years | Audit retention |
  | School | Until student leaves + 1 year | Academic records |
  | Finance | 5 years | RBI KYC guidelines |
  | Default | 1 year | DPDP data minimization |
- [ ] Add retention settings in tenant dashboard
- [ ] Show "expiring soon" alerts (30 days before)
- [ ] Write test for retention enforcement

**Acceptance:** Expired documents auto-deleted. Audit trail entry created. Tenant notified.

---

#### S4-04: Crash Reporting & Error Tracking 🟡 P1
**Source:** Audit missing error handling

**Tasks:**
- [ ] Add `sentry_flutter` to pubspec.yaml
- [ ] Initialize Sentry in `main.dart` with DSN from `--dart-define`
- [ ] Wrap critical paths with Sentry breadcrumbs:
  - Encryption operations
  - Upload operations
  - AI classification
  - Permission requests
- [ ] Add global error handler for uncaught exceptions
- [ ] Add Sentry to dashboard (Next.js `@sentry/nextjs`)
- [ ] Create error boundary components for React

**Acceptance:** Errors appear in Sentry dashboard within 30 seconds. Stack traces include relevant context.

---

### Sprint 4 Definition of Done
- [ ] Offline queue: encrypt locally → upload when online → retry on failure
- [ ] Consent collected BEFORE encryption/upload
- [ ] Retention enforcement cron deletes expired documents
- [ ] Crash reporting active on mobile and dashboard

---

## Sprint 5: 🟡 DISCOVER Pillar — Share Sheet & Quick Scan Camera

**Duration:** Weeks 9-10 (September 1 – September 14, 2026)  
**Theme:** _"Multiple doors into the same vault."_  
**Status:** `NOT STARTED`

### Tickets

#### S5-01: Android Share Sheet Integration ("Forward to Kavach") 🔴 P0
**Source:** Strategic Assessment — Strategy B

**Files to modify:**
- `kavach_app/android/app/src/main/AndroidManifest.xml`

**New files:**
- `kavach_app/android/app/src/main/java/com/kavach/app/ShareReceiverActivity.kt`
- `kavach_app/lib/features/share_receiver/share_receiver_screen.dart`

**Tasks:**
- [ ] Register share receiver in AndroidManifest:
  ```xml
  <activity android:name=".ShareReceiverActivity"
      android:exported="true"
      android:theme="@style/LaunchTheme">
    <intent-filter>
      <action android:name="android.intent.action.SEND" />
      <category android:name="android.intent.category.DEFAULT" />
      <data android:mimeType="image/*" />
      <data android:mimeType="application/pdf" />
      <data android:mimeType="application/vnd.ms-excel" />
      <data android:mimeType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" />
      <data android:mimeType="text/csv" />
    </intent-filter>
    <intent-filter>
      <action android:name="android.intent.action.SEND_MULTIPLE" />
      <category android:name="android.intent.category.DEFAULT" />
      <data android:mimeType="image/*" />
    </intent-filter>
  </activity>
  ```
- [ ] Create `ShareReceiverActivity.kt` to forward shared files to Flutter
- [ ] Create Flutter `ShareReceiverScreen`:
  ```
  ┌─────────────────────────────────────────┐
  │  📎 Received from WhatsApp              │
  │                                         │
  │  [Preview of shared image/file]         │
  │                                         │
  │  🔍 Scanning for PII...                 │
  │  ✅ Aadhaar Card Detected (95%)         │
  │                                         │
  │  [🛡️ Vault & Wipe]  [❌ Cancel]         │
  │                                         │
  │  ☑ Delete from WhatsApp after vaulting  │
  └─────────────────────────────────────────┘
  ```
- [ ] Process shared file through AI classification pipeline
- [ ] Show detection result before asking user to vault
- [ ] Option to vault → queue upload → wipe original
- [ ] Handle multiple files (SEND_MULTIPLE)
- [ ] Write integration test for share flow

**Acceptance:** User can long-press image in WhatsApp → Share → Kavach → detect → vault → wipe.

---

#### S5-02: Quick Scan Camera (Direct Document Capture) 🟠 P1
**Source:** Strategic Assessment — Feature 3

**New files:**
- `kavach_app/lib/features/quick_scan/quick_scan_camera_screen.dart`
- `kavach_app/lib/features/quick_scan/quick_scan_result_screen.dart`

**Tasks:**
- [ ] Create Quick Scan Camera screen using `camera` package:
  ```
  ┌─────────────────────────────────────────┐
  │            KAVACH QUICK SCAN             │
  │  ┌───────────────────────────────────┐  │
  │  │                                   │  │
  │  │       [Camera Viewfinder]         │  │
  │  │                                   │  │
  │  │    Position document in frame     │  │
  │  │                                   │  │
  │  └───────────────────────────────────┘  │
  │                                         │
  │  📋 Auto-detect: Aadhaar | PAN | Passport│
  │                                         │
  │         [📸 Capture & Vault]            │
  └─────────────────────────────────────────┘
  ```
- [ ] CRITICAL: Photo taken by Quick Scan is NEVER saved to gallery
  ```dart
  // Save to app-private temp directory only
  final tempDir = await getTemporaryDirectory();
  final tempFile = File('${tempDir.path}/scan_${uuid.v4()}.jpg');
  ```
- [ ] After capture: AI classification → show result → vault or discard
- [ ] Add edge detection / document cropping (using `edge_detection` package)
- [ ] Generate Secure Share link immediately after vaulting (see Sprint 8)
- [ ] Add Quick Scan shortcut to home screen (Android App Shortcut)
- [ ] Write test for camera capture → classify → vault flow

**Acceptance:** Loan agent can open Quick Scan → photograph Aadhaar → see classification → vault in < 5 seconds. Photo never appears in gallery.

---

#### S5-03: Guided Discovery Scan Screen 🟡 P1
**Source:** Strategic Assessment — Pillar 1

**New files:**
- `kavach_app/lib/features/discover/discovery_scan_screen.dart`
- `kavach_app/lib/features/discover/scan_source_selector.dart`
- `kavach_app/lib/features/discover/scan_results_screen.dart`

**Tasks:**
- [ ] Create Discovery Scan screen:
  - Checkbox list of available scan sources (Camera, Downloads, Screenshots)
  - For WhatsApp: Use SAF (Storage Access Framework) to let user grant access
  - "Upload from device" button for Excel/CSV/PDF files
  - Progress indicator during scan
- [ ] Implement batch scanning:
  ```dart
  Future<List<DetectionResult>> scanFolder(String path) async {
    // 1. List all supported files in folder
    // 2. Run AI classification on each
    // 3. Return list of detected PII
  }
  ```
- [ ] Show scan results summary:
  ```
  ✅ Scan Complete — 47 files checked
  
  🔴 12 Aadhaar cards found
  🟠 8 PAN cards found
  🟡 3 bank statements found
  🟢 24 non-PII images
  
  [Vault All 23 PII Documents]  [Review Individually]
  ```
- [ ] Allow batch vault (select all → vault → wipe)
- [ ] Save scan history for compliance reporting

**Acceptance:** User can select folders → scan → see PII count → batch vault.

---

#### S5-04: Web Upload Portal (Desktop PII Discovery) 🟡 P2
**Source:** Strategic Assessment — "data on the accountant's laptop"

**Files to modify/create in `kavach-dashboard/`:**
- `kavach-dashboard/src/app/dashboard/upload/page.tsx`
- `kavach-dashboard/src/components/upload/file-dropzone.tsx`

**Tasks:**
- [ ] Create drag-and-drop upload page in dashboard:
  ```
  ┌─────────────────────────────────────────┐
  │  📎 Upload Files for PII Scanning       │
  │                                         │
  │  ┌───────────────────────────────────┐  │
  │  │                                   │  │
  │  │   Drag & drop Excel, CSV, or PDF  │  │
  │  │   files here to scan for PII      │  │
  │  │                                   │  │
  │  │      [Browse Files]               │  │
  │  └───────────────────────────────────┘  │
  │                                         │
  │  Max 10 files, 25MB each                │
  └─────────────────────────────────────────┘
  ```
- [ ] Server-side scanning via Edge Function:
  - Upload to temp R2 location
  - Run PII patterns on extracted text
  - Return detection results
  - Vault or discard based on user decision
- [ ] Show results in dashboard with vault/delete actions

**Acceptance:** CA can upload client Excel file → see PII columns → vault the file.

---

### Sprint 5 Definition of Done
- [ ] Share Sheet receiver working (WhatsApp → Kavach → Vault)
- [ ] Quick Scan Camera captures documents without saving to gallery
- [ ] Guided Discovery scans user-selected folders
- [ ] Web upload portal for desktop files

---

## Sprint 6: 🟡 PROTECT Pillar — Smart Vault & Secure Wipe

**Duration:** Weeks 11-12 (September 15 – September 28, 2026)  
**Theme:** _"Once found, make it disappear from the wrong places."_  
**Status:** `COMPLETED`

### Tickets

#### S6-01: Smart Vault UX — One-Tap Protection 🟠 P1

**New files:**
- `kavach_app/lib/features/vault/vault_overview_screen.dart`
- `kavach_app/lib/features/vault/vault_detail_screen.dart`

**Tasks:**
- [ ] Create vault overview screen:
  ```
  🛡️ Your Vault
  
  📊 Stats: 156 documents | 4.2 GB encrypted
  
  By Type:
  ├── 📄 Aadhaar (45)
  ├── 📄 PAN (32)
  ├── 📄 Bank Statements (28)
  ├── 📄 Passport (12)
  └── 📄 Other (39)
  
  By Status:
  ├── ✅ Consent Granted (120)
  ├── ⏳ Consent Pending (25)
  └── ⚠️ Retention Expiring (11)
  ```
- [ ] Implement vault detail view (metadata only — no raw document display for staff)
- [ ] Add search/filter by type, date, consent status
- [ ] Implement role-based vault access:
  - Solo owner: sees all their documents
  - Staff: sees only their uploads (30-min window per RLS)
  - Enterprise owner: sees all + management actions
- [ ] Add "Request Access" flow for staff needing to view a document

**Acceptance:** Vault shows organized documents. Role-based access enforced in UI.

---

#### S6-02: Gallery Wipe with MediaStore Cleanup 🟠 P1

**Files to modify:**
- `kavach_app/lib/core/services/vault_service.dart`

**New files:**
- `kavach_app/android/app/src/main/java/com/kavach/app/MediaStoreHelper.kt`

**Tasks:**
- [ ] Create `MediaStoreHelper.kt` platform channel:
  ```kotlin
  fun removeFromMediaStore(filePath: String): Boolean {
    val contentResolver = context.contentResolver
    val uri = MediaStore.Images.Media.EXTERNAL_CONTENT_URI
    val deleted = contentResolver.delete(uri,
      "${MediaStore.Images.Media.DATA} = ?",
      arrayOf(filePath))
    return deleted > 0
  }
  ```
- [ ] After secure file deletion, also remove from MediaStore
- [ ] Handle Android 11+ (MediaStore.createDeleteRequest)
- [ ] Confirm wipe with user before executing
- [ ] Show "wiped" badge on vault items where original is deleted

**Acceptance:** After vault + wipe, file disappears from gallery and file manager.

---

#### S6-03: Notification Listener for WhatsApp Nudges 🟡 P2
**Source:** Strategic Assessment — Strategy C

**New files:**
- `kavach_app/android/app/src/main/java/com/kavach/app/NotificationListenerService.kt`
- `kavach_app/lib/features/nudge/nudge_notification_handler.dart`

**Tasks:**
- [ ] Create NotificationListenerService:
  ```kotlin
  class KavachNotificationListener : NotificationListenerService() {
    override fun onNotificationPosted(sbn: StatusBarNotification) {
      if (sbn.packageName == "com.whatsapp" || sbn.packageName == "com.whatsapp.w4b") {
        // Check if notification indicates media download
        // Send nudge to user: "New document received. Tap to scan."
      }
    }
  }
  ```
- [ ] Register in manifest with `BIND_NOTIFICATION_LISTENER_SERVICE`
- [ ] Build Kavach nudge notification:
  ```
  🛡️ Kavach — New document received on WhatsApp
  Tap to scan for sensitive data
  [Scan Now]  [Dismiss]
  ```
- [ ] Tapping notification opens Share Sheet flow with the latest WhatsApp download
- [ ] Add opt-in toggle in settings (disabled by default)
- [ ] Respect user's choice — dismissing 3 times auto-disables

**Acceptance:** When WhatsApp downloads a document, Kavach shows non-intrusive nudge. User can tap to scan or dismiss.

---

#### S6-04: Anti-Screenshot Protection 🟡 P2
**Source:** Audit Design Flaw 1 (disabled WindowManager)

**Tasks:**
- [ ] Replace `flutter_windowmanager` with platform channel:
  ```kotlin
  // In MainActivity.kt
  window.setFlags(
    WindowManager.LayoutParams.FLAG_SECURE,
    WindowManager.LayoutParams.FLAG_SECURE
  )
  ```
- [ ] Apply FLAG_SECURE to:
  - Vault detail screens
  - Document preview screens
  - Any screen showing PII data
- [ ] Do NOT apply to:
  - Home screen / dashboard
  - Settings
  - Scan screens
- [ ] Write test verifying FLAG_SECURE is set on sensitive screens

**Acceptance:** Screenshots blocked on vault/document screens. Allowed on non-sensitive screens.

---

### Sprint 6 Definition of Done
- [ ] Vault overview with organized document view
- [ ] Gallery wipe removes files from MediaStore
- [ ] WhatsApp notification nudges (opt-in)
- [ ] Anti-screenshot on sensitive screens

---

## Sprint 7: 🟢 PROVE Pillar — Compliance Score & ROPA

**Duration:** Weeks 13-14 (September 29 – October 12, 2026)  
**Theme:** _"Give auditors something to smile about."_  
**Status:** `COMPLETED`

### Tickets

#### S7-01: Compliance Score Engine 🔴 P0
**Source:** Strategic Assessment — Pillar 3

**New files:**
- `kavach_app/lib/core/services/compliance_score_service.dart`
- `supabase/functions/compute-compliance-score/index.ts`

**Tasks:**
- [ ] Define scoring criteria (100-point scale):
  ```
  Category                    | Max Points | How Scored
  ─────────────────────────────────────────────────────
  PII Discovery Coverage      | 15         | % of staff devices enrolled
  Consent Collection Rate     | 20         | % of documents with consent
  Encryption Status           | 15         | % of PII encrypted in vault
  Retention Compliance        | 10         | 0 expired documents = full score
  Grievance Officer           | 10         | Designated = yes
  ROPA Generated              | 10         | Current ROPA on file
  Audit Trail Integrity       | 10         | Hash chain intact
  Staff Training              | 5          | Self-reported
  Breach Response Plan        | 5          | Uploaded = yes
  ```
- [ ] Create Edge Function `compute-compliance-score`:
  ```typescript
  // Query all relevant tables for tenant
  // Compute each sub-score
  // Return total + breakdown + recommendations
  ```
- [ ] Create Flutter `ComplianceScoreService`:
  ```dart
  Future<ComplianceScore> fetchScore(String tenantId);
  Stream<ComplianceScore> watchScore(String tenantId);
  ```
- [ ] Build score display widget (circular progress with color):
  - 0-40: 🔴 Critical
  - 41-60: 🟠 Needs Work
  - 61-80: 🟡 Good
  - 81-100: 🟢 Excellent
- [ ] Show actionable recommendations: "Do X to gain 10 points"
- [ ] Store score history for trend tracking
- [ ] Add score to CA dashboard (across all clients)

**Acceptance:** Tenant sees real-time compliance score. Score changes when actions are taken (e.g., collecting consent).

---

#### S7-02: ROPA Report Generator 🟠 P1
**Source:** Strategic Assessment — Pillar 3

**Files to modify:**
- `supabase/functions/generate-ropa/index.ts`

**Tasks:**
- [ ] Enhance ROPA Edge Function to generate comprehensive report:
  ```
  RECORD OF PROCESSING ACTIVITIES (ROPA)
  ═══════════════════════════════════════
  Organization: [Business Name]
  Industry: [Industry Type]
  Generated: [Date]
  
  1. DATA INVENTORY
  ─────────────────
  Document Type    | Count | Source      | Avg Retention
  Aadhaar          | 45    | WhatsApp   | 12 months
  PAN              | 32    | Camera     | 8 years
  ...
  
  2. CONSENT STATUS
  ─────────────────
  Total Data Principals: 60
  Consent Granted: 45 (75%)
  Consent Pending: 12 (20%)
  Consent Denied: 3 (5%)
  
  3. PROCESSING PURPOSES
  ──────────────────────
  Purpose Code | Description | Legal Basis
  KYC_VERIFY   | Customer ID | Legitimate Interest
  ...
  
  4. SECURITY MEASURES
  ────────────────────
  Encryption: ChaCha20-Poly1305 (AES-256 equivalent)
  Storage: Cloudflare R2 (encrypted at rest)
  Access Control: Role-based + Time-limited
  Audit Trail: SHA-256 hash chain (verified intact)
  ```
- [ ] Generate PDF version using `pdf` package or server-side PDF generation
- [ ] Add QR code linking to live verification page
- [ ] Store generated ROPAs in compliance_reports table
- [ ] Add "Download ROPA" button in dashboard

**Acceptance:** One-click ROPA PDF generation. Contains all DPDP-required fields.

---

#### S7-03: Grievance Redressal Module 🟠 P1
**Source:** Audit DPDP §12 gap

**New files:**
- `kavach-dashboard/src/app/dashboard/grievance/page.tsx`
- `supabase/migrations/022_grievance_system.sql`
- `supabase/functions/submit-grievance/index.ts`

**Tasks:**
- [ ] Create database table:
  ```sql
  CREATE TABLE grievances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id),
    complainant_phone_hash TEXT NOT NULL,
    complaint_type TEXT NOT NULL, -- 'data_access', 'correction', 'erasure', 'other'
    description TEXT,
    status TEXT DEFAULT 'received', -- received, acknowledged, investigating, resolved
    designated_officer_id UUID REFERENCES profiles(id),
    acknowledged_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    resolution_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );
  ```
- [ ] Create public-facing grievance submission form (no login required):
  ```
  kavach.app/grievance/[tenant_slug]
  ```
- [ ] Create dashboard page for managing grievances
- [ ] Add "Designate Grievance Officer" in tenant settings
- [ ] Auto-acknowledge within 48 hours (DPDP requirement)
- [ ] Audit trail for grievance lifecycle

**Acceptance:** Data principal can submit grievance. Business sees it in dashboard. Auto-acknowledgment sent.

---

#### S7-04: Data Principal Rights Portal 🟡 P1
**Source:** Audit DPDP §9 gap

**New files:**
- `kavach-dashboard/src/app/rights/[tenantSlug]/page.tsx`

**Tasks:**
- [ ] Create public portal at `kavach.app/rights/[tenant_slug]`:
  ```
  🛡️ [Business Name] — Your Data Rights
  
  Under DPDP Act 2023, you have the right to:
  
  📋 Access — See what data we hold about you
  ✏️ Correction — Fix incorrect information
  🗑️ Erasure — Request deletion of your data
  👤 Nomination — Designate someone to act on your behalf
  
  [Enter your phone number to proceed]
  ```
- [ ] Verify phone via OTP before showing any data
- [ ] Show list of documents held (metadata only, not raw files)
- [ ] Allow correction requests (staff reviews and updates)
- [ ] Allow erasure requests (triggers existing erasure pipeline)
- [ ] Allow nomination registration
- [ ] Log all rights exercises in audit ledger

**Acceptance:** Data principal can access, correct, and erase their data via self-service portal.

---

### Sprint 7 Definition of Done
- [ ] Compliance Score computed and displayed (app + dashboard)
- [ ] ROPA PDF generated with all required fields
- [ ] Grievance submission and management working
- [ ] Data Principal Rights portal (access, correct, erase, nominate)

---

## Sprint 8: 🟢 Kavach Secure Share & Daily Engagement

**Duration:** Weeks 15-16 (October 13 – October 26, 2026)  
**Theme:** _"The feature that makes people use Kavach every day."_  
**Status:** `COMPLETED`

### Tickets

#### S8-01: Kavach Secure Share Links 🔴 P0
**Source:** Strategic Assessment — "The One Thing That Changes Everything"

**New files:**
- `supabase/functions/create-secure-link/index.ts`
- `supabase/functions/view-secure-link/index.ts`
- `supabase/migrations/023_secure_links.sql`
- `kavach_app/lib/features/secure_share/secure_share_screen.dart`
- `kavach-dashboard/src/app/view/[linkId]/page.tsx`

**Tasks:**
- [ ] Create `secure_links` table:
  ```sql
  CREATE TABLE secure_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pii_inventory_id UUID REFERENCES pii_inventory(id),
    tenant_id UUID REFERENCES tenants(id),
    created_by UUID REFERENCES profiles(id),
    recipient_phone TEXT,
    link_token TEXT UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    max_views INT DEFAULT 1,
    current_views INT DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    requires_otp BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );
  ```
- [ ] Create `create-secure-link` Edge Function:
  - Generate unique link token
  - Set expiry (default 24 hours, configurable)
  - Set max views (default 1)
  - Return shareable URL: `kavach.app/view/[linkToken]`
- [ ] Create `view-secure-link` Edge Function:
  - Verify link is active, not expired, views remaining
  - Require OTP verification of recipient phone
  - Generate temporary R2 presigned URL (5-minute expiry)
  - Increment view count
  - Auto-deactivate after max views reached
  - Log access in audit ledger
- [ ] Create Flutter Secure Share screen:
  ```
  🔗 Share Securely
  
  Document: Mohan's Aadhaar
  
  Recipient Phone: [+91 ________]
  
  ⏰ Expires in: [24 hours ▼]
  👁 Max views: [1 ▼]
  🔒 Require OTP: [✅]
  
  [Generate Secure Link]
  
  ──────────────────────
  🔗 kavach.app/view/abc123
  [📋 Copy]  [📱 Share on WhatsApp]
  ```
- [ ] Create web viewer page at `kavach.app/view/[linkId]`:
  - OTP verification step
  - Document preview (watermarked with viewer's phone)
  - Auto-expiry countdown
  - "This document was shared via Kavach — DPDP Compliant"
- [ ] Create WhatsApp share template:
  ```
  🔒 Kavach Secure Link
  📄 View Mohan's Aadhaar
  🔗 kavach.app/view/abc123
  ⏰ Expires in 24 hours | 👁 View once
  ✅ DPDP Compliant
  ```
- [ ] Auto-generate consent record when link is created (data sharing logged)

**Acceptance:** Business creates secure link → shares on WhatsApp → recipient verifies via OTP → views document → link expires. Full audit trail.

---

#### S8-02: Compliance Score Home Screen Widget 🟡 P2

**New files:**
- `kavach_app/android/app/src/main/java/com/kavach/app/ComplianceWidget.kt`
- `kavach_app/android/app/src/main/res/layout/widget_compliance.xml`

**Tasks:**
- [ ] Create Android AppWidget displaying:
  ```
  ┌─────────────────┐
  │  🛡️ Kavach      │
  │  Score: 85/100  │
  │  ✅ 3 new docs  │
  │     vaulted     │
  └─────────────────┘
  ```
- [ ] Update widget periodically (every 6 hours via WorkManager)
- [ ] Tap opens Kavach app to compliance score detail
- [ ] Color changes with score (green/yellow/red)

**Acceptance:** Widget visible on home screen. Score updates periodically.

---

#### S8-03: Payment Gateway Integration 🟠 P1
**Source:** Audit Design Flaw 1 (Razorpay disabled)

**Tasks:**
- [ ] Resolve Razorpay dependency conflict:
  - Option A: Update `razorpay_flutter` to latest version
  - Option B: Switch to `phonepe_pg` (PhonePe Payment Gateway)
  - Option C: Use Supabase Edge Function + Razorpay server-side SDK
- [ ] Implement subscription plans:
  ```dart
  enum SubscriptionPlan {
    solo,     // ₹499/month
    partner,  // ₹1,499/month
    enterprise, // ₹4,999/month
  }
  ```
- [ ] 14-day free trial for all plans
- [ ] Payment success → update `tenants.subscription_plan` in Supabase
- [ ] Payment webhook to verify server-side
- [ ] Create subscription management page in dashboard

**Acceptance:** User can subscribe, pay, and access plan-appropriate features.

---

#### S8-04: Children's Data Handling (School/Coaching Industry) 🟡 P1
**Source:** Audit DPDP §17 gap

**Tasks:**
- [ ] Add industry-specific check: if industry = 'school' or 'coaching':
  - Require parental consent (not student consent)
  - Age gate: "Is this data principal under 18?"
  - If under 18: WhatsApp consent goes to parent/guardian phone
  - Add `guardian_phone` field to consent flow
- [ ] Block processing children's data without parental consent
- [ ] Add children's data policy in ROPA report
- [ ] Log parental consent separately in audit ledger

**Acceptance:** School industry tenants must provide guardian phone. Consent collected from guardian, not child.

---

### Sprint 8 Definition of Done
- [ ] Secure Share links working end-to-end (create → share → view → expire)
- [ ] Home screen widget showing compliance score
- [ ] Payment gateway integrated with subscription plans
- [ ] Children's data handling for school industry

---

## Sprint 9: 🔵 Dashboard Hardening & Test Coverage

**Duration:** Weeks 17-18 (October 27 – November 9, 2026)  
**Theme:** _"Make it reliable enough for real businesses."_  
**Status:** `NOT STARTED`

### Tickets

#### S9-01: CA Dashboard Workflow 🟠 P1

**Files to modify in `kavach-dashboard/`:**
- Client management pages
- Multi-tenant views

**Tasks:**
- [ ] CA client list with compliance scores:
  ```
  Your Clients (12)
  
  Client              | Score | PII Items | Consent % | Action
  ────────────────────────────────────────────────────────────
  Sharma Diagnostics  | 85    | 234       | 92%       | [View]
  ABC Finance         | 45    | 89        | 34%       | [⚠️ Review]
  Modern School       | 72    | 156       | 78%       | [View]
  ```
- [ ] CA can:
  - View aggregate compliance across all clients
  - Generate ROPA for any client
  - View audit trail for any client (with MFA)
  - Send compliance reminders via WhatsApp
- [ ] CA commission tracking:
  - See referred client payments
  - Download commission statement
- [ ] Onboarding flow for CA to add new clients

**Acceptance:** CA can manage 10+ clients from single dashboard. ROPA generation per client.

---

#### S9-02: Unit & Integration Test Suite (Target: 60% Coverage) 🟠 P1
**Source:** Audit — ~0% test coverage

**Tasks:**
- [ ] **Flutter App Tests (Target: 40+ tests):**
  - `test/core/services/encryption_service_test.dart` (already from Sprint 1)
  - `test/core/services/vault_service_test.dart`
  - `test/core/services/upload_queue_service_test.dart`
  - `test/core/services/compliance_score_service_test.dart`
  - `test/core/constants/pii_patterns_test.dart` (regex validation)
  - `test/features/share_receiver/share_receiver_test.dart`
  - `test/features/discover/discovery_scan_test.dart`
  - Widget tests for key UI screens
- [ ] **Dashboard Tests (Target: 15+ tests):**
  - Middleware authentication tests
  - API route tests
  - Component render tests
- [ ] **Supabase Tests:**
  - Update existing `Audit-Test/test_rls_policies.py`
  - Add tests for new tables (secure_links, grievances)
  - Test hash chain integrity verification
- [ ] Set up CI to run tests on PR (see S9-03)

**Acceptance:** `flutter test` shows 60%+ coverage. All tests pass.

---

#### S9-03: CI/CD Pipeline 🟡 P1

**Files to modify:**
- `.github/workflows/flutter-ci.yml`
- `.github/workflows/dashboard-ci.yml`

**Tasks:**
- [ ] Update Flutter CI:
  ```yaml
  - name: Run Tests
    run: flutter test --coverage
  - name: Check Coverage
    run: |
      coverage=$(lcov --summary coverage/lcov.info | grep "lines" | awk '{print $2}')
      if (( $(echo "$coverage < 60.0" | bc -l) )); then
        echo "Coverage below 60%: $coverage"
        exit 1
      fi
  ```
- [ ] Update Dashboard CI:
  ```yaml
  - name: Run Tests
    run: npm test
  - name: Build Check
    run: npm run build
  ```
- [ ] Add secret scanning step (prevent credential commits)
- [ ] Add lint checks for both projects

**Acceptance:** PR cannot merge without passing tests and 60% coverage.

---

#### S9-04: Performance Optimization 🟡 P2

**Tasks:**
- [ ] Profile app startup time (target: < 3 seconds)
- [ ] Profile AI classification time (target: < 2 seconds per image)
- [ ] Profile encryption time (target: < 1 second for 5MB file)
- [ ] Battery usage profiling (background scanner should use < 5% per day)
- [ ] Network usage optimization (compress before upload where applicable)
- [ ] Memory leak detection (run app for 1 hour with continuous scanning)

**Acceptance:** All performance targets met. No memory leaks detected.

---

### Sprint 9 Definition of Done
- [ ] CA dashboard fully functional with multi-client management
- [ ] 60%+ test coverage across all projects
- [ ] CI/CD blocks merging without passing tests
- [ ] Performance targets met

---

## Sprint 10: 🟣 Alpha/Beta Testing & Public Release Prep

**Duration:** Weeks 19-20 (November 10 – November 23, 2026)  
**Theme:** _"Ship it."_  
**Status:** `NOT STARTED`

### Tickets

#### S10-01: Internal Alpha Testing 🔴 P0

**Tasks:**
- [ ] Deploy to 5-10 internal testers across 3 industries:
  - 2 diagnostic labs
  - 2 CA firms
  - 2 MSMEs (any industry)
- [ ] Create alpha testing checklist:
  - [ ] Onboarding flow (install → permissions → first scan)
  - [ ] Share Sheet flow (WhatsApp → Kavach)
  - [ ] Quick Scan Camera flow
  - [ ] Vault + wipe flow
  - [ ] Secure Share link flow
  - [ ] Compliance Score accuracy
  - [ ] Dashboard access and ROPA generation
  - [ ] Payment flow
- [ ] Collect feedback via structured form
- [ ] Bug triage and fix (5-day sprint)

**Acceptance:** All critical flows tested. No P0 bugs remaining.

---

#### S10-02: DLT & WhatsApp Template Approvals 🔴 P0

**Tasks:**
- [ ] Register DLT templates for SMS (2Factor.in):
  - OTP template: "Your Kavach verification code is {OTP}. Valid for 10 minutes."
  - Consent template: "{Business} has your {DocType} on file. Reply YES to consent."
  - Alert template: "Your compliance score changed: {Score}. Open Kavach to review."
- [ ] Submit WhatsApp Business API message templates:
  - Consent request template
  - Secure share link template
  - Compliance alert template
- [ ] Wait for approvals (typically 3-7 days)
- [ ] Test approved templates end-to-end

**Acceptance:** SMS and WhatsApp templates approved and functional.

---

#### S10-03: Legal & Compliance Documents 🟠 P1

**New files:**
- `docs/legal/privacy_policy.md`
- `docs/legal/terms_of_service.md`
- `docs/legal/dpdp_notice.md`

**Tasks:**
- [ ] Draft Privacy Policy (covering Kavach's own data collection)
- [ ] Draft Terms of Service
- [ ] Draft DPDP Notice for Kavach users (as required by §5)
- [ ] Legal review by qualified counsel
- [ ] Host on kavach.app/privacy, kavach.app/terms, kavach.app/notice
- [ ] Add links in app (Settings → Privacy Policy)
- [ ] Add links in dashboard footer

**Acceptance:** Legal documents reviewed, published, and linked from app and dashboard.

---

#### S10-04: Play Store Listing & Release Build 🔴 P0

**Tasks:**
- [ ] Create Play Store listing:
  - App name: "Kavach — DPDP Compliance for Business"
  - Description: Focused on DPDP compliance, PII protection
  - Screenshots: 5 screens (Discovery, Vault, Secure Share, Score, Dashboard)
  - Privacy Policy URL
  - App category: Business / Productivity
- [ ] If using `MANAGE_EXTERNAL_STORAGE`:
  - Submit declaration form explaining: "Data protection compliance scanner"
  - Justify with DPDP Act requirement
  - Provide video demo of file access usage
- [ ] Generate signed release APK/AAB
- [ ] Internal testing track → Closed testing track
- [ ] Fix any Play Store review feedback

**Acceptance:** App approved on Play Store closed testing track.

---

#### S10-05: Marketing Website & Launch 🟡 P2

**Tasks:**
- [ ] Landing page at kavach.app:
  - Hero: "India's DPDP Compliance OS for Businesses"
  - 3 pillars: Discover → Protect → Prove
  - Pricing table
  - CA Partnership section
  - Free DPDP Health Check CTA
  - Trust signals: encryption standards, audit trail, compliance score
- [ ] Demo video (2 minutes): Share Sheet → Scan → Vault → Secure Share → Score
- [ ] Blog: "Your WhatsApp Has Customer Aadhaar Photos. Here's Why That's a ₹250 Crore Problem."
- [ ] SEO optimization for: "DPDP compliance MSME", "data protection India business"

**Acceptance:** Website live. Demo video published. Blog indexed.

---

### Sprint 10 Definition of Done
- [ ] Alpha testing complete with 5+ testers, zero P0 bugs
- [ ] DLT + WhatsApp templates approved
- [ ] Legal documents published
- [ ] Play Store listing approved (closed testing)
- [ ] Marketing website live

---

## Sprint 10.5: 🟣 Tech Debt Purge (Addressing Audit Gaps)

**Duration:** Week 20.5 (Mid-cycle patch)  
**Theme:** _"Fix the remaining gaps from the Antigravity Security Audit before full scaling."_  
**Status:** `NOT STARTED`

### Tickets

#### S10.5-01: Connect Edge AI (TFLite) 🔴 P0
- Re-enable `tflite_flutter` in pubspec.
- Wire the TFLite models in `AIClassificationService` to replace regex scanning.

#### S10.5-02: Complete Data Principal Rights Portal 🟠 P1
- Build UI/Edge Functions for "Right to Access", "Right to Correct", and "Right to Nominate" (currently only Erasure is supported).

#### S10.5-03: Grievance Redressal UI 🟠 P1
- Connect the `submit-grievance` Edge Function to a frontend UI for users to file DPDP grievances.

#### S10.5-04: Connect PDF/Excel Scanners 🟡 P2
- Call `pdf_extractor.cpp` and `excel_scanner.cpp` from the main `processorLoop` in `native_scanner.cpp`.

#### S10.5-05: Rate Limiting & Testing 🟡 P2
- Add Redis/DB-based rate limiters to `send-otp` and `trigger-consent-bot`.
- Write minimum 20 integration tests for Flutter app.

---

## Sprint 10.8: 🟣 Verification & Execution

**Duration:** Week 20.8  
**Theme:** _"Transform Surety from a storage vault into a secure execution platform."_  
**Status:** `NOT STARTED`

### Tickets

#### S10.8-01: Proprietary Cryptographic e-Signature (Surety Sign) 🔴 P0
- Build a custom Flutter UI for on-screen manual signature drawing or fingerprint capture.
- Generate a Cryptographic Signature (SHA-256 hash + Timestamp + OTP Verification).
- Stamp the visual signature onto the PDF document and vault the sealed file.

#### S10.8-02: Auto-Redaction & Masking (The Black Bar) 🟠 P1
- Enhance TFLite model to locate the first 8 digits of an Aadhaar number on the scanned image.
- Draw an opaque black rectangle over the coordinates before encrypting the image, ensuring UIDAI masking compliance.

#### S10.8-03: Edge OCR Data Extraction 🟡 P2
- Implement `google_mlkit_text_recognition` to read Name, DOB, and PAN number from the ID card.
- Provide a "Copy to Clipboard" interface in the CA Dashboard to eliminate manual data entry.

#### S10.8-04: Direct DigiLocker Integration 🟡 P2
- Integrate DigiLocker API so customers can authenticate their identity and fetch verifiable JSON credentials instead of uploading photos.

---

## The Global 2031 Vision Strategy

To dominate by 2031, Surety (by PrivacyKavach) must leapfrog not just local tools (Complynz, KavachOne, Arrka) but global enterprise platforms (OneTrust, Securiti.ai, Vanta, Sprinto).

| The 2031 Paradigm | How Global Competitors Do It Today | How Surety Does It (Vision 2031) |
|-------------------|-----------------------------|-----------------------------------|
| **Discovery** | Centralized cloud scraping. Requires giving OneTrust access to AWS data lakes. | **Ambient Edge AI.** Models live on the endpoint. Data never leaves the device for discovery. |
| **Proof of Compliance** | Vanta/Sprinto takes screenshots of AWS configs to show auditors. | **Zero-Knowledge Proofs (zk-SNARKs).** Cryptographic math proves compliance without revealing metadata. |
| **Data Retention** | CRON jobs run SQL `DELETE` queries. | **Time-Lock Cryptography.** Decryption keys mathematically disintegrate on the expiry date. |
| **Identity Verification** | IDfy requires customers to upload physical ID photos. | **India Stack (DigiLocker).** Federated identity verification without downloading physical IDs. |
| **Data Subject Rights** | Arrka provides web forms routing to human privacy officers. | **Autonomous AI Agents.** AI verifies WhatsApp requests and deletes data across silos instantly. |

---

## Sprint 11: 💠 Enterprise Scalability (10k Concurrency)

**Duration:** Weeks 21-22  
**Theme:** _"Build the architecture to effortlessly support 10,000+ simultaneous users."_  
**Status:** `COMPLETED`

### Tickets

#### S11-01: Asynchronous Audit Ledger via pgmq 🔴 P0
- Install `pgmq` extension in Supabase.
- Decouple SHA-256 hash chaining from synchronous triggers.
- Create an asynchronous queue processor for `audit_ledger` and `consent_logs` inserts.

#### S11-02: Connection Pooling (Supavisor) 🟠 P1
- Configure Supabase Supavisor for Next.js dashboard and Deno Edge Functions.
- Test connection exhaustion limits and tune pool sizes.

#### S11-03: Smart ML-Scanning Windows (Mobile) 🟠 P1
- Update C++ `inotify` scanner to pause during low battery or active device usage.
- Add network-awareness so heavy AI/file I/O only runs during idle/charging windows.

---

## Sprint 12: 💠 Zero-Touch Cryptography (2031 Vision Part 1)

**Duration:** Weeks 23-24  
**Theme:** _"Disintegrate data cryptographically and learn ambiently."_  
**Status:** `COMPLETED`

### Tickets

#### S12-01: Cryptographic Time-Lock Puzzles 🔴 P0
- Implement retention expiration mathematically. Decryption keys auto-destruct upon the expiry timestamp, removing reliance on database DELETE cron jobs.

#### S12-02: Ambient Edge AI (Federated Learning) 🟠 P1
- Fully integrate the Flower FedProx client in the Flutter app.
- Enable background model updates without PII leaving the device.

---

## Sprint 13: 💠 Autonomous Agents (2031 Vision Part 2)

**Duration:** Weeks 25-26  
**Theme:** _"Eliminate human labor from compliance."_  
**Status:** `COMPLETED`

### Tickets

#### S13-01: Autonomous Compliance Agent 🔴 P0
- Deploy an AI Edge Function that automatically handles Data Principal Rights (e.g., erasure requests), verifies identity, deletes files, and generates certificates instantly.

#### S13-02: Zero-Knowledge Proofs (zk-SNARKs) 🟠 P1
- Implement ZKP generation for the CA Dashboard so audits can verify compliance mathematically without accessing the PII metadata.

#### S13-03: India Stack (DigiLocker) Integration 🟡 P2
- Integrate DigiLocker API to verify identities without ever storing physical Aadhaar/PAN card images.

---

## Sprint 14: 🌐 Zero-Install Remote Web Portal

**Duration:** Weeks 27-28  
**Theme:** _"Bring Zero-Trust edge intelligence to the mobile browser, eliminating app installation friction."_  
**Status:** `NOT STARTED`

### Tickets

#### S14-01: Agent Onboarding Link Generator 🔴 P0
- Build UI in the Flutter app to let the Agent select required documents (e.g., Aadhaar, PAN, Form 16 Sign).
- Edge Function `generate-onboarding-link` that creates a secure, auto-expiring URL and sends it via WhatsApp.

#### S14-02: WASM Edge AI for the Browser 🟠 P1
- Implement an adaptive Next.js mobile web portal.
- Port ML Kit / TFLite models to WebAssembly (WASM) so the browser can automatically scan, tag, and redact photos chosen from the gallery before uploading.

#### S14-03: WebCrypto Encryption & HTML5 Surety Sign 🟠 P1
- Build an HTML5 Canvas for the remote "Glass Pad" signature.
- Implement the `WebCrypto API` to encrypt the payload with ChaCha20-Poly1305 directly in Safari/Chrome.
- Upload the encrypted blob straight to Cloudflare R2 and update the pgmq Ledger.

---

## Appendix A: Cross-Sprint Dependencies

```mermaid
graph LR
    S1[Sprint 1: Crypto] --> S3[Sprint 3: AI + Pipeline]
    S2[Sprint 2: Auth + Permissions] --> S5[Sprint 5: Share Sheet]
    S3 --> S4[Sprint 4: Offline Queue]
    S3 --> S5
    S4 --> S6[Sprint 6: Vault UX]
    S5 --> S8[Sprint 8: Secure Share]
    S7[Sprint 7: Score + ROPA] --> S9[Sprint 9: Testing]
    S6 --> S8
    S8 --> S10[Sprint 10: Launch]
    S9 --> S10
    
    style S1 fill:#EF4444,color:white
    style S2 fill:#EF4444,color:white
    style S3 fill:#F97316,color:white
    style S4 fill:#F97316,color:white
    style S5 fill:#EAB308,color:white
    style S6 fill:#EAB308,color:white
    style S7 fill:#22C55E,color:white
    style S8 fill:#22C55E,color:white
    style S9 fill:#3B82F6,color:white
    style S10 fill:#A855F7,color:white
```

## Appendix B: File Change Tracker

| File | Sprint | Action | Ticket |
|------|--------|--------|--------|
| `.env.securepasswords` | S1 | DELETE from Git history | S1-02 |
| `CREDENTIALS.md` | S1 | DELETE from Git history | S1-02 |
| `.gitignore` | S1 | MODIFY (add secret patterns) | S1-02 |
| `kavach_app/lib/core/constants/app_constants.dart` | S1 | REWRITE (remove defaults) | S1-03 |
| `kavach_app/lib/core/services/encryption_service.dart` | S1 | REWRITE (ChaCha20) | S1-04 |
| `kavach_app/lib/core/services/key_management_service.dart` | S1 | NEW | S1-05 |
| `kavach_app/lib/core/services/r2_storage_service.dart` | S2 | REWRITE (presigned URLs) | S2-01 |
| `supabase/functions/generate-upload-url/index.ts` | S2 | NEW | S2-01 |
| `kavach_app/android/app/src/main/AndroidManifest.xml` | S2, S5 | MODIFY | S2-03, S5-01 |
| `kavach_app/lib/core/services/permission_service.dart` | S2 | NEW | S2-03 |
| `kavach-dashboard/src/middleware.ts` | S2 | MODIFY (remove bypass) | S2-04 |
| `kavach_app/lib/core/services/ai_classification_service.dart` | S3 | REWRITE | S3-01 |
| `kavach_app/android/app/src/main/cpp/native_scanner.cpp` | S3 | MODIFY (connect PDF/Excel) | S3-02 |
| `kavach_app/lib/core/services/vault_service.dart` | S3, S4 | REWRITE | S3-04, S4-02 |
| `kavach_app/lib/core/services/upload_queue_service.dart` | S4 | NEW | S4-01 |
| `supabase/functions/enforce-retention/index.ts` | S4 | NEW | S4-03 |
| `kavach_app/lib/features/share_receiver/*` | S5 | NEW | S5-01 |
| `kavach_app/lib/features/quick_scan/*` | S5 | NEW | S5-02 |
| `kavach_app/lib/features/discover/*` | S5 | NEW | S5-03 |
| `kavach-dashboard/src/app/dashboard/upload/page.tsx` | S5 | NEW | S5-04 |
| `kavach_app/lib/features/vault/*` | S6 | NEW/MODIFY | S6-01 |
| `kavach_app/lib/core/services/compliance_score_service.dart` | S7 | NEW | S7-01 |
| `supabase/functions/compute-compliance-score/index.ts` | S7 | NEW | S7-01 |
| `supabase/functions/generate-ropa/index.ts` | S7 | REWRITE | S7-02 |
| `supabase/migrations/022_grievance_system.sql` | S7 | NEW | S7-03 |
| `supabase/migrations/023_secure_links.sql` | S8 | NEW | S8-01 |
| `supabase/functions/create-secure-link/index.ts` | S8 | NEW | S8-01 |
| `kavach_app/lib/features/secure_share/*` | S8 | NEW | S8-01 |

---

## Appendix C: Risk Register

| Risk | Probability | Impact | Mitigation | Sprint |
|------|-------------|--------|------------|--------|
| TFLite NDK license issue persists | Medium | High | Use ML Kit Text Recognition as fallback | S3 |
| Play Store rejects MANAGE_EXTERNAL_STORAGE | High | Medium | Architecture doesn't depend on it (Share Sheet primary) | S5, S10 |
| DLT template approval delayed | Medium | High | Start approval process in Sprint 4 (don't wait) | S4, S10 |
| Razorpay dependency conflict unresolvable | Medium | Medium | Switch to PhonePe or Cashfree SDK | S8 |
| Supabase Edge Function cold start too slow | Low | Medium | Use Deno Deploy or warm-up cron | S2 |
| WhatsApp Business API template rejected | Medium | Medium | Prepare multiple template variations | S10 |

---

**Document Version:** 1.0  
**Last Updated:** July 5, 2026  
**Next Review:** After Sprint 1 completion
