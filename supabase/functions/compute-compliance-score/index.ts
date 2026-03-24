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
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    );

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) throw new Error('Unauthorized');

    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('tenant_id')
      .eq('id', user.id)
      .single();

    const tenantId = profile?.tenant_id;
    if (!tenantId) throw new Error('Tenant not found');

    // 1. Fetch Inventory Stats
    const { data: inventory } = await supabaseClient
      .from('pii_inventory')
      .select('id, status, requires_review_after')
      .eq('tenant_id', tenantId);

    // 2. Fetch Consent Logs
    const { data: consentLogs } = await supabaseClient
      .from('consent_artifacts')
      .select('id, status')
      .eq('tenant_id', tenantId);

    let score = 0;
    const recommendations = [];
    
    const totalFiles = inventory?.length || 0;
    const vaultedFiles = inventory?.filter(i => i.status === 'vaulted').length || 0;
    const overdueFiles = inventory?.filter(i => new Date(i.requires_review_after) < new Date()).length || 0;
    
    const totalConsents = consentLogs?.length || 0;
    const activeConsents = consentLogs?.filter(c => c.status === 'ACTIVE').length || 0;

    // A. Encryption Status (Max 15 points)
    if (totalFiles === 0) {
      score += 15;
    } else {
      const encryptionRate = vaultedFiles / totalFiles;
      score += Math.round(encryptionRate * 15);
      if (encryptionRate < 1) {
        recommendations.push("Encrypt unvaulted files immediately to secure PII.");
      }
    }

    // B. Consent Collection Rate (Max 20 points)
    const requiredConsents = Math.max(1, Math.ceil(totalFiles / 2)); 
    if (totalFiles === 0 || activeConsents >= requiredConsents) {
      score += 20;
    } else {
      const consentRate = activeConsents / requiredConsents;
      score += Math.round(consentRate * 20);
      recommendations.push(`Collect consent for ${requiredConsents - activeConsents} more records to improve score.`);
    }

    // C. Retention Compliance (Max 10 points)
    if (overdueFiles === 0) {
      score += 10;
    } else {
      recommendations.push(`${overdueFiles} documents have expired retention periods. Delete them immediately.`);
    }

    // D. Baseline Static Points (55 points for now, representing policies/ROPA/training)
    score += 55;

    return new Response(JSON.stringify({ 
      score: score,
      breakdown: {
        encryption: Math.round((vaultedFiles / (totalFiles || 1)) * 15),
        consent: Math.round((activeConsents / requiredConsents) * 20),
        retention: overdueFiles === 0 ? 10 : 0,
        baseline: 55
      },
      recommendations: recommendations,
      status: score >= 80 ? 'EXCELLENT' : score >= 50 ? 'NEEDS_ATTENTION' : 'CRITICAL',
      timestamp: new Date().toISOString()
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
