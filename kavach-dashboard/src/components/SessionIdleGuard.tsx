'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { AlertTriangle } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'

// Vault and Settings touch PII and account security directly, so they get a
// short idle budget regardless of "keep me signed in". Everything else is
// general browsing and gets a longer one.
const SENSITIVE_PREFIXES = ['/dashboard/vault', '/dashboard/settings']
const SENSITIVE_TIMEOUT_MS = 15 * 60 * 1000
const GENERAL_TIMEOUT_MS = 60 * 60 * 1000
const WARNING_BEFORE_MS = 60 * 1000
const CHECK_INTERVAL_MS = 5000
const ACTIVITY_EVENTS = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'] as const

export const KEEP_SIGNED_IN_STORAGE_KEY = 'kavach_keep_signed_in'

export function isSensitiveRoute(pathname: string) {
    return SENSITIVE_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/'))
}

export default function SessionIdleGuard() {
    const pathname = usePathname()
    const router = useRouter()
    const { colors } = useTheme()
    const supabase = createClient()

    const lastActivityRef = useRef(Date.now())
    const [warning, setWarning] = useState(false)
    const [secondsLeft, setSecondsLeft] = useState(60)

    const signOutIdle = useCallback(async () => {
        localStorage.removeItem(KEEP_SIGNED_IN_STORAGE_KEY)
        await supabase.auth.signOut()
        router.push('/login?reason=idle')
    }, [supabase, router])

    const stayActive = useCallback(() => {
        lastActivityRef.current = Date.now()
        setWarning(false)
    }, [])

    // Track real user activity. Frozen while the warning modal is up so a
    // stray mousemove behind it can't silently defeat the warning -- only
    // the explicit "Stay Signed In" button should reset the clock then.
    useEffect(() => {
        const markActivity = () => {
            if (warning) return
            lastActivityRef.current = Date.now()
        }
        ACTIVITY_EVENTS.forEach((evt) => window.addEventListener(evt, markActivity, { passive: true }))
        return () => ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, markActivity))
    }, [warning])

    // Re-evaluate the applicable budget whenever the route's sensitivity tier
    // changes, and poll idle time against it.
    useEffect(() => {
        const sensitive = isSensitiveRoute(pathname)
        const keepSignedIn = typeof window !== 'undefined'
            && localStorage.getItem(KEEP_SIGNED_IN_STORAGE_KEY) === 'true'

        if (!sensitive && keepSignedIn) {
            setWarning(false)
            return
        }

        const timeoutMs = sensitive ? SENSITIVE_TIMEOUT_MS : GENERAL_TIMEOUT_MS

        const interval = setInterval(() => {
            const idleFor = Date.now() - lastActivityRef.current
            if (idleFor >= timeoutMs) {
                clearInterval(interval)
                signOutIdle()
                return
            }
            if (idleFor >= timeoutMs - WARNING_BEFORE_MS) {
                setWarning(true)
                setSecondsLeft(Math.max(0, Math.ceil((timeoutMs - idleFor) / 1000)))
            }
        }, CHECK_INTERVAL_MS)

        return () => clearInterval(interval)
    }, [pathname, signOutIdle])

    // Smooth 1s countdown display while the warning is up (the interval
    // above still owns the actual sign-out decision).
    useEffect(() => {
        if (!warning) return
        const tick = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000)
        return () => clearInterval(tick)
    }, [warning])

    if (!warning) return null

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9999,
                backgroundColor: 'rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <div
                style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 12,
                    padding: 24,
                    maxWidth: 360,
                    textAlign: 'center',
                }}
            >
                <AlertTriangle className="mx-auto h-8 w-8" style={{ color: colors.warning }} />
                <p style={{ fontSize: 15, fontWeight: 600, color: colors.textPrimary, marginTop: 12 }}>
                    Still there?
                </p>
                <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 6 }}>
                    You&apos;ll be signed out in {secondsLeft}s due to inactivity.
                </p>
                <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                    <button
                        onClick={stayActive}
                        style={{
                            flex: 1,
                            backgroundColor: colors.accent,
                            color: colors.accentContrast,
                            borderRadius: 8,
                            padding: '10px 12px',
                            fontSize: 13,
                            fontWeight: 500,
                        }}
                        className="hover:opacity-90 transition-opacity"
                    >
                        Stay Signed In
                    </button>
                    <button
                        onClick={signOutIdle}
                        style={{
                            flex: 1,
                            border: `1px solid ${colors.border}`,
                            color: colors.textSecondary,
                            borderRadius: 8,
                            padding: '10px 12px',
                            fontSize: 13,
                        }}
                        className="hover:opacity-80 transition-opacity"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    )
}
