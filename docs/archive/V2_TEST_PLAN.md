# Kavach V2 Enterprise Upgrade - Test Plan

## Phase 5: Testing & Verification

### 1. Database Verification

#### RLS Policy Tests
```sql
-- Test CA can only see own tenant data
SET LOCAL role = 'authenticated';
SET LOCAL request.jwt.claims = '{"sub": "<ca_user_id>"}';
SELECT * FROM profiles; -- Should only return own tenant

-- Test staff can only see allowed data
SET LOCAL request.jwt.claims = '{"sub": "<staff_user_id>"}';
SELECT * FROM pii_inventory; -- Should filter by permissions
```

#### Hash Chain Integrity
```sql
-- Verify audit ledger hash chain
SELECT
  sequence_number,
  action_type,
  previous_hash,
  current_hash,
  LAG(current_hash) OVER (ORDER BY sequence_number) as expected_prev
FROM audit_ledger
WHERE previous_hash != LAG(current_hash) OVER (ORDER BY sequence_number)
  AND sequence_number > 1;
-- Should return 0 rows if chain is intact
```

---

### 2. Flutter App Tests

#### UserType Detection
```dart
// Test in Flutter DevTools
final profile = await supabase.from('profiles').select().single();
final userType = UserType.fromString(profile['user_type']);
final permissions = UserPermissions.fromProfile(profile);

assert(permissions.canManageStaff == (userType == UserType.ca));
assert(permissions.canScanDocuments == (profile['rbac_role'] != 'viewer'));
```

#### Authenticator Service
1. Enable 2FA in CA profile settings
2. Attempt web login → should trigger push notification
3. Approve on app with biometric → web should redirect to dashboard
4. Deny on app → web should show "Access Denied"

#### Remote Wipe
1. CA triggers remote wipe for staff member
2. Staff app receives FCM notification
3. App deletes local vault data
4. App reports completion to server

---

### 3. Dashboard Route Tests

| Route | User Type | Expected Behavior |
|-------|-----------|-------------------|
| `/dashboard` | CA | Full access, all menu items |
| `/dashboard` | Staff (editor) | Limited menu, own documents only |
| `/dashboard` | Staff (viewer) | Read-only, minimal menu |
| `/dashboard/owner` | Business Owner | Transparency view, CA access logs |
| `/dashboard/team` | CA | Full RBAC management |
| `/dashboard/team` | Staff | Access denied |
| `/dashboard/ca/erasure-requests` | CA | Full erasure management |
| `/u/[linkCode]` | Public | Upload form with consent |

---

### 4. Edge Function Tests

#### generate-upload-link
```bash
curl -X POST $SUPABASE_URL/functions/v1/generate-upload-link \
  -H "Authorization: Bearer $CA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "clientName": "Test Client",
    "clientPhone": "9876543210",
    "purposeCode": "GST_FILING"
  }'
# Expected: { success: true, linkCode: "...", fullUrl: "..." }
```

#### process-web-upload
```bash
curl -X POST $SUPABASE_URL/functions/v1/process-web-upload \
  -F "linkCode=test-client-2024-abc123" \
  -F "file_0=@test-document.pdf"
# Expected: { success: true, filesUploaded: 1, consentId: "..." }
```

#### 2fa-challenge
```bash
# Create challenge
curl -X POST $SUPABASE_URL/functions/v1/2fa-challenge/create \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "<user_id>",
    "sessionType": "web_login",
    "contextTitle": "Dashboard Login"
  }'
# Expected: { challengeId: "...", challengeToken: "...", expiresAt: "..." }

# Check status
curl "$SUPABASE_URL/functions/v1/2fa-challenge/check-status?challengeId=<id>"
# Expected: { status: "pending" | "approved" | "denied" }
```

#### remote-wipe
```bash
curl -X POST $SUPABASE_URL/functions/v1/remote-wipe \
  -H "Authorization: Bearer $CA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{ "staffId": "<staff_id>", "reason": "End of employment" }'
# Expected: { success: true, message: "Remote wipe triggered" }
```

#### generate-deletion-certificate
```bash
curl -X POST $SUPABASE_URL/functions/v1/generate-deletion-certificate \
  -H "Content-Type: application/json" \
  -d '{ "erasureRequestId": "<request_id>" }'
# Expected: { certificateId: "DPDP-DEL-...", certificateUrl: "...", hash: "..." }
```

---

### 5. End-to-End User Flow Tests

#### CA Partner Flow
1. ✅ Login to dashboard
2. ✅ View all clients (Kavach + non-Kavach)
3. ✅ Generate upload link for new client
4. ✅ Share link via WhatsApp
5. ✅ See uploaded documents in vault
6. ✅ Manage staff with RBAC
7. ✅ Trigger remote wipe for departing staff
8. ✅ Process erasure request
9. ✅ Generate deletion certificate

#### Staff Member Flow
1. ✅ Login (if 2FA enabled, approve on app)
2. ✅ See only assigned client categories
3. ✅ Scan documents (if editor role)
4. ✅ Cannot access staff management
5. ✅ Cannot see other staff's documents

#### Business Owner Flow
1. ✅ Login to owner dashboard
2. ✅ See compliance score
3. ✅ View CA access log (transparency)
4. ✅ Request data deletion
5. ✅ Receive deletion certificate

#### Non-Kavach Client Flow
1. ✅ Receive upload link via WhatsApp/email
2. ✅ Open public upload page
3. ✅ Read and accept consent
4. ✅ Upload documents
5. ✅ See confirmation with DPDP notice

#### WhatsApp Consent Flow
1. ✅ Receive consent request message
2. ✅ Reply "1" to agree / "3" to delete
3. ✅ System updates consent status
4. ✅ If delete: system processes erasure

---

### 6. DPDP 2026 Compliance Checklist

| Requirement | Implementation | Status |
|------------|----------------|--------|
| Consent before collection | consent_artifacts table | ✅ |
| Right to access | Owner dashboard access logs | ✅ |
| Right to correction | PII update with audit log | ✅ |
| Right to erasure | erasure_requests workflow | ✅ |
| Data portability | Export functionality | 🔄 |
| Purpose limitation | purpose_code on all data | ✅ |
| Data minimization | Auto-delete after TTL | ✅ |
| Security safeguards | Encryption, RLS, 2FA | ✅ |
| Breach notification | Anomaly detection | ✅ |
| Audit trail | Immutable hash-chain ledger | ✅ |

---

### 7. Migration Commands

```bash
# Apply all migrations
cd supabase && supabase db push

# Verify tables created
supabase db diff

# Deploy Edge Functions
supabase functions deploy generate-upload-link
supabase functions deploy process-web-upload
supabase functions deploy 2fa-challenge
supabase functions deploy remote-wipe
supabase functions deploy generate-deletion-certificate
```

---

### 8. Test Credentials

| User Type | Email | Password | Notes |
|-----------|-------|----------|-------|
| CA Partner | ca@test.com | test123 | Full access |
| Staff Admin | staff-admin@test.com | test123 | RBAC: admin |
| Staff Editor | staff-editor@test.com | test123 | RBAC: editor |
| Staff Viewer | staff-viewer@test.com | test123 | RBAC: viewer |
| Business Owner | owner@test.com | test123 | Transparency view |

---

## Verification Sign-off

- [ ] Database migrations applied successfully
- [ ] RLS policies verified
- [ ] Hash chain integrity confirmed
- [ ] All Edge Functions deployed
- [ ] CA flow tested end-to-end
- [ ] Staff RBAC tested
- [ ] Owner transparency tested
- [ ] Non-Kavach upload tested
- [ ] WhatsApp consent flow tested
- [ ] 2FA flow tested
- [ ] Remote wipe tested
- [ ] Deletion certificate generated
- [ ] DPDP compliance checklist complete
