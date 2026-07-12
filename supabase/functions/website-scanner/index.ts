import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();
    if (typeof url !== 'string' || !url.trim() || url.length > 2048) {
      throw new Error('url is required');
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    const logger = createLogger(req);
    const clientAddress = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const limiter = new PostgresRateLimiter(supabase, logger);
    if (!await limiter.checkLimit(clientAddress, 'website-scanner', 5, 600)) {
      return new Response(JSON.stringify({ error: 'Too many scan attempts', retry_after: 600 }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '600' },
      });
    }

    // Ensure URL has protocol
    let targetUrl = url.trim();
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      targetUrl = 'https://' + targetUrl;
    }

    let parsedUrl = await assertPublicHttpUrl(targetUrl);
    targetUrl = parsedUrl.toString();
    
    // 1. Fetch HTML content
    let response: Response | undefined;
    for (let redirectCount = 0; redirectCount <= 3; redirectCount++) {
      response = await fetch(parsedUrl, {
        redirect: 'manual',
        signal: AbortSignal.timeout(10_000),
        headers: {
          'User-Agent': 'PrivacyKavach-Scanner-Bot/1.0',
          'Accept': 'text/html'
        }
      });
      if (![301, 302, 303, 307, 308].includes(response.status)) break;
      const location = response.headers.get('location');
      if (!location || redirectCount === 3) throw new Error('Unsafe or excessive redirect');
      parsedUrl = await assertPublicHttpUrl(new URL(location, parsedUrl).toString());
      targetUrl = parsedUrl.toString();
    }

    if (!response) throw new Error('Website did not return a response');
    if (!response.ok) {
      throw new Error(`Failed to fetch website: ${response.status} ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type')?.toLowerCase() || '';
    if (!contentType.includes('text/html')) throw new Error('Target did not return HTML');
    const declaredLength = Number(response.headers.get('content-length') || 0);
    if (declaredLength > 1_000_000) throw new Error('Website response is too large');

    const html = await response.text();
    if (new TextEncoder().encode(html).byteLength > 1_000_000) throw new Error('Website response is too large');
    const lowerHtml = html.toLowerCase();

    // 2. Evaluate Signals
    let score = 100;
    const findings: any = {
      privacy_policy: { found: false, detail: "No distinct link to a Privacy Policy or Data Protection page was detected." },
      consent_banner: { found: false, detail: "No common cookie or consent banner scripts/elements were detected." },
      rights_link: { found: false, detail: "No explicit 'Manage Data', 'Do Not Sell', or 'Grievance Officer' links detected." }
    };

    // Privacy Policy Check
    if (lowerHtml.includes('privacy policy') || lowerHtml.includes('privacy-policy') || lowerHtml.includes('data protection')) {
      findings.privacy_policy = { found: true, detail: "Privacy Policy link detected." };
    } else {
      score -= 40;
    }

    // Consent Banner Check (looking for common IDs/classes/scripts)
    if (lowerHtml.includes('cookie-banner') || lowerHtml.includes('onetrust') || lowerHtml.includes('cookiebot') || lowerHtml.includes('ccpa-opt-out')) {
      findings.consent_banner = { found: true, detail: "Cookie/Consent Management Platform detected." };
    } else {
      score -= 30;
    }

    // Rights Link Check
    if (lowerHtml.includes('do not sell') || lowerHtml.includes('manage data') || lowerHtml.includes('grievance officer') || lowerHtml.includes('data subject rights')) {
      findings.rights_link = { found: true, detail: "Data subject rights or grievance officer link detected." };
    } else {
      score -= 30;
    }

    // Prevent negative score
    score = Math.max(0, score);

    // 3. Save to database
    const { data: leadData, error: dbError } = await supabase
      .from('scanner_leads')
      .insert({
        website_url: targetUrl,
        score: score,
        findings: findings
      })
      .select('id')
      .single();

    if (dbError) {
      console.error("Failed to insert lead:", dbError);
      throw new Error("Internal Server Error saving scan result");
    }

    // 4. Return result
    return new Response(JSON.stringify({
      lead_id: leadData.id,
      url: targetUrl,
      score: score,
      findings: findings
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});

async function assertPublicHttpUrl(value: string): Promise<URL> {
  const parsed = new URL(value);
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error('Only public HTTP(S) URLs are allowed');
  }
  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (hostname === 'localhost' || hostname.endsWith('.localhost') || hostname.endsWith('.local')) {
    throw new Error('Private network targets are not allowed');
  }
  if (isPrivateAddress(hostname)) throw new Error('Private network targets are not allowed');

  for (const recordType of ['A', 'AAAA'] as const) {
    try {
      const addresses = await Deno.resolveDns(hostname, recordType);
      if (addresses.some(isPrivateAddress)) throw new Error('Private network targets are not allowed');
    } catch (error) {
      if (error instanceof Error && error.message === 'Private network targets are not allowed') throw error;
      // One address family may legitimately have no records.
    }
  }
  return parsed;
}

function isPrivateAddress(address: string): boolean {
  const value = address.toLowerCase();
  if (value === '::1' || value === '::' || value.startsWith('fc') || value.startsWith('fd') || value.startsWith('fe8') || value.startsWith('fe9') || value.startsWith('fea') || value.startsWith('feb')) return true;
  const parts = value.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  return parts[0] === 0 || parts[0] === 10 || parts[0] === 127 ||
    (parts[0] === 169 && parts[1] === 254) ||
    (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
    (parts[0] === 192 && parts[1] === 168) ||
    (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) ||
    parts[0] >= 224;
}
