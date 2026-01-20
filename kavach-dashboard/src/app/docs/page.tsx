'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Search,
    Book,
    Code,
    Terminal,
    Settings,
    Database,
    Lock,
    Users,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function DocsPage() {
    const { colors, isDark } = useTheme()

    const categories = [
        {
            title: 'Getting Started',
            icon: Book,
            items: ['Introduction', 'Installation', 'Quickstart Guide', 'Architecture Overview']
        },
        {
            title: 'Core Concepts',
            icon: Database,
            items: ['Consent Management', 'Data Vault', 'Erasure Requests', 'Audit Logs']
        },
        {
            title: 'API Reference',
            icon: Terminal,
            items: ['Authentication', 'Consent API', 'Vault API', 'Activity Logs API']
        },
        {
            title: 'Client SDKs',
            icon: Code,
            items: ['React / Next.js', 'Flutter', 'Android (Kotlin)', 'iOS (Swift)']
        },
        {
            title: 'Security',
            icon: Lock,
            items: ['Encryption Standards', 'Key Management', 'Compliance (DPDP 2026)', 'SOC2 Reports']
        },
        {
            title: 'Platform',
            icon: Settings,
            items: ['Team Management', 'Billing & Usage', 'SSO Configuration', 'Webhooks']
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

                        {/* Docs specific nav item */}
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold border"
                            style={{ borderColor: colors.border, color: colors.textSecondary }}>
                            DOCS
                        </span>

                        <div className="hidden md:flex items-center gap-1">
                            {['Product', 'Developers', 'Pricing', 'Docs', 'Blog'].map((item) => (
                                <Link
                                    key={item}
                                    href={`/${item.toLowerCase()}`}
                                    className="px-3 py-1.5 rounded-md text-[13px] transition-colors"
                                    style={{ color: item === 'Docs' ? colors.textPrimary : colors.textSecondary }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.color = colors.textPrimary
                                        e.currentTarget.style.backgroundColor = colors.surfaceAlt
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.color = item === 'Docs' ? colors.textPrimary : colors.textSecondary
                                        e.currentTarget.style.backgroundColor = 'transparent'
                                    }}
                                >
                                    {item}
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {/* Search Bar */}
                        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md border text-[13px]"
                            style={{ borderColor: colors.border, backgroundColor: colors.surfaceAlt, color: colors.textMuted }}>
                            <Search className="w-3.5 h-3.5" />
                            <span>Search documentation...</span>
                            <span className="ml-4 px-1 rounded border text-[10px]" style={{ borderColor: colors.border }}>⌘K</span>
                        </div>

                        <Link
                            href="/login"
                            className="px-3 py-1.5 text-[13px] rounded-md transition-colors"
                            style={{ color: colors.textSecondary }}
                        >
                            Sign in
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="relative pt-20 pb-16 px-4">
                <div className="mx-auto max-w-[1000px] text-center">
                    <h1 className="text-4xl font-bold mb-4" style={{ color: colors.textPrimary }}>Documentation</h1>
                    <p className="text-lg mb-8" style={{ color: colors.textSecondary }}>
                        Learn how to integrate Kavach's privacy infrastructure into your application.
                    </p>
                </div>
            </div>

            {/* Categories Grid */}
            <div className="px-4 pb-20">
                <div className="mx-auto max-w-[1000px]">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {categories.map((cat, i) => (
                            <div
                                key={i}
                                className="p-6 rounded-xl transition-all hover:-translate-y-1"
                                style={{
                                    backgroundColor: colors.surface,
                                    border: `1px solid ${colors.border}`,
                                    boxShadow: isDark ? '0 4px 20px -10px rgba(0,0,0,0.5)' : '0 10px 30px -10px rgba(0,0,0,0.05)'
                                }}
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="p-2 rounded-lg" style={{ backgroundColor: `${colors.accent}15`, color: colors.accent }}>
                                        <cat.icon className="w-5 h-5" />
                                    </div>
                                    <h3 className="font-bold" style={{ color: colors.textPrimary }}>{cat.title}</h3>
                                </div>
                                <ul className="space-y-2">
                                    {cat.items.map((item, j) => (
                                        <li key={j}>
                                            <Link
                                                href="#"
                                                className="block text-[13px] transition-colors hover:translate-x-1"
                                                style={{ color: colors.textSecondary }}
                                                onMouseEnter={(e) => e.currentTarget.style.color = colors.accent}
                                                onMouseLeave={(e) => e.currentTarget.style.color = colors.textSecondary}
                                            >
                                                {item}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    {/* Quick Links / Help */}
                    <div className="mt-16 grid gap-6 md:grid-cols-2">
                        <div className="p-6 rounded-xl border flex items-center gap-4 cursor-pointer hover:border-blue-500 transition-colors"
                            style={{ borderColor: colors.border, backgroundColor: colors.surface }}>
                            <div className="p-3 rounded-full bg-blue-500/10 text-blue-500">
                                <Users className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold mb-1" style={{ color: colors.textPrimary }}>Community Forum</h3>
                                <p className="text-sm" style={{ color: colors.textSecondary }}>Join the discussion and get help from other developers.</p>
                            </div>
                        </div>

                        <div className="p-6 rounded-xl border flex items-center gap-4 cursor-pointer hover:border-emerald-500 transition-colors"
                            style={{ borderColor: colors.border, backgroundColor: colors.surface }}>
                            <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-500">
                                <Search className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold mb-1" style={{ color: colors.textPrimary }}>Need enterprise support?</h3>
                                <p className="text-sm" style={{ color: colors.textSecondary }}>Contact our solution engineers for a custom integration plan.</p>
                            </div>
                        </div>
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
