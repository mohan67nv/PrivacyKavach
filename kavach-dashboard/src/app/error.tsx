'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import * as Sentry from '@sentry/nextjs'
import { useTheme } from '@/lib/theme-context'

/**
 * App-wide error boundary (root layout, providers, theme all still render
 * around this -- unlike global-error.tsx, which is the last-resort
 * boundary for errors within the root layout itself and has to replace
 * the whole <html>/<body>). Route segments with their own error.tsx (e.g.
 * dashboard/error.tsx) take precedence for errors within them.
 */
export default function ErrorBoundary({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    const { colors } = useTheme()

    useEffect(() => {
        Sentry.captureException(error)
    }, [error])

    return (
        <div
            role="alert"
            style={{
                minHeight: '60vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: 24,
            }}
        >
            <h1 style={{ fontSize: 20, fontWeight: 600, color: colors.textPrimary }}>
                Something went wrong
            </h1>
            <p style={{ color: colors.textSecondary, marginTop: 8, maxWidth: 420 }}>
                We&apos;ve been notified and are looking into it. You can try again, or head back home.
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                <button
                    onClick={reset}
                    style={{
                        backgroundColor: colors.accent,
                        color: colors.accentContrast,
                        borderRadius: 8,
                        padding: '10px 18px',
                        fontSize: 14,
                        fontWeight: 500,
                    }}
                    className="hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    Try again
                </button>
                <Link
                    href="/"
                    style={{
                        border: `1px solid ${colors.border}`,
                        color: colors.textPrimary,
                        borderRadius: 8,
                        padding: '10px 18px',
                        fontSize: 14,
                    }}
                    className="hover:opacity-80 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    Go home
                </Link>
            </div>
        </div>
    )
}
