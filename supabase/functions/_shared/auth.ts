import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

export class UnauthorizedError extends Error {
    constructor(message = "Unauthorized") {
        super(message);
        this.name = "UnauthorizedError";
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

    const { data: { user }, error: userError } = await authClient.auth.getUser();
    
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
