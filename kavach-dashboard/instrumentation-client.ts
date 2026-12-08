// Browser-side Sentry init. Guarded on NEXT_PUBLIC_SENTRY_DSN so this is a
// no-op until a real Sentry project exists -- same pattern as the mobile
// app's Sentry hook in kavach_app/lib/main.dart.
import * as Sentry from '@sentry/nextjs'

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN

if (dsn) {
    Sentry.init({
        dsn,
        tracesSampleRate: 0.1,
        environment: process.env.NEXT_PUBLIC_VERCEL_ENV || process.env.NODE_ENV,
    })
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
