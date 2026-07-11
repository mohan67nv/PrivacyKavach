'use client'

import React from 'react'
import Link from 'next/link'
import {
  Shield,
  Zap,
  Clock,
  CreditCard,
  CheckCircle,
  ChevronRight
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { Footer } from '@/components/layout/footer'

export default function SLAPage() {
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
                                <Shield className="h-4 w-4 text-slate-900" />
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
                                color: colors.accentContrast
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
                            <span>SLA</span>
                        </div>
                        <h1
                            className="text-3xl sm:text-4xl font-semibold mb-4"
                            style={{ color: colors.textPrimary }}
                        >
                            Service Level Agreement
                        </h1>
                        <p style={{ color: colors.textSecondary }}>
                            Enterprise Commitment for Dashboard & Cloud Vault Services
                        </p>
                    </div>

                    {/* Uptime */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#10b98120' }}>
                                <Zap className="h-5 w-5" style={{ color: '#10b981' }} />
                            </div>
                            1. Uptime Commitment
                        </h2>

                        <div
                            className="rounded-xl p-8 text-center"
                            style={{
                                border: '1px solid #10b98130',
                                backgroundColor: '#10b98105'
                            }}
                        >
                            <p className="text-6xl font-bold mb-2" style={{ color: '#10b981' }}>99.9%</p>
                            <p className="text-xl" style={{ color: colors.textSecondary }}>Monthly Uptime Guarantee</p>
                            <p className="text-[13px] mt-2" style={{ color: colors.textMuted }}>For Enterprise Dashboard and Cloud Vault services</p>
                        </div>
                    </section>

                    {/* Response Times */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#3b82f620' }}>
                                <Clock className="h-5 w-5" style={{ color: '#3b82f6' }} />
                            </div>
                            2. Response Times
                        </h2>

                        <div
                            className="rounded-xl overflow-hidden"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div
                                className="grid grid-cols-4 gap-4 p-4 text-[13px] font-medium"
                                style={{
                                    borderBottom: `1px solid ${colors.border}`,
                                    color: colors.textSecondary
                                }}
                            >
                                <div>Priority</div>
                                <div>Description</div>
                                <div>Response</div>
                                <div>Resolution</div>
                            </div>
                            <div
                                className="grid grid-cols-4 gap-4 p-4 items-center text-[13px]"
                                style={{
                                    borderBottom: `1px solid ${colors.border}`,
                                    color: colors.textPrimary
                                }}
                            >
                                <div>
                                    <span className="rounded-full px-2 py-1 text-[11px] font-bold" style={{ backgroundColor: '#ef444420', color: '#ef4444' }}>
                                        P1 - Critical
                                    </span>
                                </div>
                                <div style={{ color: colors.textSecondary }}>System Down</div>
                                <div className="font-bold" style={{ color: colors.accent }}>1 Hour</div>
                                <div className="font-bold" style={{ color: colors.accent }}>4 Hours</div>
                            </div>
                            <div
                                className="grid grid-cols-4 gap-4 p-4 items-center text-[13px]"
                                style={{ color: colors.textPrimary }}
                            >
                                <div>
                                    <span className="rounded-full px-2 py-1 text-[11px] font-bold" style={{ backgroundColor: '#f59e0b20', color: '#f59e0b' }}>
                                        P2 - Standard
                                    </span>
                                </div>
                                <div style={{ color: colors.textSecondary }}>Feature Issue</div>
                                <div className="font-bold" style={{ color: colors.accent }}>24 Hours</div>
                                <div className="font-bold" style={{ color: colors.accent }}>3 Days</div>
                            </div>
                        </div>
                    </section>

                    {/* Service Credits */}
                    <section className="mb-12">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#f59e0b20' }}>
                                <CreditCard className="h-5 w-5" style={{ color: '#f59e0b' }} />
                            </div>
                            3. Service Credits
                        </h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="mb-6 text-[14px]" style={{ color: colors.textSecondary }}>
                                If uptime falls below 99.9% in any calendar month, Enterprise clients are entitled to service credits:
                            </p>

                            <div className="grid gap-4 md:grid-cols-3">
                                {[
                                    { r: '99.0% - 99.9%', c: '10%' },
                                    { r: '95.0% - 99.0%', c: '25%' },
                                    { r: 'Below 95%', c: '50%' }
                                ].map((item, i) => (
                                    <div
                                        key={i}
                                        className="rounded-lg p-4 text-center"
                                        style={{ backgroundColor: colors.surfaceAlt }}
                                    >
                                        <p className="text-[12px] mb-1" style={{ color: colors.textMuted }}>{item.r}</p>
                                        <p className="text-2xl font-bold mb-1" style={{ color: '#f59e0b' }}>{item.c}</p>
                                        <p className="text-[11px]" style={{ color: colors.textSecondary }}>Credit</p>
                                    </div>
                                ))}
                            </div>

                            <p className="text-[12px] mt-4" style={{ color: colors.textMuted }}>
                                Credits are applied to the following month's subscription fee.
                            </p>
                        </div>
                    </section>

                    {/* Exclusions */}
                    <section className="mb-12">
                        <h2 className="text-xl font-medium mb-6" style={{ color: colors.textPrimary }}>4. Exclusions</h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="mb-4 text-[14px]" style={{ color: colors.textSecondary }}>SLA does not apply to:</p>
                            <ul className="space-y-2">
                                {[
                                    'Scheduled maintenance (announced 24 hours in advance)',
                                    'Force majeure events (natural disasters, government actions)',
                                    'Third-party service outages (WhatsApp, Payment Gateways)',
                                    'Customer-caused issues (misconfiguration, blocked ports)',
                                ].map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-[14px]" style={{ color: colors.textSecondary }}>
                                        <CheckCircle className="h-4 w-4 mt-0.5 shrink-0" style={{ color: colors.textMuted }} />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>
                </div>
            </div>

            {/* Footer - Updated Version */}
            <Footer />
        </main>
    )
}
