'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    FileText,
    CreditCard,
    Trash2,
    Scale,
    CheckCircle,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function TermsPage() {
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
                            Terms of Service
                        </h1>
                        <p style={{ color: colors.textSecondary }}>
                            Effective Date: January 15, 2026 | Version 2.0
                        </p>
                    </div>

                    {/* Kannada Summary */}
                    <section className="mb-12">
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: '1px solid #f59e0b30',
                                backgroundColor: '#f59e0b05'
                            }}
                        >
                            <h2
                                className="text-[16px] font-bold mb-4 flex items-center gap-2"
                                style={{ color: colors.textPrimary }}
                            >
                                🇮🇳 ಸೇವಾ ನಿಯಮಗಳ ಸಾರಾಂಶ (Kannada Summary)
                            </h2>
                            <div className="space-y-4 text-[14px]" style={{ color: colors.textSecondary }}>
                                {[
                                    { t: '1. ಅಪ್ಲಿಕೇಶನ್ ಬಳಕೆ:', d: 'ಕವಚ ಅಪ್ಲಿಕೇಶನ್ ಅನ್ನು ನಿಮ್ಮ ವ್ಯವಹಾರದ ಡೇಟಾ ಸುರಕ್ಷತೆಗಾಗಿ ಮಾತ್ರ ಬಳಸಬೇಕು.' },
                                    { t: '2. ಡೇಟಾ ಸುರಕ್ಷತೆ:', d: 'ನಿಮ್ಮ ಸಿಬ್ಬಂದಿಯ ಫೋನ್‌ಗಳಿಂದ ಗ್ರಾಹಕರ ದಾಖಲೆಗಳನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಕ್ಲೌಡ್‌ಗೆ ವರ್ಗಾಯಿಸುವುದು ನಮ್ಮ ಜವಾಬ್ದಾರಿ.' },
                                    { t: '3. ಚಂದಾದಾರಿಕೆ:', d: 'ಆಯ್ದುಕೊಂಡ ಪ್ಲಾನ್ ಪ್ರಕಾರ ತಿಂಗಳು ಅಥವಾ ವರ್ಷಕ್ಕೊಮ್ಮೆ ಶುಲ್ಕ ಪಾವತಿಸಬೇಕು.' },
                                    { t: '4. ಕಾನೂನು ವ್ಯಾಪ್ತಿ:', d: 'ಯಾವುದೇ ವಿವಾದಗಳನ್ನು ಕರ್ನಾಟಕದ ನ್ಯಾಯಾಲಯಗಳಲ್ಲಿ ಬಗೆಹರಿಸಲಾಗುವುದು.' }
                                ].map((item, i) => (
                                    <p key={i}>
                                        <strong style={{ color: colors.textPrimary }}>{item.t}</strong> {item.d}
                                    </p>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Section 1: App Usage */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: `${colors.accent}20` }}>
                                <FileText className="h-5 w-5" style={{ color: colors.accent }} />
                            </div>
                            1. Application Usage
                        </h2>
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <ul className="space-y-3">
                                {[
                                    'The Kavach application is licensed, not sold, to you for business data protection purposes only.',
                                    'You agree to provide accurate business information during registration.',
                                    'You are responsible for maintaining the confidentiality of your account credentials.',
                                    'Unauthorized use or distribution of the application is strictly prohibited.',
                                ].map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-[14px]" style={{ color: colors.textSecondary }}>
                                        <CheckCircle className="h-4 w-4 mt-0.5 shrink-0" style={{ color: colors.accent }} />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    {/* Section 2: Data Security */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#10b98120' }}>
                                <Shield className="h-5 w-5" style={{ color: '#10b981' }} />
                            </div>
                            2. Data Security & Responsibility
                        </h2>
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="rounded-lg p-4" style={{ backgroundColor: colors.surfaceAlt }}>
                                    <p className="font-bold mb-2" style={{ color: '#10b981' }}>Our Responsibility</p>
                                    <ul className="space-y-2 text-[13px]" style={{ color: colors.textSecondary }}>
                                        <li>• Secure cloud transfer of documents</li>
                                        <li>• Encrypted storage (AES-256)</li>
                                        <li>• Gallery wipe execution</li>
                                        <li>• DPDP Act compliance</li>
                                    </ul>
                                </div>
                                <div className="rounded-lg p-4" style={{ backgroundColor: colors.surfaceAlt }}>
                                    <p className="font-bold mb-2" style={{ color: '#f59e0b' }}>Your Responsibility</p>
                                    <ul className="space-y-2 text-[13px]" style={{ color: colors.textSecondary }}>
                                        <li>• Keeping credentials confidential</li>
                                        <li>• Managing staff device access</li>
                                        <li>• Obtaining customer consent</li>
                                        <li>• Reporting security incidents</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 3: Subscription */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#3b82f620' }}>
                                <CreditCard className="h-5 w-5" style={{ color: '#3b82f6' }} />
                            </div>
                            3. Subscription & Payments
                        </h2>
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <ul className="space-y-3">
                                {[
                                    'Subscription fees are billed monthly or annually based on your selected plan.',
                                    'Prices are displayed in INR and are subject to applicable taxes (GST 18%).',
                                    'Failure to pay may result in service suspension after a 7-day grace period.',
                                    'Enterprise clients may be invoiced separately as per their contract terms.',
                                ].map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-[14px]" style={{ color: colors.textSecondary }}>
                                        <CheckCircle className="h-4 w-4 mt-0.5 shrink-0" style={{ color: '#3b82f6' }} />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    {/* Section 4: Data Erasure */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#ef444420' }}>
                                <Trash2 className="h-5 w-5" style={{ color: '#ef4444' }} />
                            </div>
                            4. Data Erasure
                        </h2>
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="mb-4 text-[14px]" style={{ color: colors.textSecondary }}>
                                Upon subscription cancellation, your data will be permanently erased from our servers
                                within <strong style={{ color: '#ef4444' }}>180 days</strong>, unless retention is required by:
                            </p>
                            <ul className="space-y-2 text-[14px]" style={{ color: colors.textMuted }}>
                                <li>• Indian Income Tax Act</li>
                                <li>• Healthcare record retention laws</li>
                                <li>• RBI/SEBI compliance requirements</li>
                            </ul>
                        </div>
                    </section>

                    {/* Section 5: Jurisdiction */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#8b5cf620' }}>
                                <Scale className="h-5 w-5" style={{ color: '#8b5cf6' }} />
                            </div>
                            5. Legal Jurisdiction
                        </h2>
                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                                These Terms shall be governed by and construed in accordance with the laws of India.
                                Any disputes arising shall be subject to the exclusive jurisdiction of the courts in
                                <strong style={{ color: '#8b5cf6' }}> Hassan or Bengaluru, Karnataka</strong>.
                            </p>
                        </div>
                    </section>

                    {/* Related Links */}
                    <section className="mb-12">
                        <h2 className="text-xl font-medium mb-4" style={{ color: colors.textPrimary }}>Related Documents</h2>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href="/privacy-policy"
                                className="px-4 py-2 rounded-lg text-[13px] transition-colors"
                                style={{ backgroundColor: colors.surfaceAlt, color: colors.accent }}
                            >
                                Privacy Policy
                            </Link>
                            <Link
                                href="/grievance-redressal"
                                className="px-4 py-2 rounded-lg text-[13px] transition-colors"
                                style={{ backgroundColor: colors.surfaceAlt, color: colors.accent }}
                            >
                                Grievance Redressal
                            </Link>
                            <Link
                                href="/sla"
                                className="px-4 py-2 rounded-lg text-[13px] transition-colors"
                                style={{ backgroundColor: colors.surfaceAlt, color: colors.accent }}
                            >
                                Service Level Agreement
                            </Link>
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
