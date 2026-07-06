# Play Store & DLT Submission Templates

This document contains the exact text blocks you need to copy-paste when submitting Privacy Kavach to the Google Play Store and when applying for DLT/WhatsApp SMS templates.

---

## 1. Google Play Store Listing

### App Details
**App Name (Max 30 chars):**  
Privacy Kavach

**Short Description (Max 80 chars):**  
DPDP Compliance OS. Securely vault customer Aadhaar/PAN and automate consent.

**Full Description (Max 4000 chars):**  
Privacy Kavach is India's first complete Digital Personal Data Protection (DPDP) Compliance Operating System designed specifically for MSMEs, CA Firms, Diagnostic Labs, and Schools. 

Stop risking ₹250 Crore fines by keeping customer Aadhaar cards, PAN cards, and medical records in your phone gallery or WhatsApp chats. 

**KEY FEATURES:**
🛡️ **Smart Discovery & Vault:** Share files directly from WhatsApp to Kavach. Our on-device AI automatically detects PII (Aadhaar, PAN, Passports), encrypts it with military-grade ChaCha20-Poly1305, and securely wipes the original from your device.
✅ **Automated Consent:** Send DPDP-compliant consent requests directly to your customers via WhatsApp before vaulting their data.
🔗 **Secure Share Links:** Need to share a client's document? Generate an OTP-protected, view-once secure link instead of sending attachments.
📊 **Compliance Score & ROPA:** Instantly generate your Record of Processing Activities (ROPA) and view your real-time compliance score.
🔐 **Immutable Audit Trail:** Every file view, share, and consent grant is permanently recorded in a cryptographic ledger.

Privacy Kavach uses a Zero-Knowledge architecture. Your files are encrypted on your device, and we never have access to your keys or your customers' data.

Protect your business. Comply with the DPDP Act. Build trust with your customers.

---

### App Content Declarations

#### Privacy Policy URL
`https://kavach.app/privacy`

#### Permissions Declaration: `MANAGE_EXTERNAL_STORAGE` (If applicable/used)
**Core Purpose:**  
File Management / Document Security & Compliance

**Video Verification Link:**  
*(Insert YouTube Link demonstrating the Quick Scan and Vaulting process)*

**Justification Text:**  
"Privacy Kavach is a data protection and compliance application designed to help Indian businesses comply with the DPDP Act, 2023. The core functionality of the app requires discovering, encrypting, and securely wiping sensitive Personally Identifiable Information (PII) such as Aadhaar and PAN cards from the device's shared storage. Without broad storage access, the app cannot locate unsecured PII across the device to vault and protect it, which is the primary purpose of the application."

---

## 2. DLT / SMS Templates (2Factor.in / DLT Portal)

**Entity Name:** [Your Registered Business Name]  
**Sender ID:** KAVACH

### Template 1: OTP Verification
**Template Name:** kavach_otp_auth  
**Template Type:** Transactional / Service Implicit  
**Message Text:**  
`Your Kavach secure verification code is {#var#}. Do not share this code. Valid for 10 minutes.`

### Template 2: Consent Request
**Template Name:** kavach_consent_req  
**Template Type:** Service Explicit  
**Message Text:**  
`{#var#} has requested to securely process your {#var#} for the purpose of {#var#}. To grant DPDP consent, click: {#var#} - Privacy Kavach`

### Template 3: Compliance Alert
**Template Name:** kavach_score_alert  
**Template Type:** Service Implicit  
**Message Text:**  
`Kavach Alert: Your compliance score has dropped to {#var#}. Please review expiring consents in your dashboard immediately. - Privacy Kavach`

---

## 3. WhatsApp Business API Templates (Meta Business Manager)

### Template 1: Secure Link Share
**Template Name:** secure_share_link  
**Category:** Utility  
**Language:** English (en)  
**Body text:**  
`🔒 *Kavach Secure Link*
{{1}} has securely shared a document with you.
📄 Document: {{2}}
⏰ Expires in: {{3}}

Please click the button below to verify your identity and view the document. This is a DPDP-compliant secure transfer.`
**Buttons:** 
- [URL Button] Text: `View Secure Document`, URL: `https://kavach.app/view/{{4}}`

### Template 2: DPDP Consent
**Template Name:** dpdp_consent_request  
**Category:** Utility  
**Language:** English (en)  
**Body text:**  
`🛡️ *Data Protection Consent Request*
Hello, {{1}} is using Privacy Kavach to ensure your data is handled securely under the DPDP Act.

They need to securely process your *{{2}}* for the following purpose:
📝 *{{3}}*

Your document will be military-grade encrypted. Do you grant consent for this processing?`
**Buttons:**
- [Quick Reply] Text: `✅ Yes, I Consent`
- [Quick Reply] Text: `❌ No, Decline`
- [URL Button] Text: `View Privacy Rights`, URL: `https://kavach.app/notice`
