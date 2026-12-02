import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl) {
            return NextResponse.json({ error: 'Supabase URL is not configured' }, { status: 500 });
        }

        // Parse the multipart form data
        const formData = await req.formData();
        const linkCode = formData.get('linkCode') as string;

        // Local development bypass check for testing
        const hostname = req.headers.get('host') || '';
        const isLocal = hostname.includes('localhost') || 
                        hostname.includes('127.0.0.1') || 
                        hostname.includes('[::1]') ||
                        hostname.startsWith('192.168.') || 
                        hostname.startsWith('10.') || 
                        hostname.startsWith('172.');
        
        const isDevToken = linkCode === 'test-code' || 
                           linkCode === 'demo-code' || 
                           linkCode === 'test-token' || 
                           linkCode === 'demo-token';

        if (isLocal && isDevToken) {
            // Simulate network delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            return NextResponse.json({
                success: true,
                filesUploaded: 1,
                files: ['mock_file.pdf'],
                consentId: 'mock-consent-id-12345',
            });
        }

        // Forward to Supabase Edge Function
        const targetUrl = `${supabaseUrl}/functions/v1/process-web-upload`;
        
        const response = await fetch(targetUrl, {
            method: 'POST',
            headers: {
                'apikey': supabaseServiceKey || supabaseAnonKey || '',
                'Authorization': `Bearer ${supabaseServiceKey || supabaseAnonKey || ''}`,
            },
            body: formData,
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
