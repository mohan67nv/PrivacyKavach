'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Mail,
    Phone,
    MapPin,
    Clock,
    AlertTriangle,
    ArrowRight,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function GrievancePage() {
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
                            Grievance Redressal Mechanism
                        </h1>
                        <p style={{ color: colors.textSecondary }}>
                            Last Updated: January 15, 2026
                        </p>
                    </div>

                    {/* DPDP Notice */}
                    <div
                        className="rounded-xl p-6 mb-8"
                        style={{
                            border: '1px solid #f59e0b30',
                            backgroundColor: '#f59e0b05'
                        }}
                    >
                        <p className="text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                            In accordance with <strong style={{ color: '#f59e0b' }}>Section 13 of the Digital Personal Data Protection (DPDP) Act, 2023</strong>,
                            Kavach Privacy Technologies Pvt. Ltd. has established a dedicated channel for the redressal of any grievances
                            you may have regarding the processing of your personal data.
                        </p>
                    </div>

                    {/* Tier 1: Internal */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <span
                                className="flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-bold"
                                style={{ backgroundColor: colors.accent, color: colors.bg }}
                            >1</span>
                            Tier 1: Internal Nodal Officer
                        </h2>

                        <p className="mb-6 text-[14px]" style={{ color: colors.textSecondary }}>
                            If you believe your data rights have been infringed, please contact our designated <strong style={{ color: colors.textPrimary }}>Grievance Officer</strong> first.
                        </p>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="flex items-start gap-4 mb-6 pb-6" style={{ borderBottom: `1px solid ${colors.border}` }}>
                                <div className="rounded-lg p-2" style={{ backgroundColor: `${colors.accent}20` }}>
                                    <Mail className="h-5 w-5" style={{ color: colors.accent }} />
                                </div>
                                <div>
                                    <p className="font-semibold" style={{ color: colors.textPrimary }}>Mohana N. Venkatesha</p>
                                    <p className="text-[13px]" style={{ color: colors.textMuted }}>Nodal Grievance Officer</p>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="flex items-center gap-3">
                                    <Mail className="h-4 w-4" style={{ color: colors.textMuted }} />
                                    <a href="mailto:grievance@kavachprivacy.com" className="text-[14px] hover:underline" style={{ color: colors.accent }}>
                                        grievance@kavachprivacy.com
                                    </a>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Phone className="h-4 w-4" style={{ color: colors.textMuted }} />
                                    <span className="text-[14px]" style={{ color: colors.textSecondary }}>+91 [Contact Number]</span>
                                </div>
                                <div className="flex items-start gap-3 md:col-span-2">
                                    <MapPin className="h-4 w-4 mt-0.5" style={{ color: colors.textMuted }} />
                                    <span className="text-[14px]" style={{ color: colors.textSecondary }}>
                                        Kavach Privacy Technologies Pvt. Ltd.<br />
                                        Hassan, Karnataka - 573201, India
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Kannada Section */}
                    <section className="mb-12">
                        <h2 className="text-xl font-medium mb-6" style={{ color: colors.textPrimary }}>ದೂರು ನಿವಾರಣಾ ಮಾಹಿತಿ (Kannada Version)</h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="mb-4 text-[14px]" style={{ color: colors.textSecondary }}>
                                ಡಿಜಿಟಲ್ ವೈಯಕ್ತಿಕ ಡೇಟಾ ಸಂರಕ್ಷಣಾ ಕಾಯಿದೆ (DPDP), 2023 ರ ಅಡಿಯಲ್ಲಿ, ನಿಮ್ಮ ಡೇಟಾ ಹಕ್ಕುಗಳಿಗೆ ಸಂಬಂಧಿಸಿದ
                                ಯಾವುದೇ ದೂರುಗಳನ್ನು ಪರಿಹರಿಸಲು ನಾವು ಬದ್ಧರಾಗಿದ್ದೇವೆ.
                            </p>
                            <ul className="space-y-2 text-[14px]" style={{ color: colors.textSecondary }}>
                                <li><strong style={{ color: colors.textPrimary }}>ಹೆಸರು:</strong> ಮೋಹನ ಎನ್. ವೆಂಕಟೇಶ</li>
                                <li><strong style={{ color: colors.textPrimary }}>ಇಮೇಲ್:</strong> grievance@kavachprivacy.com</li>
                            </ul>
                        </div>
                    </section>

                    {/* Timelines */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <Clock className="h-6 w-6" style={{ color: colors.accent }} />
                            Grievance Timelines
                        </h2>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div
                                className="rounded-xl p-6"
                                style={{
                                    border: `1px solid ${colors.border}`,
                                    backgroundColor: colors.surface
                                }}
                            >
                                <p className="text-3xl font-bold mb-2" style={{ color: colors.accent }}>24 Hours</p>
                                <p className="text-[13px]" style={{ color: colors.textMuted }}>Acknowledgment with Tracking Number</p>
                            </div>
                            <div
                                className="rounded-xl p-6"
                                style={{
                                    border: `1px solid ${colors.border}`,
                                    backgroundColor: colors.surface
                                }}
                            >
                                <p className="text-3xl font-bold mb-2" style={{ color: '#10b981' }}>7-30 Days</p>
                                <p className="text-[13px]" style={{ color: colors.textMuted }}>Resolution depending on complexity</p>
                            </div>
                        </div>
                    </section>

                    {/* Tier 2: Escalation */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <span
                                className="flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-bold"
                                style={{ backgroundColor: '#f59e0b', color: '#000' }}
                            >2</span>
                            Tier 2: Escalation to Data Protection Board
                        </h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: '1px solid #f59e0b30',
                                backgroundColor: '#f59e0b05'
                            }}
                        >
                            <div className="flex items-start gap-4">
                                <AlertTriangle className="h-6 w-6 shrink-0 mt-1" style={{ color: '#f59e0b' }} />
                                <div>
                                    <p className="mb-4 text-[14px]" style={{ color: colors.textSecondary }}>
                                        If you are not satisfied with our internal resolution, or if you do not receive a response within 30 days,
                                        you may approach the <strong style={{ color: '#f59e0b' }}>Data Protection Board of India (DPB)</strong>.
                                    </p>
                                    <a
                                        href="https://www.dpb.gov.in"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium transition hover:opacity-90"
                                        style={{ backgroundColor: '#f59e0b', color: '#000' }}
                                    >
                                        Visit DPB Portal <ArrowRight className="h-4 w-4" />
                                    </a>
                                </div>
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
