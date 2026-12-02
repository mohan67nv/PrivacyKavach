import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function generateSignature(payloadStr: string, secret: string) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
    );
    const signatureBuffer = await crypto.subtle.sign(
        "HMAC",
        key,
        encoder.encode(payloadStr)
    );
    return Array.from(new Uint8Array(signatureBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        // 1. Claim batch of jobs securely via SKIP LOCKED
        const { data: jobs, error: claimErr } = await supabase.rpc('claim_webhook_jobs', { batch_size: 10 });
        if (claimErr) throw claimErr;

        if (!jobs || jobs.length === 0) {
            return new Response(JSON.stringify({ message: "No jobs pending" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }

        let processed = 0;
        let failed = 0;

        // Fetch all distinct tenant settings for the claimed jobs
        const tenantIds = [...new Set(jobs.map((j: any) => j.tenant_id))];
        const { data: settings, error: settingsErr } = await supabase
            .from('tenant_settings')
            .select('tenant_id, webhook_url, webhook_secret')
            .in('tenant_id', tenantIds);

        if (settingsErr) throw settingsErr;

        const settingsMap = new Map(settings?.map(s => [s.tenant_id, s]));

        for (const job of jobs) {
            const tenantConfig = settingsMap.get(job.tenant_id);

            // If tenant has no webhook config, fail permanently
            if (!tenantConfig || !tenantConfig.webhook_url) {
                await supabase.from('webhook_delivery_queue').update({
                    status: 'failed',
                    error_log: 'No webhook_url configured for tenant'
                }).eq('id', job.id);
                continue;
            }

            const bodyStr = JSON.stringify({
                event: job.event_type,
                timestamp: new Date().toISOString(),
                data: job.payload
            });

            // Calculate HMAC
            let signature = "";
            if (tenantConfig.webhook_secret) {
                signature = await generateSignature(bodyStr, tenantConfig.webhook_secret);
            }

            const headers: Record<string, string> = {
                'Content-Type': 'application/json',
                'User-Agent': 'Kavach-Webhook-Dispatcher/1.0'
            };
            
            if (signature) {
                headers['X-Kavach-Signature'] = `sha256=${signature}`;
            }

            try {
                // Dispatch Webhook
                const res = await fetch(tenantConfig.webhook_url, {
                    method: 'POST',
                    headers,
                    body: bodyStr
                });

                if (res.ok) {
                    await supabase.from('webhook_delivery_queue').update({
                        status: 'completed',
                        processed_at: new Date().toISOString(),
                        error_log: null
                    }).eq('id', job.id);
                    processed++;
                } else {
                    throw new Error(`HTTP Error: ${res.status} ${res.statusText}`);
                }
            } catch (err: any) {
                const nextRetryCount = job.retry_count + 1;
                const hasExceeded = nextRetryCount >= 5;
                
                await supabase.from('webhook_delivery_queue').update({
                    status: hasExceeded ? 'failed' : 'pending',
                    retry_count: nextRetryCount,
                    // Exponential backoff: ~3 mins, ~9 mins, ~27 mins, etc.
                    next_retry_at: new Date(Date.now() + Math.pow(3, nextRetryCount) * 60000).toISOString(),
                    error_log: String(err)
                }).eq('id', job.id);
                failed++;
            }
        }

        return new Response(JSON.stringify({ success: true, processed, failed, total: jobs.length }), {
            status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
    } catch (error: any) {
        console.error("Error in webhook-dispatcher:", error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
    }
});
