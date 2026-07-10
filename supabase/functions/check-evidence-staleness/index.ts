import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";

serve(async (req: Request) => {
  const logger = createLogger(req);

  // Dashboard-configured Cron Trigger auth -- same x-cron-secret/CRON_SECRET
  // pattern as compute-daily-trend-snapshot and consent-notification-worker.
  // Previously this checked authHeader against SUPABASE_ANON_KEY inside an
  // empty if-block that did nothing regardless of the result -- a dead
  // check that left this function's writes (marking evidence_items as
  // missing/stale) reachable by anyone, unauthenticated.
  const cronSecret = Deno.env.get('CRON_SECRET');
  const providedSecret = req.headers.get('x-cron-secret');
  if (!cronSecret || providedSecret !== cronSecret) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    logger.info('check_evidence_staleness_started');

    // 1. Mark missing (older than 60 days)
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    const { data: missingData, error: missingError } = await supabaseClient
      .from('evidence_items')
      .update({ status: 'missing' })
      .in('status', ['current', 'stale'])
      .lt('valid_from', sixtyDaysAgo.toISOString())
      .select('id, tenant_id');

    if (missingError) throw missingError;

    // 2. Mark stale (older than 30 days, but newer than 60)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: staleData, error: staleError } = await supabaseClient
      .from('evidence_items')
      .update({ status: 'stale' })
      .eq('status', 'current')
      .lt('valid_from', thirtyDaysAgo.toISOString())
      .select('id, tenant_id');

    if (staleError) throw staleError;

    // 3. Emit events for transitions
    for (const item of (missingData || [])) {
       await supabaseClient.from('compliance_events').insert({
         tenant_id: item.tenant_id,
         event_type: 'EVIDENCE_MISSING',
         subject_type: 'evidence_items',
         subject_id: item.id,
         payload: { reason: 'older_than_60_days' }
       });
    }

    for (const item of (staleData || [])) {
       await supabaseClient.from('compliance_events').insert({
         tenant_id: item.tenant_id,
         event_type: 'EVIDENCE_STALE',
         subject_type: 'evidence_items',
         subject_id: item.id,
         payload: { reason: 'older_than_30_days' }
       });
    }

    logger.info('check_evidence_staleness_completed', { 
        stale_marked: staleData?.length || 0,
        missing_marked: missingData?.length || 0
    });

    return new Response(JSON.stringify({
        success: true,
        stale_marked: staleData?.length || 0,
        missing_marked: missingData?.length || 0
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    logger.error('check_evidence_staleness_error', { error: error.message });
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
});
