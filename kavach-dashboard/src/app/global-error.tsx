'use client'

import { useEffect } from 'react'
import * as Sentry from '@sentry/nextjs'

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        Sentry.captureException(error)
    }, [error])

    return (
        <html>
            <body>
                <div style={{
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'system-ui, sans-serif',
                    textAlign: 'center',
                    padding: 24,
                }}>
                    <h1 style={{ fontSize: 20, fontWeight: 600 }}>Something went wrong</h1>
                    <p style={{ color: '#6b7280', marginTop: 8 }}>
                        We&apos;ve been notified. Please try again.
                    </p>
                    <button
                        onClick={reset}
                        style={{
                            marginTop: 16,
                            backgroundColor: '#111827',
                            color: '#fff',
                            borderRadius: 8,
                            padding: '10px 16px',
                            fontSize: 14,
                        }}
                    >
                        Try again
                    </button>
                </div>
            </body>
        </html>
    )
}
