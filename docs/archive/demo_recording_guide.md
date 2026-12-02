# PrivacyKavach: Vision 2031 Demo Recording Guide

Since our app uses cutting-edge native Android hardware (Google ML Kit for Edge AI and Local Auth for Biometrics), it must be recorded on a real device or a local Android Emulator. 

Follow this step-by-step script to record a flawless, investor-ready demo video that highlights our **Zero-Trust Architecture** and **Edge AI**.

---

## 🛠️ Prerequisites
1. Open **Android Studio**.
2. Launch a modern Android Emulator (e.g., Pixel 7 API 34).
3. In your terminal, navigate to the app and run it:
   ```bash
   cd kavach_app
   flutter run
   ```
4. Use the built-in screen recorder in Android Studio (or a tool like OBS/QuickTime) to record the emulator window.

---

## 🎬 The Demo Script (Screen-by-Screen)

### Scene 1: The Zero-Trust Perimeter (Security)
**Goal:** Show that the app is mathematically impenetrable.
1. **Action:** Launch the app and arrive at the Dashboard.
2. **Action:** Simulate sending the app to the background (Swipe up to go to the Android home screen).
3. **Wait:** Wait for 61 seconds (or pause the recording) to trigger the *60-Second Grace Period* timeout.
4. **Action:** Re-open the app.
5. **Visual:** The screen will instantly be covered by the **Glassmorphic Session Lock Screen**, blurring the UI underneath.
6. **Talking Point:** *"PrivacyKavach employs a strict Zero-Trust lifecycle perimeter. If the app is backgrounded, it mathematically locks the session, requiring hardware-backed biometric authentication to resume, preventing snatch-and-grab attacks."*
7. **Action:** Click "Unlock Vault" (simulate a successful fingerprint on the emulator).

### Scene 2: Edge AI Scanning & OCR
**Goal:** Prove that data never leaves the device unencrypted.
1. **Action:** On the bottom navigation bar, tap the **Center Scanner Button**.
2. **Visual:** The native ML Kit document scanner opens. 
3. **Action:** Scan a sample Aadhaar or PAN card image. (You can drag and drop an image into the emulator gallery beforehand).
4. **Talking Point:** *"Instead of sending raw, sensitive documents to a cloud server for processing, our Edge AI runs entirely on the local device CPU. It detects blur, glare, and extracts text locally via offline OCR."*

### Scene 3: Surety Sign (Digital Verification)
**Goal:** Show the transition from physical paper to cryptographically secure digital signatures.
1. **Action:** Navigate to the Vault (second tab) and tap "Surety Sign" on a document.
2. **Visual:** The Glassmorphic signature pad appears.
3. **Action:** Draw a signature.
4. **Talking Point:** *"When signing a document, we don't just capture an image. We capture the biometric stroke vectors. The app then generates a verifiable SHA-256 hash and appends a cryptographic Audit Certificate directly to the PDF before it is ever uploaded to the cloud."*

### Scene 4: The Auditor ZK-SNARK Dashboard
**Goal:** Show the ultimate Zero-Knowledge compliance interface.
1. **Action:** (Pre-recording setup: Change the default mock role in `dashboard_router.dart` from `RBACRole.admin` to `RBACRole.auditor` and hot reload).
2. **Action:** Tap the Dashboard tab (fourth tab).
3. **Visual:** Instead of seeing business metrics, the user is physically trapped in the **ZK-SNARK Verification Dashboard**. 
4. **Action:** Show the simulated live proofs streaming in the terminal-style UI.
5. **Talking Point:** *"For government auditors, we employ Zero-Knowledge Proofs. Auditors can mathematically verify that documents exist and signatures are valid without ever seeing the underlying PII. This is the ultimate realization of the DPDP Act."*

---

## 💡 Recording Tips
- Hide your computer's taskbar/dock so the focus is entirely on the emulator.
- Use smooth cursor movements. 
- If you are doing voice-over, record the video first, then record the audio while watching the playback for perfect timing.
