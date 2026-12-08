# FR-0 Mobile Preservation Ledger

**As of:** 2026-07-15  
**Source client:** `kavach_app`  
**Target client:** `surety_app`  
**Status:** Preservation inventory complete; deletion is **not authorized** until user review of FR-0 evidence.

## Classification

- **Preserve configuration:** Compatibility identity/data required before rebuilding.
- **Reimplement behavior:** Preserve the contract and expected behavior, not old UI/code.
- **Verify contract:** Must be proven against backend/device/provider before promotion.
- **Retire with old UI:** Demo, mock, placeholder, stale, or superseded presentation behavior.

## Platform identity and build

| Area | Current evidence | Decision |
|---|---|---|
| Android application/namespace | `com.kavach.app` | Preserve as compatibility identity until store/package migration is approved. |
| Firebase Android binding | Registered to current Android package | Preserve configuration; any new package requires separate Firebase registration. |
| Platform channels | `com.kavach.app/*` scanner/security/nudge channels | Preserve IDs or migrate Dart/native endpoints atomically. |
| Android toolchain | SDK/AGP/Kotlin/Java/desugaring configuration | Record as compatibility baseline; controlled upgrades only. |
| Android signing | Release currently uses debug signing; production signing absent | Block production promotion; establish external release signing, never copy debug behavior. |
| iOS | No `ios/` project exists | Create from first principles: bundle, signing, entitlements, permissions, Firebase, links. |
| Linux | Existing app ID/binary and plugin runner | Preserve only if Linux upgrade compatibility remains required. |
| Web | Base-href/PWA start semantics | Preserve deployment semantics; retire Kavach/placeholder branding. |
| Generated outputs | `.dart_tool`, `build`, generated registrants/ephemeral files | Retire; never preserve as source. |

## Native permissions and entry points

| Area | Decision |
|---|---|
| Internet, notifications, biometrics | Preserve requirement; rebuild just-in-time runtime permission UX. |
| Camera/files/media | Verify least-privilege declarations by source/platform; do not copy broad onboarding gate. |
| Foreground data sync | Preserve only for approved background scan/upload behavior. |
| Notification-listener access | High-sensitivity Play/privacy surface; requires explicit product/legal approval or retirement. |
| Android `ACTION_SEND`/`SEND_MULTIPLE` | Preserve ingestion contract; rebuild URI/stream bridge to Flutter. |
| Auth/invitation/share HTTP links | No complete existing system; implement typed app/universal links and Supabase redirect allowlists. |
| Notification deep links | Replace raw route strings with allowlisted typed actions. |

## Security, identity, and sessions

| Area | Decision |
|---|---|
| Secure storage semantics/aliases | Preserve compatibility aliases for device/workspace/private keys and legacy ciphertext. |
| Biometrics | Reimplement as local device-key unlock, never server authorization. Preserve non-biometric fallback invariant. |
| Sessions/AAL2 | Verify server RPCs for start, step-up, revoke-one/all, expiry, and fail-closed behavior. |
| Remote wipe | Preserve server-side wrapped-key destruction model; rebuild push handling and local cache cleanup. |
| Screenshot protection | Reimplement on sensitive views with platform-specific support/limitations. |
| Auth lifecycle | Consolidate duplicate subscriptions into one owned adapter; remove demo auth bypass. |
| Sign-out/switch cleanup | Reimplement coordinator for subscriptions, requests, scanner, queues, caches, FCM/device state, keys, and decrypted buffers. |

## Scanner and ingestion

| Area | Decision |
|---|---|
| Camera/gallery/file/PDF and share ingestion | Reimplement adapters; preserve supported MIME and size policy after backend verification. |
| On-device stages | Reimplement preprocessing, OCR, classify, PII, metadata/person match, dedup, confidence, recommendation. |
| Background native scanner | Existing integration is incomplete/stale; verify need, then rebuild portably or retire. |
| Scoped storage/MediaStore | Replace raw paths/deprecated `DATA` behavior with content URIs and supported deletion flows. |
| Decisions | Preserve Protect/Delete/Ignore/Move/Encrypt/Archive contract; human approval remains mandatory. |
| Old scanner routes/status UI | Retire placeholders and redirect behavior. |

## Notifications

| Area | Decision |
|---|---|
| Existing Android channel IDs | Preserve where OS-level migration matters. |
| FCM foreground/open/initial delivery | Reimplement all modes plus background handling. |
| Token registration | Verify device-scoped token/session model; do not rely on one token in profile. |
| Remote-wipe push | Current dispatcher gap is blocking; implement typed handling and heartbeat fallback. |
| Push authenticator | Preserve challenge/expiry/audit semantics; resolve insecure fallback before reuse. |
| Launcher widget | Retire unless explicitly retained; if retained, define privacy exposure policy. |

## Environment and secrets

| Area | Decision |
|---|---|
| Environment key names | Preserve from `dart_define.example.json`; production startup must fail closed. |
| `dart_define.json` | Ignored by root Git and currently untracked; never copy values into docs/source/chat. |
| Firebase config | Ignored/untracked; preserve through approved secure configuration channel. |
| Signing material | Not found in repo; locate/manage externally before release. |
| Demo defaults | Retire. No silent demo backend in production client. |

## Backend, storage, crypto, and purpose

| Area | Decision |
|---|---|
| Supabase PKCE/auth | Preserve PKCE and typed auth/session behavior; verify persisted/background/revoked session cases. |
| Legacy tenant reads | Reimplement through workspace/membership/capability projections; do not embed legacy tenant assumptions. |
| R2 upload/download | Verify authenticated presign, expiry, checksum, length, object scoping, idempotency, CORS, and metadata. |
| R2 deletion/erasure | Missing in current client; implement server-authorized lifecycle and propagation. |
| Offline ciphertext queue | Preserve durable encrypted queue behavior, bound to original workspace/key/version. |
| Legacy crypto format | Preserve ChaCha20-Poly1305 compatibility envelope, nonce/MAC format, HKDF label, and aliases for existing ciphertext. |
| New key hierarchy | Verify device→workspace→subject→document enrollment, unwrap, recovery, invitation, rotation, offboarding, shred. |
| Purpose gate | Current mobile enforcement is insufficient; every personal-data processing path must call the authoritative gate and retain evidence. |
| Consent chain | Server-authoritative atomic evidence only; retire client-computed authorization assumptions. |

## Offline, realtime, and workspace switch

Required switch ordering:

1. Freeze outgoing actions.
2. Stop old-workspace scanner/background work.
3. Unsubscribe realtime and cancel/partition requests.
4. Wipe decrypted buffers and evict old-workspace keys.
5. Clear preferences, capabilities, widgets, search, AI, cursor, notification and route context.
6. Bind and revalidate the new workspace/membership/capabilities.
7. Restore only new-workspace cache, queue, subscriptions and routes.

Queued mutations always replay under their original workspace. Legal artifacts surface conflicts and are never silently merged.

## Typed external actions to preserve/define

`auth.callback`, `invitation.accept`, `privateVault.link`, `share.open`, `document.open`, `scanner.start`, `scanner.review`, `alert.open`, `request.open`, `consent.open`, `session.approve`, `remoteWipe.execute`, `workspace.switch`.

Each validates authentication, membership, capability, purpose, tenancy, expiry, and replay state before navigation.

## Safe retirement with old UI

- Direct-dashboard/demo auth bypass and demo endpoint defaults.
- Kavach visual labels and placeholder PWA metadata.
- Mock analytics/hardcoded multipliers.
- Placeholder scanner status and broken scanner redirects.
- In-memory sync/workspace-switch stubs.
- Unmatched route/nav wiring and duplicate legacy shells.
- Generated artifacts.
- Boot/listener/widget behavior unless explicitly approved.

## Blocking findings before mobile deletion

1. User must review this ledger and explicitly approve deletion.
2. Production Android signing strategy is unresolved.
3. iOS configuration does not exist.
4. External deep links/auth callbacks are not complete.
5. Share-intent bridge is disabled.
6. Background scanner integration is incomplete.
7. Purpose-gate enforcement is missing in current processing paths.
8. Legacy and new key architectures lack a proven migration ceremony.
9. Workspace-switch cleanup is not implemented.
10. Remote-wipe push handling is incomplete.
11. R2 lifecycle deletion/erasure is incomplete.
12. Route/action definitions disagree and require typed reconciliation.
