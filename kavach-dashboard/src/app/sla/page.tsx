'use client'

import Link from 'next/link'
import { Shield, Clock, Zap, CreditCard, CheckCircle } from 'lucide-react'

export default function SLAPage() {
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
                <div className="mb-12">
                    <h1 className="text-4xl font-bold mb-4">Service Level Agreement (SLA)</h1>
                    <p className="text-gray-400">Enterprise Commitment for Dashboard & Cloud Vault Services</p>
                </div>

                {/* Uptime */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Zap className="h-6 w-6 text-emerald-400" />
                        1. Uptime Commitment
                    </h2>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center">
                        <p className="text-6xl font-bold text-emerald-400 mb-2">99.9%</p>
                        <p className="text-xl text-gray-300">Monthly Uptime Guarantee</p>
                        <p className="text-sm text-gray-500 mt-2">For Enterprise Dashboard and Cloud Vault services</p>
                    </div>
                </section>

                {/* Response Times */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Clock className="h-6 w-6 text-blue-400" />
                        2. Response Times
                    </h2>

                    <div className="rounded-xl border border-border bg-surface-light overflow-hidden">
                        <div className="grid grid-cols-4 gap-4 p-4 border-b border-border text-sm font-medium text-gray-400">
                            <div>Priority</div>
                            <div>Description</div>
                            <div>Response</div>
                            <div>Resolution</div>
                        </div>
                        <div className="grid grid-cols-4 gap-4 p-4 border-b border-border/50 items-center">
                            <div>
                                <span className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-bold text-red-400">
                                    P1 - Critical
                                </span>
                            </div>
                            <div className="text-gray-300">System Down</div>
                            <div className="font-bold text-primary-400">1 Hour</div>
                            <div className="font-bold text-primary-400">4 Hours</div>
                        </div>
                        <div className="grid grid-cols-4 gap-4 p-4 items-center">
                            <div>
                                <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-400">
                                    P2 - Standard
                                </span>
                            </div>
                            <div className="text-gray-300">Feature Issue</div>
                            <div className="font-bold text-primary-400">24 Hours</div>
                            <div className="font-bold text-primary-400">3 Days</div>
                        </div>
                    </div>
                </section>

                {/* Service Credits */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <CreditCard className="h-6 w-6 text-amber-400" />
                        3. Service Credits
                    </h2>

                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <p className="text-gray-300 mb-6">
                            If uptime falls below 99.9% in any calendar month, Enterprise clients are entitled to service credits:
                        </p>

                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="rounded-lg bg-surface-dark p-4 text-center">
                                <p className="text-sm text-gray-400 mb-1">99.0% - 99.9%</p>
                                <p className="text-2xl font-bold text-amber-400">10%</p>
                                <p className="text-xs text-gray-500">Credit</p>
                            </div>
                            <div className="rounded-lg bg-surface-dark p-4 text-center">
                                <p className="text-sm text-gray-400 mb-1">95.0% - 99.0%</p>
                                <p className="text-2xl font-bold text-amber-400">25%</p>
                                <p className="text-xs text-gray-500">Credit</p>
                            </div>
                            <div className="rounded-lg bg-surface-dark p-4 text-center">
                                <p className="text-sm text-gray-400 mb-1">Below 95%</p>
                                <p className="text-2xl font-bold text-amber-400">50%</p>
                                <p className="text-xs text-gray-500">Credit</p>
                            </div>
                        </div>

                        <p className="text-sm text-gray-500 mt-4">
                            Credits are applied to the following month's subscription fee.
                        </p>
                    </div>
                </section>

                {/* Exclusions */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">4. Exclusions</h2>

                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <p className="text-gray-400 mb-4">SLA does not apply to:</p>
                        <ul className="space-y-2">
                            {[
                                'Scheduled maintenance (announced 24 hours in advance)',
                                'Force majeure events (natural disasters, government actions)',
                                'Third-party service outages (WhatsApp, Payment Gateways)',
                                'Customer-caused issues (misconfiguration, blocked ports)',
                            ].map((item, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-gray-300">
                                    <CheckCircle className="h-4 w-4 text-gray-500 mt-0.5 shrink-0" />
                                    {item}
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Footer */}
                <div className="border-t border-border pt-8 text-center text-sm text-gray-500">
                    <p>© 2026 Kavach Privacy Technologies Pvt. Ltd. All Rights Reserved.</p>
                </div>
            </div>
        </main>
    )
}
