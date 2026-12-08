'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import * as Sentry from '@sentry/nextjs'
import { AlertTriangle } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

/**
 * Per-section error boundary for everything under /dashboard. Renders
 * inside dashboard/layout.tsx's {children} slot, so the sidebar/top bar
 * stay intact and navigable -- a failure in one page (e.g. a bad API
 * response crashing a chart) no longer takes out the whole dashboard
 * shell the way falling through to the root error.tsx/global-error.tsx
 * would.
 */
export default function DashboardError({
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
                minHeight: '50vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: 32,
            }}
        >
            <div
                style={{
                    backgroundColor: `${colors.error}15`,
                    borderRadius: 9999,
                    padding: 14,
                    marginBottom: 16,
                }}
            >
                <AlertTriangle style={{ color: colors.error }} className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary }}>
                This section couldn&apos;t load
            </h2>
            <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 6, maxWidth: 380 }}>
                We&apos;ve been notified. The rest of your dashboard is still available.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                <button
                    onClick={reset}
                    style={{
                        backgroundColor: colors.accent,
                        color: colors.accentContrast,
                        borderRadius: 8,
                        padding: '8px 16px',
                        fontSize: 13,
                        fontWeight: 500,
                    }}
                    className="hover:opacity-90 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    Try again
                </button>
                <Link
                    href="/dashboard"
                    style={{
                        border: `1px solid ${colors.border}`,
                        color: colors.textPrimary,
                        borderRadius: 8,
                        padding: '8px 16px',
                        fontSize: 13,
                    }}
                    className="hover:opacity-80 transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    Back to dashboard home
                </Link>
            </div>
        </div>
    )
}
