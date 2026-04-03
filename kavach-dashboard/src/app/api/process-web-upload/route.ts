import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl) {
            return NextResponse.json({ error: 'Supabase URL is not configured' }, { status: 500 });
        }

        // Get the content-type and boundary
        const contentType = req.headers.get('content-type');
        if (!contentType || !contentType.includes('multipart/form-data')) {
            return NextResponse.json({ error: 'Invalid content type' }, { status: 400 });
        }

        // Get the raw request body as arrayBuffer / blob
        const body = await req.arrayBuffer();

        // Forward to Supabase Edge Function
        const targetUrl = `${supabaseUrl}/functions/v1/process-web-upload`;
        
        const response = await fetch(targetUrl, {
            method: 'POST',
            headers: {
                'content-type': contentType,
                'apikey': supabaseServiceKey || supabaseAnonKey || '',
                'Authorization': `Bearer ${supabaseServiceKey || supabaseAnonKey || ''}`,
            },
            body: body,
        });

        // Parse result
        let result;
        try {
            result = await response.json();
        } catch {
            const rawText = await response.text();
            return NextResponse.json({ error: rawText || 'Failed to parse response from edge function' }, { status: response.status });
        }
        
        if (!response.ok) {
            return NextResponse.json({ error: result.error || 'Forwarding failed' }, { status: response.status });
        }

        return NextResponse.json(result);
    } catch (e: any) {
        console.error('Error forwarding upload:', e);
        return NextResponse.json({ error: e.message || 'Server error processing upload' }, { status: 500 });
    }
}
