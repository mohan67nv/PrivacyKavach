// Versioning plumbing for the public Consent SDK API -- the three
// endpoints called directly from a business's own website (via
// kavach-consent.js or a raw fetch) with no Supabase session:
// sdk-create-consent-request, sdk-respond-consent, sdk-get-consent-status.
//
// Full policy: docs/api/CONSENT_SDK_VERSIONING.md. Short version: this is
// "API version 1" (retroactively named -- nothing before this was
// versioned at all). No breaking change has ever shipped, so nothing is
// deprecated today -- this module exists so that when one eventually is,
// the deprecation mechanism is already live in every SDK response rather
// than something to retrofit under time pressure.
//
// Why the *public* SDK needs this and internal dashboard/mobile APIs
// don't: internal clients are deployed by us, in lockstep with the
// backend -- a breaking change ships to both sides atomically. This SDK
// is embedded as a <script> tag on third-party businesses' own websites,
// on an update cadence we don't control. A business that embedded the
// widget a year ago and never touched their site again must keep
// working, or fail loudly with enough notice to fix it -- not silently
// break.

export const CURRENT_SDK_API_VERSION = "1.0.0";

// Set when a future version is deprecated. Leave null while v1 is the
// only version that has ever existed. When set, every public SDK
// response carries Deprecation/Sunset/Link headers (RFC 8594 for Sunset;
// Deprecation follows the same draft-ietf-httpapi-deprecation-header
// shape already in use across the industry) so integrators -- and the
// widget itself, which logs a console warning when it sees these -- find
// out from the API response, not just a changelog someone has to read.
interface DeprecationNotice {
  sunsetDate: string; // RFC 7231 HTTP-date, e.g. "Wed, 01 Jul 2026 00:00:00 GMT"
  docsUrl: string;
}

const ACTIVE_DEPRECATION: DeprecationNotice | null = null;

export function sdkVersionHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    "X-Kavach-SDK-Api-Version": CURRENT_SDK_API_VERSION,
  };
  if (ACTIVE_DEPRECATION) {
    headers["Deprecation"] = "true";
    headers["Sunset"] = ACTIVE_DEPRECATION.sunsetDate;
    headers["Link"] = `<${ACTIVE_DEPRECATION.docsUrl}>; rel="deprecation"`;
  }
  return headers;
}

// The widget/client-supplied version, read from the X-Kavach-SDK-Version
// request header the widget sends on every call (kavach-consent.js sets
// this from its own SDK_VERSION constant). Not enforced/rejected today --
// there's only ever been one version, so there's nothing to reject
// against -- just logged, so real-world SDK version adoption is visible
// before it's ever needed to plan a deprecation window.
export function readClientSdkVersion(req: Request): string {
  return req.headers.get("x-kavach-sdk-version") || "unknown";
}
