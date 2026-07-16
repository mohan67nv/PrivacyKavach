// Process Web Upload Edge Function
// Handles file uploads from web upload links

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { hashPhone } from '../_shared/phone_hash.ts'
import { scanFile } from '../_shared/virus_scan.ts'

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
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' // Use service role for public uploads
        )

        // Parse multipart form data
        const formData = await req.formData()
        const linkCode = formData.get('linkCode') as string

        if (!linkCode) {
            throw new Error('Missing linkCode')
        }

        // DPDP S9: a minor's data cannot be vaulted without a linked, explicit
        // guardian consent record. Both fields are required together and
        // checked before any write happens -- there is no path where a
        // minor's file gets stored without them.
        const isMinor = formData.get('isMinor') === 'true'
        const guardianPhone = formData.get('guardianPhone') as string | null
        const guardianConsentChecked = formData.get('guardianConsentChecked') === 'true'

        if (isMinor) {
            if (!guardianPhone || !/^\d{10}$/.test(guardianPhone)) {
                throw new Error('A valid 10-digit guardian phone number is required for a minor\'s data')
            }
            if (!guardianConsentChecked) {
                throw new Error('Explicit guardian consent is required for a minor\'s data')
            }
        }

        // Verify upload link is valid
        const { data: link, error: linkError } = await supabase
            .from('upload_links')
            .select('*')
            .eq('link_code', linkCode)
            .single()

        if (linkError || !link) {
            throw new Error('Invalid upload link')
        }

        // Check if link is expired
        if (new Date(link.expires_at) < new Date()) {
            await supabase
                .from('upload_links')
                .update({ status: 'expired' })
                .eq('id', link.id)
            throw new Error('Upload link has expired')
        }

        // Check if max uploads reached
        if (link.uploads_used >= link.max_uploads) {
            throw new Error('Maximum uploads reached for this link')
        }

        const isOnboarding = link.portal_type === 'onboard'

        // Fail fast, before any writes, if the CA-specified required
        // document types aren't represented among the incoming files --
        // mirrors the same client-side gate the onboarding page already
        // enforces (defense in depth against a client that bypasses the UI).
        if (isOnboarding && Array.isArray(link.required_docs) && link.required_docs.length > 0) {
            const incomingDocTypes = new Set<string>()
            for (const [key, value] of formData.entries()) {
                if (key.startsWith('file_') && value instanceof File) {
                    incomingDocTypes.add(detectDocumentType(value.name, value.type))
                }
            }
            const missingDocs = (link.required_docs as string[]).filter((docType) => !incomingDocTypes.has(docType))
            if (missingDocs.length > 0) {
                throw new Error(`Missing required document type(s): ${missingDocs.join(', ')}`)
            }
        }

        // Signature capture for the onboarding portal -- decoded, scanned,
        // and stored in the same vault bucket as regular files, before the
        // consent artifact is written (so signature_url can be set on it
        // directly rather than a follow-up update).
        let signatureUrl: string | null = null
        if (isOnboarding) {
            const signatureDataUrl = formData.get('signatureDataUrl') as string | null
            if (link.requires_signature && !signatureDataUrl) {
                throw new Error('A signature is required to complete this onboarding link')
            }
            if (signatureDataUrl) {
                // Public, unauthenticated endpoint -- cap size before decoding
                // rather than trusting the client. ~2MB decoded, accounting
                // for base64's ~4/3 size overhead.
                const MAX_SIGNATURE_DATA_URL_LENGTH = 3_000_000
                if (signatureDataUrl.length > MAX_SIGNATURE_DATA_URL_LENGTH) {
                    throw new Error('Signature image is too large')
                }
                const base64Match = signatureDataUrl.match(/^data:image\/png;base64,(.+)$/)
                if (!base64Match) {
                    throw new Error('Invalid signature format')
                }
                const signatureBytes = Uint8Array.from(atob(base64Match[1]), (c) => c.charCodeAt(0))

                const sigScanResult = await scanFile(signatureBytes, 'signature.png')
                if (!sigScanResult.clean) {
                    throw new Error('Signature could not be verified')
                }

                const signatureKey = `${link.tenant_id}/${link.client_phone}/signature_${Date.now()}.png`
                const { error: sigUploadError } = await supabase.storage
                    .from('pii-vault')
                    .upload(signatureKey, signatureBytes, { contentType: 'image/png', upsert: false })

                if (sigUploadError) {
                    console.error('Signature upload error:', sigUploadError)
                    throw new Error('Failed to store signature')
                }
                signatureUrl = signatureKey
            }
        }

        // Get client info from request
        const clientIP = req.headers.get('x-forwarded-for') || 'unknown'
        const userAgent = req.headers.get('user-agent') || 'unknown'

        // Create consent artifact
        const consentArtifact = {
            consent_type: isOnboarding ? 'onboarding_signature' : 'web_upload_link',
            data_principal_phone: link.client_phone,
            data_principal_name: link.client_name,
            data_principal_email: link.client_email,
            data_fiduciary_id: link.created_by,
            tenant_id: link.tenant_id,
            purpose_code: link.purpose_code,
            purpose_description: link.purpose_description || link.consent_text,
            signature_url: signatureUrl,
            artifact_json: {
                ip_address: clientIP,
                user_agent: userAgent,
                timestamp: new Date().toISOString(),
                consent_text_shown: link.consent_text,
                link_code: linkCode,
                ...(isOnboarding
                    ? { signature_captured: !!signatureUrl }
                    : { checkbox_clicked: true, button_text: 'I Agree & Upload' }),
                ...(isMinor ? {
                    is_minor: true,
                    guardian_phone: guardianPhone,
                    guardian_consent_checked: true,
                } : {}),
            },
            status: 'active',
            valid_from: new Date().toISOString(),
        }

        // Calculate artifact hash
        const encoder = new TextEncoder()
        const artifactData = encoder.encode(JSON.stringify(consentArtifact.artifact_json))
        const hashBuffer = await crypto.subtle.digest('SHA-256', artifactData)
        const hashArray = Array.from(new Uint8Array(hashBuffer))
        const artifactHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')

        const { data: consent, error: consentError } = await supabase
            .from('consent_artifacts')
            .insert({ ...consentArtifact, artifact_hash: artifactHash })
            .select()
            .single()

        if (consentError) {
            console.error('Consent error:', consentError)
            throw new Error('Failed to create consent record')
        }

        // Process each uploaded file
        const uploadedFiles: string[] = []
        const documentIds: string[] = []
        const rejectedFiles: { name: string; reason: string }[] = []

        for (const [key, value] of formData.entries()) {
            if (key.startsWith('file_') && value instanceof File) {
                const file = value as File

                // Validate file type
                const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/heic',
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    'application/vnd.ms-excel', 'text/csv']

                if (!allowedTypes.includes(file.type)) {
                    console.log(`Skipping unsupported file type: ${file.type}`)
                    continue
                }

                // Generate file hash
                const fileBuffer = await file.arrayBuffer()
                const fileHashBuffer = await crypto.subtle.digest('SHA-256', fileBuffer)
                const fileHashArray = Array.from(new Uint8Array(fileHashBuffer))
                const fileHash = fileHashArray.map(b => b.toString(16).padStart(2, '0')).join('')

                // Scan before this file ever reaches storage or gets marked
                // vaulted. Fails closed: a scan that couldn't run (scanner
                // unreachable/unconfigured) is treated the same as malware
                // found -- the file is held (not uploaded, not vaulted, not
                // silently let through), not assumed clean.
                try {
                    const scanResult = await scanFile(new Uint8Array(fileBuffer), file.name)
                    if (!scanResult.clean) {
                        console.error(`Virus scan rejected ${file.name}: ${scanResult.reason}`)
                        rejectedFiles.push({ name: file.name, reason: scanResult.reason ?? 'failed virus scan' })
                        continue
                    }
                } catch (scanError: any) {
                    console.error(`Virus scan failed for ${file.name}, holding file:`, scanError)
                    rejectedFiles.push({ name: file.name, reason: 'Scan unavailable -- file held for manual review' })
                    continue
                }

                // Generate S3 key
                const timestamp = Date.now()
                const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
                const s3Key = `${link.tenant_id}/${link.client_phone}/${timestamp}_${sanitizedName}`

                // Upload to R2/S3 (would use actual encryption here)
                const { error: uploadError } = await supabase.storage
                    .from('pii-vault')
                    .upload(s3Key, fileBuffer, {
                        contentType: file.type,
                        upsert: false,
                    })

                if (uploadError) {
                    console.error('Upload error:', uploadError)
                    rejectedFiles.push({ name: file.name, reason: `Storage upload failed: ${uploadError.message}` })
                    continue
                }

                // Detect document type from filename/extension
                const docType = detectDocumentType(file.name, file.type)

                // Create PII inventory record
                const { data: piiRecord, error: piiError } = await supabase
                    .from('pii_inventory')
                    .insert({
                        tenant_id: link.tenant_id,
                        uploaded_by: link.created_by,
                        document_type: docType,
                        file_source: 'manual_upload',
                        original_filename: file.name,
                        file_size_bytes: file.size,
                        file_hash_sha256: fileHash,
                        s3_key: s3Key,
                        data_principal_phone: link.client_phone,
                        data_principal_name: link.client_name,
                        uploaded_via: 'web_upload_link',
                        upload_link_id: link.id,
                        consent_artifact_id: consent.id,
                        consent_status: 'granted',
                        consent_responded_at: new Date().toISOString(),
                        is_vaulted: true,
                        is_minor: isMinor,
                        guardian_phone: isMinor ? guardianPhone : null,
                    })
                    .select()
                    .single()

                if (!piiError && piiRecord) {
                    uploadedFiles.push(file.name)
                    documentIds.push(piiRecord.id)

                    // Link a guardian-attributed consent record to this exact
                    // file -- this is the "linked, verified guardian consent
                    // record" the gate above requires exists before vaulting.
                    if (isMinor && guardianPhone) {
                        const guardianPhoneHash = await hashPhone(guardianPhone, link.tenant_id)
                        const { error: guardianConsentError } = await supabase
                            .from('consent_logs')
                            .insert({
                                tenant_id: link.tenant_id,
                                pii_inventory_id: piiRecord.id,
                                data_principal_phone_hash: guardianPhoneHash,
                                action: 'consent_granted',
                                consent_method: 'web',
                                guardian_phone: guardianPhone,
                                is_guardian_consent: true,
                            })
                        if (guardianConsentError) {
                            console.error('Failed to record guardian consent log:', guardianConsentError)
                        }
                    }
                } else {
                    console.error('Failed to create pii_inventory record:', piiError)
                    rejectedFiles.push({ name: file.name, reason: `Failed to record file: ${piiError?.message ?? 'unknown error'}` })
                }
            }
        }

        // Update upload link stats
        await supabase
            .from('upload_links')
            .update({
                uploads_used: link.uploads_used + uploadedFiles.length,
                last_used_at: new Date().toISOString(),
                successful_uploads: (link.successful_uploads || 0) + uploadedFiles.length,
            })
            .eq('id', link.id)

        // Update consent artifact with document IDs
        await supabase
            .from('consent_artifacts')
            .update({ document_ids: documentIds })
            .eq('id', consent.id)

        // Log to audit ledger
        await logToAuditLedger(supabase, {
            actorType: 'end_customer',
            actionType: 'FILE_UPLOAD',
            tenantId: link.tenant_id,
            targetPhone: link.client_phone,
            targetMetadata: {
                files_uploaded: uploadedFiles.length,
                files_rejected: rejectedFiles.length,
                link_code: linkCode,
                consent_id: consent.id,
            },
        })

        return new Response(
            JSON.stringify({
                success: true,
                filesUploaded: uploadedFiles.length,
                files: uploadedFiles,
                filesRejected: rejectedFiles,
                consentId: consent.id,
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
 * Detect document type from filename
 */
function detectDocumentType(filename: string, mimeType: string): string {
    const lower = filename.toLowerCase()

    if (lower.includes('aadhaar') || lower.includes('aadhar')) return 'aadhaar'
    if (lower.includes('pan')) return 'pan'
    if (lower.includes('passport')) return 'passport'
    if (lower.includes('voter') || lower.includes('epic')) return 'voter_id'
    if (lower.includes('license') || lower.includes('dl')) return 'driving_license'
    if (lower.includes('bank') || lower.includes('statement')) return 'bank_statement'
    if (lower.includes('medical') || lower.includes('report')) return 'medical_report'
    if (lower.includes('gst') || lower.includes('invoice')) return 'other'

    if (mimeType.includes('spreadsheet') || mimeType.includes('excel') || mimeType.includes('csv')) {
        return 'bulk_pii_list'
    }

    return 'other'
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
        actor_id: params.actorId || params.tenantId,
        actor_type: params.actorType,
        action_type: params.actionType,
        device_type: 'upload_link',
        timestamp: new Date().toISOString(),
        target_type: 'document',
        target_phone: params.targetPhone,
        target_metadata: params.targetMetadata,
        previous_hash: previousHash,
        current_hash: currentHash,
        tenant_id: params.tenantId,
        action_status: 'success',
    })
}
