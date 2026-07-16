'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
    ArrowRight, CheckCircle, Sun, Moon, Monitor, Ghost,
    Shield, Lock, Eye, Database,
    FileCheck, Users, ShieldCheck, AlertTriangle, ArrowLeft
} from 'lucide-react'
import KavachLogo from '@/components/KavachLogo'
import { useTheme, Theme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'
import { KEEP_SIGNED_IN_STORAGE_KEY } from '@/components/SessionIdleGuard'
import { FunctionsHttpError } from '@supabase/supabase-js'

type LoginStep = 'phone' | 'push' | 'otp' | 'mfa'
type PushStatus = 'pending' | 'denied' | 'expired' | 'mismatched'

// supabase-js's FunctionsHttpError hardcodes err.message to "Edge Function
// returned a non-2xx status code" -- the real reason (e.g. "Invalid OTP",
// "OTP expired or not found", rate-limit text) is only in the response body
// on error.context. Without unwrapping it, every distinct backend failure
// surfaces as this one uninformative string.
async function resolveInvokeErrorMessage(err: unknown, fallback: string): Promise<string> {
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

function getDeviceInfo() {
    if (typeof navigator === 'undefined') return 'Web Browser'
    const ua = navigator.userAgent
    if (ua.includes('Windows')) return 'Chrome on Windows'
    if (ua.includes('Mac')) return 'Browser on Mac'
    if (ua.includes('Linux')) return 'Browser on Linux'
    if (ua.includes('Android')) return 'Browser on Android'
    if (ua.includes('iPhone') || ua.includes('iPad')) return 'Browser on iOS'
    return 'Web Browser'
}

// Animated security features
const securityFeatures = [
    { icon: ShieldCheck, text: 'DPDP 2026 Compliant', delay: 0 },
    { icon: Lock, text: 'End-to-End Encrypted', delay: 0.2 },
    { icon: Eye, text: 'Privacy by Design', delay: 0.4 },
    { icon: Database, text: 'Tamper-Proof Audit Trail', delay: 0.6 },
]

const problemSolutions = [
    {
        problem: 'Data breaches cost Indian businesses ₹17.9 Cr average',
        solution: 'Client-side encryption protects supported document workflows'
    },
    {
        problem: 'DPDP 2026 non-compliance fines up to ₹250 Cr',
        solution: 'Built-in compliance automation & audit trails'
    },
    {
        problem: 'Manual consent management is error-prone',
        solution: 'AI-powered consent bot handles requests 24/7'
    },
]

function LoginContent() {
    const searchParams = useSearchParams()
    const { colors, theme, setTheme } = useTheme()
    const supabase = createClient()

    const [step, setStep] = useState<LoginStep>('phone')
    const [phone, setPhone] = useState('')
    const [otp, setOtp] = useState('')
    const [mfaCode, setMfaCode] = useState('')
    const [mfaFactorId, setMfaFactorId] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [activeProblem, setActiveProblem] = useState(0)

    const [pushChallengeToken, setPushChallengeToken] = useState('')
    const [pushDisplayCode, setPushDisplayCode] = useState('')
    const [pushSecondsRemaining, setPushSecondsRemaining] = useState(90)
    const [pushStatus, setPushStatus] = useState<PushStatus>('pending')
    const [keepSignedIn, setKeepSignedIn] = useState(false)

    const themeOptions: { value: Theme; icon: React.ReactNode; label: string }[] = [
        { value: 'dark', icon: <Moon className="w-4 h-4" />, label: 'Dark' },
        { value: 'light', icon: <Sun className="w-4 h-4" />, label: 'Light' },
        { value: 'ghost', icon: <Ghost className="w-4 h-4" />, label: 'Ghost' },
        { value: 'system', icon: <Monitor className="w-4 h-4" />, label: 'System' },
    ]

    // Cycle through problems/solutions
    useEffect(() => {
        const interval = setInterval(() => {
            setActiveProblem((prev) => (prev + 1) % problemSolutions.length)
        }, 4000)
        return () => clearInterval(interval)
    }, [])

    const completeLoginRedirect = async () => {
        // Vault/Settings always enforce their own short idle timeout regardless
        // of this preference -- it only relaxes the timeout for general browsing.
        localStorage.setItem(KEEP_SIGNED_IN_STORAGE_KEY, keepSignedIn ? 'true' : 'false')
        const redirectTo = searchParams.get('redirect') || '/dashboard'
        // A client-side router.push() here races the auth cookie: @supabase/ssr
        // persists the new session asynchronously (via its onAuthStateChange
        // listener), and a fast RSC transition can reach middleware before that
        // write lands, bouncing the user straight back to /login?redirect=...
        // with no visible error. A full navigation guarantees the browser sends
        // the request only once the cookie is actually committed.
        window.location.assign(redirectTo)
    }

    // Redeems a server-issued token for a real, cookie-persisted Supabase session.
    const redeemSession = async (tokenHash: string) => {
        const { data: sessionData, error: verifyError } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: 'email',
        })
        if (verifyError || !sessionData?.session) {
            throw verifyError || new Error('Failed to establish session')
        }
    }

    const sendOtpFallback = async () => {
        setError('')
        setLoading(true)
        try {
            const { error: fnError } = await supabase.functions.invoke('send-otp', {
                body: { phone },
            })
            if (fnError) throw fnError
            setStep('otp')
        } catch (err: unknown) {
            setError(await resolveInvokeErrorMessage(err, 'Failed to send OTP. Please try again.'))
        } finally {
            setLoading(false)
        }
    }

    const handlePhoneSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (phone.length !== 10) {
            setError('Please enter a valid 10-digit phone number')
            return
        }
        setError('')
        setLoading(true)

        try {
            const { data, error: fnError } = await supabase.functions.invoke('initiate-push-login', {
                body: { phone, deviceInfo: getDeviceInfo() },
            })
            if (fnError) throw fnError

            if (data?.canUsePush && data?.challengeToken && data?.displayCode) {
                setPushChallengeToken(data.challengeToken)
                setPushDisplayCode(data.displayCode)
                setPushSecondsRemaining(data.expiresInSeconds || 90)
                setPushStatus('pending')
                setStep('push')
                setLoading(false)
                return
            }

            // No push available for this account -- fall back to SMS OTP.
            await sendOtpFallback()
        } catch (err: unknown) {
            setError(await resolveInvokeErrorMessage(err, 'Failed to start login. Please try again.'))
            setLoading(false)
        }
    }

    // Poll push login status while on the push step.
    useEffect(() => {
        if (step !== 'push' || !pushChallengeToken) return

        let cancelled = false
        let pollTimer: ReturnType<typeof setInterval>
        let countdownTimer: ReturnType<typeof setInterval>

        const stopPolling = () => {
            clearInterval(pollTimer)
            clearInterval(countdownTimer)
        }

        const poll = async () => {
            try {
                const { data } = await supabase.functions.invoke('push-login-status', {
                    body: { token: pushChallengeToken },
                })
                if (cancelled || !data) return

                if (data.status === 'approved' && data.tokenHash) {
                    stopPolling()
                    try {
                        await redeemSession(data.tokenHash)
                        await completeLoginRedirect()
                    } catch {
                        setError('Failed to establish session. Please try again.')
                        setStep('phone')
                    }
                    return
                }

                if (data.status === 'denied' || data.status === 'expired' || data.status === 'mismatched') {
                    setPushStatus(data.status)
                    stopPolling()
                }
            } catch {
                // transient network error -- keep polling, next tick may succeed
            }
        }

        pollTimer = setInterval(poll, 1500)
        countdownTimer = setInterval(() => {
            setPushSecondsRemaining((prev) => {
                if (prev <= 1) {
                    setPushStatus('expired')
                    stopPolling()
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => {
            cancelled = true
            stopPolling()
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step, pushChallengeToken])

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault()
        if (otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP')
            return
        }
        setError('')
        setLoading(true)

        try {
            const { data, error: fnError } = await supabase.functions.invoke('verify-otp', {
                body: { phone, otp },
            })
            if (fnError) throw fnError
            if (!data?.success || !data?.tokenHash) {
                throw new Error(data?.error || 'Invalid OTP')
            }

            // Redeem the server-issued token for a real, cookie-persisted session.
            const { data: sessionData, error: verifyError } = await supabase.auth.verifyOtp({
                token_hash: data.tokenHash,
                type: 'email',
            })
            if (verifyError || !sessionData?.session) {
                throw verifyError || new Error('Failed to establish session')
            }

            // If the account has an enrolled MFA factor, challenge for it before
            // granting access (Supabase reports this via the AAL claim).
            const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
            if (aalData?.nextLevel === 'aal2' && aalData.nextLevel !== aalData.currentLevel) {
                const { data: factors } = await supabase.auth.mfa.listFactors()
                const totpFactor = factors?.totp?.find((f) => f.status === 'verified')
                if (totpFactor) {
                    setMfaFactorId(totpFactor.id)
                    setStep('mfa')
                    setLoading(false)
                    return
                }
            }

            await completeLoginRedirect()
        } catch (err: unknown) {
            setError(await resolveInvokeErrorMessage(err, 'Failed to verify OTP. Please try again.'))
        } finally {
            setLoading(false)
        }
    }

    const handleVerifyMFA = async (e: React.FormEvent) => {
        e.preventDefault()
        if (mfaCode.length !== 6) {
            setError('Please enter a valid 6-digit code')
            return
        }
        setError('')
        setLoading(true)

        try {
            const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
                factorId: mfaFactorId,
            })
            if (challengeError || !challenge) throw challengeError

            const { error: verifyError } = await supabase.auth.mfa.verify({
                factorId: mfaFactorId,
                challengeId: challenge.id,
                code: mfaCode,
            })
            if (verifyError) throw verifyError

            await completeLoginRedirect()
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Incorrect code. Please try again.'
            setError(message)
        } finally {
            setLoading(false)
        }
    }

    // Render the appropriate step content
    const renderStepContent = () => {
        if (step === 'phone') {
            return (
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                    <div>
                        <label className="mb-2 block text-sm" style={{ color: colors.textSecondary }}>
                            Phone Number
                        </label>
                        <div className="flex">
                            <div
                                className="flex items-center gap-2 rounded-l-xl px-4 py-3"
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    border: `1px solid ${colors.border}`,
                                    borderRight: 'none',
                                    color: colors.textSecondary
                                }}
                            >
                                <span>🇮🇳</span>
                                <span>+91</span>
                            </div>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                placeholder="Enter 10-digit number"
                                className="flex-1 rounded-r-xl px-4 py-3 focus:outline-none transition-colors"
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    border: `1px solid ${colors.border}`,
                                    color: colors.textPrimary
                                }}
                                autoFocus
                            />
                        </div>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={keepSignedIn}
                            onChange={(e) => setKeepSignedIn(e.target.checked)}
                            className="h-4 w-4 rounded"
                            style={{ accentColor: colors.accent }}
                        />
                        <span className="text-sm" style={{ color: colors.textSecondary }}>
                            Keep me signed in on this device
                        </span>
                    </label>

                    {error && (
                        <p className="text-sm" style={{ color: colors.error }}>{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || phone.length !== 10}
                        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold transition-all duration-200 disabled:opacity-50"
                        style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                    >
                        {loading ? 'Continuing...' : (
                            <>Continue <ArrowRight className="h-4 w-4" /></>
                        )}
                    </button>
                </form>
            )
        }

        if (step === 'push') {
            if (pushStatus === 'pending') {
                return (
                    <div className="space-y-6 text-center">
                        <div
                            className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl text-3xl font-bold tracking-widest"
                            style={{
                                backgroundColor: colors.surfaceAlt,
                                border: `2px solid ${colors.accent}`,
                                color: colors.accent,
                            }}
                        >
                            {pushDisplayCode}
                        </div>
                        <div>
                            <p className="font-medium" style={{ color: colors.textPrimary }}>
                                Open Kavach on your phone
                            </p>
                            <p className="text-sm mt-1" style={{ color: colors.textSecondary }}>
                                Tap the number above when prompted to approve this login.
                            </p>
                        </div>
                        <p className="text-xs" style={{ color: colors.textMuted }}>
                            Expires in {Math.floor(pushSecondsRemaining / 60)}:{String(pushSecondsRemaining % 60).padStart(2, '0')}
                        </p>

                        {error && (
                            <p className="text-sm" style={{ color: colors.error }}>{error}</p>
                        )}

                        <button
                            type="button"
                            onClick={sendOtpFallback}
                            className="w-full text-center text-sm transition-colors"
                            style={{ color: colors.textSecondary }}
                        >
                            Use SMS code instead
                        </button>
                    </div>
                )
            }

            const statusMessage: Record<Exclude<PushStatus, 'pending'>, string> = {
                denied: 'Login request denied on your phone.',
                expired: 'This login request expired.',
                mismatched: 'Incorrect number selected on your phone.',
            }

            return (
                <div className="space-y-4 text-center">
                    <p className="text-sm" style={{ color: colors.error }}>
                        {statusMessage[pushStatus as Exclude<PushStatus, 'pending'>]}
                    </p>
                    <button
                        type="button"
                        onClick={() => { setStep('phone'); setPushStatus('pending'); setError('') }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold transition-all duration-200"
                        style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                    >
                        Try Again
                    </button>
                    <button
                        type="button"
                        onClick={sendOtpFallback}
                        className="w-full text-center text-sm transition-colors"
                        style={{ color: colors.textSecondary }}
                    >
                        Use SMS code instead
                    </button>
                </div>
            )
        }

        if (step === 'otp') {
            return (
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                    <div>
                        <label className="mb-2 block text-sm" style={{ color: colors.textSecondary }}>
                            Enter 6-Digit OTP
                        </label>
                        <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="• • • • • •"
                            className="w-full rounded-xl px-4 py-3 text-center text-2xl tracking-[0.5em] focus:outline-none transition-colors"
                            style={{
                                backgroundColor: colors.surfaceAlt,
                                border: `1px solid ${colors.border}`,
                                color: colors.textPrimary
                            }}
                            autoFocus
                        />
                    </div>

                    {error && (
                        <p className="text-sm" style={{ color: colors.error }}>{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || otp.length !== 6}
                        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold transition-all duration-200 disabled:opacity-50"
                        style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                    >
                        {loading ? 'Verifying...' : (
                            <><CheckCircle className="h-4 w-4" /> Verify & Login</>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => { setStep('phone'); setOtp(''); setError('') }}
                        className="w-full text-center text-sm transition-colors"
                        style={{ color: colors.textSecondary }}
                    >
                        ← Change Phone Number
                    </button>
                </form>
            )
        }

        if (step === 'mfa') {
            return (
                <form onSubmit={handleVerifyMFA} className="space-y-4">
                    <div>
                        <label className="mb-2 block text-sm" style={{ color: colors.textSecondary }}>
                            Enter code from your authenticator app
                        </label>
                        <input
                            type="text"
                            value={mfaCode}
                            onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="• • • • • •"
                            className="w-full rounded-xl px-4 py-3 text-center text-2xl tracking-[0.5em] focus:outline-none transition-colors"
                            style={{
                                backgroundColor: colors.surfaceAlt,
                                border: `1px solid ${colors.border}`,
                                color: colors.textPrimary
                            }}
                            autoFocus
                        />
                    </div>

                    {error && (
                        <p className="text-sm" style={{ color: colors.error }}>{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || mfaCode.length !== 6}
                        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold transition-all duration-200 disabled:opacity-50"
                        style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                    >
                        {loading ? 'Verifying...' : (
                            <><Shield className="h-4 w-4" /> Verify & Continue</>
                        )}
                    </button>
                </form>
            )
        }

        return null
    }

    return (
        <div
            className="min-h-screen flex transition-colors duration-300"
            style={{ backgroundColor: colors.bg }}
        >
            {/* Left Side - Product Info & Security Features */}
            <div
                className="hidden lg:flex lg:w-1/2 xl:w-3/5 flex-col justify-between p-12 relative overflow-hidden"
                style={{
                    background: `linear-gradient(135deg, ${colors.accent}15 0%, ${colors.bg} 50%, ${colors.success}10 100%)`,
                }}
            >
                {/* Animated Background Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div
                        className="absolute bottom-32 right-20 opacity-10 animate-pulse"
                        style={{ animationDuration: '4s', animationDelay: '1s' }}
                    >
                        <Lock className="w-16 h-16" style={{ color: colors.success }} />
                    </div>
                    <div
                        className="absolute top-1/3 right-1/4 opacity-10 animate-pulse"
                        style={{ animationDuration: '5s', animationDelay: '2s' }}
                    >
                        <Database className="w-14 h-14" style={{ color: colors.accent }} />
                    </div>

                    <svg className="absolute inset-0 w-full h-full opacity-5">
                        <defs>
                            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                <path d="M 40 0 L 0 0 0 40" fill="none" stroke={colors.accent} strokeWidth="0.5" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                </div>

                {/* Content */}
                <div className="relative z-10 pt-20">
                    <Link href="/" className="inline-flex mb-8">
                        <KavachLogo size="lg" animate={true} />
                    </Link>

                    <h1
                        className="text-2xl xl:text-3xl font-bold mb-3 leading-tight"
                        style={{ color: colors.textPrimary }}
                    >
                        India&apos;s First<br />
                        <span style={{ color: colors.accent }}>DPDP 2026</span> Ready<br />
                        Privacy Platform
                    </h1>

                    <p
                        className="text-base mb-6 max-w-md"
                        style={{ color: colors.textSecondary }}
                    >
                        Protect your business. Stay compliant. Sleep peacefully.
                    </p>

                    {/* Security Features */}
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        {securityFeatures.map((feature, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-3 p-3 rounded-lg transition-all duration-500"
                                style={{
                                    backgroundColor: `${colors.surface}80`,
                                    border: `1px solid ${colors.border}`,
                                    animation: `fadeInUp 0.5s ease-out ${feature.delay}s both`
                                }}
                            >
                                <feature.icon className="w-5 h-5 flex-shrink-0" style={{ color: colors.accent }} />
                                <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                                    {feature.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Problem/Solution Carousel */}
                <div className="relative z-10">
                    <div
                        className="p-6 rounded-xl transition-all duration-500"
                        style={{
                            backgroundColor: `${colors.surface}90`,
                            border: `1px solid ${colors.border}`,
                        }}
                    >
                        <div className="flex items-start gap-4 mb-4">
                            <div
                                className="p-2 rounded-lg flex-shrink-0"
                                style={{ backgroundColor: `${colors.error}20` }}
                            >
                                <AlertTriangle className="w-5 h-5" style={{ color: colors.error }} />
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: colors.error }}>
                                    The Problem
                                </p>
                                <p className="font-medium" style={{ color: colors.textPrimary }}>
                                    {problemSolutions[activeProblem].problem}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4">
                            <div
                                className="p-2 rounded-lg flex-shrink-0"
                                style={{ backgroundColor: `${colors.success}20` }}
                            >
                                <FileCheck className="w-5 h-5" style={{ color: colors.success }} />
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: colors.success }}>
                                    Kavach Solution
                                </p>
                                <p className="font-medium" style={{ color: colors.textPrimary }}>
                                    {problemSolutions[activeProblem].solution}
                                </p>
                            </div>
                        </div>

                        {/* Carousel Dots */}
                        <div className="flex justify-center gap-2 mt-4">
                            {problemSolutions.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setActiveProblem(index)}
                                    className="w-2 h-2 rounded-full transition-all duration-300"
                                    style={{
                                        backgroundColor: index === activeProblem ? colors.accent : colors.border,
                                        transform: index === activeProblem ? 'scale(1.3)' : 'scale(1)'
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Trust Badges */}
                    <div className="flex items-center gap-6 mt-6">
                        <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" style={{ color: colors.textMuted }} />
                            <span className="text-sm" style={{ color: colors.textMuted }}>
                                500+ Businesses Trust Kavach
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <FileCheck className="w-4 h-4" style={{ color: colors.textMuted }} />
                            <span className="text-sm" style={{ color: colors.textMuted }}>
                                Security program status in Trust Center
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 xl:w-2/5 flex flex-col justify-center items-center p-8 relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                    <div
                        className="opacity-[0.02]"
                        style={{ animationDuration: '4s' }}
                    >
                        <Shield className="w-[300px] h-[300px] xl:w-[350px] xl:h-[350px]" style={{ color: colors.accent }} />
                    </div>
                </div>
                <div className="w-full max-w-md space-y-8">
                    {/* Back to Home & Theme Switcher */}
                    <div className="flex justify-between items-center">
                        <Link
                            href="/"
                            className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200"
                            style={{
                                color: colors.textSecondary,
                                border: `1px solid ${colors.border}`,
                            }}
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span className="text-sm">Home</span>
                        </Link>
                        <div className="flex gap-2">
                            {themeOptions.map((opt) => (
                                <button
                                    key={opt.value}
                                    onClick={() => setTheme(opt.value)}
                                    className="p-2 rounded-lg transition-all duration-200"
                                    style={{
                                        backgroundColor: theme === opt.value ? colors.accent : colors.surface,
                                        color: theme === opt.value ? '#fff' : colors.textSecondary,
                                        border: `1px solid ${theme === opt.value ? colors.accent : colors.border}`,
                                    }}
                                    title={opt.label}
                                >
                                    {opt.icon}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Mobile Logo - Only visible on small screens */}
                    <div className="text-center lg:hidden">
                        <Link href="/" className="inline-flex">
                            <KavachLogo size="md" animate={true} />
                        </Link>
                    </div>

                    {/* Login Card */}
                    <div
                        className="rounded-2xl p-8 transition-colors duration-300"
                        style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`
                        }}
                    >
                        <h2
                            className="text-xl font-bold text-center mb-2"
                            style={{ color: colors.textPrimary }}
                        >
                            Welcome Back
                        </h2>
                        <p
                            className="text-center mb-6"
                            style={{ color: colors.textSecondary }}
                        >
                            {step === 'phone'
                                ? 'Enter your phone number to continue'
                                : step === 'push'
                                    ? 'Approve this login on your phone'
                                    : step === 'otp'
                                        ? `Enter OTP sent to +91 ${phone}`
                                        : 'Complete two-factor verification'}
                        </p>

                        {renderStepContent()}
                    </div>

                    {/* Register Link */}
                    <p className="text-center" style={{ color: colors.textSecondary }}>
                        Don&apos;t have an account?{' '}
                        <Link
                            href="/register"
                            className="hover:underline transition-colors"
                            style={{ color: colors.accent }}
                        >
                            Register Now
                        </Link>
                    </p>

                    {/* Footer */}
                    <p
                        className="text-center text-xs"
                        style={{ color: colors.textMuted }}
                    >
                        © 2026 Kavach Privacy Technologies Pvt. Ltd.
                    </p>
                </div>
            </div>

            {/* CSS Animations */}
            <style jsx>{`
                @keyframes fadeInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>
        </div>
    )
}

export default function LoginPage() {
    return (
        <Suspense fallback={null}>
            <LoginContent />
        </Suspense>
    )
}
