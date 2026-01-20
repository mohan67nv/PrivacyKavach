'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Mail,
    Phone,
    MapPin,
    MessageSquare,
    Headphones,
    Globe,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function ContactPage() {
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
                            <span>Contact</span>
                        </div>
                        <h1
                            className="text-4xl sm:text-5xl font-bold mb-6 tracking-tight"
                            style={{ color: colors.textPrimary }}
                        >
                            Get in Touch
                        </h1>
                        <p className="text-lg" style={{ color: colors.textSecondary }}>
                            We'd love to hear from you
                        </p>
                    </div>

                    {/* Contact Cards */}
                    <div className="grid gap-6 md:grid-cols-2 mb-12">
                        {/* Sales */}
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="rounded-lg p-3" style={{ backgroundColor: '#3b82f620' }}>
                                    <MessageSquare className="h-6 w-6" style={{ color: '#3b82f6' }} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-[16px]" style={{ color: colors.textPrimary }}>Sales & Partnerships</h3>
                                    <p className="text-[13px]" style={{ color: colors.textMuted }}>Enterprise deals, CA partnerships</p>
                                </div>
                            </div>
                            <a href="mailto:sales@kavachprivacy.com" className="hover:underline text-[15px]" style={{ color: '#3b82f6' }}>
                                sales@kavachprivacy.com
                            </a>
                        </div>

                        {/* Support */}
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="rounded-lg p-3" style={{ backgroundColor: '#10b98120' }}>
                                    <Headphones className="h-6 w-6" style={{ color: '#10b981' }} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-[16px]" style={{ color: colors.textPrimary }}>Technical Support</h3>
                                    <p className="text-[13px]" style={{ color: colors.textMuted }}>App issues, dashboard help</p>
                                </div>
                            </div>
                            <a href="mailto:support@kavachprivacy.com" className="hover:underline text-[15px]" style={{ color: '#10b981' }}>
                                support@kavachprivacy.com
                            </a>
                        </div>

                        {/* Press */}
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="rounded-lg p-3" style={{ backgroundColor: '#f59e0b20' }}>
                                    <Globe className="h-6 w-6" style={{ color: '#f59e0b' }} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-[16px]" style={{ color: colors.textPrimary }}>Media & Press</h3>
                                    <p className="text-[13px]" style={{ color: colors.textMuted }}>Interview requests, press kits</p>
                                </div>
                            </div>
                            <a href="mailto:press@kavachprivacy.com" className="hover:underline text-[15px]" style={{ color: '#f59e0b' }}>
                                press@kavachprivacy.com
                            </a>
                        </div>

                        {/* General */}
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className="rounded-lg p-3" style={{ backgroundColor: `${colors.accent}20` }}>
                                    <Mail className="h-6 w-6" style={{ color: colors.accent }} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-[16px]" style={{ color: colors.textPrimary }}>General Inquiries</h3>
                                    <p className="text-[13px]" style={{ color: colors.textMuted }}>Everything else</p>
                                </div>
                            </div>
                            <a href="mailto:hello@kavachprivacy.com" className="hover:underline text-[15px]" style={{ color: colors.accent }}>
                                hello@kavachprivacy.com
                            </a>
                        </div>
                    </div>

                    {/* Offices */}
                    <section className="mb-12">
                        <h2 className="text-xl font-medium mb-6" style={{ color: colors.textPrimary }}>Our Offices</h2>

                        <div className="grid gap-6 md:grid-cols-2">
                            {/* India HQ */}
                            <div
                                className="rounded-xl p-6"
                                style={{
                                    border: `1px solid ${colors.border}`,
                                    backgroundColor: colors.surface
                                }}
                            >
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="rounded-lg p-2" style={{ backgroundColor: '#10b98120' }}>
                                        <MapPin className="h-5 w-5" style={{ color: '#10b981' }} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-[15px] flex items-center gap-2" style={{ color: colors.textPrimary }}>
                                            🇮🇳 India Headquarters
                                        </h3>
                                        <p className="text-[13px]" style={{ color: colors.textMuted }}>Registered Office</p>
                                    </div>
                                </div>
                                <p className="text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                                    Kavach Privacy Technologies Pvt. Ltd.<br />
                                    [Your Street Address]<br />
                                    Hassan, Karnataka - 573201<br />
                                    India
                                </p>
                            </div>

                            {/* Germany */}
                            <div
                                className="rounded-xl p-6"
                                style={{
                                    border: '1px solid #f59e0b30',
                                    backgroundColor: '#f59e0b05'
                                }}
                            >
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="rounded-lg p-2" style={{ backgroundColor: '#f59e0b20' }}>
                                        <MapPin className="h-5 w-5" style={{ color: '#f59e0b' }} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-[15px] flex items-center gap-2" style={{ color: colors.textPrimary }}>
                                            🇩🇪 German Liaison Office
                                        </h3>
                                        <p className="text-[13px]" style={{ color: colors.textMuted }}>European Contact</p>
                                    </div>
                                </div>
                                <p className="text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                                    Annenstr 29<br />
                                    31134 Hildesheim<br />
                                    Germany
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Phone */}
                    <section className="mb-12">
                        <div
                            className="rounded-xl p-6 flex items-center gap-4"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="rounded-lg p-3" style={{ backgroundColor: `${colors.accent}20` }}>
                                <Phone className="h-6 w-6" style={{ color: colors.accent }} />
                            </div>
                            <div>
                                <p className="text-[13px]" style={{ color: colors.textMuted }}>Phone</p>
                                <p className="text-xl font-bold" style={{ color: colors.textPrimary }}>+91 [Your Number]</p>
                            </div>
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
