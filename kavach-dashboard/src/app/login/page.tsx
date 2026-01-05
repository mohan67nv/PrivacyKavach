'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { 
    ArrowRight, CheckCircle, Sun, Moon, Monitor, Ghost, Smartphone, 
    Shield, RefreshCw, MessageCircle, Lock, Eye, Database, 
    FileCheck, Users, Zap, ShieldCheck, AlertTriangle, ArrowLeft
} from 'lucide-react'
import KavachLogo from '@/components/KavachLogo'
import { useTheme, Theme } from '@/lib/theme-context'

type LoginStep = 'phone' | 'otp' | 'push_auth'

interface PushAuthState {
    challengeToken: string
    expiresAt: string
    status: 'pending' | 'approved' | 'denied' | 'expired'
    canUsePush: boolean
    fallbackAvailable: boolean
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
        solution: 'Zero-knowledge encryption protects your data'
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

export default function LoginPage() {
    const router = useRouter()
    const { colors, theme, setTheme } = useTheme()
    const [step, setStep] = useState<LoginStep>('phone')
    const [phone, setPhone] = useState('')
    const [otp, setOtp] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [pushAuth, setPushAuth] = useState<PushAuthState | null>(null)
    const [activeProblem, setActiveProblem] = useState(0)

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

    // Poll for push auth status
    const pollPushStatus = useCallback(async () => {
        if (!pushAuth?.challengeToken) return

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/push-auth-challenge/status?token=${pushAuth.challengeToken}`,
                {
                    headers: {
                        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
                    },
                }
            )
            const data = await response.json()

            if (data.status === 'approved') {
                setPushAuth(prev => prev ? { ...prev, status: 'approved' } : null)
                router.push('/dashboard')
            } else if (data.status === 'denied') {
                setPushAuth(prev => prev ? { ...prev, status: 'denied' } : null)
                setError('Login denied from your Kavach app')
            } else if (data.status === 'expired') {
                setPushAuth(prev => prev ? { ...prev, status: 'expired' } : null)
                setError('Push authentication expired')
            }
        } catch (err) {
            console.error('Poll error:', err)
        }
    }, [pushAuth?.challengeToken, router])

    // Start polling when in push_auth step
    useEffect(() => {
        if (step !== 'push_auth' || !pushAuth || pushAuth.status !== 'pending') return

        const interval = setInterval(() => {
            pollPushStatus()
        }, 2000)

        const timeout = setTimeout(() => {
            clearInterval(interval)
            setPushAuth(prev => prev ? { ...prev, status: 'expired' } : null)
        }, 60000)

        return () => {
            clearInterval(interval)
            clearTimeout(timeout)
        }
    }, [step, pushAuth, pollPushStatus])

    // Check if user can use push auth
    const checkPushAuthAvailable = async (phoneNumber: string): Promise<boolean> => {
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/push-auth-challenge/can-use-push`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({ phone: `+91${phoneNumber}` }),
                }
            )
            const data = await response.json()
            return data.canUsePush
        } catch (err) {
            console.error('Check push auth error:', err)
            return false
        }
    }

    // Initiate push auth
    const initiatePushAuth = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/push-auth-challenge/initiate`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({
                        phone: `+91${phone}`,
                        deviceInfo: getDeviceInfo(),
                        ipAddress: await getClientIP(),
                    }),
                }
            )
            const data = await response.json()

            if (data.success) {
                setPushAuth({
                    challengeToken: data.challengeToken,
                    expiresAt: data.expiresAt,
                    status: 'pending',
                    canUsePush: true,
                    fallbackAvailable: true,
                })
                setStep('push_auth')
            } else {
                throw new Error(data.error || 'Failed to initiate push auth')
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to send push notification'
            console.error('Push auth initiation error:', err)
            setError(errorMessage)
            router.push('/dashboard')
        } finally {
            setLoading(false)
        }
    }

    const getDeviceInfo = () => {
        const ua = navigator.userAgent
        if (ua.includes('Windows')) return 'Windows Computer'
        if (ua.includes('Mac')) return 'Mac Computer'
        if (ua.includes('Linux')) return 'Linux Computer'
        if (ua.includes('iPhone')) return 'iPhone'
        if (ua.includes('Android')) return 'Android Device'
        return 'Web Browser'
    }

    const getClientIP = async () => {
        try {
            const res = await fetch('https://api.ipify.org?format=json')
            const data = await res.json()
            return data.ip
        } catch {
            return 'Unknown'
        }
    }

    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault()
        if (phone.length !== 10) {
            setError('Please enter a valid 10-digit phone number')
            return
        }
        setError('')
        setLoading(true)

        // Simulate OTP send
        await new Promise(r => setTimeout(r, 1500))

        setLoading(false)
        setStep('otp')
    }

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault()
        if (otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP')
            return
        }
        setError('')
        setLoading(true)

        // Simulate OTP verification
        await new Promise(r => setTimeout(r, 1500))

        // Check if user has Kavach app with push auth enabled
        const canUsePush = await checkPushAuthAvailable(phone)

        if (canUsePush) {
            await initiatePushAuth()
        } else {
            // Non-Kavach user - proceed directly to dashboard after OTP
            setLoading(false)
            router.push('/dashboard')
        }
    }

    // Render the appropriate step content
    const renderStepContent = () => {
        if (step === 'phone') {
            return (
                <form onSubmit={handleSendOTP} className="space-y-4">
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

                    {error && (
                        <p className="text-sm" style={{ color: colors.error }}>{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading || phone.length !== 10}
                        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white transition-all duration-200 disabled:opacity-50"
                        style={{ backgroundColor: colors.accent }}
                    >
                        {loading ? 'Sending OTP...' : (
                            <>Send OTP <ArrowRight className="h-4 w-4" /></>
                        )}
                    </button>
                </form>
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
                        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white transition-all duration-200 disabled:opacity-50"
                        style={{ backgroundColor: colors.accent }}
                    >
                        {loading ? 'Verifying...' : (
                            <><CheckCircle className="h-4 w-4" /> Verify & Login</>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => setStep('phone')}
                        className="w-full text-center text-sm transition-colors"
                        style={{ color: colors.textSecondary }}
                    >
                        ← Change Phone Number
                    </button>
                </form>
            )
        }

        if (step === 'push_auth') {
            return (
                <div className="space-y-6">
                    {/* Device Animation */}
                    <div className="flex flex-col items-center">
                        <div 
                            className="relative w-24 h-40 rounded-2xl flex items-center justify-center mb-4"
                            style={{ 
                                backgroundColor: colors.surfaceAlt,
                                border: `2px solid ${
                                    pushAuth?.status === 'approved' ? colors.success : 
                                    pushAuth?.status === 'denied' ? colors.error : colors.accent
                                }`,
                            }}
                        >
                            <Smartphone 
                                className="w-12 h-12"
                                style={{ 
                                    color: pushAuth?.status === 'approved' ? colors.success : 
                                           pushAuth?.status === 'denied' ? colors.error : colors.accent 
                                }}
                            />
                            {pushAuth?.status === 'pending' && (
                                <div 
                                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full animate-pulse"
                                    style={{ backgroundColor: colors.accent }}
                                />
                            )}
                            {pushAuth?.status === 'approved' && (
                                <div className="absolute -top-1 -right-1">
                                    <CheckCircle className="w-6 h-6" style={{ color: colors.success }} />
                                </div>
                            )}
                        </div>

                        {pushAuth?.status === 'pending' && (
                            <>
                                <p style={{ color: colors.textPrimary }} className="font-medium">
                                    Check your Kavach app
                                </p>
                                <p className="text-sm text-center" style={{ color: colors.textSecondary }}>
                                    Tap &quot;Approve&quot; on the notification to sign in
                                </p>
                                <div className="flex items-center gap-2 mt-4" style={{ color: colors.textMuted }}>
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                    <span className="text-xs">Waiting for approval...</span>
                                </div>
                            </>
                        )}

                        {pushAuth?.status === 'approved' && (
                            <div className="text-center">
                                <p className="font-medium" style={{ color: colors.success }}>
                                    ✓ Login Approved!
                                </p>
                                <p className="text-sm" style={{ color: colors.textSecondary }}>
                                    Redirecting to dashboard...
                                </p>
                            </div>
                        )}

                        {pushAuth?.status === 'denied' && (
                            <div className="text-center">
                                <p className="font-medium" style={{ color: colors.error }}>
                                    Login Denied
                                </p>
                                <p className="text-sm" style={{ color: colors.textSecondary }}>
                                    The login request was denied from your Kavach app
                                </p>
                            </div>
                        )}

                        {pushAuth?.status === 'expired' && (
                            <div className="text-center">
                                <p className="font-medium" style={{ color: colors.warning }}>
                                    Request Expired
                                </p>
                                <p className="text-sm" style={{ color: colors.textSecondary }}>
                                    The login request has expired
                                </p>
                            </div>
                        )}
                    </div>

                    {error && (
                        <p className="text-sm text-center" style={{ color: colors.error }}>{error}</p>
                    )}

                    {/* Security Info */}
                    <div 
                        className="flex items-start gap-3 p-3 rounded-lg"
                        style={{ backgroundColor: colors.surfaceAlt }}
                    >
                        <Shield className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: colors.accent }} />
                        <div>
                            <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                                Secure 2-Step Verification
                            </p>
                            <p className="text-xs" style={{ color: colors.textSecondary }}>
                                This additional step helps protect your account from unauthorized access
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="space-y-3">
                        {(pushAuth?.status === 'expired' || pushAuth?.status === 'denied') && (
                            <button
                                onClick={() => initiatePushAuth()}
                                disabled={loading}
                                className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold text-white transition-all duration-200 disabled:opacity-50"
                                style={{ backgroundColor: colors.accent }}
                            >
                                <RefreshCw className="w-4 h-4" />
                                Try Again
                            </button>
                        )}

                        <button
                            onClick={() => router.push('/dashboard')}
                            className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold transition-all duration-200"
                            style={{ 
                                backgroundColor: 'transparent',
                                border: `1px solid ${colors.border}`,
                                color: colors.textSecondary,
                            }}
                        >
                            <MessageCircle className="w-4 h-4" />
                            Use OTP Instead
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setPushAuth(null)
                                setStep('phone')
                            }}
                            className="w-full text-center text-sm transition-colors"
                            style={{ color: colors.textSecondary }}
                        >
                            ← Start Over
                        </button>
                    </div>
                </div>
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
                    {/* Floating Icons - smaller subtle elements */}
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
                    
                    {/* Connecting Lines Animation */}
                    <svg className="absolute inset-0 w-full h-full opacity-5">
                        <defs>
                            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                <path d="M 40 0 L 0 0 0 40" fill="none" stroke={colors.accent} strokeWidth="0.5"/>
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
                                <Zap className="w-5 h-5" style={{ color: colors.success }} />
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
                                ISO 27001 Certified
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 xl:w-2/5 flex flex-col justify-center items-center p-8 relative overflow-hidden">
                {/* Animated Shield Background */}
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
                                : step === 'otp'
                                ? `Enter OTP sent to +91 ${phone}`
                                : 'Approve login on your Kavach app'}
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
