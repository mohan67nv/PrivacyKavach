'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Building2,
    User,
    MapPin,
    Mail,
    Phone,
    Globe,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function ImpressumPage() {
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
                        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full text-[12px] font-medium" style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}>
                            <Link href="/">Home</Link>
                            <ChevronRight className="w-3 h-3" />
                            <span>Impressum</span>
                        </div>
                        <h1
                            className="text-3xl sm:text-4xl font-semibold mb-4"
                            style={{ color: colors.textPrimary }}
                        >
                            Impressum (Legal Notice)
                        </h1>
                        <p style={{ color: colors.textSecondary }}>
                            Corporate Information & Legal Disclosure
                        </p>
                    </div>

                    {/* Company Details */}
                    <section className="mb-12">
                        <div
                            className="rounded-xl p-8"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="flex items-start gap-4 mb-6">
                                <div className="rounded-xl p-3" style={{ backgroundColor: `${colors.accent}20` }}>
                                    <Building2 className="h-8 w-8" style={{ color: colors.accent }} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>Kavach Privacy Technologies Pvt. Ltd.</h2>
                                    <p className="text-[14px]" style={{ color: colors.textSecondary }}>Private Limited Company incorporated in India</p>
                                </div>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                <div>
                                    <p className="text-[13px] mb-1" style={{ color: colors.textMuted }}>Corporate Identity Number (CIN)</p>
                                    <p className="font-medium" style={{ color: colors.textPrimary }}>[Your CIN Number]</p>
                                </div>
                                <div>
                                    <p className="text-[13px] mb-1" style={{ color: colors.textMuted }}>GST Number</p>
                                    <p className="font-medium" style={{ color: colors.textPrimary }}>[Your GST Number]</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Registered Office */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#10b98120' }}>
                                <MapPin className="h-5 w-5" style={{ color: '#10b981' }} />
                            </div>
                            Registered Office (India)
                        </h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="text-[16px] font-medium mb-2" style={{ color: colors.textPrimary }}>India Headquarters</p>
                            <p className="text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                                Kavach Privacy Technologies Pvt. Ltd.<br />
                                [Your Street Address]<br />
                                Hassan, Karnataka - 573201, India
                            </p>
                        </div>
                    </section>

                    {/* Representation */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#3b82f620' }}>
                                <User className="h-5 w-5" style={{ color: '#3b82f6' }} />
                            </div>
                            Represented By
                        </h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="flex items-center gap-4 mb-4">
                                <div
                                    className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold shrink-0"
                                    style={{
                                        background: `linear-gradient(to bottom right, ${colors.accent}, #10b981)`,
                                        color: colors.bg
                                    }}
                                >
                                    MV
                                </div>
                                <div>
                                    <p className="text-xl font-bold" style={{ color: colors.textPrimary }}>Mohana Nyamanahalli Venkatesha</p>
                                    <p className="text-[14px]" style={{ color: colors.textMuted }}>Managing Director & Founder</p>
                                    <p className="text-[13px] mt-1" style={{ color: colors.accent }}>M.Sc. Data Analytics, University of Hildesheim, Germany</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Contact */}
                    <section className="mb-12">
                        <h2 className="text-xl font-medium mb-6" style={{ color: colors.textPrimary }}>Contact Information</h2>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div
                                className="rounded-xl p-5 flex items-center gap-4"
                                style={{
                                    border: `1px solid ${colors.border}`,
                                    backgroundColor: colors.surface
                                }}
                            >
                                <Mail className="h-5 w-5" style={{ color: colors.accent }} />
                                <div>
                                    <p className="text-[12px]" style={{ color: colors.textMuted }}>Email</p>
                                    <a href="mailto:hello@kavachprivacy.com" className="text-[14px] hover:underline" style={{ color: colors.textPrimary }}>
                                        hello@kavachprivacy.com
                                    </a>
                                </div>
                            </div>
                            <div
                                className="rounded-xl p-5 flex items-center gap-4"
                                style={{
                                    border: `1px solid ${colors.border}`,
                                    backgroundColor: colors.surface
                                }}
                            >
                                <Phone className="h-5 w-5" style={{ color: colors.accent }} />
                                <div>
                                    <p className="text-[12px]" style={{ color: colors.textMuted }}>Phone</p>
                                    <p className="text-[14px]" style={{ color: colors.textPrimary }}>+91 [Your Number]</p>
                                </div>
                            </div>
                            <div
                                className="rounded-xl p-5 flex items-center gap-4 md:col-span-2"
                                style={{
                                    border: `1px solid ${colors.border}`,
                                    backgroundColor: colors.surface
                                }}
                            >
                                <Globe className="h-5 w-5" style={{ color: colors.accent }} />
                                <div>
                                    <p className="text-[12px]" style={{ color: colors.textMuted }}>Website</p>
                                    <a href="https://www.kavachprivacy.com" className="text-[14px] hover:underline" style={{ color: colors.textPrimary }}>
                                        www.kavachprivacy.com
                                    </a>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* German Liaison */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            🇩🇪 German Liaison Office
                        </h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: '1px solid #f59e0b30',
                                backgroundColor: '#f59e0b05'
                            }}
                        >
                            <p className="text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                                Annenstr 29<br />
                                31134 Hildesheim, Germany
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
