import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function GET(req: Request, { params }: { params: { linkCode: string } }) {
    const { linkCode } = params;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
        return NextResponse.json({ error: 'Supabase URL or Service Key not configured' }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { data: link, error } = await supabase
        .from('upload_links')
        .select(`
            client_name,
            purpose_code,
            purpose_description,
            consent_text,
            expires_at,
            max_uploads,
            uploads_used,
            status,
            portal_type,
            requires_signature,
            required_docs,
            tenants (
                business_name
            )
        `)
        .eq('link_code', linkCode)
        .single();

    if (error || !link) {
        return NextResponse.json({ error: 'Invalid or expired upload link' }, { status: 404 });
    }

    // Check status and expiration
    const isExpired = new Date(link.expires_at) < new Date();
    if (link.status !== 'active' || isExpired) {
        return NextResponse.json({ error: 'This upload link is no longer active or has expired.' }, { status: 410 });
    }

    // Cast the nested relational object properly
    const tenantData = link.tenants as unknown as { business_name: string } | null;
    const firmName = tenantData?.business_name || 'Surety Partner';

    return NextResponse.json({
        clientName: link.client_name,
        firmName: firmName,
        purpose: link.purpose_description || link.purpose_code,
        consentText: link.consent_text,
        expiresAt: link.expires_at,
        maxUploads: link.max_uploads,
        uploadsUsed: link.uploads_used,
        portalType: link.portal_type,
        requiresSignature: link.requires_signature,
        requiredDocs: link.required_docs ?? [],
    });
}
