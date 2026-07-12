# ADR-0022: Identity, factors, and the secure-fallback invariant

**Status:** Accepted — implemented in Sprint S1.1
**Decided:** 2026-07-12
**Engine:** Identity — a bounded context **inside** B2 (Organization Lifecycle) · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §B2
**Depends on:** ADR-0019 (device keys / three-class E2EE) · ADR-0013 (events) · ADR-0018 (tenancy)

## Context

Identity in an E2EE product is not the same problem as identity in a normal SaaS, and treating it as the same problem is how people lose their data.

In a normal product, "I lost my phone" is an inconvenience: reset the password, sign in again, the data is on the server. **Here the keys were on that phone.** Authentication is not a gate in front of the data — for Class-1 content it is the *only* way the data can be read at all. So every identity decision is simultaneously a data-durability decision, and the two failure modes point in opposite directions:

- Make recovery too easy and you have quietly become the thing you promised not to be — an entity that can decrypt customer content.
- Make recovery too hard and a lost phone is a lost life's records.

Meanwhile, S0.5 already built the device key hierarchy. The temptation is to bolt authentication on beside it. That gets you a system where "revoke device" logs a device out while it still holds the key material — a revocation that revokes nothing.

## Decision

**1. Identity is a bounded context INSIDE B2, not a new engine.** The frozen §B2 says so, and it is right: identity, membership and invitation-linking are one problem wearing three hats. Crucially, **B2 never defines permissions** — A1 does. Membership facts travel to A1 as `membership.changed` **events**, and A1 reads a **projection**. Neither engine calls the other synchronously. `packages/platform/identity` does not import `packages/platform/capabilities`, and a test asserts that it never will.

**2. THE SECURE-FALLBACK INVARIANT** — the exit criterion's "secure fallback", made structural rather than advisory:

> **SF-1.** An active identity ALWAYS has at least one active factor. The database refuses to let you remove your last one.
>
> **SF-2.** A biometric is DEVICE-BOUND and is **never a standalone factor**. Enrolling one requires an existing non-biometric factor, and that fallback may not then be removed while the biometric exists.

**SF-2 is the one people get wrong.** A biometric is not a credential — it is a convenient way to unlock a credential held in the device's secure key store. Ship biometric-only accounts and a cracked screen becomes a permanently unrecoverable vault. `didAuthenticate == true` returned by a phone in an attacker's hand is a boolean *the attacker controls*; it buys permission to read the key store, and nothing else.

**3. Contacts are stored as a PEPPERED HASH, never as a value.** Invitation linking must answer *"does this exact contact match?"* and **nothing more**. Store the address and expose the lookup and you have built an **enumeration oracle**: ask it about ten million addresses and it tells you who has a Surety account. For a privacy product, that is the whole ballgame. Hashing keeps the match, kills the oracle, and means a stolen table contains no addresses. Normalisation happens before hashing, or `+91 98765 43210` and `+919876543210` become two different people and the invitation creates a second identity.

**4. A session is a SERVER-SIDE FACT, not a self-describing token.** `platform.sessions` has a revocable row and `session_is_live` is the authority. This is the entire difference between "sign out everywhere" *working* and merely *appearing to work*. A session bound to a revoked device dies with the device, and a revoked device cannot open a new one — otherwise "revoke" means "revoke until the attacker asks again".

**5. Reauthentication (AAL2) is required for destructive actions, and it EXPIRES.** The realistic attacker is not cracking a password; they are holding your unlocked, unattended phone. So rotating keys, exporting the vault, removing a factor, wiping a device and erasing a subject each demand a *fresh* proof — 120 seconds for the irreversible ones. **`require_reauth` FAILS CLOSED on an unregistered action**: "not listed, therefore safe" is exactly how a new destructive endpoint ships with no step-up at all.

**6. Passkey `sign_count` is a clone detector, and we act on it.** A real authenticator's counter only ever goes up. A counter that did not advance means the authenticator was cloned or the assertion replayed. We do not log it and continue — we **revoke the factor** and raise an audit event.

**7. REMOTE WIPE DESTROYS KEYS, NOT FILES.** This is the decision that justifies S0.5 preceding S1.1. Asking a lost device to delete its files is theatre: an attacker holding it will simply not run the app. Instead the server **destroys the wrapped workspace keys that only that device could unwrap**, revokes the device key, revokes the biometric bound to it, and kills its sessions. The phone in the thief's hand becomes a brick full of ciphertext — **with or without its cooperation**. If it ever comes back online it acknowledges the wipe and scrubs its cache, but that acknowledgement is hygiene; the security already happened.

## Consequences

**Positive.** Lockout is structurally impossible (SF-1/SF-2). Revocation is real, not eventual. Remote wipe has teeth that do not depend on the wiped device. There is no account-enumeration oracle. And because identity facts reach A1 only as events, authorization keeps resolving even if the identity module is mid-deploy.

**Negative / accepted.** Hashed contacts mean **we cannot email a user from the identity record** — delivery goes through B5 with the address held at the channel boundary, and support cannot search by email. That is a real ergonomic cost, accepted deliberately: the oracle is worse. SF-2 means a user who wants *only* a fingerprint cannot have it; we will be asked for this and we will say no, and the reason ("if you lose this phone, your documents are gone forever — the keys are on it") is one users accept once it is said out loud. AAL2 expiry means a burst of admin work re-prompts; the TTLs are tuned per action rather than globally softened.

**Deferred, deliberately.** WebAuthn *attestation* verification (we store the credential and trust the counter; we do not yet verify the attestation chain) — this belongs with the Security Center (S4.7) and is logged in KNOWN_GAPS. Administrative revocation of *another user's* device is a governance action and also arrives with the Security Center; S1.1 ships self-service wipe only.

## Verification

`supabase/tests/platform_s1_1_identity.sql` — 15 checks, of which **nine are attacks**: OTP brute force (5 wrong guesses lock the challenge; the *correct* code then fails; an audit event fires) · expired OTP · replayed OTP · **cloned passkey** (counter goes backwards → refused, factor revoked, audit event) · session revocation is immediate and precise · **Mallory can neither revoke nor even SEE Rahul's sessions** · a sensitive action demands a fresh proof, the elevation **expires**, and an unknown action **fails closed** · **Mallory's own valid factor cannot elevate Rahul's session** (confused deputy) · **remote wipe destroys the wrapped keys** and a revoked device **cannot resurrect** with a new session. Plus: the A1 read model is fed by events, and **a stale replay cannot resurrect a removed member's access.**

`kavach_app/test/core/services/identity_service_test.dart` — SF-1/SF-2 mirrored client-side (so the button is disabled rather than throwing), and the assertion that biometric unlock is not an authorization decision.
