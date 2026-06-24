# Kavach Consent Widget

A drop-in `<kavach-consent>` web component for capturing DPDP Act 2023
compliant consent on any website. No build step, no framework dependency.

## Quick start

1. Create a publishable API key in your Kavach dashboard (Settings →
   Developer → API Keys).
2. Add two lines to your page:

```html
<script src="https://wdfcnjhvfhabxewsnwvs.supabase.co/storage/v1/object/public/sdk/v1/kavach-consent.js"></script>
<kavach-consent
  data-api-key="pk_live_..."
  data-purpose-code="MARKETING"
></kavach-consent>
```

Use the `/sdk/v1/kavach-consent.js` path (not the unversioned
`/sdk/kavach-consent.js`) for any production embed -- it's pinned to a
non-breaking major version, so it won't change out from under your site.
See `docs/api/CONSENT_SDK_VERSIONING.md` for the full versioning policy.

(Or, if you're hosting the Kavach dashboard yourself, serve this file from
your own domain at `/sdk/v1/kavach-consent.js` and point the `<script src>`
there instead.)

3. Listen for the result:

```html
<script>
  document.querySelector('kavach-consent').addEventListener('kavach-consent:complete', (e) => {
    console.log(e.detail.status); // "active" (granted) or "denied"
  });
</script>
```

## Attributes

| Attribute | Required | Description |
|---|---|---|
| `data-api-key` | Yes | Your tenant's publishable API key (`pk_live_...` or `pk_test_...`). Safe to expose in page source -- see the API docs for why. |
| `data-purpose-code` | Yes | A code from your tenant's purpose catalog (e.g. `MARKETING`, `ONBOARDING_KYC`). |
| `data-language` | No | `en`, `hi`, `kn`, `ta`, or `te`. Defaults to `en`. |
| `data-api-base` | No | Override the API base URL (for test/staging). Defaults to the production Kavach API. |

## What it does

The widget collects the visitor's phone number, calls the Consent SDK API
to create a consent request, shows the purpose-specific notice text, and
records the grant/deny decision -- all directly against your Kavach
tenant, with no server-side integration required on your end.

See `docs/api/openapi.yaml` in the PrivacyKavach repo for the full API
this widget is built on, if you'd rather build your own UI against it
directly (e.g. for a native mobile app).
