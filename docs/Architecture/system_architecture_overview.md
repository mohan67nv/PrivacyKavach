# 🏗️ Surety System Architecture & Workflow Overview

This document breaks down exactly how the platform works end-to-end, answering your questions about data flow, storage, AI, and WhatsApp.

---

## 1. How the Current Workflow Happens (The Journey of a Document)

Here is what happens when a business receives a sensitive document (like an Aadhaar card):

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    actor Staff as "Business Staff"
    participant App as "Surety App (Mobile)"
    participant Supabase as "Supabase (Backend/DB)"
    participant R2 as "Cloudflare R2 (Storage)"
    
    Customer->>Staff: Sends Aadhaar photo via WhatsApp
    Staff->>App: Uses Android "Share" button to send photo to Surety
    
    rect rgb(30, 41, 59)
    Note over App: 🧠 LOCAL EDGE PROCESSING
    App->>App: TFLite AI scans image (Detects Aadhaar)
    App->>App: Encrypts image with ChaCha20-Poly1305
    end
    
    App->>Supabase: Requests secure Upload URL
    Supabase-->>App: Returns signed R2 URL
    App->>R2: Uploads *Encrypted* Payload
    
    App->>Supabase: Saves Metadata (File Hash, ID type)
    Supabase-->>Supabase: Creates Immutable Audit Log
    
    App->>App: 🗑️ Securely Wipes original photo from phone gallery
```

### The Steps:
1. **Discovery:** The staff receives a file and "Shares" it to the Surety App (or uses the Quick Scan camera).
2. **Local AI Detection:** The app's Edge AI determines if it's PII (e.g., Aadhaar, PAN) and assigns a confidence score.
3. **Local Encryption:** The app encrypts the file locally on the phone. **Unencrypted data never leaves the device.**
4. **Cloud Upload:** The encrypted file is uploaded to Cloudflare R2.
5. **Metadata Logging:** A record is added to the Supabase PostgreSQL database (containing only metadata, no raw PII).
6. **Secure Wipe:** The app overwrites the original file on the phone with random bytes and deletes it, removing the liability from the staff's personal device.

---

## 2. Where is the Data Stored?

Data storage is strictly decoupled to ensure zero-knowledge security:

*   **Encrypted Files 📦 (Cloudflare R2):** The actual payloads (images, PDFs) are stored in Cloudflare R2 Object Storage. Because they were encrypted on the phone, even if a hacker breaches Cloudflare R2, all they see is random cryptographic noise. They cannot see the Aadhaar cards.
*   **Metadata & Audit Logs 🗄️ (Supabase PostgreSQL):** Supabase stores non-sensitive metadata: the file hash, the document type (e.g., "Aadhaar"), the time it was vaulted, and the Consent Hash Chain. It **does not** store the raw images or raw text of the documents.
*   **Decryption Keys 🔑 (KMS/Supabase Vault):** Master tenant keys are managed securely. Individual file keys are derived dynamically using HKDF math, so there is no massive database of keys sitting next to the files.

---

## 3. Where and How Does Federated Learning (FL) Work?

In traditional AI, you send all the user photos to a central server to train the model. Under the DPDP Act, this is illegal without explicit consent. **Federated Learning (FL) solves this by reversing the process.**

```mermaid
graph TD
    subgraph "Edge Devices (Employee Phones)"
        A[Surety App 1] -->|Trains Locally| B(Updated Weights)
        C[Surety App 2] -->|Trains Locally| D(Updated Weights)
        E[Surety App 3] -->|Trains Locally| F(Updated Weights)
    end
    
    subgraph "FL Server (Python/Flower)"
        B -.->|Sends Math, Not Photos| G[Aggregator]
        D -.->|Sends Math, Not Photos| G
        F -.->|Sends Math, Not Photos| G
        G --> H[New Global Smarter AI Model]
    end
    
    H -.->|Pushes smarter model back to apps| A
    H -.->|Pushes smarter model back to apps| C
    H -.->|Pushes smarter model back to apps| E
```

**How it works:**
1. The Surety app contains a base AI model (TFLite).
2. When the staff scans documents, the AI learns locally on their phone.
3. Periodically, the phone sends **mathematical weight updates** (numbers representing what it learned) to the FL Server. **The photos never leave the phone.**
4. The FL Server averages the math from thousands of phones to create a "smarter" global model, and pushes the smart model back down to everyone.

---

## 4. What Happens in WhatsApp?

WhatsApp plays two completely different roles depending on the size of the business.

### Scenario A: Small Business (The Consent Bot)
If a small business uses normal WhatsApp:
1. Staff vaults the document via the Surety App.
2. Supabase triggers the **Consent Bot** (via Gupshup/2Factor).
3. The bot messages the customer on WhatsApp: *"Hi, [Business] has vaulted your Aadhaar securely. Reply YES to allow processing, or NO to delete."*
4. The customer replies, and the consent is recorded in our database.

### Scenario B: Enterprise (WhatsApp Business API)
If the business uses the official WhatsApp Business API:
1. The customer sends their Aadhaar to the Business's WhatsApp number.
2. Because we are integrated with the API, **the payload hits our servers directly before it ever reaches the employee's phone.**
3. We encrypt it, vault it, send the customer a consent receipt, and send the employee a safe "metadata-only" notification.
4. The employee never actually downloads the Aadhaar card to their phone gallery.

---

## 5. What is the Exact Role of the Surety App?

The Surety Mobile App is the **"Intelligent Edge Node"**. Its job is to act as the physical firewall between the messy real world (WhatsApp galleries, downloads) and the clean, compliant cloud vault.

**Key Responsibilities of the App:**
1. **The Ingestion Point:** It provides the UI to scan, share, or capture documents.
2. **The Security Enforcer:** It does all encryption locally. It refuses to upload unencrypted data.
3. **The Janitor (Secure Wipe):** It is responsible for scrubbing the liability (the original file) off the Android filesystem.
4. **The Blind Vault Reader:** It allows authorized staff to view the vaulted documents temporarily. When a staff member wants to view an Aadhaar card, the app downloads the encrypted blob, decrypts it *in RAM* (memory only), displays it on the screen with anti-screenshot protection, and destroys it when the screen is closed. It never saves the decrypted file back to the phone's storage.
5. **Secure Share Generator:** Instead of staff forwarding an Aadhaar card on WhatsApp, the app generates a self-destructing, password-protected web link that they can share instead.
