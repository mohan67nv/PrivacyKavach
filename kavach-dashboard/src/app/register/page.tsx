'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
    Shield,
    ArrowRight,
    CheckCircle,
    Building2,
    Briefcase,
    User,
    ArrowLeft,
    Crown,
    Zap,
    Sun,
    Moon,
    Monitor,
    Ghost,
    Lock,
    Eye,
    Database,
    FileCheck,
    Users,
    ShieldCheck,
    AlertTriangle,
    Sparkles,
    Clock,
    Globe,
    Headphones
} from 'lucide-react'
import SuretyLogo from '@/components/SuretyLogo'
import { useTheme, Theme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'
import { resolveInvokeErrorMessage } from '@/lib/resolve-invoke-error'

type Plan = 'basic' | 'premium'
type Step = 'role' | 'plan' | 'details' | 'otp' | 'complete'

// Security features for left panel
const securityFeatures = [
    { icon: ShieldCheck, text: 'DPDP 2026 Compliant', delay: 0 },
    { icon: Lock, text: 'End-to-End Encrypted', delay: 0.2 },
    { icon: Eye, text: 'Privacy by Design', delay: 0.4 },
    { icon: Database, text: 'Tamper-Proof Audit Trail', delay: 0.6 },
]

// Why Surety features
const whySurety = [
    { icon: Clock, title: 'Guided Setup', desc: 'Start improving DPDP readiness with guided workflows' },
    { icon: Globe, title: 'Works Everywhere', desc: 'Web, Android, iOS - all synced seamlessly' },
    { icon: Headphones, title: '24/7 Support', desc: 'WhatsApp support for Premium users' },
]

function RegisterContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const initialRole = searchParams.get('role') || ''
    const { colors, theme, setTheme } = useTheme()
    const supabase = createClient()

    const [step, setStep] = useState<Step>(initialRole ? 'plan' : 'role')
    const [role, setRole] = useState(initialRole || 'solo')
    const [selectedPlan, setSelectedPlan] = useState<Plan>('basic')
    const [phone, setPhone] = useState('')
    const [businessName, setBusinessName] = useState('')
    const [gstin, setGstin] = useState('')
    const [otp, setOtp] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [activeFeature, setActiveFeature] = useState(0)

    const themeOptions: { value: Theme; icon: React.ReactNode; label: string }[] = [
        { value: 'dark', icon: <Moon className="w-4 h-4" />, label: 'Dark' },
        { value: 'light', icon: <Sun className="w-4 h-4" />, label: 'Light' },
        { value: 'ghost', icon: <Ghost className="w-4 h-4" />, label: 'Ghost' },
        { value: 'system', icon: <Monitor className="w-4 h-4" />, label: 'System' },
    ]

    // Cycle through features
    useEffect(() => {
        const interval = setInterval(() => {
            setActiveFeature((prev) => (prev + 1) % whySurety.length)
        }, 4000)
        return () => clearInterval(interval)
    }, [])

    const roles = [
        {
            id: 'solo',
            icon: User,
            title: 'Solo Business Owner',
            desc: 'Clinic, shop, freelancer, etc.',
            color: colors.accent
        },
        {
            id: 'ca',
            icon: Briefcase,
            title: 'CA / Compliance Partner',
            desc: 'Manage multiple client businesses',
            color: colors.success
        },
        {
            id: 'enterprise',
            icon: Building2,
            title: 'Enterprise',
            desc: '50+ staff, multi-department',
            color: colors.warning
        },
    ]

    const getRoleTitle = () => {
        if (role === 'ca') return 'CA Partner'
        if (role === 'enterprise') return 'Enterprise'
        return 'Solo Business Owner'
    }

    const getBasicPrice = () => {
        if (role === 'ca') return '₹499/client/mo'
        if (role === 'enterprise') return '₹9,999/mo'
        return '₹499/mo'
    }

    const getPremiumPrice = () => {
        if (role === 'ca') return '₹999/client/mo'
        if (role === 'enterprise') return 'Custom'
        return '₹999/mo'
    }

    const basicFeatures = role === 'ca'
        ? ['Fleet dashboard', 'Compliance scores', 'Consent logs', 'Audit reports', 'Partner badge', 'Email support']
        : role === 'enterprise'
            ? ['50+ staff devices', 'Department isolation', 'QR onboarding', 'Daily wipe', 'Standard badge', 'Email support']
            : ['Gallery scanner', '100 doc vault', 'Daily wipe', 'Up to 3 staff', 'Standard badge', 'Email support']

    const premiumFeatures = role === 'ca'
        ? ['Everything in Basic', 'Real-time alerts', 'Doc access rights', 'CA Verified Gold Badge', 'WhatsApp support', 'Priority onboarding']
        : role === 'enterprise'
            ? ['Everything in Basic', 'Unlimited staff', 'Custom wipe policies', 'Real-time alerts', 'Gold badge', 'Dedicated manager']
            : ['Everything in Basic', 'Unlimited vault', 'Hourly wipe', 'Up to 10 staff', 'Gold badge', 'WhatsApp support']

    const handleRoleContinue = () => {
        setStep('plan')
    }

    const handlePlanContinue = () => {
        setStep('details')
    }

    const handleDetailsContinue = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!businessName || phone.length !== 10) {
            setError('Please fill all required fields')
            return
        }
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

            const { data: sessionData, error: verifyError } = await supabase.auth.verifyOtp({
                token_hash: data.tokenHash,
                type: 'email',
            })
            if (verifyError || !sessionData?.session) {
                throw verifyError || new Error('Failed to establish session')
            }

            // Now that we have a real session, create the tenant + promote the
            // profile from the bare placeholder verify-otp creates.
            const { data: regData, error: regError } = await supabase.functions.invoke('complete-registration', {
                body: { businessName, gstin: gstin || null, role, plan: selectedPlan },
            })
            if (regError || !regData?.success) {
                throw regError || new Error(regData?.error || 'Failed to complete registration')
            }

            setStep('complete')
        } catch (err: unknown) {
            setError(await resolveInvokeErrorMessage(err, 'Failed to verify OTP. Please try again.'))
        } finally {
            setLoading(false)
        }
    }

    // Render the step content
    const renderStepContent = () => {
        // Step 1: Role Selection
        if (step === 'role') {
            return (
                <div className="space-y-6">
                    <div className="text-center">
                        <h2 className="text-xl font-bold" style={{ color: colors.textPrimary }}>
                            How will you use Surety?
                        </h2>
                        <p style={{ color: colors.textSecondary }}>
                            Select your business type
                        </p>
                    </div>

                    <div className="space-y-3">
                        {roles.map((r) => (
                            <button
                                key={r.id}
                                onClick={() => setRole(r.id)}
                                className="w-full p-4 rounded-xl text-left transition-all duration-200 flex items-center gap-4"
                                style={{
                                    backgroundColor: role === r.id ? `${r.color}15` : colors.surfaceAlt,
                                    border: `2px solid ${role === r.id ? r.color : colors.border}`,
                                }}
                            >
                                <div
                                    className="p-3 rounded-lg"
                                    style={{ backgroundColor: `${r.color}20` }}
                                >
                                    <r.icon className="w-6 h-6" style={{ color: r.color }} />
                                </div>
                                <div className="flex-1">
                                    <p className="font-semibold" style={{ color: colors.textPrimary }}>
                                        {r.title}
                                    </p>
                                    <p className="text-sm" style={{ color: colors.textSecondary }}>
                                        {r.desc}
                                    </p>
                                </div>
                                {role === r.id && (
                                    <CheckCircle className="w-5 h-5" style={{ color: r.color }} />
                                )}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={handleRoleContinue}
                        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold transition-all"
                        style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                    >
                        Continue <ArrowRight className="h-4 w-4" />
                    </button>
                </div>
            )
        }

        // Step 2: Plan Selection
        if (step === 'plan') {
            return (
                <div className="space-y-6">
                    <button
                        onClick={() => setStep('role')}
                        className="flex items-center gap-2 text-sm transition-colors"
                        style={{ color: colors.textSecondary }}
                    >
                        <ArrowLeft className="h-4 w-4" /> Change Role
                    </button>

                    <div className="text-center">
                        <span
                            className="inline-flex items-center gap-2 rounded-full px-4 py-1 text-sm mb-3"
                            style={{
                                backgroundColor: `${colors.accent}20`,
                                color: colors.accent
                            }}
                        >
                            {role === 'solo' && <User className="h-4 w-4" />}
                            {role === 'ca' && <Briefcase className="h-4 w-4" />}
                            {role === 'enterprise' && <Building2 className="h-4 w-4" />}
                            {getRoleTitle()}
                        </span>
                        <h2 className="text-xl font-bold" style={{ color: colors.textPrimary }}>
                            Choose Your Plan
                        </h2>
                    </div>

                    <div className="grid gap-4">
                        {/* Basic Plan */}
                        <button
                            onClick={() => setSelectedPlan('basic')}
                            className="rounded-xl p-5 text-left transition-all"
                            style={{
                                backgroundColor: selectedPlan === 'basic' ? `${colors.accent}10` : colors.surfaceAlt,
                                border: `2px solid ${selectedPlan === 'basic' ? colors.accent : colors.border}`,
                            }}
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <div
                                    className="rounded-lg p-2"
                                    style={{ backgroundColor: `${colors.textMuted}20` }}
                                >
                                    <Shield className="h-5 w-5" style={{ color: colors.textMuted }} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold" style={{ color: colors.textPrimary }}>Basic</h3>
                                    <p className="text-lg font-bold" style={{ color: colors.accent }}>{getBasicPrice()}</p>
                                </div>
                                {selectedPlan === 'basic' && (
                                    <CheckCircle className="w-5 h-5" style={{ color: colors.accent }} />
                                )}
                            </div>
                            <ul className="space-y-2">
                                {basicFeatures.slice(0, 4).map((f) => (
                                    <li key={f} className="flex items-center gap-2 text-sm" style={{ color: colors.textSecondary }}>
                                        <CheckCircle className="h-3 w-3" style={{ color: colors.textMuted }} /> {f}
                                    </li>
                                ))}
                            </ul>
                        </button>

                        {/* Premium Plan */}
                        <button
                            onClick={() => setSelectedPlan('premium')}
                            className="rounded-xl p-5 text-left transition-all relative"
                            style={{
                                backgroundColor: selectedPlan === 'premium' ? `${colors.warning}10` : colors.surfaceAlt,
                                border: `2px solid ${selectedPlan === 'premium' ? colors.warning : colors.border}`,
                            }}
                        >
                            <div
                                className="absolute -top-2 right-3 rounded-full px-2 py-0.5 text-xs font-bold"
                                style={{ backgroundColor: colors.warning, color: '#000' }}
                            >
                                RECOMMENDED
                            </div>
                            <div className="flex items-center gap-3 mb-3">
                                <div
                                    className="rounded-lg p-2"
                                    style={{ backgroundColor: `${colors.warning}20` }}
                                >
                                    <Crown className="h-5 w-5" style={{ color: colors.warning }} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold" style={{ color: colors.textPrimary }}>Premium</h3>
                                    <p className="text-lg font-bold" style={{ color: colors.warning }}>{getPremiumPrice()}</p>
                                </div>
                                {selectedPlan === 'premium' && (
                                    <CheckCircle className="w-5 h-5" style={{ color: colors.warning }} />
                                )}
                            </div>
                            <ul className="space-y-2">
                                {premiumFeatures.slice(0, 4).map((f) => (
                                    <li key={f} className="flex items-center gap-2 text-sm" style={{ color: colors.textSecondary }}>
                                        <Zap className="h-3 w-3" style={{ color: colors.warning }} /> {f}
                                    </li>
                                ))}
                            </ul>
                        </button>
                    </div>

                    <button
                        onClick={handlePlanContinue}
                        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold"
                        style={{ backgroundColor: selectedPlan === 'premium' ? colors.warning : colors.accent, color: selectedPlan === 'premium' ? colors.warningContrast : colors.accentContrast }}
                    >
                        Continue with {selectedPlan === 'premium' ? 'Premium' : 'Basic'} <ArrowRight className="h-4 w-4" />
                    </button>
                </div>
            )
        }

        // Step 3: Business Details
        if (step === 'details') {
            return (
                <div className="space-y-6">
                    <button
                        onClick={() => setStep('plan')}
                        className="flex items-center gap-2 text-sm"
                        style={{ color: colors.textSecondary }}
                    >
                        <ArrowLeft className="h-4 w-4" /> Change Plan
                    </button>

                    <div className="text-center">
                        <div className="inline-flex items-center gap-2 mb-2">
                            {selectedPlan === 'premium' ? (
                                <Crown className="h-5 w-5" style={{ color: colors.warning }} />
                            ) : (
                                <Shield className="h-5 w-5" style={{ color: colors.textMuted }} />
                            )}
                            <span
                                className="font-bold"
                                style={{ color: selectedPlan === 'premium' ? colors.warning : colors.textMuted }}
                            >
                                {selectedPlan === 'premium' ? 'Premium' : 'Basic'} Plan
                            </span>
                        </div>
                        <h2 className="text-xl font-bold" style={{ color: colors.textPrimary }}>
                            Business Details
                        </h2>
                    </div>

                    <form onSubmit={handleDetailsContinue} className="space-y-4">
                        <div>
                            <label className="mb-2 block text-sm" style={{ color: colors.textSecondary }}>
                                {role === 'ca' ? 'CA Firm Name *' : 'Business Name *'}
                            </label>
                            <input
                                type="text"
                                value={businessName}
                                onChange={(e) => setBusinessName(e.target.value)}
                                placeholder={role === 'ca' ? 'e.g., Sharma & Associates' : 'e.g., Hassan City Diagnostics'}
                                className="w-full rounded-xl px-4 py-3 focus:outline-none transition-colors"
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    border: `1px solid ${colors.border}`,
                                    color: colors.textPrimary,
                                }}
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm" style={{ color: colors.textSecondary }}>
                                GSTIN (Optional)
                            </label>
                            <input
                                type="text"
                                value={gstin}
                                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                                placeholder="e.g., 29AABCH1234P1Z5"
                                className="w-full rounded-xl px-4 py-3 focus:outline-none transition-colors"
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    border: `1px solid ${colors.border}`,
                                    color: colors.textPrimary,
                                }}
                                maxLength={15}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm" style={{ color: colors.textSecondary }}>
                                WhatsApp Number *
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
                                    placeholder="10 digit number"
                                    className="flex-1 rounded-r-xl px-4 py-3 focus:outline-none transition-colors"
                                    style={{
                                        backgroundColor: colors.surfaceAlt,
                                        border: `1px solid ${colors.border}`,
                                        color: colors.textPrimary,
                                    }}
                                    required
                                />
                            </div>
                        </div>

                        {error && <p className="text-sm" style={{ color: colors.error }}>{error}</p>}

                        <button
                            type="submit"
                            disabled={loading || !businessName || phone.length !== 10}
                            className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold disabled:opacity-50"
                            style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                        >
                            {loading ? 'Sending OTP...' : <>Send OTP <ArrowRight className="h-4 w-4" /></>}
                        </button>
                    </form>
                </div>
            )
        }

        // Step 4: OTP Verification
        if (step === 'otp') {
            return (
                <div className="space-y-6">
                    <button
                        onClick={() => setStep('details')}
                        className="flex items-center gap-2 text-sm"
                        style={{ color: colors.textSecondary }}
                    >
                        <ArrowLeft className="h-4 w-4" /> Change Details
                    </button>

                    <div className="text-center">
                        <h2 className="text-xl font-bold" style={{ color: colors.textPrimary }}>
                            Verify Phone
                        </h2>
                        <p style={{ color: colors.textSecondary }}>
                            Enter OTP sent to +91 {phone}
                        </p>
                    </div>

                    <form onSubmit={handleVerifyOTP} className="space-y-4">
                        <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="• • • • • •"
                            className="w-full rounded-xl px-4 py-4 text-center text-2xl tracking-[0.5em] focus:outline-none"
                            style={{
                                backgroundColor: colors.surfaceAlt,
                                border: `1px solid ${colors.border}`,
                                color: colors.textPrimary,
                            }}
                            autoFocus
                        />

                        {error && <p className="text-sm" style={{ color: colors.error }}>{error}</p>}

                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                            className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold disabled:opacity-50"
                            style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                        >
                            {loading ? 'Creating Account...' : <><CheckCircle className="h-4 w-4" /> Verify & Create Account</>}
                        </button>
                    </form>
                </div>
            )
        }

        // Step 5: Complete
        if (step === 'complete') {
            return (
                <div className="text-center space-y-6">
                    <div
                        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full"
                        style={{ backgroundColor: `${colors.success}20` }}
                    >
                        <CheckCircle className="h-10 w-10" style={{ color: colors.success }} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>
                            Welcome to Surety!
                        </h2>
                        <p className="mt-2" style={{ color: colors.textSecondary }}>
                            Your account has been created.
                        </p>
                    </div>
                    <div
                        className="rounded-xl p-4"
                        style={{ backgroundColor: colors.surfaceAlt }}
                    >
                        <p className="text-sm" style={{ color: colors.textSecondary }}>Registered as</p>
                        <p className="font-bold text-lg" style={{ color: colors.textPrimary }}>{businessName}</p>
                        <p style={{ color: selectedPlan === 'premium' ? colors.warning : colors.accent }}>
                            {getRoleTitle()} • {selectedPlan === 'premium' ? 'Premium' : 'Basic'}
                        </p>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 font-semibold"
                        style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                    >
                        Go to Dashboard <ArrowRight className="h-4 w-4" />
                    </button>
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
            {/* Left Side - Product Info */}
            <div
                className="hidden lg:flex lg:w-1/2 xl:w-3/5 flex-col justify-between p-12 relative overflow-hidden"
                style={{
                    background: `linear-gradient(135deg, ${colors.success}15 0%, ${colors.bg} 50%, ${colors.accent}10 100%)`,
                }}
            >
                {/* Animated Background Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    {/* Floating Icons - smaller subtle elements */}
                    <div
                        className="absolute bottom-32 right-20 opacity-10 animate-pulse"
                        style={{ animationDuration: '4s', animationDelay: '1s' }}
                    >
                        <Sparkles className="w-16 h-16" style={{ color: colors.accent }} />
                    </div>
                    <div
                        className="absolute top-1/3 right-1/4 opacity-10 animate-pulse"
                        style={{ animationDuration: '5s', animationDelay: '2s' }}
                    >
                        <Lock className="w-14 h-14" style={{ color: colors.success }} />
                    </div>

                    <svg className="absolute inset-0 w-full h-full opacity-5">
                        <defs>
                            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                                <path d="M 40 0 L 0 0 0 40" fill="none" stroke={colors.success} strokeWidth="0.5" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                </div>

                {/* Content */}
                <div className="relative z-10 pt-20">
                    <Link href="/" className="inline-flex mb-8">
                        <SuretyLogo size="lg" animate={true} />
                    </Link>

                    <h1
                        className="text-2xl xl:text-3xl font-bold mb-3 leading-tight"
                        style={{ color: colors.textPrimary }}
                    >
                        Start Your<br />
                        <span style={{ color: colors.success }}>Privacy Journey</span><br />
                        in 5 Minutes
                    </h1>

                    <p
                        className="text-base mb-6 max-w-md"
                        style={{ color: colors.textSecondary }}
                    >
                        Start guided DPDP readiness workflows without unnecessary complexity.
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
                                <feature.icon className="w-5 h-5 flex-shrink-0" style={{ color: colors.success }} />
                                <span className="text-sm font-medium" style={{ color: colors.textPrimary }}>
                                    {feature.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Why Surety Carousel */}
                <div className="relative z-10">
                    <div
                        className="p-6 rounded-xl transition-all duration-500"
                        style={{
                            backgroundColor: `${colors.surface}90`,
                            border: `1px solid ${colors.border}`,
                        }}
                    >
                        <div className="flex items-start gap-4">
                            <div
                                className="p-2 rounded-lg flex-shrink-0"
                                style={{ backgroundColor: `${colors.success}20` }}
                            >
                                {(() => {
                                    const Icon = whySurety[activeFeature].icon
                                    return <Icon className="w-6 h-6" style={{ color: colors.success }} />
                                })()}
                            </div>
                            <div>
                                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: colors.success }}>
                                    Why Surety
                                </p>
                                <p className="font-bold text-lg" style={{ color: colors.textPrimary }}>
                                    {whySurety[activeFeature].title}
                                </p>
                                <p style={{ color: colors.textSecondary }}>
                                    {whySurety[activeFeature].desc}
                                </p>
                            </div>
                        </div>

                        {/* Carousel Dots */}
                        <div className="flex justify-center gap-2 mt-4">
                            {whySurety.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setActiveFeature(index)}
                                    className="w-2 h-2 rounded-full transition-all duration-300"
                                    style={{
                                        backgroundColor: index === activeFeature ? colors.success : colors.border,
                                        transform: index === activeFeature ? 'scale(1.3)' : 'scale(1)'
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
                                500+ Businesses Trust Surety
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

            {/* Right Side - Register Form */}
            <div className="w-full lg:w-1/2 xl:w-2/5 flex flex-col justify-center items-center p-8 relative overflow-hidden">
                {/* Animated Shield Background */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                    <div
                        className="opacity-[0.02]"
                        style={{ animationDuration: '4s' }}
                    >
                        <Shield className="w-[300px] h-[300px] xl:w-[350px] xl:h-[350px]" style={{ color: colors.success }} />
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

                    {/* Mobile Logo */}
                    <div className="text-center lg:hidden">
                        <Link href="/" className="inline-flex">
                            <SuretyLogo size="md" animate={true} />
                        </Link>
                    </div>

                    {/* Progress Indicator */}
                    {step !== 'complete' && (
                        <div className="flex justify-center gap-2">
                            {['role', 'plan', 'details', 'otp'].map((s, i) => (
                                <div
                                    key={s}
                                    className="h-1.5 rounded-full transition-all duration-300"
                                    style={{
                                        width: step === s ? '2rem' : '0.75rem',
                                        backgroundColor:
                                            ['role', 'plan', 'details', 'otp'].indexOf(step) >= i
                                                ? colors.accent
                                                : colors.border,
                                    }}
                                />
                            ))}
                        </div>
                    )}

                    {/* Register Card */}
                    <div
                        className="rounded-2xl p-8 transition-colors duration-300"
                        style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${step === 'complete' ? colors.success : colors.border}`
                        }}
                    >
                        {renderStepContent()}
                    </div>

                    {/* Login Link */}
                    {step !== 'complete' && (
                        <p className="text-center" style={{ color: colors.textSecondary }}>
                            Already have an account?{' '}
                            <Link
                                href="/login"
                                className="hover:underline transition-colors"
                                style={{ color: colors.accent }}
                            >
                                Login
                            </Link>
                        </p>
                    )}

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

export default function RegisterPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-surface-dark flex items-center justify-center">
                <div className="animate-pulse">Loading...</div>
            </div>
        }>
            <RegisterContent />
        </Suspense>
    )
}
