import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { createLogger } from '../_shared/logger.ts';

const MAX_RETRIES = 5;
// Exponential backoff intervals in minutes: 1m, 5m, 15m, 1h, 4h
const BACKOFF_MINUTES = [1, 5, 15, 60, 240];

serve(async (req) => {
  const logger = createLogger(req, 'system', 'cron');
  
  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    logger.info('Starting queue-consumer job');

    // 1. Fetch up to 50 pending jobs (SKIP LOCKED would be ideal in native SQL)
    // Using simple query for Edge Function prototype
    //
    // Sprint 8: excludes 'webhook' and 'consent_notification' -- both are
    // superseded by dedicated workers with a real SKIP LOCKED claim
    // (webhook-dispatcher/claim_webhook_jobs; consent-notification-worker/
    // claim_delivery_jobs). This function's own claim query has no
    // queue_name filter and no SKIP LOCKED, so left unfixed it could grab
    // jobs meant for those workers first and silently no-op them (both
    // branches below are stubs that just set success=true without doing
    // anything real) before the real worker ever sees them. See
    // docs/Audit/KNOWN_GAPS.md for why this function isn't just deleted.
    const { data: jobs, error: fetchError } = await supabaseClient
      .from('delivery_queues')
      .select('*')
      .in('status', ['pending', 'failed'])
      .not('queue_name', 'in', '("webhook","consent_notification")')
      .lte('next_retry_at', new Date().toISOString())
      .limit(50);

    if (fetchError) throw fetchError;

    if (!jobs || jobs.length === 0) {
      logger.info('No jobs to process');
      return new Response(JSON.stringify({ success: true, processed: 0 }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    logger.info(`Processing ${jobs.length} jobs`);
    let processedCount = 0;

    for (const job of jobs) {
      try {
        // Mark as processing
        await supabaseClient.from('delivery_queues').update({ status: 'processing' }).eq('id', job.id);

        let success = false;
        let errorMessage = '';

        if (job.queue_name === 'consent_notification') {
          // Process consent renewal notification via mock SMS/Email API
          logger.info(`Sending consent renewal for ${job.payload.principal_phone}`, { job_id: job.id });
          // Simulating API call
          success = true; 
        } else if (job.queue_name === 'webhook') {
          // Process webhook delivery
          logger.info(`Delivering webhook to ${job.payload.url}`, { job_id: job.id });
          // Simulating API call
          success = true;
        } else {
          errorMessage = 'Unknown queue_name';
        }

        if (success) {
          // Mark completed
          await supabaseClient
            .from('delivery_queues')
            .update({ status: 'completed', updated_at: new Date().toISOString() })
            .eq('id', job.id);
        } else {
          throw new Error(errorMessage || 'Delivery failed');
        }

        processedCount++;
      } catch (err: any) {
        // Handle failure and exponential backoff
        const newAttempts = job.attempts + 1;
        
        if (newAttempts >= MAX_RETRIES) {
          // Dead-letter
          logger.warn(`Job ${job.id} reached max retries. Moving to dead_letter.`, { job_id: job.id });
          await supabaseClient
            .from('delivery_queues')
            .update({ 
              status: 'dead_letter', 
              attempts: newAttempts,
              last_error: err.message,
              updated_at: new Date().toISOString()
            })
            .eq('id', job.id);
        } else {
          // Exponential backoff
          const delayMinutes = BACKOFF_MINUTES[newAttempts - 1] || 240;
          const nextRetry = new Date(Date.now() + delayMinutes * 60000);
          
          await supabaseClient
            .from('delivery_queues')
            .update({ 
              status: 'failed', 
              attempts: newAttempts,
              next_retry_at: nextRetry.toISOString(),
              last_error: err.message,
              updated_at: new Date().toISOString()
            })
            .eq('id', job.id);
        }
      }
    }

    return new Response(JSON.stringify({ success: true, processed: processedCount }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    logger.error('Failed to execute queue-consumer', error);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
