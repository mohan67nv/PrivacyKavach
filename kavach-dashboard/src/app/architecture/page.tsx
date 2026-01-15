'use client'

import Link from 'next/link'
import { Shield, ArrowRight, CheckCircle, Lock, Cloud, Smartphone, Monitor, FileCheck } from 'lucide-react'
import ArchitectureDiagram from '@/components/ArchitectureDiagram'

export default function ArchitecturePage() {
    return (
        <main className="min-h-screen bg-surface-dark">
            {/* Header */}
            <nav className="border-b border-border/50 bg-surface-dark/80 backdrop-blur-lg sticky top-0 z-50">
                <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-emerald-500">
                            <Shield className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold">Privacy Kavach</span>
                    </Link>
                    <Link href="/" className="text-gray-400 hover:text-white transition">← Back to Home</Link>
                </div>
            </nav>

            <div className="mx-auto max-w-6xl px-6 py-16">
                {/* Title */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 rounded-full bg-primary-500/20 px-4 py-1 text-sm text-primary-400 mb-4">
                        <Shield className="h-4 w-4" />
                        DPDP 2026 Compliant Architecture
                    </div>
                    <h1 className="text-4xl font-bold mb-4">How Kavach Protects Your Business</h1>
                    <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                        Industry-grade security architecture designed for DPDP Act compliance and enterprise-level data protection
                    </p>
                </div>

                {/* Architecture Diagram - Advanced SVG */}
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 mb-12 items-center">
                    {/* Left - Pure SVG Animated Diagram */}
                    <div className="lg:col-span-3">
                        <ArchitectureDiagram />
                    </div>

                    {/* Right - Key Information */}
                    <div className="lg:col-span-2 space-y-6">
                        <div>
                            <h2 className="text-2xl font-bold mb-3 bg-gradient-to-r from-primary-400 to-emerald-400 bg-clip-text text-transparent">
                                End-to-End Protection
                            </h2>
                            <p className="text-gray-400 leading-relaxed">
                                Our proprietary architecture ensures your sensitive data is protected at every step — from capture to compliance.
                            </p>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
                                    <Shield className="h-4 w-4 text-primary-400" />
                                </div>
                                <div>
                                    <h3 className="font-medium text-white">On-Device Encryption</h3>
                                    <p className="text-sm text-gray-500">Data encrypted before it leaves the device</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                    <Cloud className="h-4 w-4 text-emerald-400" />
                                </div>
                                <div>
                                    <h3 className="font-medium text-white">Indian Sovereign Cloud</h3>
                                    <p className="text-sm text-gray-500">100% India-hosted data centers</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                                    <Lock className="h-4 w-4 text-amber-400" />
                                </div>
                                <div>
                                    <h3 className="font-medium text-white">Zero Trust Access</h3>
                                    <p className="text-sm text-gray-500">Role-based controls with multi-factor auth</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                    <FileCheck className="h-4 w-4 text-purple-400" />
                                </div>
                                <div>
                                    <h3 className="font-medium text-white">Immutable Audit Trail</h3>
                                    <p className="text-sm text-gray-500">Tamper-proof logs for regulatory compliance</p>
                                </div>
                            </div>
                        </div>

                        <p className="text-xs text-gray-600 italic">
                            * Technical specifications protected by IP rights
                        </p>
                    </div>
                </div>

                {/* Flow Explanation */}
                <div className="grid gap-6 md:grid-cols-5 mb-12">
                    {[
                        {
                            icon: <Smartphone className="h-6 w-6" />,
                            title: '1. Data Sources',
                            desc: 'Staff devices capture customer documents securely',
                            color: 'blue'
                        },
                        {
                            icon: <Lock className="h-6 w-6" />,
                            title: '2. Mobile App',
                            desc: 'AI-powered classification & on-device encryption',
                            color: 'primary'
                        },
                        {
                            icon: <Cloud className="h-6 w-6" />,
                            title: '3. Secure Cloud',
                            desc: 'Indian sovereign data centers with military-grade security',
                            color: 'emerald'
                        },
                        {
                            icon: <Monitor className="h-6 w-6" />,
                            title: '4. Dashboard',
                            desc: 'Role-based access for owners and authorized partners',
                            color: 'amber'
                        },
                        {
                            icon: <FileCheck className="h-6 w-6" />,
                            title: '5. Compliance',
                            desc: 'Consent artifacts, audit trails & trust badges',
                            color: 'purple'
                        },
                    ].map((step, idx) => (
                        <div key={idx} className="rounded-xl border border-border bg-surface-light p-4 text-center">
                            <div className={`inline-flex rounded-lg p-3 mb-3 ${step.color === 'blue' ? 'bg-blue-500/20 text-blue-400' :
                                step.color === 'primary' ? 'bg-primary-500/20 text-primary-400' :
                                    step.color === 'emerald' ? 'bg-emerald-500/20 text-emerald-400' :
                                        step.color === 'amber' ? 'bg-amber-500/20 text-amber-400' :
                                            'bg-purple-500/20 text-purple-400'
                                }`}>
                                {step.icon}
                            </div>
                            <h3 className="font-bold text-sm mb-1">{step.title}</h3>
                            <p className="text-xs text-gray-400">{step.desc}</p>
                        </div>
                    ))}
                </div>

                {/* Without Kavach vs With Kavach */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6 text-center">The Problem & Our Solution</h2>

                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Without Kavach */}
                        <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-6">
                            <h3 className="text-xl font-bold text-red-400 mb-4 flex items-center gap-2">
                                ❌ Without Kavach (DPDP Risk)
                            </h3>
                            <ul className="space-y-3">
                                {[
                                    'Staff WhatsApp full of customer Aadhaar/PAN photos',
                                    'No consent proof for data collection',
                                    'Gallery files persist after work is done',
                                    'No audit trail for regulatory inquiries',
                                    'Potential ₹250 Cr fine under DPDP Act'
                                ].map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-gray-300">
                                        <span className="text-red-400 mt-0.5">✗</span>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* With Kavach */}
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6">
                            <h3 className="text-xl font-bold text-emerald-400 mb-4 flex items-center gap-2">
                                ✓ With Kavach (DPDP Compliant)
                            </h3>
                            <ul className="space-y-3">
                                {[
                                    'Blind Vault: Staff can\'t view sensitive docs after scan',
                                    'WhatsApp Bot captures bilingual consent automatically',
                                    'Auto-wipe: Gallery cleaned hourly/daily per policy',
                                    'WORM logs: Every access recorded immutably',
                                    'Trust Badge: Display compliance to customers'
                                ].map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-gray-300">
                                        <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Security Layers Table */}
                <section className="mb-12">
                    <h2 className="text-2xl font-bold mb-6">Multi-Layer Security Model</h2>

                    <div className="rounded-xl border border-border bg-surface-light overflow-hidden">
                        <div className="grid grid-cols-4 gap-4 p-4 border-b border-border text-sm font-medium text-gray-400">
                            <div>Layer</div>
                            <div>Approach</div>
                            <div>Standard</div>
                            <div>Purpose</div>
                        </div>
                        {[
                            { layer: 'Device', tech: 'Proprietary Edge Engine + AI', std: 'On-Device ML', purpose: 'Classify & encrypt before upload' },
                            { layer: 'Transit', tech: 'TLS 1.3 + Certificate Pinning', std: 'Bank Grade', purpose: 'Prevent man-in-middle attacks' },
                            { layer: 'Storage', tech: 'Military-Grade Encryption', std: 'Indian Sovereignty', purpose: 'Data sovereignty compliance' },
                            { layer: 'Access', tech: 'Multi-Factor Authentication', std: 'Zero Trust', purpose: 'Role-based access control' },
                            { layer: 'Audit', tech: 'Immutable Logging System', std: 'Tamper-Proof', purpose: 'Regulatory evidence' },
                            { layer: 'Consent', tech: 'Automated Consent Capture', std: 'DPDP 2026', purpose: 'Valid consent proof' },
                        ].map((row, idx) => (
                            <div key={idx} className="grid grid-cols-4 gap-4 p-4 border-b border-border/50 last:border-0">
                                <div className="font-medium text-primary-400">{row.layer}</div>
                                <div className="text-gray-300">{row.tech}</div>
                                <div className="text-emerald-400">{row.std}</div>
                                <div className="text-gray-400">{row.purpose}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* CTA */}
                <div className="rounded-xl bg-gradient-to-r from-primary-500/20 to-emerald-500/20 border border-primary-500/30 p-8 text-center">
                    <h2 className="text-2xl font-bold mb-4">Ready to Protect Your Business?</h2>
                    <p className="text-gray-400 mb-6">Get DPDP compliant before the ₹250 Cr fines kick in.</p>
                    <div className="flex gap-4 justify-center">
                        <Link
                            href="/#pricing"
                            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 font-semibold text-white hover:bg-primary-600 transition"
                        >
                            Get Started <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            href="/trust"
                            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-light px-6 py-3 font-semibold text-gray-300 hover:text-white transition"
                        >
                            Trust Center
                        </Link>
                    </div>
                </div>

                {/* Footer */}
                <div className="border-t border-border pt-8 mt-12 text-center text-sm text-gray-500">
                    <p>© 2026 Kavach Privacy Technologies Pvt. Ltd. All Rights Reserved.</p>
                </div>
            </div>
        </main>
    )
}
