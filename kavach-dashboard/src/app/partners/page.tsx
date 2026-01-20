'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Users,
    Briefcase,
    Code,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    ArrowRight,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function PartnersPage() {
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
                <div className="mx-auto max-w-[1000px]">
                    {/* Header */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full text-[12px] font-medium" style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}>
                            <Link href="/">Home</Link>
                            <ChevronRight className="w-3 h-3" />
                            <span>Partners</span>
                        </div>
                        <h1
                            className="text-4xl sm:text-5xl font-bold mb-6 tracking-tight"
                            style={{ color: colors.textPrimary }}
                        >
                            Partner with Kavach
                        </h1>
                        <p className="text-xl max-w-2xl mx-auto" style={{ color: colors.textSecondary }}>
                            Join our ecosystem of Chartered Accountants, Law Firms, and Tech Consultants helping India attain DPDP compliance.
                        </p>
                    </div>

                    {/* Partner Types */}
                    <div className="grid gap-8 md:grid-cols-3 mb-20">
                        <div
                            className="rounded-xl p-8"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="rounded-lg w-12 h-12 flex items-center justify-center mb-6" style={{ backgroundColor: '#3b82f620' }}>
                                <Briefcase className="h-6 w-6" style={{ color: '#3b82f6' }} />
                            </div>
                            <h3 className="text-xl font-bold mb-3" style={{ color: colors.textPrimary }}>Consulting Partners</h3>
                            <p className="text-[14px] mb-6" style={{ color: colors.textSecondary }}>
                                For CAs, Law Firms, and Compliance Consultants who want to offer Kavach as a solution to their clients.
                            </p>
                            <ul className="space-y-2 mb-6">
                                {['Recurring Revenue Share', 'Dedicated Support', 'Co-Marketing'].map((item, i) => (
                                    <li key={i} className="flex items-center gap-2 text-[13px]" style={{ color: colors.textSecondary }}>
                                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#3b82f6' }} />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div
                            className="rounded-xl p-8"
                            style={{
                                border: `1px solid ${colors.accent}`,
                                backgroundColor: colors.surface,
                                boxShadow: `0 0 30px -10px ${colors.accent}20`
                            }}
                        >
                            <div className="rounded-lg w-12 h-12 flex items-center justify-center mb-6" style={{ backgroundColor: `${colors.accent}20` }}>
                                <Code className="h-6 w-6" style={{ color: colors.accent }} />
                            </div>
                            <h3 className="text-xl font-bold mb-3" style={{ color: colors.textPrimary }}>Technology Partners</h3>
                            <p className="text-[14px] mb-6" style={{ color: colors.textSecondary }}>
                                For System Integrators and specialized agencies building on top of Kavach APIs.
                            </p>
                            <ul className="space-y-2 mb-6">
                                {['Early Access to APIs', 'Technical Training', 'Listing in Marketplace'].map((item, i) => (
                                    <li key={i} className="flex items-center gap-2 text-[13px]" style={{ color: colors.textSecondary }}>
                                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div
                            className="rounded-xl p-8"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="rounded-lg w-12 h-12 flex items-center justify-center mb-6" style={{ backgroundColor: '#f59e0b20' }}>
                                <Users className="h-6 w-6" style={{ color: '#f59e0b' }} />
                            </div>
                            <h3 className="text-xl font-bold mb-3" style={{ color: colors.textPrimary }}>Affiliate Partners</h3>
                            <p className="text-[14px] mb-6" style={{ color: colors.textSecondary }}>
                                For content creators, educators, and influencers in the privacy and tech space.
                            </p>
                            <ul className="space-y-2 mb-6">
                                {['High Commissions', 'Marketing Assets', 'Performance Bonues'].map((item, i) => (
                                    <li key={i} className="flex items-center gap-2 text-[13px]" style={{ color: colors.textSecondary }}>
                                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#f59e0b' }} />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* CTA */}
                    <div
                        className="rounded-xl p-10 text-center relative overflow-hidden"
                        style={{
                            background: `linear-gradient(to bottom right, ${colors.surface}, ${colors.surfaceAlt})`,
                            border: `1px solid ${colors.border}`
                        }}
                    >
                        <div className="relative z-10">
                            <h2 className="text-2xl font-bold mb-4" style={{ color: colors.textPrimary }}>Ready to grow with us?</h2>
                            <p className="mb-8 max-w-xl mx-auto" style={{ color: colors.textSecondary }}>
                                Join the Kavach Partner Network and help Indian businesses become DPDP 2026 compliant while growing your revenue.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link
                                    href="/contact-us"
                                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
                                    style={{ backgroundColor: colors.accent, color: colors.bg }}
                                >
                                    Apply Now <ArrowRight className="h-4 w-4" />
                                </Link>
                                <Link
                                    href="/docs"
                                    className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg text-sm font-medium transition-colors border hover:bg-opacity-50"
                                    style={{ borderColor: colors.border, color: colors.textPrimary }}
                                >
                                    View Program Guide
                                </Link>
                            </div>
                        </div>
                    </div>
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
