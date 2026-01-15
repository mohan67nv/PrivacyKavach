'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Shield, Eye, Edit, Trash2, X, UserPlus, CheckCircle, Loader2 } from 'lucide-react'

export default function RightsPage() {
    const [loading, setLoading] = useState<string | null>(null)
    const [submitted, setSubmitted] = useState<string | null>(null)

    const handleRequest = async (type: string) => {
        setLoading(type)
        await new Promise(r => setTimeout(r, 2000))
        setLoading(null)
        setSubmitted(type)
    }

    const rights = [
        {
            id: 'access',
            title: 'Request Access',
            description: 'View all personal data Kavach holds about you and a list of entities it has been shared with.',
            icon: Eye,
            color: 'primary',
        },
        {
            id: 'correct',
            title: 'Correct / Update',
            description: 'Fix any inaccuracies in your personal identity or contact records.',
            icon: Edit,
            color: 'blue',
        },
        {
            id: 'erasure',
            title: 'Data Erasure',
            description: 'Request the permanent deletion of your data (subject to legal retention requirements).',
            icon: Trash2,
            color: 'red',
        },
        {
            id: 'withdraw',
            title: 'Withdraw Consent',
            description: 'Stop the processing of your data by withdrawing previous approvals.',
            icon: X,
            color: 'amber',
        },
        {
            id: 'nominate',
            title: 'Nominate',
            description: 'Appoint a person to manage your data rights in the event of death or incapacity.',
            icon: UserPlus,
            color: 'purple',
        },
    ]

    const getColorClasses = (color: string) => {
        const colors: Record<string, { bg: string; text: string; border: string }> = {
            primary: { bg: 'bg-primary-500/20', text: 'text-primary-400', border: 'border-primary-500' },
            blue: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500' },
            red: { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500' },
            amber: { bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500' },
            purple: { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500' },
        }
        return colors[color] || colors.primary
    }

    return (
        <main className="min-h-screen bg-surface-dark">
            {/* Header */}
            <nav className="border-b border-border/50 bg-surface-dark/80 backdrop-blur-lg sticky top-0 z-50">
                <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-emerald-500">
                            <Shield className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold">Privacy Kavach</span>
                    </Link>
                    <Link href="/" className="text-gray-400 hover:text-white transition">← Back to Home</Link>
                </div>
            </nav>

            <div className="mx-auto max-w-4xl px-6 py-16">
                {/* Title */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-4">Your Privacy Rights Center</h1>
                    <p className="text-gray-400 text-lg">
                        Under the DPDP Act 2026, you hold specific rights over your data. Exercise them here.
                    </p>
                </div>

                {/* Rights Grid */}
                <div className="grid gap-6 md:grid-cols-2">
                    {rights.map((right) => {
                        const colors = getColorClasses(right.color)
                        const isLoading = loading === right.id
                        const isSubmitted = submitted === right.id

                        return (
                            <div
                                key={right.id}
                                className={`rounded-xl border bg-surface-light p-6 transition ${isSubmitted ? `${colors.border} border-2` : 'border-border'
                                    }`}
                            >
                                <div className="flex items-start gap-4 mb-4">
                                    <div className={`rounded-lg p-3 ${colors.bg}`}>
                                        <right.icon className={`h-6 w-6 ${colors.text}`} />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-lg">{right.title}</h3>
                                        <p className="text-sm text-gray-400">{right.description}</p>
                                    </div>
                                </div>

                                {isSubmitted ? (
                                    <div className="flex items-center gap-2 text-emerald-400">
                                        <CheckCircle className="h-5 w-5" />
                                        <span className="font-medium">Request Submitted</span>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => handleRequest(right.id)}
                                        disabled={isLoading}
                                        className={`w-full rounded-lg py-2.5 font-medium transition ${colors.bg} ${colors.text} hover:opacity-80 disabled:opacity-50`}
                                    >
                                        {isLoading ? (
                                            <span className="flex items-center justify-center gap-2">
                                                <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                                            </span>
                                        ) : (
                                            right.title
                                        )}
                                    </button>
                                )}
                            </div>
                        )
                    })}
                </div>

                {/* Note */}
                <div className="mt-8 rounded-xl border border-border bg-surface-light p-6">
                    <h3 className="font-bold mb-2">Important Note</h3>
                    <p className="text-sm text-gray-400">
                        All requests are processed within 7-30 days as per DPDP Act 2026 guidelines.
                        You will receive confirmation via your registered email/WhatsApp.
                        Some requests may be subject to verification and legal retention requirements.
                    </p>
                </div>

                {/* Footer */}
                <div className="border-t border-border pt-8 mt-12 text-center text-sm text-gray-500">
                    <p>© 2026 Kavach Privacy Technologies Pvt. Ltd. All Rights Reserved.</p>
                </div>
            </div>
        </main>
    )
}
