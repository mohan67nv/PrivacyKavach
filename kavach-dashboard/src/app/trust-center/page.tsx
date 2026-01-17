'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Server,
    Lock,
    FileCheck,
    CheckCircle,
    Award,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function TrustPage() {
    const { colors, isDark } = useTheme()

    return (
        <main
            className="min-h-screen"
            style={{ backgroundColor: colors.bg }}
        >
            {/* Grid Background */}
            <div
                className="fixed inset-0 pointer-events-none"
                style={{
                    backgroundImage: `
                        linear-gradient(${colors.border}40 1px, transparent 1px),
                        linear-gradient(90deg, ${colors.border}40 1px, transparent 1px)
                    `,
                    backgroundSize: '24px 24px',
                    maskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black, transparent)',
                    WebkitMaskImage: 'radial-gradient(ellipse 80% 50% at 50% 0%, black, transparent)',
                }}
            />

            {/* Navigation */}
            <nav
                className="sticky top-0 z-50 h-14 px-4 border-b backdrop-blur-xl"
                style={{
                    backgroundColor: `${colors.bg}e6`,
                    borderColor: colors.border
                }}
            >
                <div className="mx-auto max-w-[1400px] h-full flex items-center justify-between">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center gap-2">
                            <div
                                className="w-7 h-7 rounded-md flex items-center justify-center"
                                style={{ backgroundColor: colors.accent }}
                            >
                                <Shield className="h-4 w-4 text-white" />
                            </div>
                            <span
                                className="font-semibold text-[14px]"
                                style={{ color: colors.textPrimary }}
                            >
                                Kavach
                            </span>
                        </Link>

                        <div className="hidden md:flex items-center gap-1">
                            {['Product', 'Developers', 'Pricing', 'Docs', 'Blog'].map((item) => (
                                <Link
                                    key={item}
                                    href={`/${item.toLowerCase()}`}
                                    className="px-3 py-1.5 rounded-md text-[13px] transition-colors"
                                    style={{ color: colors.textSecondary }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.color = colors.textPrimary
                                        e.currentTarget.style.backgroundColor = colors.surfaceAlt
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.color = colors.textSecondary
                                        e.currentTarget.style.backgroundColor = 'transparent'
                                    }}
                                >
                                    {item}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href="/login"
                            className="px-3 py-1.5 text-[13px] rounded-md transition-colors"
                            style={{ color: colors.textSecondary }}
                        >
                            Sign in
                        </Link>
                        <Link
                            href="/register"
                            className="px-3 py-1.5 text-[13px] font-medium rounded-md transition-all"
                            style={{
                                backgroundColor: colors.accent,
                                color: colors.bg
                            }}
                        >
                            Start your project
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Content */}
            <div className="relative pt-24 pb-20 px-4">
                <div className="mx-auto max-w-[800px]">
                    {/* Header */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full text-[12px] font-medium" style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}>
                            <Link href="/">Home</Link>
                            <ChevronRight className="w-3 h-3" />
                            <span>Trust Center</span>
                        </div>
                        <h1
                            className="text-4xl sm:text-5xl font-bold mb-6 tracking-tight"
                            style={{ color: colors.textPrimary }}
                        >
                            The Kavach Trust Center
                        </h1>
                        <p className="text-lg" style={{ color: colors.textSecondary }}>
                            Enterprise-Grade Security Architecture for Indian Businesses
                        </p>
                    </div>

                    {/* Data Residency */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#10b98120' }}>
                                <Server className="h-5 w-5" style={{ color: '#10b981' }} />
                            </div>
                            1. Data Residency
                        </h2>

                        <div
                            className="rounded-xl p-8 text-center"
                            style={{
                                border: '1px solid #10b98130',
                                backgroundColor: '#10b98105'
                            }}
                        >
                            <p className="text-[16px] mb-4" style={{ color: colors.textSecondary }}>
                                We use <strong style={{ color: '#10b981' }}>E2E Networks</strong> and
                                <strong style={{ color: '#10b981' }}> Hetzner India</strong> nodes.
                            </p>
                            <p className="text-2xl font-bold" style={{ color: '#10b981' }}>Your data never leaves Indian soil.</p>
                        </div>
                    </section>

                    {/* Encryption */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#3b82f620' }}>
                                <Lock className="h-5 w-5" style={{ color: '#3b82f6' }} />
                            </div>
                            2. Encryption Standards
                        </h2>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div
                                className="rounded-xl p-6"
                                style={{
                                    border: `1px solid ${colors.border}`,
                                    backgroundColor: colors.surface
                                }}
                            >
                                <p className="text-[13px] mb-2" style={{ color: colors.textMuted }}>At Rest</p>
                                <p className="text-2xl font-bold mb-1" style={{ color: '#3b82f6' }}>AES-256</p>
                                <p className="text-[13px]" style={{ color: colors.textSecondary }}>Military Grade Encryption</p>
                            </div>
                            <div
                                className="rounded-xl p-6"
                                style={{
                                    border: `1px solid ${colors.border}`,
                                    backgroundColor: colors.surface
                                }}
                            >
                                <p className="text-[13px] mb-2" style={{ color: colors.textMuted }}>In Transit</p>
                                <p className="text-2xl font-bold mb-1" style={{ color: '#3b82f6' }}>TLS 1.3</p>
                                <p className="text-[13px]" style={{ color: colors.textSecondary }}>Bank Grade Security</p>
                            </div>
                        </div>
                    </section>

                    {/* Audits */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#f59e0b20' }}>
                                <FileCheck className="h-5 w-5" style={{ color: '#f59e0b' }} />
                            </div>
                            3. Third-Party Audits
                        </h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="mb-6 text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                                Our C++ engine undergoes <strong style={{ color: '#f59e0b' }}>quarterly security audits</strong> by
                                independent <strong style={{ color: '#f59e0b' }}>CERT-In empanelled auditors</strong> to ensure
                                zero-day vulnerability protection.
                            </p>
                            <div className="flex items-center gap-2" style={{ color: '#10b981' }}>
                                <CheckCircle className="h-5 w-5" />
                                <span className="font-medium text-[14px]">Last Audit: January 2026</span>
                            </div>
                        </div>
                    </section>

                    {/* Compliance */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#8b5cf620' }}>
                                <Award className="h-5 w-5" style={{ color: '#8b5cf6' }} />
                            </div>
                            4. Compliance
                        </h2>

                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            {[
                                { name: 'DPDP Act 2023', status: 'Compliant' },
                                { name: 'HIPAA', status: 'For Hospitals' },
                                { name: 'RBI KYC Norms', status: 'For NBFCs' },
                                { name: 'ISO 27001', status: 'In Progress' },
                            ].map((cert, idx) => (
                                <div
                                    key={idx}
                                    className="rounded-xl p-4 text-center"
                                    style={{
                                        border: `1px solid ${colors.border}`,
                                        backgroundColor: colors.surface
                                    }}
                                >
                                    <p className="font-medium text-[14px] mb-2" style={{ color: colors.textPrimary }}>{cert.name}</p>
                                    <span
                                        className="inline-block rounded-full px-2 py-0.5 text-[11px] font-medium"
                                        style={{ backgroundColor: '#10b98120', color: '#10b981' }}
                                    >
                                        {cert.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Security Table */}
                    <section className="mb-12">
                        <h2 className="text-xl font-medium mb-6" style={{ color: colors.textPrimary }}>5. Security Architecture</h2>

                        <div
                            className="rounded-xl overflow-hidden"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div
                                className="grid grid-cols-4 gap-4 p-4 text-[13px] font-medium"
                                style={{
                                    borderBottom: `1px solid ${colors.border}`,
                                    color: colors.textSecondary
                                }}
                            >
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
                                <div
                                    key={idx}
                                    className="grid grid-cols-4 gap-4 p-4 text-[13px]"
                                    style={{
                                        borderBottom: idx === 3 ? 'none' : `1px solid ${colors.border}`,
                                        color: colors.textPrimary
                                    }}
                                >
                                    <div className="font-medium">{row.layer}</div>
                                    <div style={{ color: colors.textSecondary }}>{row.tech}</div>
                                    <div style={{ color: '#10b981' }}>{row.std}</div>
                                    <div style={{ color: colors.accent }}>{row.goal}</div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>

            {/* Footer - Updated Version */}
            <footer
                className="border-t px-4 py-12"
                style={{ borderColor: colors.border, backgroundColor: colors.bg }}
            >
                <div className="mx-auto max-w-[1200px]">
                    <div className="grid grid-cols-1 md:grid-cols-8 gap-8 mb-12">
                        {/* Logo Column */}
                        <div className="md:col-span-3">
                            <div className="flex items-center gap-2 mb-4">
                                <div
                                    className="w-7 h-7 rounded-md flex items-center justify-center"
                                    style={{ backgroundColor: colors.accent }}
                                >
                                    <Shield className="h-4 w-4 text-white" />
                                </div>
                                <span className="font-semibold text-[14px]" style={{ color: colors.textPrimary }}>
                                    Kavach
                                </span>
                            </div>
                            <p className="text-[13px] leading-relaxed mb-4" style={{ color: colors.textMuted }}>
                                India's first DPDP 2026 compliant privacy platform for businesses.
                            </p>
                            <div className="flex gap-3">
                                {[Twitter, Github, Linkedin].map((Icon, i) => (
                                    <a
                                        key={i}
                                        href="#"
                                        className="w-8 h-8 rounded-md flex items-center justify-center transition-colors"
                                        style={{
                                            backgroundColor: colors.surfaceAlt,
                                            color: colors.textMuted
                                        }}
                                    >
                                        <Icon className="w-4 h-4" />
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* Link Columns */}
                        {[
                            {
                                title: 'Legal',
                                links: ['Privacy Policy', 'Terms of Service', 'Grievance Redressal', 'Data Principal Rights']
                            },
                            {
                                title: 'Resources',
                                links: ['Trust Center', 'SLA', 'FAQ', 'Pricing']
                            },
                            {
                                title: 'Developers',
                                links: ['Documentation', 'API Reference', 'Guides', 'Examples', 'Changelog']
                            },
                            {
                                title: 'Product',
                                links: ['Database', 'Auth', 'Storage', 'Edge Functions', 'Realtime']
                            },
                            {
                                title: 'Company',
                                links: ['About Kavach', 'Impressum', 'Contact Us', 'Partners', 'Careers', 'Blog']
                            },
                        ].map((section, i) => (
                            <div key={i}>
                                <h4
                                    className="text-[12px] font-medium uppercase tracking-wider mb-4"
                                    style={{ color: colors.textPrimary }}
                                >
                                    {section.title}
                                </h4>
                                <ul className="space-y-2">
                                    {section.links.map((link, j) => (
                                        <li key={j}>
                                            <Link
                                                href={`/${link.toLowerCase().replace(/ /g, '-')}`}
                                                className="text-[13px] transition-colors hover:underline"
                                                style={{ color: colors.textMuted }}
                                            >
                                                {link}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    {/* Bottom Bar */}
                    <div
                        className="pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4"
                        style={{ borderColor: colors.border }}
                    >
                        <p className="text-[12px]" style={{ color: colors.textMuted }}>
                            © 2026 Kavach Privacy Technologies Pvt. Ltd.
                        </p>
                        <div className="flex items-center gap-2">
                            <p className="text-[12px] flex items-center gap-1.5" style={{ color: colors.textMuted }}>
                                Made with <Heart className="w-3 h-3 text-red-500 fill-red-500" /> in Hassan, KA, India.
                            </p>
                        </div>
                    </div>
                </div>
            </footer>
        </main>
    )
}
