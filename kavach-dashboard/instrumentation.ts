// Server + edge runtime Sentry init, following Next.js's instrumentation
// hook convention (the current replacement for sentry.server.config.ts /
// sentry.edge.config.ts). Guarded on SENTRY_DSN so this is a no-op until
// a real Sentry project exists.
import * as Sentry from '@sentry/nextjs'

export async function register() {
    const dsn = process.env.SENTRY_DSN
    if (!dsn) return

    if (process.env.NEXT_RUNTIME === 'nodejs' || process.env.NEXT_RUNTIME === 'edge') {
        Sentry.init({
            dsn,
            tracesSampleRate: 0.1,
            environment: process.env.VERCEL_ENV || process.env.NODE_ENV,
        })
    }
}

export const onRequestError = Sentry.captureRequestError
