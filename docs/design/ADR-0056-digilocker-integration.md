# ADR-0056: DigiLocker Integration and On-Device Auto-Redaction

## Status
Approved

## Context
Privacy Kavach needs a way to ingest highly sensitive, government-issued credentials (Aadhaar, PAN) without forcing users to upload raw photos that contain full PII. Furthermore, any images that are manually uploaded must be scrubbed of obvious identifiers (like the Aadhaar number) before they are encrypted and uploaded to the Vault, to adhere to data minimization principles.

## Decision
We will implement two distinct but complementary mechanisms:

1. **DigiLocker API Integration (Zero-Paper Vaulting)**
   - Integrate with the India Stack's DigiLocker OAuth2 API.
   - Flow: App opens OAuth URL -> user logs in -> Redirect URI returns code -> Supabase Edge Function exchanges code for token -> Edge function fetches verifiable JSON -> JSON is vaulted.
   - Result: No physical images are required. The JSON is perfectly structured for our rules engine.

2. **On-Device Auto-Redaction (The Black Bar)**
   - For users who still manually scan or upload photos, we will run Google ML Kit locally on the device (Dart/C++ level).
   - Any matching regex patterns (Aadhaar 12-digit, PAN 10-char) will have their bounding boxes extracted.
   - We will use the Dart `image` package to draw solid black `#000000` rectangles over the PII text before the image is passed to the ChaCha20 encryption engine.
   - The original, unredacted image is securely wiped from RAM and disk.

## Consequences
- **Positive:** Massive reduction in toxic data liability. Aadhaar numbers are never transmitted or stored, not even in ciphertext.
- **Positive:** Improved user trust, as users can literally see the black bars on their documents in the app.
- **Negative/Risk:** Auto-redaction requires 2-3 seconds of OCR processing time per page, increasing the ingestion latency. We mitigate this by doing it locally before the network upload so the user perceives it as "Analyzing..."
- **Risk:** ML Kit may miss poorly lit text, meaning redaction is a best-effort defense-in-depth, not an absolute guarantee.

## Events Introduced
- `digilocker.connected`
- `digilocker.document_imported`
- `digilocker.disconnected`
- `digilocker.error`
