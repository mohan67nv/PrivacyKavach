// Single source of truth for the document-type vocabulary used by the
// upload-link flows: the CA's "required docs" checklist (dashboard/ca/
// upload-links), the onboarding portal's required-docs gating
// (app/onboard/[linkCode]), and the shared file-queue's per-file category
// guess (components/upload-portal/DocumentDropzoneQueue).
//
// This mirrors the Deno-side detectDocumentType() heuristic in
// supabase/functions/process-web-upload/index.ts, which is the function
// that actually enforces required_docs server-side. The two can't literally
// share code (Next.js can't import a Deno function), so keep them in sync
// by hand if either heuristic changes.

export interface DocumentTypeOption {
    id: string
    label: string
}

export const DOCUMENT_TYPES: DocumentTypeOption[] = [
    { id: 'aadhaar', label: 'Aadhaar Card' },
    { id: 'pan', label: 'PAN Card' },
    { id: 'passport', label: 'Passport' },
    { id: 'voter_id', label: 'Voter ID' },
    { id: 'driving_license', label: 'Driving License' },
    { id: 'bank_statement', label: 'Bank Statement' },
    { id: 'medical_report', label: 'Medical Report' },
    { id: 'bulk_pii_list', label: 'Bulk PII List' },
    { id: 'other', label: 'Other Document' },
]

export function documentTypeLabel(id: string): string {
    return DOCUMENT_TYPES.find((t) => t.id === id)?.label ?? 'Other Document'
}

// Lightweight filename-based guess, purely for client-side display and
// required-docs gating -- the real, authoritative classification happens
// server-side in detectDocumentType() before anything is vaulted.
export function detectDocumentTypeFromFilename(filename: string): string {
    const nameLower = filename.toLowerCase()
    if (nameLower.includes('aadhaar') || nameLower.includes('aadhar')) return 'aadhaar'
    if (nameLower.includes('pan')) return 'pan'
    if (nameLower.includes('passport')) return 'passport'
    if (nameLower.includes('voter')) return 'voter_id'
    if (nameLower.includes('license') || nameLower.includes('licence')) return 'driving_license'
    if (nameLower.includes('statement') || nameLower.includes('bank')) return 'bank_statement'
    if (nameLower.includes('medical')) return 'medical_report'
    return 'other'
}
