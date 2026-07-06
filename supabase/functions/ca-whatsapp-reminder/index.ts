import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const GUPSHUP_API_URL = "https://api.gupshup.io/sm/api/v1/msg";
const GUPSHUP_API_KEY = Deno.env.get("GUPSHUP_API_KEY") || "demo_key";
const WHATSAPP_BUSINESS_NUMBER = Deno.env.get("WHATSAPP_BUSINESS_NUMBER") || "919876543210";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    // Handle CORS preflight
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
        const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

        const supabase = createClient(supabaseUrl, supabaseAnonKey, {
            global: { headers: { Authorization: req.headers.get('Authorization')! } },
        });

        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) throw new Error("Unauthorized");

        const { client_tenant_id, client_phone, client_business_name, ca_business_name } = await req.json();

        if (!client_tenant_id || !client_phone) {
            return new Response(JSON.stringify({ error: 'Missing required parameters' }), {
                status: 400,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' }
            });
        }

        // Verify CA partnership exists
        const { data: partnership, error: partnershipError } = await supabase
            .from('ca_partnerships')
            .select('status')
            .eq('ca_profile_id', user.id)
            .eq('client_tenant_id', client_tenant_id)
            .single();

        if (partnershipError || !partnership) {
             throw new Error("Partnership not found or unauthorized");
        }

        // Format phone number
        let phone = client_phone.replace(/\D/g, "");
        if (phone.length === 10) phone = "91" + phone;

        // Message text
        const message = `Hello ${client_business_name || 'Business'},\n\nYour Chartered Accountant (${ca_business_name || 'your CA'}) is requesting access to view your DPDP Compliance Metadata on Kavach.\n\nPlease log in to the Kavach app to grant access and review your compliance status.\n\nThank you,\nKavach Support`;

        // Send WhatsApp via Gupshup
        const params = new URLSearchParams();
        params.append("channel", "whatsapp");
        params.append("source", WHATSAPP_BUSINESS_NUMBER);
        params.append("destination", phone);
        params.append("message", JSON.stringify({ type: "text", text: message }));
        params.append("src.name", "PrivacyKavach");

        const gupshupRes = await fetch(GUPSHUP_API_URL, {
            method: "POST",
            headers: {
                "Cache-Control": "no-cache",
                "Content-Type": "application/x-www-form-urlencoded",
                "apikey": GUPSHUP_API_KEY,
                "accept": "application/json"
            },
            body: params
        });

        const gupshupData = await gupshupRes.json();

        return new Response(JSON.stringify({ success: true, gupshupData }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        });
    }
});
