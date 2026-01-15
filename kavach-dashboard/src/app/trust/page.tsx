'use client'

import Link from 'next/link'
import { Shield, Server, Lock, FileCheck, CheckCircle, Award } from 'lucide-react'

export default function TrustPage() {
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
                    <h1 className="text-4xl font-bold mb-4">The Kavach Trust Center</h1>
                    <p className="text-gray-400 text-lg">Enterprise-Grade Security Architecture</p>
                </div>

                {/* Data Residency */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Server className="h-6 w-6 text-emerald-400" />
                        1. Data Residency
                    </h2>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-8">
                        <p className="text-lg text-gray-300 mb-4">
                            We use <strong className="text-emerald-400">E2E Networks</strong> and
                            <strong className="text-emerald-400"> Hetzner India</strong> nodes.
                        </p>
                        <p className="text-xl font-bold text-emerald-400">Your data never leaves Indian soil.</p>
                    </div>
                </section>

                {/* Encryption */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Lock className="h-6 w-6 text-blue-400" />
                        2. Encryption Standards
                    </h2>

                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-border bg-surface-light p-6">
                            <p className="text-sm text-gray-400 mb-2">At Rest</p>
                            <p className="text-2xl font-bold text-blue-400 mb-1">AES-256</p>
                            <p className="text-sm text-gray-500">Military Grade Encryption</p>
                        </div>
                        <div className="rounded-xl border border-border bg-surface-light p-6">
                            <p className="text-sm text-gray-400 mb-2">In Transit</p>
                            <p className="text-2xl font-bold text-blue-400 mb-1">TLS 1.3</p>
                            <p className="text-sm text-gray-500">Bank Grade Security</p>
                        </div>
                    </div>
                </section>

                {/* Audits */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <FileCheck className="h-6 w-6 text-amber-400" />
                        3. Third-Party Audits
                    </h2>

                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <p className="text-gray-300 mb-4">
                            Our C++ engine undergoes <strong className="text-amber-400">quarterly security audits</strong> by
                            independent <strong className="text-amber-400">CERT-In empanelled auditors</strong> to ensure
                            zero-day vulnerability protection.
                        </p>
                        <div className="flex items-center gap-2 text-emerald-400">
                            <CheckCircle className="h-5 w-5" />
                            <span className="font-medium">Last Audit: January 2026</span>
                        </div>
                    </div>
                </section>

                {/* Compliance */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                        <Award className="h-6 w-6 text-purple-400" />
                        4. Compliance
                    </h2>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {[
                            { name: 'DPDP Act 2023', status: 'Compliant' },
                            { name: 'HIPAA', status: 'For Hospitals' },
                            { name: 'RBI KYC Norms', status: 'For NBFCs' },
                            { name: 'ISO 27001', status: 'In Progress' },
                        ].map((cert, idx) => (
                            <div key={idx} className="rounded-xl border border-border bg-surface-light p-4 text-center">
                                <p className="font-bold mb-1">{cert.name}</p>
                                <span className="inline-block rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-400">
                                    {cert.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Security Table */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">5. Security Architecture</h2>

                    <div className="rounded-xl border border-border bg-surface-light overflow-hidden">
                        <div className="grid grid-cols-4 gap-4 p-4 border-b border-border text-sm font-medium text-gray-400">
                            <div>Layer</div>
                            <div>Technology</div>
                            <div>Standard</div>
                            <div>Goal</div>
                        </div>
                        {[
                            { layer: 'Mobile App', tech: 'C++ Native + Biometrics', std: 'LiteRT AI', goal: 'Prevent Local Leaks' },
                            { layer: 'Cloud Vault', tech: 'AES-256 + Indian Hosting', std: 'E2E Networks', goal: 'Data Sovereignty' },
                            { layer: 'Dashboard', tech: 'RBAC + Immutable Logs', std: 'Zero Trust', goal: 'Accountability' },
                            { layer: 'WhatsApp Bot', tech: 'OTP + Consent', std: 'Bilingual', goal: 'Valid Consent' },
                        ].map((row, idx) => (
                            <div key={idx} className="grid grid-cols-4 gap-4 p-4 border-b border-border/50 last:border-0">
                                <div className="font-medium">{row.layer}</div>
                                <div className="text-gray-400">{row.tech}</div>
                                <div className="text-emerald-400">{row.std}</div>
                                <div className="text-primary-400">{row.goal}</div>
                            </div>
                        ))}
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
