# Future Security Roadmap: Strict Zero-Trust Enforcement

While the current sprint implements a smooth 60-second grace period and broad Geo-Fencing, the ultimate "Vision 2031" for highly classified deployments will require the following strict enforcements.

## 1. Immediate Session Lock
**Current State:** 60-second grace period when backgrounding.
**Future State:** Immediate lock. The millisecond the app goes into the background, the session state is suspended. Returning to the app will require instant Biometric re-authentication. This matches the behavior of high-tier banking applications and prevents "snatch-and-grab" vulnerabilities while the phone is unlocked.

## 2. Strict Network Whitelisting
**Current State:** Geo-Fencing (India-only) via IP country detection.
**Future State:** The business owner will specify the exact IP address of their office router via the admin dashboard. The mobile app will verify the external IP before syncing or displaying any vault data. If the employee is on Starbucks Wi-Fi or 5G, the app will deny access, physically preventing data leakage outside the corporate perimeter.
