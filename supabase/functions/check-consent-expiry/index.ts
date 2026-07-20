import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { createLogger } from '../_shared/logger.ts';
import { hashPhone } from '../_shared/phone_hash.ts';

serve(async (req) => {
  const logger = createLogger(req, 'system', 'cron');

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    logger.info('Starting check-consent-expiry job');

    // consent_artifacts has data_principal_phone/purpose_code, not
    // data_principal_id/purpose_id -- those columns have never existed on
    // this table, so this query previously failed on every run.
    const { data: expiredConsents, error: fetchError } = await supabaseClient
      .from('consent_artifacts')
      .select('id, tenant_id, data_principal_phone, valid_until, purpose_code')
      .eq('status', 'active')
      .not('valid_until', 'is', null)
      .lt('valid_until', new Date().toISOString());

    if (fetchError) {
      throw fetchError;
    }

    if (!expiredConsents || expiredConsents.length === 0) {
      logger.info('No expired consents found');
      return new Response(JSON.stringify({ success: true, processed: 0 }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    logger.info(`Found ${expiredConsents.length} expired consents to process`);

    let processedCount = 0;

    for (const consent of expiredConsents) {
      try {
        // 1. Mark consent as expired. The consent_webhook_trigger on
        // consent_artifacts (20260729000001_sprint_4_consent_sdk_schema.sql)
        // fires automatically on this status change and enqueues a
        // 'consent.expired' webhook -- no manual notification queuing
        // needed here.
        const { error: updateError } = await supabaseClient
          .from('consent_artifacts')
          .update({ status: 'expired', updated_at: new Date().toISOString() })
          .eq('id', consent.id);

        if (updateError) throw updateError;

        // 2. Log the expiry to the consent hash chain. 'consent_expired' was
        // added to consent_logs.action's CHECK constraint in the same
        // migration as the webhook trigger above -- it didn't exist before,
        // so this insert previously would have violated the constraint even
        // if the query above it hadn't already failed first.
        if (consent.data_principal_phone) {
          const phoneHash = await hashPhone(consent.data_principal_phone, consent.tenant_id);
          const { error: logError } = await supabaseClient
            .from('consent_logs')
            .insert({
              tenant_id: consent.tenant_id,
              data_principal_phone_hash: phoneHash,
              action: 'consent_expired',
              actor_role: null,
              consent_method: 'automated_expiry',
            });

          if (logError) logger.error('Failed to log consent expiry', logError, { consent_id: consent.id });
        }

        processedCount++;
      } catch (err) {
        logger.error(`Error processing expiry for consent ${consent.id}`, err);
      }
    }

    logger.info(`Successfully processed ${processedCount} expired consents`);

    return new Response(JSON.stringify({ success: true, processed: processedCount }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    logger.error('Failed to execute check-consent-expiry', error);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
