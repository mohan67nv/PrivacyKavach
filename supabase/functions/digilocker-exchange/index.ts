import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: req.headers.get("Authorization")! } }
    });

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Unauthorized");

    const { code, state } = await req.json();
    if (!code) throw new Error("Missing authorization code");

    // Mocking DigiLocker OAuth Token Exchange
    // In production, make a POST to https://digilocker.meripehchaan.gov.in/public/oauth2/1/token
    const accessToken = "mock_digilocker_token_for_" + code;

    // Mocking DigiLocker Issued Documents API
    const mockAadhaar = {
      documentType: "aadhaar",
      issuedBy: "UIDAI",
      issuedAt: new Date().toISOString(),
      documentData: {
        uid: "XXXXXXXX1234",
        name: user.email?.split("@")[0] || "Citizen",
        dob: "1990-01-01"
      },
      digitalSignature: "mock_signature_from_digilocker"
    };

    // Store the document in vault / emit event
    await supabase.rpc('emit_event', {
      event_type: 'digilocker.connected',
      payload: { user_id: user.id }
    });

    await supabase.rpc('emit_event', {
      event_type: 'digilocker.document_imported',
      payload: { user_id: user.id, doc_type: 'aadhaar' }
    });

    return new Response(JSON.stringify({ 
      success: true, 
      importedDocumentsCount: 1,
      message: "Successfully imported Aadhaar from DigiLocker" 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
