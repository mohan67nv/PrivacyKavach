import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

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
    if (!url) {
      throw new Error('url is required');
    }

    // Ensure URL has protocol
    let targetUrl = url;
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      targetUrl = 'https://' + targetUrl;
    }

    console.log(`Scanning: ${targetUrl}`);
    
    // 1. Fetch HTML content
    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'PrivacyKavach-Scanner-Bot/1.0',
        'Accept': 'text/html'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch website: ${response.status} ${response.statusText}`);
    }

    const html = await response.text();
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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!; // Note: could be anon, but we'll use service to ensure writing
    const supabase = createClient(supabaseUrl, supabaseKey);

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
