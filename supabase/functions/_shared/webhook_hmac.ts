// Verifies an inbound webhook's HMAC-SHA256 signature over the raw
// request body, using a shared secret as the HMAC key. This is the
// standard Meta/WhatsApp Cloud API webhook signing scheme (header
// `X-Hub-Signature-256: sha256=<hex digest>`), which Gupshup's Cloud
// API passthrough mode also uses -- the same protocol this codebase's
// GET verification handshake (hub.mode/hub.verify_token/hub.challenge)
// already follows.
//
// Returns the raw body text alongside the verdict so callers parse
// JSON from the exact bytes that were signed -- re-serializing an
// already-parsed object and comparing against that would make a
// genuinely valid signature fail on any whitespace/key-order difference.
export async function verifyWebhookSignature(
  req: Request,
  secret: string,
  signatureHeader = 'x-hub-signature-256'
): Promise<{ valid: boolean; rawBody: string }> {
  const rawBody = await req.text()
  const signature = req.headers.get(signatureHeader)

  if (!signature) {
    return { valid: false, rawBody }
  }

  const expectedHex = signature.startsWith('sha256=') ? signature.slice(7) : signature

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const digestBuffer = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody))
  const computedHex = Array.from(new Uint8Array(digestBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  // Constant-time comparison -- this is an auth check, not just a data
  // integrity check, so a timing side-channel on it is a real concern.
  if (computedHex.length !== expectedHex.length) {
    return { valid: false, rawBody }
  }
  let diff = 0
  for (let i = 0; i < computedHex.length; i++) {
    diff |= computedHex.charCodeAt(i) ^ expectedHex.charCodeAt(i)
  }
  return { valid: diff === 0, rawBody }
}
