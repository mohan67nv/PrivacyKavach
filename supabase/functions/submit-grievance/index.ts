import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";
import { parseJsonBody, ValidationError, validationErrorResponse } from "../_shared/validation.ts";
import { submitGrievanceSchema } from "../_shared/schemas.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  const logger = createLogger(req);
  const ipAddress = req.headers.get('x-forwarded-for') || '127.0.0.1';

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Sprint: was created with the ANON_KEY client. grievance_tickets has
    // RLS enabled with zero policies (confirmed against a live local
    // replay: "permission denied for table grievance_tickets" under
    // `SET LOCAL ROLE anon`), and the tenant_gstin resolution lookup
    // below hit the same wall on the tenants table -- so this function
    // has never successfully completed a submission from a real
    // anonymous public caller. Every other public submission function in
    // this codebase (submit-rights-request, send-otp, ...) uses the
    // service-role client plus its own rate limiting/validation instead
    // of relying on anon-key RLS; this now matches that pattern.
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const rateLimiter = new PostgresRateLimiter(supabaseClient, logger);
    const isAllowed = await rateLimiter.checkLimit(ipAddress, 'submit-grievance', 5, 600);
    if (!isAllowed) {
      return new Response(JSON.stringify({ error: 'Too Many Requests' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '600' },
      });
    }

    const { tenant_id, tenant_gstin, principal_email, principal_phone, subject, description } =
      await parseJsonBody(req, submitGrievanceSchema);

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
    if (error instanceof ValidationError) {
      return validationErrorResponse(error, corsHeaders);
    }
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    });
  }
});
