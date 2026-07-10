import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';
import { S3Client, GetObjectCommand, PutObjectCommand } from "npm:@aws-sdk/client-s3";

// ------------------------------------------------------------------
// PII Detector Interface (PK-BLG-015)
// Abstracting the redaction engine so we can swap to ML later
// ------------------------------------------------------------------
interface PIIDetector {
  redact(content: string): string;
}

class RegExPIIDetector implements PIIDetector {
  private patterns = [
    { name: 'Aadhaar', regex: /\b\d{4}\s?\d{4}\s?\d{4}\b/g },
    { name: 'PAN', regex: /\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b/g },
    { name: 'Phone', regex: /\b(\+91[\-\s]?)?[6789]\d{9}\b/g },
    { name: 'Email', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g }
  ];

  redact(content: string): string {
    let redacted = content;
    for (const pattern of this.patterns) {
      redacted = redacted.replace(pattern.regex, `[REDACTED_${pattern.name}]`);
    }
    return redacted;
  }
}

// ------------------------------------------------------------------
// Main Edge Function
// ------------------------------------------------------------------
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } });
  }

  try {
    const { record } = await req.json(); // Triggered from a Postgres webhook on pii_inventory INSERT

    // 1. Setup Supabase Client (Service Role for Admin DB ops)
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 2. Setup S3 Client for Cloudflare R2
    const s3 = new S3Client({
      region: 'auto',
      endpoint: Deno.env.get('R2_ENDPOINT'),
      credentials: {
        accessKeyId: Deno.env.get('R2_ACCESS_KEY') || '',
        secretAccessKey: Deno.env.get('R2_SECRET_KEY') || '',
      }
    });

    const bucket = Deno.env.get('R2_BUCKET') || 'kavach-vault';
    const s3Key = record.s3_key;

    if (!s3Key) {
       return new Response(JSON.stringify({ error: "No s3_key provided" }), { status: 400 });
    }

    // 3. Mark status as processing
    await supabaseClient
      .from('pii_inventory')
      .update({ redaction_status: 'processing' })
      .eq('id', record.id);

    // 4. Download file from R2
    let fileContent = '';
    try {
      const getCommand = new GetObjectCommand({ Bucket: bucket, Key: s3Key });
      const getResponse = await s3.send(getCommand);
      fileContent = await getResponse.Body?.transformToString() || '';
    } catch (e) {
      console.error("Error downloading from R2:", e);
      await supabaseClient.from('pii_inventory').update({ redaction_status: 'failed' }).eq('id', record.id);
      return new Response(JSON.stringify({ error: "Failed to read from R2" }), { status: 500 });
    }

    // 5. Redact Content
    const detector: PIIDetector = new RegExPIIDetector();
    const redactedContent = detector.redact(fileContent);

    // 6. Upload Redacted version back to R2
    const redactedS3Key = `redacted/${s3Key}`;
    try {
      const putCommand = new PutObjectCommand({
        Bucket: bucket,
        Key: redactedS3Key,
        Body: redactedContent,
        ContentType: 'text/plain', // Simplification for text/csv files
      });
      await s3.send(putCommand);
    } catch (e) {
       console.error("Error uploading to R2:", e);
       await supabaseClient.from('pii_inventory').update({ redaction_status: 'failed' }).eq('id', record.id);
       return new Response(JSON.stringify({ error: "Failed to write to R2" }), { status: 500 });
    }

    // 7. Update Inventory Record
    await supabaseClient
      .from('pii_inventory')
      .update({
        redacted_s3_key: redactedS3Key,
        redaction_status: 'completed'
      })
      .eq('id', record.id);

    return new Response(JSON.stringify({ success: true, redacted_key: redactedS3Key }), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
});
