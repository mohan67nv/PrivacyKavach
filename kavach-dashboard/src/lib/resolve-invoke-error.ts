import { FunctionsHttpError } from '@supabase/supabase-js'

// supabase-js's FunctionsHttpError hardcodes err.message to "Edge Function
// returned a non-2xx status code" -- the real reason (e.g. "Invalid OTP",
// "Failed to create user account") is only in the response body on
// error.context. Without unwrapping it, every distinct backend failure
// surfaces as this one uninformative string.
export async function resolveInvokeErrorMessage(err: unknown, fallback: string): Promise<string> {
    if (err instanceof FunctionsHttpError) {
        try {
            const body = await err.context.json()
            if (typeof body?.error === 'string' && body.error) return body.error
        } catch {
            // response body wasn't JSON -- fall through to the generic message below
        }
    }
    return err instanceof Error ? err.message : fallback
}
