'use client'

import Link from 'next/link'
import { Shield, Database, Lock, Clock, Globe } from 'lucide-react'

export default function PrivacyPage() {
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
                    <h1 className="text-4xl font-bold mb-4">Privacy Policy & Data Processing Notice</h1>
                    <p className="text-gray-400">Effective Date: January 15, 2026 | Version 2.0</p>
                </div>

                {/* Section 1: What We Collect */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Database className="h-6 w-6 text-primary-400" />
                        1. What We Collect & Why
                    </h2>

                    <div className="rounded-xl border border-border bg-surface-light overflow-hidden">
                        <div className="grid grid-cols-3 gap-4 p-4 border-b border-border text-sm font-medium text-gray-400">
                            <div>Data Type</div>
                            <div>Purpose of Processing</div>
                            <div>Legal Basis</div>
                        </div>
                        {[
                            { type: 'Mobile Phone Number', purpose: 'Account creation & WhatsApp Bot access', basis: 'Explicit Consent' },
                            { type: 'Professional Documents (Scans)', purpose: 'Cloud vaulting & Staff gallery wiping', basis: 'Contractual Necessity' },
                            { type: 'Biometric Metadata', purpose: 'Secure login & Audit approval', basis: 'Explicit Consent' },
                            { type: 'Device Logs', purpose: 'Security monitoring & Breach detection', basis: 'Legitimate Use' },
                        ].map((row, idx) => (
                            <div key={idx} className="grid grid-cols-3 gap-4 p-4 border-b border-border/50 last:border-0">
                                <div className="font-medium">{row.type}</div>
                                <div className="text-gray-400">{row.purpose}</div>
                                <div className="text-primary-400">{row.basis}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Section 2: Data Sovereignty */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Globe className="h-6 w-6 text-emerald-400" />
                        2. Data Sovereignty
                    </h2>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6">
                        <p className="text-lg text-gray-300">
                            <strong className="text-emerald-400">100%</strong> of your data is processed and stored on
                            <strong className="text-emerald-400"> Sovereign Indian Cloud Nodes</strong> (E2E Networks / Hetzner India).
                        </p>
                        <p className="mt-4 text-gray-400">
                            No digital personal data is transferred outside the borders of India.
                        </p>
                    </div>
                </section>

                {/* Section 3: Retention */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Clock className="h-6 w-6 text-amber-400" />
                        3. Retention Policy
                    </h2>

                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <p className="text-gray-300 mb-4">
                            We retain data only as long as your subscription is active.
                        </p>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-lg bg-surface-dark p-4">
                                <p className="text-2xl font-bold text-amber-400">180 Days</p>
                                <p className="text-sm text-gray-400">Data erasure post-termination</p>
                            </div>
                            <div className="rounded-lg bg-surface-dark p-4">
                                <p className="text-sm text-gray-400">Unless required by:</p>
                                <p className="font-medium">Indian Tax or Healthcare Laws</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 4: Security */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Lock className="h-6 w-6 text-blue-400" />
                        4. Security Measures
                    </h2>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-border bg-surface-light p-5">
                            <p className="text-sm text-gray-400 mb-1">Encryption at Rest</p>
                            <p className="font-bold text-lg">AES-256 (Military Grade)</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-light p-5">
                            <p className="text-sm text-gray-400 mb-1">Encryption in Transit</p>
                            <p className="font-bold text-lg">TLS 1.3 (Bank Grade)</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-light p-5">
                            <p className="text-sm text-gray-400 mb-1">On-Device Processing</p>
                            <p className="font-bold text-lg">C++ Native Engine</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-light p-5">
                            <p className="text-sm text-gray-400 mb-1">Audit Logs</p>
                            <p className="font-bold text-lg">WORM Database</p>
                        </div>
                    </div>
                </section>

                {/* Your Rights */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">5. Your Rights</h2>
                    <p className="text-gray-300 mb-4">
                        Under the DPDP Act 2026, you have the right to access, correct, erase, and withdraw consent for your data.
                    </p>
                    <Link
                        href="/rights"
                        className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-6 py-3 font-medium text-white hover:bg-primary-600 transition"
                    >
                        Exercise Your Rights →
                    </Link>
                </section>

                {/* Contact */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">6. Contact Us</h2>
                    <p className="text-gray-300">
                        For privacy-related inquiries: <a href="mailto:privacy@kavachprivacy.com" className="text-primary-400 hover:underline">privacy@kavachprivacy.com</a>
                    </p>
                    <p className="text-gray-300 mt-2">
                        For grievances: <Link href="/grievance" className="text-primary-400 hover:underline">Grievance Redressal Portal</Link>
                    </p>
                </section>

                {/* Footer */}
                <div className="border-t border-border pt-8 text-center text-sm text-gray-500">
                    <p>© 2026 Kavach Privacy Technologies Pvt. Ltd. All Rights Reserved.</p>
                </div>
            </div>
        </main>
    )
}
