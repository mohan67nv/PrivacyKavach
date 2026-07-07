# Implementation Plan - Secure Upload & Onboarding System (Vision 2031)

This plan details the implementation of the Secure Upload portals (`/onboard/[token]` and `/u/[linkCode]`), integration with the WhatsApp Gupshup Bot, and the intelligent routing system that detects native app presence (FCM) to maximize security and eliminate messaging fees.

---

## 1. Vision & Architecture (Vision 2031 Leap)

To maintain a competitive edge, the system will support two modes of remote document collection with client-side Zero-Knowledge safeguards:

```mermaid
graph TD
    Agent[Agent Requests Documents] --> CheckApp{Surety App Installed?}
    CheckApp -- Yes (Scenario A) --> Push[FCM Push Notification]
    Push --> OpenApp[Opens Native Surety App]
    OpenApp --> NativeScan[C++ Scan & On-Device Encryption]
    NativeScan --> R2[Direct to Cloudflare R2]
    
    CheckApp -- No (Scenario B) --> RouteGen[Generate Web Link]
    RouteGen --> WS[WhatsApp Link via Gupshup]
    WS --> OpenWeb[Opens Web Portal]
    OpenWeb --> Type{Portal Type}
    Type -- Onboard --> OnboardUI[onboard/token: E-Signature + WebCrypto]
    Type -- Upload --> UploadUI[u/linkCode: Checkbox + WebCrypto]
    OnboardUI --> WebCrypt[In-Browser ChaCha20-Poly1305]
    UploadUI --> WebCrypt
    WebCrypt --> R2
```

---

## 2. Core Functional Requirements

### Scenario A: Surety App Installed (Zero-Cost, Zero-Trust Channel)
*   **Trigger:** The backend checks the `profiles` table to see if the target `client_phone` is registered with an active device (`has_kavach_app = true` and `fcm_token` is present).
*   **Routing:** Bypass the WhatsApp/SMS channel to eliminate Gupshup messaging fees.
*   **User Flow:**
    1. Send a silent FCM push notification containing request metadata (needed documents, expiration).
    2. Customer taps the notification to open the native **Surety Mobile App**.
    3. Biometric check (FaceID/Fingerprint) authenticates the client.
    4. Client scans/selects documents -> Native C++ scanner detects PII, performs on-device auto-redaction (masking Aadhaar first 8 digits), encrypts it using ChaCha20, and uploads it directly to the Cloudflare R2 bucket.

### Scenario B: Web Clients (Fallback Channel)
*   **Trigger:** No active `fcm_token` or device is registered for the target phone number.
*   **Routing:** The backend generates the secure link and sends a WhatsApp notification via the Gupshup API template.
*   **Consent Mechanics & Interface Split:**
    1.  **Onboarding Portal (`/onboard/[token]`)**: Used for client enrollment or document signing. User uploads documents and draws their signature on the **E-Signature canvas**. The drawn signature is cryptographically stamped onto the PDF, serving as the legal consent under the DPDP Act 2023. No checkbox is required.
    2.  **Upload Portal (`/u/[linkCode]`)**: Used for simple file requests (like bank statements). Drag-and-drop uploads + a **Consent Checkbox**. Checking the box and uploading files registers a digital consent artifact.
    3.  **WhatsApp Consent Bot**: Triggers *only* for offline/manual uploads where the client is not actively on a webpage (e.g. manual agent upload or in-person scanner capture), asking them to reply `1` (Agree) or `3` (Delete) to verify.

---

## 3. Database & API Changes

### Database Changes (`supabase/migrations/`)
We will modify the `upload_links` table to track portal type and constraints:
```sql
ALTER TABLE upload_links 
  ADD COLUMN portal_type TEXT DEFAULT 'upload' CHECK (portal_type IN ('onboard', 'upload')),
  ADD COLUMN required_docs TEXT[] DEFAULT '{}',
  ADD COLUMN requires_signature BOOLEAN DEFAULT false;
```

### Next.js API Routes (`kavach-dashboard/src/app/api/`)

#### [NEW] [route.ts](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach-dashboard/src/app/api/upload-link/%5BlinkCode%5D/route.ts)
*   **GET `/api/upload-link/[linkCode]`**:
    *   Initialize Supabase with the Service Role key to query `upload_links` (bypassing public RLS limits).
    *   Join with the `tenants` table to fetch the firm name (`tenants.business_name`).
    *   Verify status is `active` and current timestamp is less than `expires_at`.
    *   Return details matching the React interface.

#### [NEW] [route.ts](file:///home/mnvgowda/MNVProjects/PrivacyKavach/kavach-dashboard/src/app/api/process-web-upload/route.ts)
*   **POST `/api/process-web-upload`**:
    *   Receive the `multipart/form-data` payload containing files and `linkCode`.
    *   Forward the payload to the Supabase Edge Function `process-web-upload` using the service role key for authentication.

---

## 4. Vision 2031 Cryptographic Upgrades (Security Leap)

To achieve client-side zero-trust, we will utilize **WebCrypto API** inside `/onboard/[token]` and `/u/[linkCode]` to encrypt files directly in the customer's browser before transmission:
*   The browser generates a transient symmetric key.
*   Encrypts the files using **ChaCha20-Poly1305** or **AES-GCM (256-bit)**.
*   Uploads only the encrypted blob directly to R2.
*   The decryption key is encrypted with the CA firm's public key (stored in profiles) so that only the designated CA can decrypt it. The dashboard server never sees raw files.

---

## 5. Verification Plan

### Automated Tests
1.  **Build Check:** Compile the dashboard to ensure TypeScript validation and production bundler pass:
    ```bash
    npm run build
    ```
2.  **API Verification:** Mock database values and execute local curl calls to `/api/upload-link/[linkCode]` to verify correct response formats.

### Manual Verification
1.  **Link Generator:** Generate a link from `/dashboard/generate-link` and check that the domain matches the host URL dynamically.
2.  **Portal Rendering:** Open `/onboard/[token]` and `/u/[linkCode]` on the dev server, verify custom headers, consent layouts, and check that document uploader functions successfully.
