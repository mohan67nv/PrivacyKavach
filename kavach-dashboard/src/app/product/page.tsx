'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Database,
    Lock,
    Eye,
    Zap,
    Globe,
    ChevronRight,
    Check,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function ProductPage() {
    const { colors, isDark } = useTheme()

    const features = [
        {
            icon: Shield,
            title: 'Consent Manager',
            description: 'Automated cookie bannners and preference centers compliant with DPDP 2026. Capture, store, and manage user consent across all digital touchpoints with our low-latency edge network.',
            highlight: 'Now with AI-driven categorization'
        },
        {
            icon: Lock,
            title: 'Encryption Vault',
            description: 'Store PII (Personally Identifiable Information) in a fragmented, encrypted vault. We use AES-256-GCM and key rotation by default, ensuring that even we cannot see your customers\' data.',
            highlight: 'Zero-Knowledge Architecture'
        },
        {
            icon: Database,
            title: 'Data Erasure Pipeline',
            description: 'Automate "Right to be Forgotten" requests. Plug directly into your database and file storage to cascade deletion requests instantly across your entire infrastructure.',
            highlight: '30-Day Auto-Purge'
        },
        {
            icon: Eye,
            title: 'Audit Trails',
            description: 'Every data access, modification, or deletion is logged in an immutable ledger. Generate compliance reports for auditors with a single click.',
            highlight: 'Tamper-Proof'
        }
    ]

    return (
        <main className="min-h-screen" style={{ backgroundColor: colors.bg }}>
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
                            <span className="font-semibold text-[14px]" style={{ color: colors.textPrimary }}>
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

            {/* Hero Section */}
            <div className="relative pt-24 pb-20 px-4">
                <div className="mx-auto max-w-[1200px]">
                    <div className="text-center mb-24">
                        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full text-[12px] font-medium" style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}>
                            <Link href="/">Home</Link>
                            <ChevronRight className="w-3 h-3" />
                            <span>Product</span>
                        </div>
                        <h1
                            className="text-4xl sm:text-6xl font-bold mb-6 tracking-tight max-w-4xl mx-auto leading-tight"
                            style={{ color: colors.textPrimary }}
                        >
                            The Complete Privacy <br /> Infrastructure for India
                        </h1>
                        <p className="text-xl max-w-2xl mx-auto" style={{ color: colors.textSecondary }}>
                            From consent collection to data erasure, Kavach provides the APIs and UI components you need to be DPDP 2026 compliant in minutes.
                        </p>
                    </div>

                    {/* Architecture Diagram */}
                    <div className="mb-24 -mt-10 animate-fade-in-up">
                        <div
                            className="relative rounded-2xl overflow-hidden shadow-2xl"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: isDark ? '#00000040' : '#ffffff40',
                                backdropFilter: 'blur(8px)'
                            }}
                        >
                            <img
                                src="/architecture-diagram.svg"
                                alt="Privacy Kavach Architecture"
                                className="w-full h-auto"
                                width={1200}
                                height={600}
                            />
                        </div>
                    </div>

                    {/* Feature Grid - Two Columns Layout */}
                    <div className="grid gap-20">
                        {features.map((feature, i) => (
                            <div key={i} className={`flex flex-col ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} items-center gap-12 sm:gap-20`}>
                                {/* Text Content */}
                                <div className="flex-1 space-y-6">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-bold uppercase tracking-wider"
                                        style={{ backgroundColor: `${colors.accent}15`, color: colors.accent }}>
                                        {feature.highlight}
                                    </div>
                                    <h2 className="text-3xl sm:text-4xl font-bold" style={{ color: colors.textPrimary }}>
                                        {feature.title}
                                    </h2>
                                    <p className="text-lg leading-relaxed" style={{ color: colors.textSecondary }}>
                                        {feature.description}
                                    </p>
                                    <ul className="space-y-3 pt-2">
                                        {['Enterprise-ready', '99.99% Uptime', 'Global Edge Network'].map((point, j) => (
                                            <li key={j} className="flex items-center gap-3 text-sm" style={{ color: colors.textMuted }}>
                                                <div className="rounded-full p-1 bg-emerald-500/10 text-emerald-500">
                                                    <Check className="w-3 h-3" />
                                                </div>
                                                {point}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {/* Visual/Card */}
                                <div className="flex-1 w-full">
                                    <div
                                        className="aspect-[4/3] rounded-2xl relative overflow-hidden group shadow-2xl"
                                        style={{
                                            backgroundColor: colors.surface,
                                            border: `1px solid ${colors.border}`,
                                            background: `linear-gradient(135deg, ${colors.surface} 0%, ${colors.surfaceAlt} 100%)`
                                        }}
                                    >
                                        <div className="absolute inset-0 flex items-center justify-center opacity-30">
                                            <feature.icon strokeWidth={1} className="w-48 h-48" style={{ color: colors.textMuted }} />
                                        </div>

                                        {/* Floating Badge */}
                                        <div className="absolute bottom-8 left-8 right-8 p-6 rounded-xl border backdrop-blur-md bg-white/5" style={{ borderColor: colors.border }}>
                                            <div className="flex items-center gap-4">
                                                <div className="p-3 rounded-lg" style={{ backgroundColor: colors.accent, color: colors.bg }}>
                                                    <feature.icon className="w-6 h-6" />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-sm" style={{ color: colors.textPrimary }}>Kavach {feature.title}</div>
                                                    <div className="text-xs" style={{ color: colors.textSecondary }}>Active & Protected</div>
                                                </div>
                                                <div className="ml-auto flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-500">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                    Online
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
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
