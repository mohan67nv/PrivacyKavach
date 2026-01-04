// Generate Deletion Certificate Edge Function
// Creates PDF certificate after data erasure is complete

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        )

        const body = await req.json()
        const { erasureRequestId } = body

        if (!erasureRequestId) {
            throw new Error('Missing erasureRequestId')
        }

        // Get erasure request details
        const { data: request, error: reqError } = await supabase
            .from('erasure_requests')
            .select(`
        *,
        data_fiduciary:data_fiduciary_id (full_name, email),
        tenant:tenant_id (business_name, gstin)
      `)
            .eq('id', erasureRequestId)
            .single()

        if (reqError || !request) {
            throw new Error('Erasure request not found')
        }

        if (request.status !== 'completed' && request.status !== 'partial') {
            throw new Error('Erasure not yet completed')
        }

        // Generate certificate content
        const certificateId = `DPDP-DEL-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
        const generatedAt = new Date()

        const certificateData = {
            certificateId,
            type: 'DPDP_ERASURE_CERTIFICATE',
            generatedAt: generatedAt.toISOString(),

            // Data Principal
            dataPrincipal: {
                phone: request.requester_phone,
                name: request.requester_name,
            },

            // Data Fiduciary
            dataFiduciary: {
                name: request.data_fiduciary?.full_name,
                businessName: request.tenant?.business_name,
                gstin: request.tenant?.gstin,
            },

            // Erasure Details
            erasure: {
                requestedAt: request.requested_at,
                completedAt: request.completed_at,
                requestChannel: request.request_channel,
                filesDeleted: request.files_deleted,
                filesRetained: request.files_retained,
                retentionReason: request.retention_reason,
            },

            // Compliance Statement
            complianceStatement: `This certificate confirms that the personal data of the above-named Data Principal 
has been deleted from the systems of the Data Fiduciary in accordance with the 
Digital Personal Data Protection Act, 2023 (DPDP Act).

${request.files_retained > 0
                    ? `Note: ${request.files_retained} file(s) have been retained due to legal requirements: ${request.retention_reason}`
                    : 'All requested data has been completely erased.'}

This certificate serves as official documentation of compliance with Section 12(3) 
of the DPDP Act regarding the Right to Erasure.`,

            // Verification
            verification: {
                hash: '', // Will be calculated
                verifyUrl: `https://kavach.in/verify/${certificateId}`,
            },
        }

        // Calculate certificate hash for verification
        const encoder = new TextEncoder()
        const certData = encoder.encode(JSON.stringify({
            certificateId,
            dataPrincipal: certificateData.dataPrincipal,
            dataFiduciary: certificateData.dataFiduciary,
            erasure: certificateData.erasure,
            generatedAt: certificateData.generatedAt,
        }))
        const hashBuffer = await crypto.subtle.digest('SHA-256', certData)
        const hashArray = Array.from(new Uint8Array(hashBuffer))
        certificateData.verification.hash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

        // Generate simple HTML/text certificate (would use PDF library in production)
        const certificateHtml = generateCertificateHtml(certificateData)

        // Store certificate in S3/R2
        const certificatePath = `certificates/${request.tenant_id}/erasure/${certificateId}.html`

        const { error: uploadError } = await supabase.storage
            .from('compliance-docs')
            .upload(certificatePath, certificateHtml, {
                contentType: 'text/html',
                upsert: true,
            })

        if (uploadError) {
            console.error('Upload error:', uploadError)
        }

        // Get public URL
        const { data: urlData } = await supabase.storage
            .from('compliance-docs')
            .getPublicUrl(certificatePath)

        // Update erasure request with certificate
        await supabase
            .from('erasure_requests')
            .update({
                deletion_certificate_url: urlData?.publicUrl || certificatePath,
                certificate_generated_at: generatedAt.toISOString(),
            })
            .eq('id', erasureRequestId)

        // Create compliance report record
        await supabase
            .from('compliance_reports')
            .insert({
                tenant_id: request.tenant_id,
                report_type: 'erasure_certificate',
                report_data: certificateData,
                pdf_s3_key: certificatePath,
                generated_by: request.approved_by,
                signature_hash: certificateData.verification.hash,
            })

        // Log to audit ledger
        await logToAuditLedger(supabase, {
            actorType: 'system',
            actionType: 'CERTIFICATE_ISSUED',
            tenantId: request.tenant_id,
            targetId: erasureRequestId,
            targetPhone: request.requester_phone,
            targetMetadata: {
                certificate_id: certificateId,
                type: 'erasure_certificate',
            },
        })

        return new Response(
            JSON.stringify({
                success: true,
                certificateId,
                certificateUrl: urlData?.publicUrl || certificatePath,
                verifyUrl: certificateData.verification.verifyUrl,
                hash: certificateData.verification.hash,
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    } catch (error) {
        console.error('Error:', error)
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
    }
})

/**
 * Generate HTML certificate
 */
function generateCertificateHtml(data: any): string {
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>DPDP Erasure Certificate - ${data.certificateId}</title>
  <style>
    body { font-family: 'Georgia', serif; padding: 40px; max-width: 800px; margin: 0 auto; }
    .header { text-align: center; border-bottom: 2px solid #1a5f7a; padding-bottom: 20px; }
    .logo { font-size: 24px; font-weight: bold; color: #1a5f7a; }
    .title { font-size: 20px; margin-top: 10px; color: #333; }
    .cert-id { font-family: monospace; color: #666; margin-top: 10px; }
    .section { margin: 30px 0; }
    .section-title { font-weight: bold; color: #1a5f7a; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
    .field { margin: 10px 0; }
    .field-label { color: #666; font-size: 12px; }
    .field-value { font-size: 14px; }
    .statement { background: #f5f5f5; padding: 20px; border-radius: 8px; white-space: pre-line; }
    .verification { margin-top: 30px; padding: 20px; background: #e8f4f8; border-radius: 8px; }
    .hash { font-family: monospace; font-size: 10px; word-break: break-all; }
    .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">🛡️ KAVACH</div>
    <div class="title">Data Erasure Certificate</div>
    <div class="cert-id">Certificate ID: ${data.certificateId}</div>
  </div>

  <div class="section">
    <div class="section-title">Data Principal</div>
    <div class="field">
      <div class="field-label">Name</div>
      <div class="field-value">${data.dataPrincipal.name || 'Not provided'}</div>
    </div>
    <div class="field">
      <div class="field-label">Phone</div>
      <div class="field-value">${data.dataPrincipal.phone}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Data Fiduciary</div>
    <div class="field">
      <div class="field-label">Business Name</div>
      <div class="field-value">${data.dataFiduciary.businessName}</div>
    </div>
    <div class="field">
      <div class="field-label">GSTIN</div>
      <div class="field-value">${data.dataFiduciary.gstin || 'Not registered'}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Erasure Details</div>
    <div class="field">
      <div class="field-label">Request Date</div>
      <div class="field-value">${new Date(data.erasure.requestedAt).toLocaleDateString('en-IN')}</div>
    </div>
    <div class="field">
      <div class="field-label">Completion Date</div>
      <div class="field-value">${new Date(data.erasure.completedAt).toLocaleDateString('en-IN')}</div>
    </div>
    <div class="field">
      <div class="field-label">Files Deleted</div>
      <div class="field-value">${data.erasure.filesDeleted}</div>
    </div>
    ${data.erasure.filesRetained > 0 ? `
    <div class="field">
      <div class="field-label">Files Retained (Legal Hold)</div>
      <div class="field-value">${data.erasure.filesRetained} - ${data.erasure.retentionReason}</div>
    </div>
    ` : ''}
  </div>

  <div class="section">
    <div class="section-title">Compliance Statement</div>
    <div class="statement">${data.complianceStatement}</div>
  </div>

  <div class="verification">
    <div class="section-title">Verification</div>
    <div class="field">
      <div class="field-label">Verify this certificate at:</div>
      <div class="field-value"><a href="${data.verification.verifyUrl}">${data.verification.verifyUrl}</a></div>
    </div>
    <div class="field">
      <div class="field-label">Certificate Hash (SHA-256)</div>
      <div class="hash">${data.verification.hash}</div>
    </div>
  </div>

  <div class="footer">
    <p>Generated on ${new Date(data.generatedAt).toLocaleString('en-IN')}</p>
    <p>This is a digitally generated certificate from Kavach Privacy Platform</p>
    <p>© ${new Date().getFullYear()} Kavach - DPDP Compliance Platform</p>
  </div>
</body>
</html>`
}

/**
 * Log to audit ledger
 */
async function logToAuditLedger(supabase: any, params: any) {
    const { data: lastLog } = await supabase
        .from('audit_ledger')
        .select('current_hash')
        .order('sequence_number', { ascending: false })
        .limit(1)
        .single()

    const previousHash = lastLog?.current_hash || 'GENESIS_BLOCK'

    const hashData = JSON.stringify({
        action_type: params.actionType,
        timestamp: new Date().toISOString(),
        previous_hash: previousHash,
    })

    const encoder = new TextEncoder()
    const data = encoder.encode(hashData)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    const currentHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

    await supabase.from('audit_ledger').insert({
        actor_id: params.tenantId,
        actor_type: params.actorType,
        action_type: params.actionType,
        device_type: 'web_portal',
        timestamp: new Date().toISOString(),
        target_type: 'consent',
        target_id: params.targetId,
        target_phone: params.targetPhone,
        target_metadata: params.targetMetadata,
        previous_hash: previousHash,
        current_hash: currentHash,
        tenant_id: params.tenantId,
        action_status: 'success',
    })
}
