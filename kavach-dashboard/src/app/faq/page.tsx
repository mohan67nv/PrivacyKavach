'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    Shield,
    Plus,
    Minus,
    ChevronRight,
    Search,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function FAQPage() {
    const { colors, isDark } = useTheme()
    const [openIndex, setOpenIndex] = useState<number | null>(0)
    const [searchQuery, setSearchQuery] = useState('')

    const faqs = [
        {
            category: 'General',
            questions: [
                {
                    q: 'What is Kavach?',
                    a: 'Kavach is India\'s first privacy compliance platform designed specifically for the Digital Personal Data Protection (DPDP) Act, 2026. We help businesses automate consent management, data encryption, and grievance redressal.'
                },
                {
                    q: 'How does Kavach help with DPDP Act 2026 compliance?',
                    a: 'We provide an end-to-end stack: A Consent Manager for collecting verifiable consent, a Data Vault for encrypted storage within India, and a Rights Center for handling customer data requests (access, erasure, correction) automatically.'
                },
                {
                    q: 'Is Kavach only for Indian companies?',
                    a: 'While our primary focus is compliance with Indian law (DPDP Act), our security standards (AES-256, Zero Trust) meet global benchmarks like GDPR and CCPA, making it suitable for any privacy-conscious business operating in or out of India.'
                }
            ]
        },
        {
            category: 'Security & Privacy',
            questions: [
                {
                    q: 'Where is my data stored?',
                    a: 'All data is stored exclusively on servers located within India (Mumbai and Bangalore regions) to comply with data residency requirements. We partner with E2E Networks and Hetzner India.'
                },
                {
                    q: 'Can Kavach employees see my customer data?',
                    a: 'No. We use a Zero-Knowledge architecture for sensitive data. Your customer records are encrypted with keys that only you control. Our staff has no technical ability to decrypt this information.'
                }
            ]
        },
        {
            category: 'Billing & Support',
            questions: [
                {
                    q: 'Do you offer a free plan?',
                    a: 'Yes, we offer a generous Developer Plan that is free forever for startups and small businesses. It includes basic consent management and up to 1GB of secure storage.'
                },
                {
                    q: 'What payment methods do you accept?',
                    a: 'We accept all major Indian payment methods including UPI, Credit/Debit Cards (Visa/Mastercard/RuPay), and Net Banking via our secure payment partner Razorpay.'
                }
            ]
        }
    ]

    const filteredFaqs = faqs.map(cat => ({
        ...cat,
        questions: cat.questions.filter(q =>
            q.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
            q.a.toLowerCase().includes(searchQuery.toLowerCase())
        )
    })).filter(cat => cat.questions.length > 0)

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
                    <div className="mb-12 text-center">
                        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full text-[12px] font-medium" style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}>
                            <Link href="/">Home</Link>
                            <ChevronRight className="w-3 h-3" />
                            <span>FAQ</span>
                        </div>
                        <h1
                            className="text-3xl sm:text-4xl font-semibold mb-4"
                            style={{ color: colors.textPrimary }}
                        >
                            Frequently Asked Questions
                        </h1>
                        <p style={{ color: colors.textSecondary }} className="mb-8">
                            Everything you need to know about Kavach and DPDP compliance.
                        </p>

                        {/* Search */}
                        <div className="relative max-w-md mx-auto">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: colors.textMuted }} />
                            <input
                                type="text"
                                placeholder="Search questions..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm border focus:outline-none focus:ring-1"
                                style={{
                                    backgroundColor: colors.surface,
                                    borderColor: colors.border,
                                    color: colors.textPrimary,
                                    // focus ring specific handling would ideally be done via classes or more elaborated style
                                }}
                            />
                        </div>
                    </div>

                    {/* FAQ List */}
                    <div className="space-y-12">
                        {filteredFaqs.map((category, catIdx) => (
                            <section key={catIdx}>
                                <h2 className="text-xl font-medium mb-6" style={{ color: colors.textPrimary }}>
                                    {category.category}
                                </h2>
                                <div className="space-y-4">
                                    {category.questions.map((item, idx) => {
                                        const globalIndex = catIdx * 100 + idx // simple unique ID logic
                                        const isOpen = openIndex === globalIndex

                                        return (
                                            <div
                                                key={idx}
                                                className="rounded-xl overflow-hidden transition-all duration-200"
                                                style={{
                                                    border: isOpen ? `1px solid ${colors.border}` : '1px solid transparent',
                                                    backgroundColor: isOpen ? colors.surface : 'transparent'
                                                }}
                                            >
                                                <button
                                                    onClick={() => setOpenIndex(isOpen ? null : globalIndex)}
                                                    className="w-full flex items-center justify-between p-4 text-left hover:bg-opacity-50"
                                                    style={{ backgroundColor: isOpen ? 'transparent' : colors.surfaceAlt }}
                                                >
                                                    <span
                                                        className="font-medium text-[15px]"
                                                        style={{ color: isOpen ? colors.textPrimary : colors.textSecondary }}
                                                    >
                                                        {item.q}
                                                    </span>
                                                    {isOpen ? (
                                                        <Minus className="h-4 w-4 text-gray-400" />
                                                    ) : (
                                                        <Plus className="h-4 w-4 text-gray-400" />
                                                    )}
                                                </button>

                                                {isOpen && (
                                                    <div className="px-4 pb-4 pt-1">
                                                        <p className="text-[14px] leading-relaxed" style={{ color: colors.textSecondary }}>
                                                            {item.a}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    })}
                                </div>
                            </section>
                        ))}

                        {filteredFaqs.length === 0 && (
                            <div className="text-center py-12">
                                <p style={{ color: colors.textMuted }}>No questions found matching "{searchQuery}"</p>
                            </div>
                        )}
                    </div>

                    {/* Contact CTA */}
                    <div
                        className="mt-16 rounded-xl p-8 text-center"
                        style={{
                            border: `1px solid ${colors.border}`,
                            backgroundColor: colors.surface
                        }}
                    >
                        <h3 className="text-xl font-medium mb-2" style={{ color: colors.textPrimary }}>Still have questions?</h3>
                        <p className="mb-6 text-[14px]" style={{ color: colors.textSecondary }}>
                            Can't find the answer you're looking for? Please chat to our friendly team.
                        </p>
                        <Link
                            href="/contact-us"
                            className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
                            style={{ backgroundColor: colors.accent, color: colors.bg }}
                        >
                            Get in touch
                        </Link>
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
