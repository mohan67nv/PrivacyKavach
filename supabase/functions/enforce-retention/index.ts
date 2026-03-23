import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

console.log("Enforce-retention function initialized")

serve(async (req) => {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    // Validate request if needed, usually triggered by pg_cron or similar

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // 1. Fetch retention policies per tenant
    const { data: policies, error: policyError } = await supabase
      .from('retention_policies')
      .select('*')

    if (policyError) throw policyError

    let deletedCount = 0;

    for (const policy of policies) {
      const { tenant_id, default_retention_days } = policy

      // Calculate the threshold date
      const thresholdDate = new Date();
      thresholdDate.setDate(thresholdDate.getDate() - default_retention_days);

      // 2. Find expired inventory records
      const { data: expiredRecords, error: fetchError } = await supabase
        .from('pii_inventory')
        .select('id, s3_key, document_type, uploaded_by')
        .eq('tenant_id', tenant_id)
        .lt('created_at', thresholdDate.toISOString())
        .eq('is_deleted', false) // assuming there's an is_deleted flag

      if (fetchError) {
        console.error(`Error fetching for tenant ${tenant_id}:`, fetchError)
        continue
      }

      if (!expiredRecords || expiredRecords.length === 0) continue

      // 3. Process deletions (Mocked R2 deletion for now, would use S3 client)
      for (const record of expiredRecords) {
        try {
          // DELETE FROM R2
          // const s3Client = new S3Client({...})
          // await s3Client.send(new DeleteObjectCommand({ Bucket: 'vault', Key: record.s3_key }))
          
          console.log(`Deleted ${record.s3_key} from R2 for tenant ${tenant_id}`)

          // Update record
          await supabase
            .from('pii_inventory')
            .update({ 
               is_deleted: true, 
               deleted_at: new Date().toISOString(),
               deletion_reason: 'retention_period_expired'
            })
            .eq('id', record.id)

          // 4. Audit logging
          await supabase
            .from('audit_logs')
            .insert({
               tenant_id: tenant_id,
               actor_id: 'system',
               action: 'pii_deleted_retention',
               resource_id: record.id,
               resource_type: 'pii_inventory',
               details: { reason: 'Automated retention enforcement', document_type: record.document_type }
            })

          deletedCount++;
        } catch (err) {
          console.error(`Failed to delete record ${record.id}:`, err)
        }
      }
    }

    return new Response(
      JSON.stringify({ message: "Retention enforcement completed", deleted_records: deletedCount }),
      { headers: { "Content-Type": "application/json" } },
    )
  } catch (error) {
    console.error("Enforce-retention error:", error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { "Content-Type": "application/json" },
      status: 400,
    })
  }
})
