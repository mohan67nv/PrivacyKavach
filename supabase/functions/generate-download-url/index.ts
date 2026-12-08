import { serve } from "https://deno.land/std@0.177.0/http/server.ts"
import { S3Client, GetObjectCommand } from "https://esm.sh/@aws-sdk/client-s3@3.454.0"
import { getSignedUrl } from "https://esm.sh/@aws-sdk/s3-request-presigner@3.454.0"
import { requireAuth, UnauthorizedError } from "../_shared/auth.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { user_id, tenant_id } = await requireAuth(req)

    const { s3Key } = await req.json()
    if (!s3Key) {
      return new Response(JSON.stringify({ error: 's3Key is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // New objects are tenant-owned. The user prefix remains read-only compatibility
    // for objects created before the S0.2 namespace correction.
    const allowedPrefixes = [`${tenant_id}/`, `${user_id}/`]
    if (!allowedPrefixes.some((prefix) => s3Key.startsWith(prefix))) {
      return new Response(JSON.stringify({ error: 'Unauthorized access to this file' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const accountId = Deno.env.get('R2_ACCOUNT_ID')!
    const accessKeyId = Deno.env.get('R2_ACCESS_KEY_ID')!
    const secretAccessKey = Deno.env.get('R2_SECRET_ACCESS_KEY')!
    const bucket = Deno.env.get('R2_BUCKET')!

    const s3Client = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    })

    const command = new GetObjectCommand({
      Bucket: bucket,
      Key: s3Key,
    })

    const downloadUrl = await getSignedUrl(s3Client, command, { expiresIn: 900 }) // 15 mins

    return new Response(JSON.stringify({ downloadUrl }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    const status = error instanceof UnauthorizedError ? 401 : 500
    return new Response(JSON.stringify({ error: error.message }), {
      status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
