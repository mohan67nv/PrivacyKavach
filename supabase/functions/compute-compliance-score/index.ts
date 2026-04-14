/**
 * Function: compute-compliance-score
 * Description: Calculates the real-time compliance score for a tenant based on the
 * percentage of files encrypted (vaulted), the consent collection rate for sensitive
 * documents, and document retention policies. Uses the current schema layout.
 */

import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { requireAuth } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { authClient: supabaseClient, tenant_id: tenantId } = await requireAuth(req);

    // Call the new Rules Engine
    const { data: ruleResults, error: rulesError } = await supabaseClient.functions.invoke('evaluate-rules', {
      body: { tenant_id: tenantId }
    });

    if (rulesError) {
      console.error("Rules Engine Error:", rulesError);
      throw new Error("Failed to evaluate compliance rules");
    }

    let score = 0;
    const recommendations: string[] = [];

    const totalRules = ruleResults?.length || 10;
    const passedRules = ruleResults?.filter((r: any) => r.passed).length || 0;

    // Base score is 100, we deduct points based on severity of failed rules
    // Or we can just calculate based on pass percentage for simplicity now
    score = Math.round((passedRules / totalRules) * 100);

    // Collect recommendations from failed rules
    if (ruleResults) {
      for (const result of ruleResults) {
        if (!result.passed && result.message) {
          recommendations.push(result.message);
        }
      }
    }

    // Still fetch vaulted files to keep the breakdown somewhat consistent if needed,
    // but for now we'll just populate the new structure based on rules.
    const breakdown = {
      rules_passed: passedRules,
      rules_failed: totalRules - passedRules,
      total_rules: totalRules
    };

    // Save snapshot to history (Compliance Memory)
    const { error: snapshotError } = await supabaseClient
      .from('compliance_snapshot_history')
      .insert({
        tenant_id: tenantId,
        score: score,
        breakdown: breakdown,
        recommendations: recommendations
      });

    if (snapshotError) {
      console.error("Failed to save snapshot history", snapshotError);
    }

    // Calculate 30-day trend
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: history } = await supabaseClient
      .from('compliance_snapshot_history')
      .select('score, created_at')
      .eq('tenant_id', tenantId)
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: true })
      .limit(1);

    let trendMessage = "No historical data";
    if (history && history.length > 0) {
      const oldScore = history[0].score;
      const diff = score - oldScore;
      if (diff > 0) {
        trendMessage = `Score improved by ${diff} points over the last 30 days`;
      } else if (diff < 0) {
        trendMessage = `Score decreased by ${Math.abs(diff)} points over the last 30 days`;
      } else {
        trendMessage = `Score remained stable over the last 30 days`;
      }
    }

    return new Response(JSON.stringify({
      score: score,
      breakdown: breakdown,
      recommendations: recommendations,
      status: score >= 80 ? 'EXCELLENT' : score >= 50 ? 'NEEDS_ATTENTION' : 'CRITICAL',
      trend: trendMessage,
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
