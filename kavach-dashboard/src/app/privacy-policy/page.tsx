'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Database,
    Lock,
    Clock,
    Globe,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    Cookie,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function PrivacyPage() {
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
                    <div className="mb-12">
                        <div className="flex items-center gap-2 mb-4 text-[13px]" style={{ color: colors.accent }}>
                            <Link href="/">Home</Link>
                            <ChevronRight className="w-3 h-3" />
                            <span>Legal</span>
                        </div>
                        <h1
                            className="text-3xl sm:text-4xl font-semibold mb-4"
                            style={{ color: colors.textPrimary }}
                        >
                            Privacy Policy & Data Processing Notice
                        </h1>
                        <p style={{ color: colors.textSecondary }}>
                            Effective Date: January 15, 2026 | Version 2.0
                        </p>
                    </div>

                    {/* Section 1: What We Collect */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: `${colors.accent}20` }}>
                                <Database className="h-5 w-5" style={{ color: colors.accent }} />
                            </div>
                            1. What We Collect & Why
                        </h2>

                        <div
                            className="rounded-xl overflow-hidden"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div
                                className="grid grid-cols-3 gap-4 p-4 text-[13px] font-medium"
                                style={{
                                    borderBottom: `1px solid ${colors.border}`,
                                    color: colors.textSecondary
                                }}
                            >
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
                                <div
                                    key={idx}
                                    className="grid grid-cols-3 gap-4 p-4 text-[13px]"
                                    style={{
                                        borderBottom: idx === 3 ? 'none' : `1px solid ${colors.border}`,
                                        color: colors.textPrimary
                                    }}
                                >
                                    <div className="font-medium">{row.type}</div>
                                    <div style={{ color: colors.textSecondary }}>{row.purpose}</div>
                                    <div style={{ color: colors.accent }}>{row.basis}</div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Section 2: Cookies */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: `${colors.accent}20` }}>
                                <Cookie className="h-5 w-5" style={{ color: colors.accent }} />
                            </div>
                            2. Cookies & Tracking
                        </h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="mb-4 text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                                We use cookies and similar tracking technologies to track the activity on our Service and store certain information.
                            </p>
                            <div className="space-y-4">
                                <div className="flex gap-4">
                                    <div className="shrink-0 w-1 p-1 rounded-full bg-emerald-500 mt-1.5" />
                                    <div>
                                        <h3 className="text-sm font-bold" style={{ color: colors.textPrimary }}>Essential Cookies</h3>
                                        <p className="text-[13px]" style={{ color: colors.textSecondary }}>
                                            Necessary for authentication and security. These cannot be disabled.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="shrink-0 w-1 p-1 rounded-full bg-blue-500 mt-1.5" />
                                    <div>
                                        <h3 className="text-sm font-bold" style={{ color: colors.textPrimary }}>Analytics Cookies</h3>
                                        <p className="text-[13px]" style={{ color: colors.textSecondary }}>
                                            Help us understand how you use our website. You can opt-out of these.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 2: Data Sovereignty */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#10b98120' }}>
                                <Globe className="h-5 w-5" style={{ color: '#10b981' }} />
                            </div>
                            3. Data Sovereignty
                        </h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: '1px solid #10b98130',
                                backgroundColor: '#10b98105'
                            }}
                        >
                            <p className="text-[15px] leading-relaxed" style={{ color: colors.textPrimary }}>
                                <strong style={{ color: '#10b981' }}>100%</strong> of your data is processed and stored on
                                <strong style={{ color: '#10b981' }}> Sovereign Indian Cloud Nodes</strong> (E2E Networks / Hetzner India).
                            </p>
                            <p className="mt-4 text-[13px]" style={{ color: colors.textSecondary }}>
                                No digital personal data is transferred outside the borders of India.
                            </p>
                        </div>
                    </section>

                    {/* Section 3: Retention */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#f59e0b20' }}>
                                <Clock className="h-5 w-5" style={{ color: '#f59e0b' }} />
                            </div>
                            4. Retention Policy
                        </h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="mb-4 text-[14px]" style={{ color: colors.textSecondary }}>
                                We retain data only as long as your subscription is active.
                            </p>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div
                                    className="rounded-lg p-4"
                                    style={{ backgroundColor: colors.surfaceAlt }}
                                >
                                    <p className="text-2xl font-bold mb-1" style={{ color: '#f59e0b' }}>180 Days</p>
                                    <p className="text-[12px]" style={{ color: colors.textMuted }}>Data erasure post-termination</p>
                                </div>
                                <div
                                    className="rounded-lg p-4"
                                    style={{ backgroundColor: colors.surfaceAlt }}
                                >
                                    <p className="text-[12px] mb-1" style={{ color: colors.textMuted }}>Unless required by:</p>
                                    <p className="font-medium text-[14px]" style={{ color: colors.textPrimary }}>Indian Tax or Healthcare Laws</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 4: Security */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#3b82f620' }}>
                                <Lock className="h-5 w-5" style={{ color: '#3b82f6' }} />
                            </div>
                            5. Security Measures
                        </h2>

                        <div className="grid gap-4 md:grid-cols-2">
                            {[
                                { label: 'Encryption at Rest', value: 'AES-256 (Military Grade)' },
                                { label: 'Encryption in Transit', value: 'TLS 1.3 (Bank Grade)' },
                                { label: 'On-Device Processing', value: 'C++ Native Engine' },
                                { label: 'Audit Logs', value: 'WORM Database' },
                            ].map((item, i) => (
                                <div
                                    key={i}
                                    className="rounded-xl p-5"
                                    style={{
                                        border: `1px solid ${colors.border}`,
                                        backgroundColor: colors.surface
                                    }}
                                >
                                    <p className="text-[12px] mb-1" style={{ color: colors.textMuted }}>{item.label}</p>
                                    <p className="font-medium text-[15px]" style={{ color: colors.textPrimary }}>{item.value}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Your Rights */}
                    <section className="mb-12">
                        <h2 className="text-xl font-medium mb-6" style={{ color: colors.textPrimary }}>6. Your Rights</h2>
                        <p className="mb-6 text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                            Under the DPDP Act 2026, you have the right to access, correct, erase, and withdraw consent for your data.
                        </p>
                        <Link
                            href="/data-principal-rights"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-[14px] font-medium transition-all hover:opacity-90"
                            style={{ backgroundColor: colors.accent, color: colors.bg }}
                        >
                            Exercise Your Rights <ChevronRight className="w-4 h-4" />
                        </Link>
                    </section>

                    {/* Contact */}
                    <section className="mb-12">
                        <h2 className="text-xl font-medium mb-6" style={{ color: colors.textPrimary }}>7. Contact Us</h2>
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="text-[14px] mb-2" style={{ color: colors.textSecondary }}>
                                For privacy-related inquiries: <a href="mailto:privacy@kavachprivacy.com" className="hover:underline" style={{ color: colors.accent }}>privacy@kavachprivacy.com</a>
                            </p>
                            <p className="text-[14px]" style={{ color: colors.textSecondary }}>
                                For grievances: <Link href="/grievance-redressal" className="hover:underline" style={{ color: colors.accent }}>Grievance Redressal Portal</Link>
                            </p>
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
