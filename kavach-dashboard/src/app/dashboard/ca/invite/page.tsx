'use client'

import { useState } from 'react'
import { ArrowLeft, Building2, Mail, Phone, Send, CheckCircle, Copy } from 'lucide-react'
import Link from 'next/link'

export default function InviteClientPage() {
    const [step, setStep] = useState<'form' | 'sent'>('form')
    const [phone, setPhone] = useState('')
    const [businessName, setBusinessName] = useState('')
    const [gstin, setGstin] = useState('')
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)

    const inviteLink = 'https://kavach.app/invite/ca_abc123xyz'

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        // TODO: Send invite via API
        await new Promise(resolve => setTimeout(resolve, 1500))

        setLoading(false)
        setStep('sent')
    }

    const copyLink = () => {
        navigator.clipboard.writeText(inviteLink)
        // TODO: Show toast
    }

    if (step === 'sent') {
        return (
            <div className="mx-auto max-w-lg space-y-6 py-12 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10">
                    <CheckCircle className="h-10 w-10 text-emerald-400" />
                </div>
                <h1 className="text-2xl font-bold">Invitation Sent!</h1>
                <p className="text-gray-400">
                    We've sent a WhatsApp message to <strong className="text-white">{phone}</strong> with instructions
                    to download the Kavach app and link their business to your CA account.
                </p>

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
                        href="/dashboard/ca"
                        className="rounded-xl bg-surface-light px-6 py-3 font-medium transition hover:bg-surface-lighter"
                    >
                        Back to Clients
                    </Link>
                    <button
                        onClick={() => {
                            setStep('form')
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

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link
                    href="/dashboard/ca"
                    className="rounded-lg p-2 text-gray-400 hover:bg-surface-light hover:text-white"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold">Invite New Client</h1>
                    <p className="text-gray-400">
                        Send an invitation to onboard a new business client
                    </p>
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

                {/* What happens next */}
                <div className="rounded-xl border border-primary-500/30 bg-primary-500/5 p-4">
                    <h3 className="mb-2 font-medium text-primary-400">What happens next?</h3>
                    <ol className="list-inside list-decimal space-y-1 text-sm text-gray-400">
                        <li>Client receives WhatsApp invite with download link</li>
                        <li>They download our Kavach mobile app</li>
                        <li>Complete phone verification and business setup</li>
                        <li>Accept your CA partnership request</li>
                        <li>Their compliance data syncs to your dashboard</li>
                    </ol>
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
                            Send Invitation
                        </>
                    )}
                </button>
            </form>
        </div>
    )
}
