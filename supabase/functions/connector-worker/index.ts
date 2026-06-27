import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { getConnector, getFileSourceFor } from "../_shared/connectors/registry.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // We expect this to be invoked via cron or a webhook, so we might not have a user token,
    // but rather a service role invocation.
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 1. Fetch queued jobs
    const { data: jobs, error: jobError } = await supabase
      .from('scan_jobs')
      .select('*')
      .eq('status', 'queued')
      .order('created_at', { ascending: true })
      .limit(5);

    if (jobError) throw jobError;
    if (!jobs || jobs.length === 0) {
      return new Response(JSON.stringify({ message: "No queued jobs" }), { headers: corsHeaders, status: 200 });
    }

    const results = [];

    // 2. Process each job
    for (const job of jobs) {
      // Mark as running
      await supabase.from('scan_jobs').update({ status: 'running', started_at: new Date().toISOString() }).eq('id', job.id);

      try {
        // Plugin lookup: adding a new connector never requires touching
        // this file -- see _shared/connectors/registry.ts and
        // _shared/connectors/README.md.
        const connector = getConnector(job.connector_type);
        const fileSource = getFileSourceFor(job.connector_type);

        // pii_inventory.uploaded_by is NOT NULL with a real FK to
        // profiles(id) -- there's no human actor for an automated
        // connector scan, so this attributes scanned files to the
        // tenant's owner, the same way scan_jobs itself has no
        // created_by/actor column to fall back on.
        const { data: ownerProfile, error: ownerError } = await supabase
          .from('profiles')
          .select('id')
          .eq('tenant_id', job.tenant_id)
          .in('role', ['enterprise_owner', 'solo_owner'])
          .limit(1)
          .maybeSingle();

        if (ownerError || !ownerProfile) {
          throw new Error(`No owner profile found for tenant ${job.tenant_id} -- cannot attribute connector-scanned files`);
        }

        await connector.connect({
          tenant_id: job.tenant_id,
          supabase_url: supabaseUrl,
          supabase_key: supabaseKey,
          ...job.connector_config
        });

        const files = await connector.listFiles();
        let findingsCount = 0;

        // In a real scenario, we would stream these to a classification engine.
        // For v1, we just simulate processing.
        for (const file of files) {
          // const sample = await connector.downloadSample(file.file_id);
          // classify(sample) -> findings

          const { error: insertError } = await supabase.from('pii_inventory').insert({
            tenant_id: job.tenant_id,
            uploaded_by: ownerProfile.id,
            document_type: 'other', // connector scans don't classify document type yet
            file_source: fileSource,
            original_filename: file.name,
            s3_key: file.path,
            file_size_bytes: file.size ?? null,
            file_hash_sha256: `unscanned-${job.id}-${file.file_id}`, // placeholder until real content hashing is wired up
            consent_status: 'pending',
            is_vaulted: false,
          });
          if (insertError) throw insertError;
          findingsCount++;
        }

        connector.disconnect();

        // Mark as completed
        await supabase.from('scan_jobs').update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          total_files: files.length,
          processed_files: files.length,
          findings_count: findingsCount
        }).eq('id', job.id);

        results.push({ job_id: job.id, status: 'completed', files_processed: files.length });

      } catch (err: any) {
        // Mark as failed
        await supabase.from('scan_jobs').update({
          status: 'failed',
          completed_at: new Date().toISOString(),
          error_message: err.message
        }).eq('id', job.id);

        results.push({ job_id: job.id, status: 'failed', error: err.message });
      }
    }

    return new Response(JSON.stringify({ processed: results }), {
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
