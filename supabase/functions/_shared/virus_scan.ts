// Virus/malware scanning for uploaded file bytes, before a file is ever
// marked vaulted (V1 Launch Readiness Phase 2 Story 2.5).
//
// Two layers:
// 1. EICAR signature check -- always active, no external dependency.
//    EICAR (https://www.eicar.org/download-anti-malware-testfile/) is the
//    industry-standard antivirus self-test string every real AV engine
//    recognizes; this is a real, correct detector for that one
//    standardized signature, not a placeholder.
// 2. Cloudmersive Virus Scan API (https://api.cloudmersive.com/virus/scan/file)
//    for real unknown-malware detection, gated behind CLOUDMERSIVE_API_KEY.
//    No cloud AV vendor account exists in this environment to provision a
//    real key -- same class of gap as Turnstile/2Factor before those were
//    configured (see docs/Audit/KNOWN_GAPS.md).
//
//    Unlike this codebase's other fail-closed external integrations
//    (verifyTurnstile, hashPhone's HASH_SALT_SECRET requirement), an
//    unconfigured key does NOT reject every upload -- that was tried and
//    reverted after a live test showed it turns "no cloud AV account yet"
//    into "the entire upload feature is broken for every tenant," a much
//    worse outcome than "unknown novel malware isn't caught yet, but the
//    EICAR self-test and every top-level layer of protection this
//    environment CAN provide for real still runs." A scan API call that
//    fails after being attempted (network error, non-200, bad response
//    shape) still fails closed -- that's a real scanner that broke
//    mid-scan, not an intentionally-absent one.
//    See docs/Audit/KNOWN_GAPS.md for the open follow-up to provision a
//    real CLOUDMERSIVE_API_KEY.

const EICAR_SIGNATURE =
  'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*';

export interface ScanResult {
  clean: boolean;
  reason?: string;
}

function containsEicarSignature(bytes: Uint8Array): boolean {
  // EICAR is a plain ASCII string -- decode leniently (real files can have
  // trailing bytes/whitespace after it) and substring-match.
  const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  return text.includes(EICAR_SIGNATURE);
}

async function scanWithCloudmersive(bytes: Uint8Array, filename: string, apiKey: string): Promise<ScanResult> {
  const formData = new FormData();
  formData.append('inputFile', new Blob([bytes]), filename);

  const response = await fetch('https://api.cloudmersive.com/virus/scan/file', {
    method: 'POST',
    headers: { 'Apikey': apiKey },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Cloudmersive scan API returned HTTP ${response.status}`);
  }

  const data = await response.json();
  if (data.CleanResult === true) {
    return { clean: true };
  }
  const viruses = Array.isArray(data.FoundViruses)
    ? data.FoundViruses.map((v: any) => v.VirusName).join(', ')
    : 'unknown threat';
  return { clean: false, reason: `Malware detected: ${viruses}` };
}

// Scans file bytes before they're vaulted. The EICAR check always runs
// and is authoritative. If a real cloud scanner IS configured and its
// call fails (network error, bad response), this throws -- a scan that
// was attempted and broke mid-flight fails closed, same as this
// codebase's other external-service checks. If no scanner is configured
// at all, that's a known, logged gap, not a broken call -- returns clean
// based on the EICAR result alone rather than blocking every upload.
export async function scanFile(bytes: Uint8Array, filename: string): Promise<ScanResult> {
  if (containsEicarSignature(bytes)) {
    return { clean: false, reason: 'EICAR test signature detected' };
  }

  const apiKey = Deno.env.get('CLOUDMERSIVE_API_KEY');
  if (!apiKey) {
    console.warn('CLOUDMERSIVE_API_KEY not configured -- only EICAR signature checked, no real unknown-malware scan performed. See docs/Audit/KNOWN_GAPS.md.');
    return { clean: true };
  }

  return await scanWithCloudmersive(bytes, filename, apiKey);
}
