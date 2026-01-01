'use client'

import { useState } from 'react'
import { ArrowLeft, Building2, Mail, Phone, Send, CheckCircle, Copy, Star, Shield, Zap, FileText, Users, Bell, Lock, Crown, ArrowRight } from 'lucide-react'
import Link from 'next/link'

type Step = 'plan' | 'form' | 'sent'
type Plan = 'basic' | 'premium'

export default function InviteClientPage() {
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
                        className="rounded-lg p-2 text-gray-400 hover:bg-surface-light hover:text-white"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold">Select Client Plan</h1>
                        <p className="text-gray-400">
                            Choose a subscription plan for your new client
                        </p>
                    </div>
                </div>

                {/* Plans */}
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Basic Plan */}
                    <button
                        onClick={() => setSelectedPlan('basic')}
                        className={`relative rounded-2xl border p-6 text-left transition ${selectedPlan === 'basic'
                                ? 'border-blue-500 bg-blue-500/5 ring-2 ring-blue-500'
                                : 'border-border bg-surface-light hover:border-blue-500/50'
                            }`}
                    >
                        <div className="mb-4 flex items-center justify-between">
                            <div className={`rounded-xl bg-gradient-to-r ${plans.basic.color} p-3 text-white`}>
                                {plans.basic.icon}
                            </div>
                            {selectedPlan === 'basic' && (
                                <CheckCircle className="h-6 w-6 text-blue-400" />
                            )}
                        </div>
                        <h3 className="text-xl font-bold">{plans.basic.name}</h3>
                        <p className="mb-4 text-sm text-gray-400">{plans.basic.description}</p>
                        <div className="mb-4">
                            <span className="text-3xl font-bold">₹{plans.basic.price}</span>
                            <span className="text-gray-400">/month per client</span>
                        </div>
                        <ul className="space-y-2">
                            {plans.basic.features.map((feature) => (
                                <li key={feature} className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                                    {feature}
                                </li>
                            ))}
                            {plans.basic.notIncluded.map((feature) => (
                                <li key={feature} className="flex items-center gap-2 text-sm text-gray-500">
                                    <span className="h-4 w-4 text-center">—</span>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </button>

                    {/* Premium Plan */}
                    <button
                        onClick={() => setSelectedPlan('premium')}
                        className={`relative rounded-2xl border p-6 text-left transition ${selectedPlan === 'premium'
                                ? 'border-amber-500 bg-amber-500/5 ring-2 ring-amber-500'
                                : 'border-border bg-surface-light hover:border-amber-500/50'
                            }`}
                    >
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber-500 px-4 py-1 text-xs font-medium text-white">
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
                        <h3 className="text-xl font-bold">{plans.premium.name}</h3>
                        <p className="mb-4 text-sm text-gray-400">{plans.premium.description}</p>
                        <div className="mb-4">
                            <span className="text-3xl font-bold">₹{plans.premium.price}</span>
                            <span className="text-gray-400">/month per client</span>
                        </div>
                        <ul className="space-y-2">
                            {plans.premium.features.map((feature) => (
                                <li key={feature} className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </button>
                </div>

                {/* Value Proposition */}
                <div className="rounded-xl border border-primary-500/30 bg-primary-500/5 p-4">
                    <h3 className="mb-2 font-medium text-primary-400">Why clients love Kavach Plans</h3>
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="flex items-start gap-2">
                            <Lock className="mt-1 h-4 w-4 text-primary-400" />
                            <div>
                                <p className="text-sm font-medium">₹250 Cr Penalty Protection</p>
                                <p className="text-xs text-gray-500">DPDP Act 2026 compliance</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-2">
                            <Bell className="mt-1 h-4 w-4 text-primary-400" />
                            <div>
                                <p className="text-sm font-medium">Real-time Alerts</p>
                                <p className="text-xs text-gray-500">Never miss compliance issues</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-2">
                            <FileText className="mt-1 h-4 w-4 text-primary-400" />
                            <div>
                                <p className="text-sm font-medium">Audit-Ready Reports</p>
                                <p className="text-xs text-gray-500">One-click government PDFs</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Continue Button */}
                <button
                    onClick={() => selectedPlan && setStep('form')}
                    disabled={!selectedPlan}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-4 font-semibold text-white transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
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
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10">
                    <CheckCircle className="h-10 w-10 text-emerald-400" />
                </div>
                <h1 className="text-2xl font-bold">Invitation Sent!</h1>
                <p className="text-gray-400">
                    We've sent a WhatsApp message to <strong className="text-white">+91 {phone}</strong> with instructions
                    to download the Kavach app.
                </p>

                {/* Plan Summary */}
                <div className={`rounded-xl bg-gradient-to-r ${plan.color} p-4 text-white`}>
                    <p className="text-sm opacity-80">Selected Plan</p>
                    <p className="text-2xl font-bold">{plan.name} - ₹{plan.price}/month</p>
                </div>

                <div className="rounded-xl border border-border bg-surface-light p-4">
                    <p className="mb-2 text-sm text-gray-400">Or share this invite link directly:</p>
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            value={inviteLink}
                            readOnly
                            className="flex-1 rounded-lg bg-surface-dark px-3 py-2 text-sm"
                        />
                        <button
                            onClick={copyLink}
                            className="rounded-lg bg-primary-500/10 p-2 text-primary-400 hover:bg-primary-500/20"
                        >
                            <Copy className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                <div className="flex justify-center gap-4">
                    <Link
                        href="/dashboard/ca/clients"
                        className="rounded-xl bg-surface-light px-6 py-3 font-medium transition hover:bg-surface-lighter"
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
                        className="rounded-xl bg-primary-500 px-6 py-3 font-medium text-white transition hover:bg-primary-600"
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
                    className="rounded-lg p-2 text-gray-400 hover:bg-surface-light hover:text-white"
                >
                    <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold">Client Details</h1>
                    <p className="text-gray-400">
                        Enter business information for the new client
                    </p>
                </div>
                <div className={`rounded-lg bg-gradient-to-r ${plan.color} px-4 py-2 text-white`}>
                    <span className="text-sm font-medium">{plan.name} Plan</span>
                    <span className="ml-2 font-bold">₹{plan.price}/mo</span>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="rounded-xl border border-border bg-surface-light p-6">
                    <h2 className="mb-4 text-lg font-semibold">Business Details</h2>

                    <div className="space-y-4">
                        {/* Business Name */}
                        <div>
                            <label className="mb-2 block text-sm text-gray-400">
                                Business Name *
                            </label>
                            <div className="relative">
                                <Building2 className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={businessName}
                                    onChange={(e) => setBusinessName(e.target.value)}
                                    placeholder="e.g., Sharma Electronics Pvt Ltd"
                                    className="w-full rounded-xl border border-border bg-surface-dark py-3 pl-10 pr-4 focus:border-primary-500 focus:outline-none"
                                    required
                                />
                            </div>
                        </div>

                        {/* GSTIN */}
                        <div>
                            <label className="mb-2 block text-sm text-gray-400">
                                GSTIN (Optional)
                            </label>
                            <input
                                type="text"
                                value={gstin}
                                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                                placeholder="e.g., 27AABCS1234B1Z5"
                                className="w-full rounded-xl border border-border bg-surface-dark px-4 py-3 focus:border-primary-500 focus:outline-none"
                                maxLength={15}
                            />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-border bg-surface-light p-6">
                    <h2 className="mb-4 text-lg font-semibold">Contact Information</h2>

                    <div className="space-y-4">
                        {/* Phone */}
                        <div>
                            <label className="mb-2 block text-sm text-gray-400">
                                WhatsApp Number *
                            </label>
                            <div className="flex">
                                <div className="flex items-center gap-2 rounded-l-xl border border-r-0 border-border bg-surface-dark px-4 text-gray-400">
                                    <span>🇮🇳</span>
                                    <span>+91</span>
                                </div>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                    placeholder="10 digit mobile number"
                                    className="flex-1 rounded-r-xl border border-border bg-surface-dark px-4 py-3 focus:border-primary-500 focus:outline-none"
                                    required
                                />
                            </div>
                            <p className="mt-1 text-xs text-gray-500">
                                Invitation will be sent via WhatsApp
                            </p>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="mb-2 block text-sm text-gray-400">
                                Email (Optional)
                            </label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="business@example.com"
                                    className="w-full rounded-xl border border-border bg-surface-dark py-3 pl-10 pr-4 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Plan Features Preview */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
                    <h3 className="mb-3 font-medium text-amber-400">
                        Client will get ({plan.name} Plan):
                    </h3>
                    <div className="grid gap-2 md:grid-cols-2">
                        {plan.features.slice(0, 6).map((feature) => (
                            <div key={feature} className="flex items-center gap-2 text-sm text-gray-300">
                                <CheckCircle className="h-4 w-4 text-emerald-400" />
                                {feature}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={loading || !phone || !businessName}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 px-6 py-4 text-lg font-semibold text-white transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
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
