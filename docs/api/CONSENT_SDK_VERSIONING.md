# Consent SDK Versioning Strategy

Sprint 8 Story 3 (redirected from generic "API versioning" to the public
Consent SDK specifically — see [Why internal APIs don't need
this](#why-internal-apis-dont-need-this) below for the reasoning).

This document is the ground-truth reference for the SDK surface it
covers. It supersedes the version-related claims in
[`CONSENT_SDK_API.md`](./CONSENT_SDK_API.md), which describes a
different, not-yet-built product (an `@privacykavach/sdk` npm package)
and should be read as a forward-looking design sketch, not a description
of what ships today.

## What this covers

The **public Consent SDK**: the surface a business embeds on their own
website to collect consent from their end users (data principals), who
have no Kavach account and no Supabase session.

- **The widget**: [`kavach-consent.js`](../../kavach-dashboard/public/sdk/kavach-consent.js) — a
  no-build-step `<kavach-consent>` Web Component, served both from
  Supabase Storage and from the dashboard's own `/sdk/` static path.
- **The three public API endpoints** it (or a raw `fetch`, or a future
  native mobile integration) calls, authenticated with a `pk_live_.../pk_test_...`
  publishable key:
  - `sdk-create-consent-request`
  - `sdk-respond-consent`
  - `sdk-get-consent-status`

This does **not** cover `sdk-create-api-key` / `sdk-list-api-keys` /
`sdk-revoke-api-key`. Despite the shared filename prefix, those are
dashboard-only, session-authenticated key-management endpoints called by
Kavach's own first-party dashboard — architecturally internal API, not
part of the embeddable SDK's compatibility contract. They evolve with
the dashboard, not with this policy.

## Why internal APIs don't need this

Kavach's internal dashboard (`kavach-dashboard/`) and mobile app
(`kavach_app/`) talk to Supabase edge functions we write, deploy, and
release ourselves, in lockstep with the backend. A breaking change to an
internal endpoint ships to both sides of that contract atomically — there
is no window where an old client is stuck talking to a new backend,
because we control both. Adding `/v1/`, `/v2/` namespacing or deprecation
machinery to those internal routes would be process for a problem that
structurally can't occur there.

The public Consent SDK is different in the one way that matters: it is a
`<script>` tag embedded on **someone else's website**, on **their**
update cadence, which we don't control and can't force. A business that
added the widget a year ago and never touched their site again must
either keep working indefinitely, or fail with enough advance notice to
fix it — never break silently on a Tuesday because we shipped a
convenience change. That asymmetry is what a real versioning and
deprecation policy is for, and why it applies here and not to the
internal surface.

## SDK semantic versioning

The widget file (`kavach-consent.js`) is versioned independently of the
backend API it talks to, using semver (`MAJOR.MINOR.PATCH`):

- **PATCH** (`1.0.0` → `1.0.1`): bug fixes, visual tweaks, no behavior or
  attribute changes.
- **MINOR** (`1.0.0` → `1.1.0`): new optional attributes, new emitted
  event detail fields, anything additive that doesn't change existing
  behavior for an integrator who does nothing.
- **MAJOR** (`1.x.x` → `2.0.0`): anything that changes behavior for an
  existing embed without code changes on the business's side — a removed
  attribute, a changed event shape, a different default.

The current version is declared once, at the top of the IIFE in
`kavach-consent.js`:

```js
const SDK_VERSION = '1.0.0';
```

and sent as the `X-Kavach-SDK-Version` request header on every call the
widget makes, so real-world version adoption is visible server-side
(logged by all three endpoints; also recorded into
`consent_artifacts.artifact_json.sdk_version` by
`sdk-create-consent-request`) well before it's ever needed to plan a
deprecation window.

### Path convention — pin production embeds to a major version

Two paths are served:

| Path | Meaning |
|---|---|
| `/sdk/v1/kavach-consent.js` | Pinned to the `1.x.x` line. Only patch/minor releases land here — never a breaking change. **Use this for any production embed.** |
| `/sdk/kavach-consent.js` | Unversioned "latest" alias — currently identical to `v1`. Convenient for the demo page and quick evaluation, but a business relying on it accepts that a future major version could change its behavior with no warning at the embed level (they'd still get the response-level deprecation notice described below once a new major exists, but the safer choice is pinning). |

When a `2.0.0` ships, a new `/sdk/v2/kavach-consent.js` path is added
alongside — `/sdk/v1/kavach-consent.js` keeps serving the last `1.x.x`
release unchanged for the duration of the deprecation window below, so
nothing embedded today breaks the day v2 exists.

*Operational note:* the widget currently exists in two copies that must
be kept in sync by hand — the dashboard's own `public/sdk/` (this repo)
and the production Supabase Storage bucket. Consolidating to one
canonical source (e.g. deploy-time sync from this repo to Storage) is a
real gap, not solved by this story; tracked in
[`KNOWN_GAPS.md`](../Audit/KNOWN_GAPS.md).

## API compatibility policy

Applies to `sdk-create-consent-request`, `sdk-respond-consent`,
`sdk-get-consent-status`. Everything shipped before this story is
retroactively "v1" — there was no versioning concept before now, so
nothing is renamed, nothing changes for existing integrations.

**Non-breaking (ship anytime, no version bump needed):**
- Adding a new optional request field.
- Adding a new field to a response body.
- Adding a new enum value a client that doesn't recognize it can safely
  ignore (e.g. a new `consent_artifacts.status` value the widget doesn't
  have a branch for yet — it should degrade, not crash).
- Loosening a validation rule (accepting something that previously
  errored).
- Performance/internal implementation changes with no observable
  behavior difference.

**Breaking (requires a new major SDK version + a deprecation window for
the old one):**
- Removing or renaming a request or response field.
- Changing a field's type or semantic meaning.
- Tightening validation (rejecting something that previously succeeded).
- Changing which HTTP status code a given outcome returns.
- Changing authentication requirements.

Supabase Edge Functions have no built-in path-based API versioning, so a
real breaking change is implemented as new function(s) — e.g.
`sdk-create-consent-request-v2` — deployed alongside the v1 functions,
not by editing them in place. The v1 functions keep running unchanged
for the deprecation window below.

## Deprecation headers and notices

Every response from the three public SDK endpoints carries:

```
X-Kavach-SDK-Api-Version: 1.0.0
```

declaring which API version served the request. This is emitted today
even though there's nothing to deprecate yet — the mechanism
(`supabase/functions/_shared/sdk_version.ts`) is built and live now
specifically so a future deprecation doesn't need to be retrofitted under
time pressure.

When a version *is* deprecated, responses additionally carry:

```
Deprecation: true
Sunset: Wed, 01 Jul 2027 00:00:00 GMT
Link: <https://privacykavach.com/docs/sdk-versioning>; rel="deprecation"
```

(`Deprecation` per the draft-ietf-httpapi-deprecation-header convention
already in wide use; `Sunset` per RFC 8594 — both are headers, not a
bespoke scheme, so any standard HTTP tooling already understands them.)
`kavach-consent.js` checks for these on every call and, if present, logs
a `console.warn` naming the sunset date and linking the upgrade docs —
so an integrator who never reads a changelog still finds out, in their
own browser console, the first time the widget runs after a deprecation
is announced.

**Minimum notice period: 12 months** between a version being marked
deprecated and its endpoints being removed, matching the existing
internal policy already stated for the (now-superseded) generic API
versioning story in `SPRINT_PLAN_V4.md`. Deprecation is also announced
via dashboard notification and email to every tenant with an active API
key on the deprecated version, not just the response header — a business
whose developer isn't watching console logs still gets a human-readable
warning.

## Backward compatibility where practical

Concretely, this means: adding fields is free and encouraged; removing
or repurposing one requires going through the breaking-change path above,
even if it's tempting to "just" rename a field for consistency. If a v2
ever ships, v1 keeps running unmodified for the full notice period — it
is not deleted, feature-frozen-but-live, or degraded during that window.

## Documentation for future SDK evolution

When a genuine breaking change is needed:

1. Design the new request/response shape; confirm it can't be done as an
   additive (non-breaking) change instead.
2. Create the new function(s) (e.g. `sdk-create-consent-request-v2`) —
   don't edit the v1 functions in place.
3. Bump `SDK_VERSION` in a new widget major release; add the new
   `/sdk/v2/kavach-consent.js` path alongside the existing `/sdk/v1/`
   one.
4. Set `ACTIVE_DEPRECATION` in `_shared/sdk_version.ts` for the v1
   functions with a sunset date at least 12 months out.
5. Notify every tenant with an active `pk_` key via dashboard + email.
6. After the sunset date, remove the v1 functions and the `/sdk/v1/`
   widget path in a single, clearly-labeled change.

## Current state (as of this story)

- SDK version: `1.0.0`.
- API version: `1.0.0`, served from `sdk-create-consent-request` /
  `sdk-respond-consent` / `sdk-get-consent-status`, unchanged in
  behavior — this story only added version headers and logging around
  the existing implementation, not new endpoint behavior.
- Nothing is deprecated. `ACTIVE_DEPRECATION` in `_shared/sdk_version.ts`
  is `null`.
