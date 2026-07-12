import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

export class UnauthorizedError extends Error {
    constructor(message = "Unauthorized") {
        super(message);
        this.name = "UnauthorizedError";
    }
}

export class ReauthenticationRequiredError extends Error {
    constructor(message = "Recent MFA reauthentication required") {
        super(message);
        this.name = "ReauthenticationRequiredError";
    }
}

export async function requireAuth(req: Request) {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
        throw new UnauthorizedError("Missing Authorization header");
    }

    const authClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: authHeader } } }
    );

    // auth.getUser() with NO argument validates against the client's own
    // internal session state (set via a real sign-in call on this same
    // client instance), NOT the Authorization header configured above --
    // that header only applies to PostgREST/Storage HTTP calls, a
    // different code path. Called with no argument, this always failed
    // with "Invalid or expired token" regardless of how valid the
    // caller's real token was -- confirmed live: the identical token
    // succeeds against GoTrue's raw /auth/v1/user endpoint (200, real
    // user) but failed here. The fix is to pass the token explicitly.
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await authClient.auth.getUser(token);

    if (userError || !user) {
        throw new UnauthorizedError("Invalid or expired token");
    }

    const { data: profile, error: profileError } = await authClient
        .from('profiles')
        .select('tenant_id, role')
        .eq('id', user.id)
        .single();

    if (profileError || !profile) {
        throw new UnauthorizedError("Profile not found");
    }

    return {
        authClient,
        user_id: user.id,
        tenant_id: profile.tenant_id,
        role: profile.role
    };
}

/** Call only after requireAuth() has validated the same bearer token with GoTrue. */
export function requireRecentAal2(req: Request, maxAgeSeconds = 900): void {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) throw new ReauthenticationRequiredError();
    try {
        const payloadPart = authHeader.slice(7).split('.')[1];
        const normalized = payloadPart.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(payloadPart.length / 4) * 4, '=');
        const claims = JSON.parse(atob(normalized)) as { aal?: string; iat?: number };
        const age = Math.floor(Date.now() / 1000) - Number(claims.iat ?? 0);
        if (claims.aal !== 'aal2' || age < 0 || age > maxAgeSeconds) throw new ReauthenticationRequiredError();
    } catch (error) {
        if (error instanceof ReauthenticationRequiredError) throw error;
        throw new ReauthenticationRequiredError();
    }
}
