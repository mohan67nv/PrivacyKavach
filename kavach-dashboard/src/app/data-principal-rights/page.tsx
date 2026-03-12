'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    Shield,
    Eye,
    Edit,
    Trash2,
    X,
    UserPlus,
    CheckCircle,
    Loader2,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function RightsPage() {
    const { colors, isDark } = useTheme()
    const [loading, setLoading] = useState<string | null>(null)
    const [submitted, setSubmitted] = useState<string | null>(null)

    const handleRequest = async (type: string) => {
        setLoading(type)
        await new Promise(r => setTimeout(r, 2000))
        setLoading(null)
        setSubmitted(type)
    }

    const rights = [
        {
            id: 'access',
            title: 'Request Access',
            description: 'View all personal data Kavach holds about you and a list of entities it has been shared with.',
            icon: Eye,
            color: 'primary',
        },
        {
            id: 'correct',
            title: 'Correct / Update',
            description: 'Fix any inaccuracies in your personal identity or contact records.',
            icon: Edit,
            color: 'blue',
        },
        {
            id: 'erasure',
            title: 'Data Erasure',
            description: 'Request the permanent deletion of your data (subject to legal retention requirements).',
            icon: Trash2,
            color: 'red',
        },
        {
            id: 'withdraw',
            title: 'Withdraw Consent',
            description: 'Stop the processing of your data by withdrawing previous approvals.',
            icon: X,
            color: 'amber',
        },
        {
            id: 'nominate',
            title: 'Nominate',
            description: 'Appoint a person to manage your data rights in the event of death or incapacity.',
            icon: UserPlus,
            color: 'purple',
        },
    ]

    const getColorStyle = (color: string) => {
        const styles: Record<string, { bg: string; text: string; border: string }> = {
            primary: { bg: `${colors.accent}20`, text: colors.accent, border: colors.accent },
            blue: { bg: '#3b82f620', text: '#3b82f6', border: '#3b82f6' },
            red: { bg: '#ef444420', text: '#ef4444', border: '#ef4444' },
            amber: { bg: '#f59e0b20', text: '#f59e0b', border: '#f59e0b' },
            purple: { bg: '#8b5cf620', text: '#8b5cf6', border: '#8b5cf6' },
        }
        return styles[color] || styles.primary
    }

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
                            <span>Rights Center</span>
                        </div>
                        <h1
                            className="text-3xl sm:text-4xl font-semibold mb-4"
                            style={{ color: colors.textPrimary }}
                        >
                            Your Privacy Rights Center
                        </h1>
                        <p style={{ color: colors.textSecondary }}>
                            Under the DPDP Act 2026, you hold specific rights over your data. Exercise them here.
                        </p>
                    </div>

                    {/* Rights Grid */}
                    <div className="grid gap-6 md:grid-cols-2">
                        {rights.map((right) => {
                            const style = getColorStyle(right.color)
                            const isLoading = loading === right.id
                            const isSubmitted = submitted === right.id

                            return (
                                <div
                                    key={right.id}
                                    className="rounded-xl p-6 transition-all"
                                    style={{
                                        border: isSubmitted ? `2px solid ${style.border}` : `1px solid ${colors.border}`,
                                        backgroundColor: colors.surface
                                    }}
                                >
                                    <div className="flex items-start gap-4 mb-4">
                                        <div
                                            className="rounded-lg p-3"
                                            style={{ backgroundColor: style.bg }}
                                        >
                                            <right.icon className="h-6 w-6" style={{ color: style.text }} />
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-medium text-[16px] mb-1" style={{ color: colors.textPrimary }}>{right.title}</h3>
                                            <p className="text-[13px]" style={{ color: colors.textMuted }}>{right.description}</p>
                                        </div>
                                    </div>

                                    {isSubmitted ? (
                                        <div className="flex items-center gap-2" style={{ color: '#10b981' }}>
                                            <CheckCircle className="h-5 w-5" />
                                            <span className="font-medium text-[14px]">Request Submitted</span>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => handleRequest(right.id)}
                                            disabled={!!isLoading}
                                            className="w-full rounded-lg py-2.5 font-medium transition-opacity hover:opacity-90 disabled:opacity-50 text-[14px] flex items-center justify-center"
                                            style={{
                                                backgroundColor: style.bg,
                                                color: style.text
                                            }}
                                        >
                                            {isLoading ? (
                                                <span className="flex items-center gap-2">
                                                    <Loader2 className="h-4 w-4 animate-spin" /> Processing...
                                                </span>
                                            ) : (
                                                right.title
                                            )}
                                        </button>
                                    )}
                                </div>
                            )
                        })}
                    </div>

                    {/* Note */}
                    <div
                        className="mt-8 rounded-xl p-6"
                        style={{
                            border: `1px solid ${colors.border}`,
                            backgroundColor: colors.surface
                        }}
                    >
                        <h3 className="font-medium mb-2 text-[14px]" style={{ color: colors.textPrimary }}>Important Note</h3>
                        <p className="text-[13px]" style={{ color: colors.textMuted }}>
                            All requests are processed within 7-30 days as per DPDP Act 2026 guidelines.
                            You will receive confirmation via your registered email/WhatsApp.
                            Some requests may be subject to verification and legal retention requirements.
                        </p>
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
