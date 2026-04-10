# 🏛️ Privacy Kavach: Master Architecture

This document outlines the complete architectural topology of the Privacy Kavach ecosystem. It is divided into four structural layers: High-Level Topology, Data Flow, Event & Control Flow, and Security Architecture.

---

## 1. High-Level System Topology

This diagram shows the major components of the ecosystem and how they interact at a macro level.

```mermaid
graph TD
    %% Clients
    subgraph ClientLayer [Client Layer]
        MobileApp[Flutter Mobile App Android/iOS]
        WebDash[Next.js CA Dashboard Web Platform]
        AppWidget[Android Compliance Widget Native Kotlin]
        WhatsApp[WhatsApp Bot End-User Interactions]
    end

    %% Edge Compute
    subgraph EdgeNetwork [Supabase Edge Network]
        ComputeScore[compute-compliance-score Edge Function]
        GenROPA[generate-ropa Edge Function]
        ZKSnark[generate-zk-proof Edge Function]
        ComplianceAgent[autonomous-compliance-agent Edge Function]
        KeyShredder[shred-expired-keys CRON Edge Function]
        SecureLink[create-secure-link Edge Function]
    end

    %% Core Infrastructure
    subgraph DataStorage [Data & Storage Layer]
        DB[(PostgreSQL Supabase DB)]
        Ledger[(pgmq Audit Ledger)]
        R2[(Cloudflare R2 Encrypted Blob Storage)]
    end

    %% Connections
    MobileApp <--> |gRPC / REST| EdgeNetwork
    MobileApp <--> |PostgREST| DB
    WebDash <--> |PostgREST via Supavisor| DB
    WebDash <--> |REST| EdgeNetwork
    WhatsApp --> |Webhook| ComplianceAgent
    AppWidget --> |Local SharedPreferences| MobileApp
    
    EdgeNetwork --> DB
    EdgeNetwork --> Ledger
    
    MobileApp --> |Direct Encrypted Upload| R2
    WebDash --> |Pre-Signed URL Fetch| R2
```

---

## 2. Data Flow Architecture (The Vaulting Process)

This diagram tracks the lifecycle of a sensitive document (e.g., Aadhaar Card) from the physical world into the cryptographic vault.

```mermaid
sequenceDiagram
    participant Agent as "Loan Agent (Flutter UI)"
    participant ML as "ML Kit Scanner (Native)"
    participant Vault as "VaultService (Local Dart)"
    participant DB as "Postgres (pii_inventory)"
    participant S3 as "Cloudflare R2"
    participant Ledger as "pgmq Audit Ledger"

    Agent->>ML: Taps "Scan Document"
    ML->>ML: Native Edge Detection & Flattening
    ML-->>Agent: Returns Cropped PDF
    
    Agent->>Vault: Selects Purpose & Taps "Secure in Vault"
    
    rect rgb(20, 50, 20)
        Note over Vault: Military-Grade Encryption Phase
        Vault->>Vault: Generates ChaCha20-Poly1305 DEK
        Vault->>Vault: Calculates SHA-256 Hash of PDF
        Vault->>Vault: Encrypts PDF (Ciphertext + MAC)
    end
    
    Vault->>DB: Inserts Metadata & DEK (Key)
    Vault->>S3: Uploads Encrypted Ciphertext Blob
    Vault->>Vault: SECURE WIPE: Deletes Local PDF from RAM
    
    DB->>Ledger: Emit Asynchronous Event (Document Vaulted)
    
    Vault-->>Agent: "Vaulted Successfully"
```

---

## 3. Event & Control Flow (Auditing & Zero-Knowledge Proofs)

This flow demonstrates what happens when a Government Auditor requests proof of DPDP compliance.

```mermaid
graph TD
    %% Actor
    Auditor([Government Auditor])
    DPO([CA Firm DPO])

    %% Flow
    Auditor -- "Demands Compliance Proof" --> DPO
    
    subgraph ZK [ZK Proof Generation]
        DPO -- "Clicks 'Generate zk-SNARK Proof'" --> ZKEdge[generate-zk-proof Edge Function]
        ZKEdge -- "Query Encrypted Metadata" --> DB[(Postgres: pii_inventory)]
        DB -- "Returns Metadata (NO PII)" --> ZKEdge
        ZKEdge -- "Simulates ZK Circuit" --> ZKCompute[Math: Validates Consents & Hashes]
        ZKCompute -- "Creates Cryptographic Proof" --> ProofDoc[ZK Proof Certificate]
    end
    
    subgraph Audit [Audit Ledger Pipeline]
        DPO -- "Clicks 'Generate ROPA'" --> ROPAEdge[generate-ropa Edge Function]
        ROPAEdge -- "Query Queue" --> PGMQ[(pgmq Audit Ledger)]
        PGMQ -- "Return Immutable Hash Chain" --> ROPAEdge
        ROPAEdge -- "Renders HTML" --> ROPADoc[ROPA PDF Report]
    end

    ProofDoc --> Auditor
    ROPADoc --> Auditor
```

---

## 4. Security & Thermal Control Architecture

This illustrates the background protective layers that keep the application unhackable and the physical mobile device running smoothly.

```mermaid
graph LR
    subgraph Hardware [Device Hardware Level]
        Battery[Linux /sys/class/power_supply]
        CPU[Device CPU / NPU]
    end

    subgraph Daemon [Native Daemon native_scanner.cpp]
        ThermalMonitor[Thermal & Battery Monitor]
        AIScheduler[ML Inference Queue]
    end

    subgraph Security [Security Operations]
        KeyShred[Auto Key-Shredding CRON]
        AutoRedact[Auto-Redaction ML]
        FedLearn[Federated Learning Weights]
    end

    %% Thermal Flow
    Battery --> ThermalMonitor
    ThermalMonitor -- "If Battery < 20% or Temp High" --> AIScheduler
    AIScheduler -- "Pause Inference" --> CPU

    %% Security Flow
    CPU --> AutoRedact
    CPU --> FedLearn
    FedLearn -- "Uploads Mathematical Weights ONLY" --> Cloud[(Global AI Model)]
    
    KeyShred -- "Checks Retention Policies (e.g. 8 years)" --> DB[(Postgres)]
    DB -- "If Expired" --> KeyShred
    KeyShred -- "DELETE ChaCha20 Key" --> DB
```

---

## 5. Data Retrieval Flow (View & Print)

This sequence diagram illustrates exactly what happens when a Loan Agent retrieves a vaulted document. Notice how the unencrypted document is never stored on disk, and the audit log is triggered the moment the key is requested.

```mermaid
sequenceDiagram
    participant Agent as "Loan Agent"
    participant App as "Surety App (RAM)"
    participant DB as "Supabase (pii_inventory)"
    participant S3 as "Cloudflare R2"
    participant Ledger as "pgmq Audit Ledger"

    Agent->>App: Taps "View Document" for Client
    
    App->>DB: Request Decryption Key (DEK) & Storage Path
    
    rect rgb(60, 20, 20)
        Note over DB, Ledger: Strict Auditing Phase
        DB->>Ledger: Emit Asynchronous Event (Document Viewed by Agent)
    end
    
    DB-->>App: Returns DEK & Cloudflare R2 URL
    
    App->>S3: Fetch Encrypted Blob
    S3-->>App: Returns Ciphertext (Scrambled Bytes)
    
    rect rgb(20, 50, 20)
        Note over App: Zero-Trust Decryption Phase
        App->>App: Decrypts Ciphertext using DEK (ChaCha20-Poly1305)
        App->>App: Authenticates Poly1305 MAC (Anti-Tamper Check)
    end
    
    App-->>Agent: Renders Clear PDF on Screen
    
    Agent->>App: Taps "Print" or Closes Document
    App->>App: SECURE WIPE: Destroys unencrypted PDF from RAM
```

---

## 6. Competitive Positioning: Security vs. Autonomy

This quadrant chart compares **Privacy Kavach (Surety)** against traditional alternatives used by CA firms and loan agencies. It plots solutions based on their cryptographic security (Y-axis) and their level of compliance automation (X-axis).

```mermaid
quadrantChart
    title Market Positioning: Robustness & Automation
    x-axis "Manual / Reactive" --> "Fully Autonomous AI"
    y-axis "Vulnerable Storage" --> "Zero-Trust Cryptography"
    quadrant-1 "The Future (Market Leaders)"
    quadrant-2 "High Security, Low Automation"
    quadrant-3 "Legacy / Vulnerable"
    quadrant-4 "High Automation, Low Security"
    
    "Privacy Kavach (Surety)": [0.95, 0.95]
    "Google Drive / Dropbox": [0.20, 0.30]
    "Legacy CA Management Software": [0.15, 0.40]
    "Basic e-Sign & Scanner Apps": [0.60, 0.25]
    "Enterprise DLP Software (Symantec)": [0.30, 0.85]
    "Physical Filing Cabinets": [0.05, 0.05]
```

### Feature-by-Feature Competitor Matrix

| Feature | Privacy Kavach (Surety) | Standard Cloud (Drive) | Legacy CA Software | Basic Scanner Apps |
|---------|------------------------|--------------------------|-------------------|--------------------|
| **Encryption** | ChaCha20-Poly1305 (Device-side) | AES-256 (Server-side) | Varies (Usually Server) | None |
| **Audit Trail** | Asynchronous `pgmq` Ledger | Basic Activity Logs | Basic DB Logs | None |
| **Compliance** | 100% Autonomous | Manual | Semi-Manual | None |
| **Data Deletion** | Cryptographic Key Shredding | Soft Delete | Manual Delete | Manual Delete |
| **Edge AI Processing**| Yes (Battery-Aware NPU) | No (Cloud-based) | No | No |
| **ZK-Proofs** | Yes (zk-SNARK simulation) | No | No | No |

---

## 7. Surety Sign (Digital Glass Signature) Workflow

Privacy Kavach completely replaces physical paper contracts. When a Loan Agent needs a signature, they use the "Surety Sign" UI—a premium, Google-level glassy signature pad on the device screen.

```mermaid
sequenceDiagram
    participant Agent as "Loan Agent"
    participant Customer
    participant UI as "Surety Sign UI (Glass Pad)"
    participant Engine as "Crypto Stamp Engine"
    participant Vault as "Vault & Ledger"

    Agent->>UI: Opens Contract PDF on Phone/Tablet
    Agent->>Customer: Hands device to Customer
    
    Customer->>UI: Signs directly on Glass Screen
    UI->>Engine: Captures Stroke Data & Biometric Timing
    
    Engine->>Engine: Injects Vector Signature into PDF
    Engine->>Engine: Computes SHA-256 Hash of signed PDF
    Engine->>Engine: Generates 'Surety QR Code' Stamp
    
    Engine->>UI: Overlays QR Stamp on Document
    
    UI->>Vault: Saves Stamped Document
    Vault->>Vault: Encrypts with ChaCha20-Poly1305
    Vault-->>Customer: (Optional) Sends Secure View Link
```

---

## 8. Customer Document Deletion Workflow (Autonomous Agent)

Privacy Kavach is a "Zero-Touch" system. When a customer demands their data be deleted, no human intervention is required. This sequence shows the Autonomous Agent handling a deletion request via WhatsApp.

```mermaid
sequenceDiagram
    participant Customer
    participant WA as "WhatsApp Webhook"
    participant AI as "autonomous-compliance-agent"
    participant DB as "Supabase (Postgres)"
    participant S3 as "Cloudflare R2"

    Customer->>WA: Texts "Delete my Aadhaar Card"
    WA->>AI: Triggers Edge Function
    
    AI->>AI: NLP parses intent ("Delete", "Aadhaar")
    AI->>DB: Looks up Customer's Vaulted Aadhaar
    
    rect rgb(50, 20, 20)
        Note over AI, DB: Cryptographic Shredding
        AI->>DB: DELETES ChaCha20 Decryption Key
    end
    
    AI->>S3: Issues Delete Command for Blob
    AI->>DB: Logs "Erasure Executed" in pgmq Ledger
    
    AI-->>WA: "Your data has been cryptographically shredded."
    WA-->>Customer: WhatsApp Confirmation Received
```

---

## 9. "5 Steps Ahead" Zero-Touch Feature Hub

A visual mindmap outlining the cutting-edge architectural pillars that place Privacy Kavach years ahead of traditional compliance tools.

```mermaid
mindmap
  root((Privacy Kavach<br/>Zero-Touch Hub))
    Cryptography
      ChaCha20-Poly1305 Local Encryption
      Zero-Knowledge Proofs zk-SNARKs
      Time-Lock Key Shredding
    Edge Intelligence
      Native ML Document Scanner
      Auto-Redaction Core
      Battery-Aware C++ Daemon
    Federated Learning
      Decentralized Model Training
      Zero-Payload Cloud Sync
    Autonomous Compliance
      WhatsApp NLP Deletion Agent
      Dynamic HTML ROPA Generation
      0-100 Real-Time Compliance Score
```

---

## 10. The DigiLocker Zero-Paper Workflow

This flow demonstrates how Privacy Kavach bypasses physical documents entirely by syncing verified credentials directly from the Government of India's DigiLocker APIs into the cryptographic vault.

```mermaid
sequenceDiagram
    participant Customer
    participant App as "Surety App"
    participant Gov as "Govt DigiLocker API"
    participant Vault as "Crypto Vault"

    Customer->>App: Clicks "Import from DigiLocker"
    App->>Gov: Initiates OAuth2 Authentication
    Gov-->>Customer: Prompts for Aadhaar/OTP
    Customer->>Gov: Enters OTP
    Gov-->>App: Returns Access Token
    
    App->>Gov: Requests Verified XML/PDF
    Gov-->>App: Streams Official Document
    
    rect rgb(20, 50, 20)
        Note over App, Vault: Immediate Edge Encryption
        App->>Vault: Encrypts Document (ChaCha20-Poly1305)
    end
    
    Vault->>Vault: Vaults Ciphertext to Cloudflare R2
    App-->>Customer: "Official Document Vaulted Securely"
```

---

## 11. "Kavach Secure Link" 3rd-Party Sharing Workflow

When a CA Firm needs to share a vaulted document with a 3rd party (e.g., an HDFC Bank Manager), they use Secure Links instead of email attachments. This prevents orphaned PDFs from floating around the internet.

```mermaid
sequenceDiagram
    participant Agent as "CA Firm"
    participant Edge as "Secure Link Engine"
    participant Bank as "Bank Manager (3rd Party)"
    participant DB as "Supabase"

    Agent->>Edge: Generates Share Link (Expires in 24h)
    Edge->>DB: Stores Link Metadata & Required Phone No.
    Edge-->>Agent: Returns URL (e.g. kavach.app/share/xyz)
    
    Agent->>Bank: Sends Link via WhatsApp/Email
    Bank->>Edge: Clicks Link
    
    Edge-->>Bank: Prompts for OTP
    Bank->>Edge: Enters OTP received on Phone
    
    rect rgb(20, 50, 20)
        Note over Edge, Bank: Just-in-Time Decryption
        Edge->>Edge: Fetches Blob & DEK
        Edge->>Edge: Decrypts File in Memory
        Edge-->>Bank: Streams PDF to Web Browser
    end
    
    Bank->>Bank: Views Document
    Edge->>DB: Logs "3rd Party View" in pgmq Ledger
```

---

## 12. Real-Time Compliance Scoring Engine

This diagram shows how the background engine acts as an active AI consultant, constantly analyzing the database to give business owners a live `0-100` health score.

```mermaid
sequenceDiagram
    participant CRON as "Nightly CRON trigger"
    participant ScoreEngine as "compute-compliance-score"
    participant DB as "pii_inventory & consents"
    participant Widget as "Android Home Widget"

    CRON->>ScoreEngine: Wake Up (Midnight)
    
    ScoreEngine->>DB: Fetch Vault Metrics
    DB-->>ScoreEngine: Returns: 500 total, 450 Consented, 50 Missing
    
    ScoreEngine->>DB: Fetch Audit Ledger Flags
    DB-->>ScoreEngine: Returns: 0 Breaches, 2 Pending Deletions
    
    rect rgb(30, 41, 59)
        Note over ScoreEngine: The Mathematical Scoring
        ScoreEngine->>ScoreEngine: Deduct -10 for missing consents
        ScoreEngine->>ScoreEngine: Add +5 for zero breaches
        ScoreEngine->>ScoreEngine: Calculate Final Score: 85/100
    end
    
    ScoreEngine->>DB: Update 'tenant_compliance_score'
    DB-->>Widget: Push Notification / Sync Update
    Widget->>Widget: UI turns Orange (Score: 85)
```

---

## 13. Zero-Install Remote Web Portal Workflow

When a customer is remote, forcing them to install an app is poor UX. Privacy Kavach uses an adaptive, browser-based Web Portal for remote document collection and e-signatures. 

The web portal leverages WebAssembly (WASM) to run Edge AI classification and WebCrypto for in-browser encryption *before* anything is uploaded.

```mermaid
sequenceDiagram
    participant Agent as "Loan Agent (App)"
    participant Edge as "Adaptive Portal Engine"
    participant Customer as "Remote Customer (Web)"
    participant AI as "WebAssembly ML"
    participant Vault as "Crypto Vault"

    Agent->>Edge: Selects Required Items (Aadhaar, PAN, Form 16 Sign)
    Edge-->>Customer: WhatsApps Secure Onboarding Link
    
    Customer->>Customer: Opens Link on Safari/Chrome (No App)
    
    rect rgb(30, 41, 59)
        Note over Customer, AI: Auto-Tagging & Edge AI
        Customer->>AI: Taps "Upload All" & Selects Gallery Photos
        AI->>AI: Scans images, auto-tags Aadhaar & PAN
        AI->>AI: Warns if blurry or detects wrong document
    end
    
    rect rgb(50, 20, 20)
        Note over Customer, Edge: HTML5 E-Signature & WebCrypto
        Customer->>Customer: Signs directly on HTML5 Canvas (Glass Pad)
        Customer->>Customer: WebCrypto API Encrypts (ChaCha20) in-browser
    end
    
    Customer->>Vault: Uploads Ciphertext directly to Cloudflare R2
    Vault-->>Agent: Notifies "Remote Onboarding Complete"
```

---

## 14. Zero-Trust Remote Upload Routing Flow (Scenario A vs B)

This diagram outlines the intelligent document collection path. The system dynamically queries app presence via FCM to bypass WhatsApp messaging charges for registered clients (Scenario A), while cleanly falling back to a secure, browser-based Web Crypto upload portal (Scenario B).

![Zero-Trust Remote Upload Routing Flow](secure_upload_flow.png)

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
