'use client'

import { useState } from 'react'
import { ArrowLeft, Building2, Mail, Phone, Send, CheckCircle, Copy, Star, Shield, Zap, FileText, Users, Bell, Lock, Crown, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useTheme } from '@/lib/theme-context'

type Step = 'plan' | 'form' | 'sent'
type Plan = 'basic' | 'premium'

export default function InviteClientPage() {
    const { colors } = useTheme()
    const [step, setStep] = useState<Step>('plan')
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
    const [phone, setPhone] = useState('')
    const [businessName, setBusinessName] = useState('')
    const [gstin, setGstin] = useState('')
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)

    const inviteLink = 'https://kavach.app/invite/ca_abc123xyz'

    const plans = {
        basic: {
            name: 'Basic',
            price: 499,
            description: 'Essential compliance monitoring',
            color: 'from-blue-500 to-cyan-500',
            icon: <Shield className="h-6 w-6" />,
            features: [
                'Compliance Score Dashboard',
                'Consent Log Viewer',
                'Monthly Audit Reports',
                'Email Support',
                'Basic Alerts (3/day)',
                'Standard Badge',
            ],
            notIncluded: [
                'Real-time Alerts',
                'Document Vault Access',
                'Priority Support',
                'CA Verified Badge',
            ],
        },
        premium: {
            name: 'Premium',
            price: 999,
            description: 'Full audit capabilities with priority access',
            color: 'from-amber-500 to-orange-500',
            icon: <Crown className="h-6 w-6" />,
            features: [
                'Everything in Basic',
                'Real-time Compliance Alerts',
                'Document Vault Access (with approval)',
                'Weekly Auto-Reports',
                'Staff Risk Heatmap',
                'Priority WhatsApp Support',
                'CA Verified Gold Badge',
                'Government-Ready Audit PDFs',
            ],
            notIncluded: [],
        },
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        // TODO: Send invite via API with selected plan
        await new Promise(resolve => setTimeout(resolve, 1500))

        setLoading(false)
        setStep('sent')
    }

    const copyLink = () => {
        navigator.clipboard.writeText(inviteLink)
        // TODO: Show toast
    }

    // Step 1: Plan Selection
    if (step === 'plan') {
        return (
            <div className="mx-auto max-w-3xl space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link
                        href="/dashboard/ca"
                        className="rounded-lg p-2 transition-colors"
                        style={{ color: colors.textSecondary, backgroundColor: 'transparent' }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = colors.surface
                            e.currentTarget.style.color = colors.textPrimary
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent'
                            e.currentTarget.style.color = colors.textSecondary
                        }}
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>Select Client Plan</h1>
                        <p style={{ color: colors.textSecondary }}>
                            Choose a subscription plan for your new client
                        </p>
                    </div>
                </div>

                {/* Plans */}
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Basic Plan */}
                    <button
                        onClick={() => setSelectedPlan('basic')}
                        className="relative rounded-2xl p-6 text-left transition"
                        style={{
                            backgroundColor: selectedPlan === 'basic' ? 'rgba(59, 130, 246, 0.05)' : colors.surface,
                            border: selectedPlan === 'basic' ? '2px solid #3b82f6' : `1px solid ${colors.border}`,
                            boxShadow: selectedPlan === 'basic' ? '0 0 0 2px #3b82f6' : 'none'
                        }}
                    >
                        <div className="mb-4 flex items-center justify-between">
                            <div className={`rounded-xl bg-gradient-to-r ${plans.basic.color} p-3 text-white`}>
                                {plans.basic.icon}
                            </div>
                            {selectedPlan === 'basic' && (
                                <CheckCircle className="h-6 w-6 text-blue-400" />
                            )}
                        </div>
                        <h3 className="text-xl font-bold" style={{ color: colors.textPrimary }}>{plans.basic.name}</h3>
                        <p className="mb-4 text-sm" style={{ color: colors.textSecondary }}>{plans.basic.description}</p>
                        <div className="mb-4">
                            <span className="text-3xl font-bold" style={{ color: colors.textPrimary }}>₹{plans.basic.price}</span>
                            <span style={{ color: colors.textSecondary }}>/month per client</span>
                        </div>
                        <ul className="space-y-2">
                            {plans.basic.features.map((feature) => (
                                <li key={feature} className="flex items-center gap-2 text-sm" style={{ color: colors.textPrimary }}>
                                    <CheckCircle className="h-4 w-4" style={{ color: colors.success }} />
                                    {feature}
                                </li>
                            ))}
                            {plans.basic.notIncluded.map((feature) => (
                                <li key={feature} className="flex items-center gap-2 text-sm" style={{ color: colors.textMuted }}>
                                    <span className="h-4 w-4 text-center">—</span>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </button>

                    {/* Premium Plan */}
                    <button
                        onClick={() => setSelectedPlan('premium')}
                        className="relative rounded-2xl p-6 text-left transition"
                        style={{
                            backgroundColor: selectedPlan === 'premium' ? 'rgba(245, 158, 11, 0.05)' : colors.surface,
                            border: selectedPlan === 'premium' ? '2px solid #f59e0b' : `1px solid ${colors.border}`,
                            boxShadow: selectedPlan === 'premium' ? '0 0 0 2px #f59e0b' : 'none'
                        }}
                    >
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber-500 px-4 py-1 text-xs font-medium text-slate-900">
                            Most Popular
                        </div>
                        <div className="mb-4 flex items-center justify-between">
                            <div className={`rounded-xl bg-gradient-to-r ${plans.premium.color} p-3 text-white`}>
                                {plans.premium.icon}
                            </div>
                            {selectedPlan === 'premium' && (
                                <CheckCircle className="h-6 w-6 text-amber-400" />
                            )}
                        </div>
                        <h3 className="text-xl font-bold" style={{ color: colors.textPrimary }}>{plans.premium.name}</h3>
                        <p className="mb-4 text-sm" style={{ color: colors.textSecondary }}>{plans.premium.description}</p>
                        <div className="mb-4">
                            <span className="text-3xl font-bold" style={{ color: colors.textPrimary }}>₹{plans.premium.price}</span>
                            <span style={{ color: colors.textSecondary }}>/month per client</span>
                        </div>
                        <ul className="space-y-2">
                            {plans.premium.features.map((feature) => (
                                <li key={feature} className="flex items-center gap-2 text-sm" style={{ color: colors.textPrimary }}>
                                    <CheckCircle className="h-4 w-4" style={{ color: colors.success }} />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </button>
                </div>

                {/* Value Proposition */}
                <div 
                    className="rounded-xl p-4"
                    style={{ 
                        backgroundColor: `${colors.accent}10`,
                        border: `1px solid ${colors.accent}30`
                    }}
                >
                    <h3 className="mb-2 font-medium" style={{ color: colors.accent }}>Why clients love Surety Plans</h3>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="flex items-start gap-2">
                            <Lock className="mt-1 h-4 w-4" style={{ color: colors.accent }} />
                            <div>
                                <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>₹250 Cr Penalty Protection</p>
                                <p className="text-xs" style={{ color: colors.textMuted }}>DPDP Act 2026 compliance</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-2">
                            <Bell className="mt-1 h-4 w-4" style={{ color: colors.accent }} />
                            <div>
                                <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>Real-time Alerts</p>
                                <p className="text-xs" style={{ color: colors.textMuted }}>Never miss compliance issues</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-2">
                            <FileText className="mt-1 h-4 w-4" style={{ color: colors.accent }} />
                            <div>
                                <p className="text-sm font-medium" style={{ color: colors.textPrimary }}>Audit-Ready Reports</p>
                                <p className="text-xs" style={{ color: colors.textMuted }}>One-click government PDFs</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Continue Button */}
                <button
                    onClick={() => selectedPlan && setStep('form')}
                    disabled={!selectedPlan}
                    className="flex w-full items-center justify-center gap-2 rounded-xl py-4 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                    style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                >
                    Continue with {selectedPlan ? plans[selectedPlan].name : 'Plan'}
                    <ArrowRight className="h-5 w-5" />
                </button>
            </div>
        )
    }

    // Step 3: Sent Confirmation
    if (step === 'sent') {
        const plan = selectedPlan ? plans[selectedPlan] : plans.basic
        return (
            <div className="mx-auto max-w-lg space-y-6 py-12 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full" style={{ backgroundColor: `${colors.success}15` }}>
                    <CheckCircle className="h-10 w-10" style={{ color: colors.success }} />
                </div>
                <h1 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>Invitation Sent!</h1>
                <p style={{ color: colors.textSecondary }}>
                    We've sent a WhatsApp message to <strong style={{ color: colors.textPrimary }}>+91 {phone}</strong> with instructions
                    to download the Surety app.
                </p>

                {/* Plan Summary */}
                <div className={`rounded-xl bg-gradient-to-r ${plan.color} p-4 text-slate-900`}>
                    <p className="text-sm opacity-80">Selected Plan</p>
                    <p className="text-2xl font-bold">{plan.name} - ₹{plan.price}/month</p>
                </div>

                <div className="rounded-xl p-4" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
                    <p className="mb-2 text-sm" style={{ color: colors.textSecondary }}>Or share this invite link directly:</p>
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={inviteLink}
                            readOnly
                            className="flex-1 rounded-lg px-3 py-2 text-sm"
                            style={{ backgroundColor: colors.surfaceAlt, color: colors.textPrimary, border: 'none' }}
                        />
                        <button
                            onClick={copyLink}
                            className="rounded-lg p-2 transition-colors"
                            style={{ backgroundColor: `${colors.accent}15`, color: colors.accent }}
                        >
                            <Copy className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <div className="flex justify-center gap-4">
                    <Link
                        href="/dashboard/ca/clients"
                        className="rounded-xl px-6 py-3 font-medium transition"
                        style={{ backgroundColor: colors.surface, color: colors.textPrimary }}
                    >
                        View All Clients
                    </Link>
                    <button
                        onClick={() => {
                            setStep('plan')
                            setSelectedPlan(null)
                            setPhone('')
                            setBusinessName('')
                            setGstin('')
                            setEmail('')
                        }}
                        className="rounded-xl px-6 py-3 font-medium transition"
                        style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                    >
                        Invite Another
                    </button>
                </div>
            </div>
        )
    }

    // Step 2: Client Details Form
    const plan = selectedPlan ? plans[selectedPlan] : plans.basic
    return (
        <div className="mx-auto max-w-2xl space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => setStep('plan')}
                    className="rounded-lg p-2 transition-colors"
                    style={{ color: colors.textSecondary, backgroundColor: 'transparent' }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = colors.surface
                        e.currentTarget.style.color = colors.textPrimary
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent'
                        e.currentTarget.style.color = colors.textSecondary
                    }}
                >
                    <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>Client Details</h1>
                    <p style={{ color: colors.textSecondary }}>
                        Enter business information for the new client
                    </p>
                </div>
                <div className={`rounded-lg bg-gradient-to-r ${plan.color} px-4 py-2 text-slate-900`}>
                    <span className="text-sm font-medium">{plan.name} Plan</span>
                    <span className="ml-2 font-bold">₹{plan.price}/mo</span>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="rounded-xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
                    <h2 className="mb-4 text-lg font-semibold" style={{ color: colors.textPrimary }}>Business Details</h2>

                    <div className="space-y-4">
                        {/* Business Name */}
                        <div>
                            <label className="mb-2 block text-sm" style={{ color: colors.textSecondary }}>
                                Business Name *
                            </label>
                            <div className="relative">
                                <Building2 className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: colors.textSecondary }} />
                                <input
                                    type="text"
                                    value={businessName}
                                    onChange={(e) => setBusinessName(e.target.value)}
                                    placeholder="e.g., Sharma Electronics Pvt Ltd"
                                    className="w-full rounded-xl py-3 pl-10 pr-4 focus:outline-none"
                                    style={{ 
                                        backgroundColor: colors.surfaceAlt, 
                                        border: `1px solid ${colors.border}`,
                                        color: colors.textPrimary
                                    }}
                                    required
                                />
                            </div>
                        </div>

                        {/* GSTIN */}
                        <div>
                            <label className="mb-2 block text-sm" style={{ color: colors.textSecondary }}>
                                GSTIN (Optional)
                            </label>
                            <input
                                type="text"
                                value={gstin}
                                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                                placeholder="e.g., 27AABCS1234B1Z5"
                                className="w-full rounded-xl px-4 py-3 focus:outline-none"
                                style={{ 
                                    backgroundColor: colors.surfaceAlt, 
                                    border: `1px solid ${colors.border}`,
                                    color: colors.textPrimary
                                }}
                                maxLength={15}
                            />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl p-6" style={{ backgroundColor: colors.surface, border: `1px solid ${colors.border}` }}>
                    <h2 className="mb-4 text-lg font-semibold" style={{ color: colors.textPrimary }}>Contact Information</h2>

                    <div className="space-y-4">
                        {/* Phone */}
                        <div>
                            <label className="mb-2 block text-sm" style={{ color: colors.textSecondary }}>
                                WhatsApp Number *
                            </label>
                            <div className="flex">
                                <div 
                                    className="flex items-center gap-2 rounded-l-xl px-4"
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
                                    placeholder="10 digit mobile number"
                                    className="flex-1 rounded-r-xl px-4 py-3 focus:outline-none"
                                    style={{ 
                                        backgroundColor: colors.surfaceAlt, 
                                        border: `1px solid ${colors.border}`,
                                        color: colors.textPrimary
                                    }}
                                    required
                                />
                            </div>
                            <p className="mt-1 text-xs" style={{ color: colors.textMuted }}>
                                Invitation will be sent via WhatsApp
                            </p>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="mb-2 block text-sm" style={{ color: colors.textSecondary }}>
                                Email (Optional)
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2" style={{ color: colors.textSecondary }} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="business@example.com"
                                    className="w-full rounded-xl py-3 pl-10 pr-4 focus:outline-none"
                                    style={{ 
                                        backgroundColor: colors.surfaceAlt, 
                                        border: `1px solid ${colors.border}`,
                                        color: colors.textPrimary
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Plan Features Preview */}
                <div 
                    className="rounded-xl p-4"
                    style={{ 
                        backgroundColor: `${colors.warning}08`,
                        border: `1px solid ${colors.warning}30`
                    }}
                >
                    <h3 className="mb-3 font-medium" style={{ color: colors.warning }}>
                        Client will get ({plan.name} Plan):
                    </h3>
                    <div className="grid gap-2 md:grid-cols-2">
                        {plan.features.slice(0, 6).map((feature) => (
                            <div key={feature} className="flex items-center gap-2 text-sm" style={{ color: colors.textSecondary }}>
                                <CheckCircle className="h-4 w-4" style={{ color: colors.success }} />
                                {feature}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={loading || !phone || !businessName}
                    className="flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                    style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                >
                    {loading ? (
                        <>
                            <span className="animate-spin">⏳</span>
                            Sending...
                        </>
                    ) : (
                        <>
                            <Send className="h-5 w-5" />
                            Send Invitation (₹{plan.price}/mo)
                        </>
                    )}
                </button>
            </form>
        </div>
    )
}
