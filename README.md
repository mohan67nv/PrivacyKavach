# 🛡️ Privacy Kavach

> **India's First Enterprise-Grade DPDP Compliance Platform for 7.5 Crore MSMEs**

[![License](https://img.shields.io/badge/License-Proprietary-blue.svg)](LICENSE)
[![Flutter](https://img.shields.io/badge/Flutter-3.x-02569B.svg?logo=flutter)](https://flutter.dev)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000.svg?logo=next.js)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E.svg?logo=supabase)](https://supabase.com)

---

## 🎯 What is Kavach?

Kavach automatically **detects, encrypts, and vaults sensitive PII documents** (Aadhaar, PAN, Passports, Bank Statements, Medical Reports) from WhatsApp, Camera, and Downloads — ensuring DPDP Act 2023/2026 compliance with **zero manual effort**.

### Key Features

- 🔍 **Auto-Detection**: AI-powered scanner monitors WhatsApp, Camera, Downloads, Screenshots
- 🔐 **Military-Grade Encryption**: ChaCha20-Poly1305 encryption before cloud upload
- ☁️ **Secure Vault**: Cloudflare R2 storage with per-tenant encryption keys
- ✅ **Legal Consent**: WhatsApp bot obtains customer consent in 22 Indian languages
- 🗑️ **Auto-Wipe**: Securely deletes local copies after vaulting
- 📊 **Compliance Dashboard**: Real-time compliance scoring and reporting

---

## 🏗️ Architecture

```
kavach/
├── kavach_app/          # Flutter Mobile App (Android/iOS)
│   ├── lib/             # Dart code
│   └── android/cpp/     # C++ Native Scanner (inotify)
├── kavach-dashboard/    # Next.js Web Dashboard
├── supabase/            # Database & Edge Functions
├── fl-server/           # Federated Learning Server
└── .github/workflows/   # CI/CD Pipeline
```

### Tech Stack

| Component | Technology |
|-----------|------------|
| Mobile App | Flutter 3.x + Riverpod 2.0 |
| Native Scanner | C++ (Android NDK + inotify) |
| AI Detection | LiteRT (TensorFlow Lite) |
| Encryption | ChaCha20-Poly1305 (libsodium) |
| Database | Supabase (PostgreSQL 15+) |
| Cloud Storage | Cloudflare R2 |
| Web Dashboard | Next.js 15 + Tailwind + shadcn/ui |
| WhatsApp Bot | Gupshup / Meta Cloud API |

---

## 🎯 Target Industries (13+)

| Industry | Document Types |
|----------|---------------|
| 🏥 Diagnostic Labs | Aadhaar, Medical Reports, Insurance Cards |
| 🏨 Hospitals & Clinics | Patient IDs, Medical Records, Prescriptions |
| 📋 CA Firms | PAN, Bank Statements, ITR, GST Documents |
| ✈️ Visa Agents | Passports, Visa Documents, Travel Insurance |
| 🏠 Real Estate | Aadhaar, PAN, Property Documents |
| 💎 Jewelry Shops | KYC Documents, ID Proofs |
| 🏦 NBFCs & Finance | Loan Documents, Income Proofs |
| 🎓 Schools & Coaching | Student IDs, Parent KYC |
| 💒 Marriage Bureaus | Biodata, ID Proofs |
| 🛒 E-commerce | Customer KYC, Delivery Addresses |

---

## 🚀 Quick Start

### Prerequisites

- Flutter 3.x SDK
- Node.js 18+
- Docker (for FL server)
- Supabase CLI
- Android Studio (for NDK)

### 1. Clone & Setup

```bash
git clone https://github.com/privacykavach/kavach.git
cd kavach
cp .env.example .env
```

### 2. Configure Environment

Edit `.env` with your credentials:
- Supabase URL & Keys
- Cloudflare R2 credentials
- Gupshup WhatsApp API key

### 3. Run Mobile App

```bash
cd kavach_app
flutter pub get
flutter run
```

### 4. Run Web Dashboard

```bash
cd kavach-dashboard
npm install
npm run dev
```

### 5. Deploy Supabase

```bash
cd supabase
supabase db push
supabase functions deploy
```

---

## 📱 Mobile App Features

### Role-Based Dashboards

| Role | View | Capabilities |
|------|------|--------------|
| Solo Owner | Simple Compliance | Full vault access, settings |
| Enterprise Owner | Full Bento Grid | Team management, analytics |
| Enterprise Staff | Blind Vault | Can only see own uploads |
| CA Partner | Mobile Summary | Quick client stats |

### Security Features

- 🔒 Biometric authentication required for vault access
- 📵 Anti-screenshot protection (FLAG_SECURE)
- 🧹 RAM-only decryption (never saved to disk)
- ⏰ Auto-close after 5 minutes of inactivity

---

## 🌐 Web Dashboard Views

### CA View
- Multi-client compliance overview
- Risk heatmap by industry
- Commission tracking
- Audit request management

### Enterprise View
- Staff anomaly monitoring
- Department breakdown
- Security timeline
- Team management

### Solo View
- Compliance pulse
- Quick stats
- Simple vault access
- Certificate downloads

---

## 📜 DPDP Act 2023 Compliance

Kavach ensures compliance with:

- ✅ **Section 4**: Lawful purpose for data collection
- ✅ **Section 5**: Notice before collection
- ✅ **Section 6**: Consent management
- ✅ **Section 8**: Data retention limits
- ✅ **Section 11**: Right to erasure
- ✅ **Section 12**: Grievance redressal

---

## 🔒 Security Architecture

Kavach implements a **multi-layered security model** to protect staff (on-device), business (dashboard), and data (cloud).

### 1. On-Device Security (C++ Native Engine)

| Feature | Technology | Purpose |
|---------|------------|---------|
| **Native C++ Memory Isolation** | Android NDK + inotify | Scans run in secure, isolated memory space |
| **On-Device AI** | LiteRT (TensorFlow Lite) | Documents classified locally - no images sent to cloud |
| **Biometric Binding** | Fingerprint/FaceID | Every sensitive action requires fresh biometric scan |
| **Secure Enclave Storage** | HSM-backed storage | Temp data stored in hardware security module |

### 2. Network & Cloud Security

| Feature | Technology | Standard |
|---------|------------|----------|
| **Encryption at Rest** | AES-256 | Bank/Military grade |
| **Encryption in Transit** | TLS 1.3 | Impossible to intercept on public WiFi |
| **Sovereign Hosting** | E2E Networks / Hetzner India | Data never leaves Indian borders |
| **Cryptographic Salting** | Per-tenant unique salts | One vault breach doesn't affect others |

### 3. Dashboard & CA Oversight (Zero Trust)

| Feature | Implementation | Goal |
|---------|----------------|------|
| **RBAC** | Role-Based Access Control | CAs see scores, not raw photos without time-bound approval |
| **Immutable Logs** | WORM Database | Every click recorded, even admin cannot delete |
| **Session Pinning** | 15-min timeout | Prevents unauthorized access in shared offices |
| **IP Whitelisting** | Enterprise-only | Restrict to office WiFi only |

### 4. Regulatory Safeguards

| Feature | Implementation | Purpose |
|---------|----------------|---------|
| **WhatsApp Consent Artifacts** | Tamper-proof OTP | Valid consent receipt for every scan |
| **Point-in-Time Recovery** | PITR backups | Restore to any second in time |
| **Automated DPO Reporting** | Breach flagging | Auto-prepares report for Data Protection Officer |

### 5. Federated Learning (Privacy by Design)

- AI model trains **on-device only**
- Only **model gradients** (not data) are shared
- Your photos **never leave your phone**
- Differential privacy applied to all updates

### Security Summary Table

| Protection Level | Technology | Legal Goal |
|------------------|------------|------------|
| **Mobile App** | C++ Native + Biometrics | Prevent Local Leaks |
| **Cloud Vault** | AES-256 + Indian Hosting | Data Sovereignty |
| **CA Dashboard** | RBAC + Immutable Logs | Accountability |
| **Customer Bot** | WhatsApp OTP + Consent | Valid Consent |

---

## 📞 Support

- Email: support@privacykavach.com
- WhatsApp: +91-XXXXXXXXXX
- Documentation: https://docs.privacykavach.com

---

## 📄 License

Copyright © 2024 Privacy Kavach. All rights reserved.

This software is proprietary and confidential. Unauthorized copying, distribution, or use is strictly prohibited.
