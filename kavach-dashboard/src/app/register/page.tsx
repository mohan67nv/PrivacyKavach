'use client'

import { useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
    Shield,
    Phone,
    ArrowRight,
    CheckCircle,
    Building2,
    Briefcase,
    User,
    ArrowLeft,
    Star,
    Crown,
    Zap
} from 'lucide-react'

type Plan = 'basic' | 'premium'
type Step = 'plan' | 'details' | 'otp' | 'complete'

function RegisterContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const role = searchParams.get('role') || 'solo'

    const [step, setStep] = useState<Step>('plan')
    const [selectedPlan, setSelectedPlan] = useState<Plan>('basic')
    const [phone, setPhone] = useState('')
    const [businessName, setBusinessName] = useState('')
    const [gstin, setGstin] = useState('')
    const [otp, setOtp] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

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
        await new Promise(r => setTimeout(r, 2000))
        setLoading(false)
        setStep('complete')
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-surface-dark to-[#001a33] flex items-center justify-center p-4">
            <div className="w-full max-w-xl space-y-6">
                {/* Logo */}
                <div className="text-center">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-emerald-500">
                            <Shield className="h-8 w-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">Privacy Kavach</h1>
                            <p className="text-xs text-gray-400">DPDP 2026 Compliant</p>
                        </div>
                    </Link>
                </div>

                {/* Role Badge */}
                <div className="text-center">
                    <span className="inline-flex items-center gap-2 rounded-full bg-primary-500/20 px-4 py-1 text-sm text-primary-400">
                        {role === 'solo' && <User className="h-4 w-4" />}
                        {role === 'ca' && <Briefcase className="h-4 w-4" />}
                        {role === 'enterprise' && <Building2 className="h-4 w-4" />}
                        {getRoleTitle()}
                    </span>
                </div>

                {/* Step 1: Plan Selection */}
                {step === 'plan' && (
                    <div className="rounded-2xl border border-border bg-surface-light p-6 space-y-6">
                        <div className="text-center">
                            <h2 className="text-xl font-bold">Choose Your Plan</h2>
                            <p className="text-gray-400">Select Basic or Premium</p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            {/* Basic Plan */}
                            <button
                                onClick={() => setSelectedPlan('basic')}
                                className={`rounded-xl border p-5 text-left transition ${selectedPlan === 'basic'
                                        ? 'border-primary-500 bg-primary-500/5'
                                        : 'border-border hover:border-primary-500/50'
                                    }`}
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="rounded-lg bg-gray-500/20 p-2">
                                        <Shield className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold">Basic</h3>
                                        <p className="text-lg font-bold text-primary-400">{getBasicPrice()}</p>
                                    </div>
                                </div>
                                <ul className="space-y-2">
                                    {basicFeatures.slice(0, 4).map((f) => (
                                        <li key={f} className="flex items-center gap-2 text-sm text-gray-300">
                                            <CheckCircle className="h-3 w-3 text-gray-400" /> {f}
                                        </li>
                                    ))}
                                </ul>
                            </button>

                            {/* Premium Plan */}
                            <button
                                onClick={() => setSelectedPlan('premium')}
                                className={`rounded-xl border p-5 text-left transition relative ${selectedPlan === 'premium'
                                        ? 'border-amber-500 bg-amber-500/5'
                                        : 'border-border hover:border-amber-500/50'
                                    }`}
                            >
                                <div className="absolute -top-2 right-3 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-black">
                                    RECOMMENDED
                                </div>
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="rounded-lg bg-amber-500/20 p-2">
                                        <Crown className="h-5 w-5 text-amber-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold">Premium</h3>
                                        <p className="text-lg font-bold text-amber-400">{getPremiumPrice()}</p>
                                    </div>
                                </div>
                                <ul className="space-y-2">
                                    {premiumFeatures.slice(0, 4).map((f) => (
                                        <li key={f} className="flex items-center gap-2 text-sm text-gray-300">
                                            <Zap className="h-3 w-3 text-amber-400" /> {f}
                                        </li>
                                    ))}
                                </ul>
                            </button>
                        </div>

                        <button
                            onClick={handlePlanContinue}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-white transition hover:bg-primary-600"
                        >
                            Continue with {selectedPlan === 'premium' ? 'Premium' : 'Basic'} <ArrowRight className="h-4 w-4" />
                        </button>

                        <p className="text-center text-sm text-gray-500">
                            <Link href="/#pricing" className="text-primary-400 hover:underline">← Back to pricing</Link>
                        </p>
                    </div>
                )}

                {/* Step 2: Business Details */}
                {step === 'details' && (
                    <div className="rounded-2xl border border-border bg-surface-light p-6 space-y-6">
                        <button onClick={() => setStep('plan')} className="flex items-center gap-2 text-gray-400 hover:text-white">
                            <ArrowLeft className="h-4 w-4" /> Change Plan
                        </button>

                        <div className="text-center">
                            <div className="inline-flex items-center gap-2 mb-2">
                                {selectedPlan === 'premium' ? (
                                    <Crown className="h-5 w-5 text-amber-400" />
                                ) : (
                                    <Shield className="h-5 w-5 text-gray-400" />
                                )}
                                <span className={`font-bold ${selectedPlan === 'premium' ? 'text-amber-400' : 'text-gray-400'}`}>
                                    {selectedPlan === 'premium' ? 'Premium' : 'Basic'} Plan
                                </span>
                            </div>
                            <h2 className="text-xl font-bold">Business Details</h2>
                        </div>

                        <form onSubmit={handleDetailsContinue} className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm text-gray-400">
                                    {role === 'ca' ? 'CA Firm Name *' : 'Business Name *'}
                                </label>
                                <input
                                    type="text"
                                    value={businessName}
                                    onChange={(e) => setBusinessName(e.target.value)}
                                    placeholder={role === 'ca' ? 'e.g., Sharma & Associates' : 'e.g., Hassan City Diagnostics'}
                                    className="w-full rounded-xl border border-border bg-surface-dark px-4 py-3 focus:border-primary-500 focus:outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-gray-400">GSTIN (Optional)</label>
                                <input
                                    type="text"
                                    value={gstin}
                                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                                    placeholder="e.g., 29AABCH1234P1Z5"
                                    className="w-full rounded-xl border border-border bg-surface-dark px-4 py-3 focus:border-primary-500 focus:outline-none"
                                    maxLength={15}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-gray-400">WhatsApp Number *</label>
                                <div className="flex">
                                    <div className="flex items-center gap-2 rounded-l-xl border border-r-0 border-border bg-surface-dark px-4 text-gray-400">
                                        <span>🇮🇳</span><span>+91</span>
                                    </div>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        placeholder="10 digit number"
                                        className="flex-1 rounded-r-xl border border-border bg-surface-dark px-4 py-3 focus:border-primary-500 focus:outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            {error && <p className="text-sm text-red-400">{error}</p>}

                            <button
                                type="submit"
                                disabled={loading || !businessName || phone.length !== 10}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-white transition hover:bg-primary-600 disabled:opacity-50"
                            >
                                {loading ? 'Sending OTP...' : <>Send OTP <ArrowRight className="h-4 w-4" /></>}
                            </button>
                        </form>
                    </div>
                )}

                {/* Step 3: OTP */}
                {step === 'otp' && (
                    <div className="rounded-2xl border border-border bg-surface-light p-6 space-y-6">
                        <button onClick={() => setStep('details')} className="flex items-center gap-2 text-gray-400 hover:text-white">
                            <ArrowLeft className="h-4 w-4" /> Change Details
                        </button>

                        <div className="text-center">
                            <h2 className="text-xl font-bold">Verify Phone</h2>
                            <p className="text-gray-400">Enter OTP sent to +91 {phone}</p>
                        </div>

                        <form onSubmit={handleVerifyOTP} className="space-y-4">
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="• • • • • •"
                                className="w-full rounded-xl border border-border bg-surface-dark px-4 py-4 text-center text-2xl tracking-[0.5em] focus:border-primary-500 focus:outline-none"
                                autoFocus
                            />

                            {error && <p className="text-sm text-red-400">{error}</p>}

                            <button
                                type="submit"
                                disabled={loading || otp.length !== 6}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-white transition hover:bg-primary-600 disabled:opacity-50"
                            >
                                {loading ? 'Creating Account...' : <><CheckCircle className="h-4 w-4" /> Verify & Create Account</>}
                            </button>
                        </form>
                    </div>
                )}

                {/* Step 4: Complete */}
                {step === 'complete' && (
                    <div className="rounded-2xl border border-emerald-500/50 bg-emerald-500/5 p-8 text-center space-y-6">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20">
                            <CheckCircle className="h-10 w-10 text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">Welcome to Kavach!</h2>
                            <p className="mt-2 text-gray-400">Your account has been created.</p>
                        </div>
                        <div className="rounded-xl bg-surface-light p-4">
                            <p className="text-sm text-gray-400">Registered as</p>
                            <p className="font-bold text-lg">{businessName}</p>
                            <p className={selectedPlan === 'premium' ? 'text-amber-400' : 'text-primary-400'}>
                                {getRoleTitle()} • {selectedPlan === 'premium' ? 'Premium' : 'Basic'}
                            </p>
                        </div>
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-white transition hover:bg-primary-600"
                        >
                            Go to Dashboard <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Login Link */}
                {step !== 'complete' && (
                    <p className="text-center text-gray-400">
                        Already have an account? <Link href="/login" className="text-primary-400 hover:underline">Login</Link>
                    </p>
                )}

                <p className="text-center text-xs text-gray-500">© 2026 Kavach Privacy Technologies Pvt. Ltd.</p>
            </div>
        </div>
    )
}

export default function RegisterPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-surface-dark flex items-center justify-center">Loading...</div>}>
            <RegisterContent />
        </Suspense>
    )
}
