import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { requireAuth, UnauthorizedError } from "../_shared/auth.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const EXPIRY_PRESETS: Record<string, number> = {
  '1h':  1 * 60 * 60 * 1000,
  '6h':  6 * 60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
  '7d':  7 * 24 * 60 * 60 * 1000,
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { authClient: supabase, user_id, tenant_id } = await requireAuth(req);

    const { pii_inventory_id, recipient_phone, expiry = '24h', max_views = 1, requires_otp = true } = await req.json();

    if (!pii_inventory_id || !recipient_phone) {
      return new Response(JSON.stringify({ error: 'Missing required fields: pii_inventory_id, recipient_phone' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
      });
    }

    // Validate the document belongs to this tenant
    const { data: doc } = await supabase
      .from('pii_inventory')
      .select('id, document_type')
      .eq('id', pii_inventory_id)
      .eq('tenant_id', tenant_id)
      .single();

    if (!doc) {
      return new Response(JSON.stringify({ error: 'Document not found or access denied' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 404,
      });
    }

    // Calculate expiry
    const expiryMs = EXPIRY_PRESETS[expiry] ?? EXPIRY_PRESETS['24h'];
    const expiresAt = new Date(Date.now() + expiryMs).toISOString();

    // Create the secure link
    const { data: link, error: insertErr } = await supabase
      .from('secure_links')
      .insert({
        pii_inventory_id,
        tenant_id,
        created_by: user_id,
        recipient_phone,
        expires_at: expiresAt,
        max_views,
        requires_otp,
      })
      .select()
      .single();

    if (insertErr || !link) throw insertErr ?? new Error('Failed to create link');

    // Log the data sharing event in consent_logs
    await supabase.from('consent_logs').insert({
      tenant_id,
      pii_inventory_id,
      action: 'SHARED',
      performed_by: user_id,
      metadata: {
        link_id: link.id,
        recipient_phone,
        expires_at: expiresAt,
        method: 'secure_share',
      }
    });

    const baseUrl = Deno.env.get('KAVACH_APP_URL') ?? 'https://kavach.app';

    return new Response(
      JSON.stringify({
        success: true,
        link_id: link.id,
        link_token: link.link_token,
        link_url: `${baseUrl}/view/${link.link_token}`,
        expires_at: expiresAt,
        whatsapp_message: `🔒 *Kavach Secure Link*\n📄 View ${doc.document_type.toUpperCase()} document\n🔗 ${baseUrl}/view/${link.link_token}\n⏰ Expires in ${expiry} | 👁 View ${max_views} time(s)\n✅ DPDP Compliant — Shared securely via Kavach`,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error: any) {
    const status = error instanceof UnauthorizedError ? 401 : 500;
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status,
    });
  }
});
