# Internal Alpha Testing Plan

**Phase 1 Target:** 5-10 Internal Testers  
**Timeline:** 1 Week (Sprint 10)

## Tester Cohort
We are recruiting a diverse subset of typical Privacy Kavach users:
1.  **Diagnostic Labs (2 Testers)** - To verify heavy image scanning (prescriptions, reports).
2.  **Chartered Accountant Firms (2 Testers)** - To verify multi-tenant capabilities, heavy PDF/Excel use, and ROPA generation.
3.  **General MSMEs (2 Testers)** - Typical retail or agency use cases.

## Testing Checklist

Each tester will be asked to perform the following core workflows and provide feedback.

### 1. Onboarding & Setup
- [ ] Install the provided APK.
- [ ] Successfully grant all requested permissions (Storage, Notifications, Biometrics).
- [ ] Log in / Register a test tenant account.
- [ ] View the dashboard and ensure no errors are present on fresh launch.

### 2. Discover & Vault Flow
- [ ] **WhatsApp Share Sheet:** Receive an image on WhatsApp, long press -> Share -> Privacy Kavach.
- [ ] **Quick Scan:** Open Kavach -> use the camera to scan a physical Aadhaar or PAN card.
- [ ] Verify that the AI classifier correctly detects the PII Type.
- [ ] Accept the vault prompt and verify that the file encrypts and disappears from the gallery.

### 3. Consent Flow
- [ ] Trigger a vaulting process for a known contact with a phone number.
- [ ] Verify that the WhatsApp/SMS consent request is sent and received.
- [ ] Click "I Agree" on the simulated consent link.
- [ ] Verify that the consent hash chain updates correctly in the Audit Ledger.

### 4. Prove Flow (Dashboard)
- [ ] Log into the web dashboard.
- [ ] Check that the Compliance Score updates correctly after vaulting files.
- [ ] Generate a Record of Processing Activities (ROPA) PDF.
- [ ] Verify that the secure share links can be generated and work across devices.

### 5. CA Partner Flow (For CA Testers Only)
- [ ] Invite a dummy client from the CA dashboard.
- [ ] Verify that the client is isolated in their own tenant.
- [ ] Verify that the CA can view aggregated client compliance without reading raw client documents.

## Bug Reporting
All bugs should be reported with:
1.  Device Model & OS Version.
2.  Clear Steps to Reproduce.
3.  Screenshots or Screen Recordings if applicable.
4.  Severity (Blocker, High, Medium, Low).
