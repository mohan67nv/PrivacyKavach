import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { hashPhone } from "../_shared/phone_hash.ts";
import { parseJsonBody, ValidationError, validationErrorResponse } from "../_shared/validation.ts";
import { viewSecureLinkSchema } from "../_shared/schemas.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // Use service role key — this is a public endpoint that needs elevated access
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  try {
    const { link_token, otp_code, phone } = await parseJsonBody(req, viewSecureLinkSchema);

    // Fetch the link record
    const { data: link, error: linkErr } = await supabase
      .from('secure_links')
      .select('*, pii_inventory(id, document_type, file_path, tenant_id)')
      .eq('link_token', link_token)
      .single();

    if (linkErr || !link) {
      return new Response(JSON.stringify({ error: 'Link not found' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404,
      });
    }

    // Validate link is still active
    if (!link.is_active) {
      return new Response(JSON.stringify({ error: 'This link has been deactivated.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 410,
      });
    }

    // Validate expiry
    if (new Date(link.expires_at) < new Date()) {
      // Auto-deactivate
      await supabase.from('secure_links').update({ is_active: false }).eq('id', link.id);
      return new Response(JSON.stringify({ error: 'This link has expired.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 410,
      });
    }

    // Check view limit
    if (link.current_views >= link.max_views) {
      await supabase.from('secure_links').update({ is_active: false }).eq('id', link.id);
      return new Response(JSON.stringify({ error: 'This link has reached its maximum view count.' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 410,
      });
    }

    // OTP verification step
    if (link.requires_otp) {
      // Phase 1: No OTP provided → initiate OTP send
      if (!otp_code) {
        // Send OTP to recipient_phone via existing send-otp function
        const otpRes = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/send-otp`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
          },
          body: JSON.stringify({ phone: link.recipient_phone, purpose: 'secure_view' }),
        });
        const otpData = await otpRes.json();
        if (!otpData.success) throw new Error('Failed to send OTP');

        return new Response(JSON.stringify({ requires_otp: true, phone: link.recipient_phone }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200,
        });
      }

      // Phase 2: OTP provided → verify
      const verifyRes = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`,
        },
        body: JSON.stringify({ phone: link.recipient_phone, otp: otp_code }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyData.success) {
        return new Response(JSON.stringify({ error: 'Invalid OTP. Please try again.' }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401,
        });
      }
    }

    // Generate a time-limited signed URL (5 minutes) from Supabase Storage
    const filePath = link.pii_inventory?.file_path;
    let signedUrl: string | null = null;
    if (filePath) {
      const { data: signed } = await supabase.storage
        .from('kavach-vault')
        .createSignedUrl(filePath, 300); // 5 minutes
      signedUrl = signed?.signedUrl ?? null;
    }

    // Increment view count and deactivate if limit reached
    const newViews = link.current_views + 1;
    await supabase
      .from('secure_links')
      .update({
        current_views: newViews,
        is_active: newViews < link.max_views,
      })
      .eq('id', link.id);

    // Log access in the consent ledger. This previously used action:
    // 'SECURE_LINK_VIEWED' (not a value consent_logs' CHECK constraint
    // allows) plus performed_by/metadata (neither is a real column,
    // and data_principal_phone_hash -- NOT NULL, no default -- was
    // never supplied at all), so this insert has always failed with no
    // .error check catching it. 'data_accessed' is the closest real
    // action value for a secure-link file view; device_info is the
    // real free-form JSONB column other functions in this codebase use
    // for this same purpose.
    const viewerPhone = phone ?? link.recipient_phone;
    const phoneHash = viewerPhone && link.pii_inventory?.tenant_id
      ? await hashPhone(viewerPhone, link.pii_inventory.tenant_id)
      : 'unknown';
    const { error: logError } = await supabase.from('consent_logs').insert({
      tenant_id: link.pii_inventory?.tenant_id,
      pii_inventory_id: link.pii_inventory_id,
      data_principal_phone_hash: phoneHash,
      action: 'data_accessed',
      consent_method: 'web',
      device_info: {
        link_id: link.id,
        link_token,
        recipient_phone: link.recipient_phone,
        viewer_phone: viewerPhone,
        view_number: newViews,
      }
    });
    if (logError) {
      console.error('Failed to log secure link view to consent_logs:', logError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        document_type: link.pii_inventory?.document_type,
        signed_url: signedUrl,
        watermark_phone: link.recipient_phone,
        views_remaining: link.max_views - newViews,
        expires_at: link.expires_at,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error: any) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error, corsHeaders);
    }
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500,
    });
  }
});
