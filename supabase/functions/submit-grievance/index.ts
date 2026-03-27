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
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const body = await req.json();
    const { tenant_id, tenant_gstin, principal_email, principal_phone, subject, description } = body;

    if (!principal_email || !subject || !description) {
        throw new Error('Missing required fields: principal_email, subject, description');
    }

    // Resolve tenant_id from gstin if not provided directly
    let resolvedTenantId = tenant_id;
    if (!resolvedTenantId && tenant_gstin) {
        const { data: tenant, error: tenantErr } = await supabaseClient
            .from('tenants')
            .select('id')
            .eq('gstin', tenant_gstin.toUpperCase())
            .single();
        if (tenantErr || !tenant) throw new Error('Tenant not found for provided GSTIN');
        resolvedTenantId = tenant.id;
    }

    if (!resolvedTenantId) {
        throw new Error('Missing required field: tenant_id or tenant_gstin');
    }

    const { data, error } = await supabaseClient
        .from('grievance_tickets')
        .insert({
            tenant_id: resolvedTenantId,
            principal_email,
            principal_phone,
            subject,
            description,
            status: 'OPEN'
        })
        .select()
        .single();

    if (error) {
        throw error;
    }

    // Optional: Log this into audit ledger or email the DPO
    // ...

    return new Response(
      JSON.stringify({ 
          success: true,
          ticket_id: data.id,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
