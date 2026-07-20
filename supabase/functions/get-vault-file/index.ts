import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { S3Client, GetObjectCommand } from "npm:@aws-sdk/client-s3";
import { getSignedUrl } from "npm:@aws-sdk/s3-request-presigner";

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return new Response('Unauthorized', { status: 401 });

    const { inventory_id } = await req.json();
    if (!inventory_id) return new Response('Missing inventory_id', { status: 400 });

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // We need admin to fetch row bypassing RLS if needed, then check manually
    );

    // Verify user identity
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(authHeader.replace('Bearer ', ''));
    if (authError || !user) {
      return new Response('Unauthorized', { status: 401 });
    }

    // Determine user role (Are they a Data Principal or Staff?)
    let userRole = 'principal';
    const { data: profile } = await supabaseClient.from('profiles').select('role, tenant_id').eq('id', user.id).single();
    if (profile && profile.role !== 'data_principal') {
        userRole = 'staff'; // Or CA, Admin, etc.
    }

    // Fetch the inventory record
    const { data: inventory, error: fetchError } = await supabaseClient
      .from('pii_inventory')
      .select('*, tenant_id')
      .eq('id', inventory_id)
      .single();

    if (fetchError || !inventory) {
      return new Response('File not found', { status: 404 });
    }

    // Access Control Logic
    // 1. If Principal, must match phone
    if (userRole === 'principal') {
       if (inventory.data_principal_phone !== user.phone) {
           return new Response('Forbidden', { status: 403 });
       }
    } else {
       // 2. If Staff, they must belong to the file's own tenant, or have an active
       //    CA partnership with that tenant. (Note: unlike the CA audit-report view,
       //    this does not yet require MFA verification -- worth hardening further.)
       const sameTenant = profile?.tenant_id === inventory.tenant_id;
       let hasCaAccess = false;
       if (!sameTenant) {
         const { data: partnership } = await supabaseClient
           .from('ca_partnerships')
           .select('id')
           .eq('ca_profile_id', user.id)
           .eq('client_tenant_id', inventory.tenant_id)
           .eq('status', 'active')
           .maybeSingle();
         hasCaAccess = !!partnership;
       }
       if (!sameTenant && !hasCaAccess) {
         return new Response('Forbidden', { status: 403 });
       }
    }

    // Decide which file to return
    let targetS3Key = inventory.s3_key;
    if (userRole === 'staff') {
        if (inventory.redacted_s3_key && inventory.redaction_status === 'completed') {
            targetS3Key = inventory.redacted_s3_key;
        } else if (inventory.redaction_status === 'processing') {
            return new Response('Redaction in progress, please wait', { status: 423 });
        }
        // If it failed or skipped, they get the original (or we block it depending on strictness)
    }

    // Generate S3 Signed URL for Cloudflare R2
    const s3 = new S3Client({
      region: 'auto',
      endpoint: Deno.env.get('R2_ENDPOINT'),
      credentials: {
        accessKeyId: Deno.env.get('R2_ACCESS_KEY') || '',
        secretAccessKey: Deno.env.get('R2_SECRET_KEY') || '',
      }
    });
    
    const bucket = Deno.env.get('R2_BUCKET') || 'kavach-vault';
    const command = new GetObjectCommand({ Bucket: bucket, Key: targetS3Key });
    const signedUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });

    // Write Explicit Audit Event to Evidence Engine
    await supabaseClient.from('compliance_events').insert({
        tenant_id: inventory.tenant_id,
        event_type: 'VAULT_FILE_ACCESSED',
        actor_id: user.id,
        actor_role: userRole,
        subject_type: 'pii_inventory',
        subject_id: inventory.id,
        payload: {
            s3_key_served: targetS3Key,
            was_redacted: targetS3Key === inventory.redacted_s3_key
        }
    });

    return new Response(JSON.stringify({ url: signedUrl, redacted: targetS3Key === inventory.redacted_s3_key }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
});
