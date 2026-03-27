import { NextResponse } from 'next/server';

// In-memory cache for prototyping Mobile Handoff across devices without a DB.
// In production, use Supabase Realtime Broadcast or a fast Redis cache.
const signatureCache: Record<string, string> = {};

export async function POST(req: Request, { params }: { params: { session_id: string } }) {
    try {
        const { signatureData } = await req.json();
        signatureCache[params.session_id] = signatureData;
        return NextResponse.json({ success: true });
    } catch (e) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function GET(req: Request, { params }: { params: { session_id: string } }) {
    const data = signatureCache[params.session_id];
    if (data) {
        // Once consumed, delete it so it only fires once
        delete signatureCache[params.session_id];
        return NextResponse.json({ signatureData: data });
    }
    return NextResponse.json({ signatureData: null });
}
