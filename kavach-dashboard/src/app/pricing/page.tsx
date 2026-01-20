'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    Shield,
    Check,
    X,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function PricingPage() {
    const { colors, isDark } = useTheme()
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')

    const plans = [
        {
            name: 'Starter',
            description: 'For testing and small side projects.',
            price: { monthly: '₹0', yearly: '₹0' },
            features: [
                '1,000 Consent Records / mo',
                '1 GB Secure Vault Storage',
                'Basic Privacy Policy Generator',
                'Email Support',
                '1 Team Member',
                'Community Access'
            ],
            cta: 'Start for Free',
            highlight: false,
        },
        {
            name: 'Pro',
            description: 'For growing businesses and startups.',
            price: { monthly: '₹2,499', yearly: '₹24,990' },
            features: [
                '50,000 Consent Records / mo',
                '100 GB Secure Vault Storage',
                'Advanced Consent Manager',
                'Automated DSAR Handling',
                '5 Team Members',
                'Priority Email Support',
                'WhatsApp Integration',
                'Audit Logs (30 Days)'
            ],
            cta: 'Start 14-Day Trial',
            highlight: true,
        },
        {
            name: 'Enterprise',
            description: 'For large organizations with strict compliance needs.',
            price: { monthly: 'Custom', yearly: 'Custom' },
            features: [
                'Unlimited Consent Records',
                'Unlimited Secure Vault Storage',
                'Dedicated Success Manager',
                '99.9% Uptime SLA',
                'SSO & Advanced Security',
                'Audit Logs (Unlimited)',
                'Custom Contracts & Invoicing',
                'On-premise Deployment Option'
            ],
            cta: 'Contact Sales',
            highlight: false,
        }
    ]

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
                                    style={{ color: item === 'Pricing' ? colors.textPrimary : colors.textSecondary }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.color = colors.textPrimary
                                        e.currentTarget.style.backgroundColor = colors.surfaceAlt
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.color = item === 'Pricing' ? colors.textPrimary : colors.textSecondary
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
                            <span>Pricing</span>
                        </div>
                        <h1
                            className="text-4xl sm:text-5xl font-bold mb-6 tracking-tight"
                            style={{ color: colors.textPrimary }}
                        >
                            Simple, Transparent Pricing
                        </h1>
                        <p className="text-lg mb-8" style={{ color: colors.textSecondary }}>
                            Start for free, scale as you grow. No hidden fees.
                        </p>

                        {/* Billing Toggle */}
                        <div
                            className="inline-flex items-center p-1 rounded-lg border"
                            style={{ borderColor: colors.border, backgroundColor: colors.surface }}
                        >
                            <button
                                onClick={() => setBillingCycle('monthly')}
                                className="px-4 py-1.5 rounded-md text-[13px] font-medium transition-all"
                                style={{
                                    backgroundColor: billingCycle === 'monthly' ? colors.surfaceAlt : 'transparent',
                                    color: billingCycle === 'monthly' ? colors.textPrimary : colors.textSecondary
                                }}
                            >
                                Monthly
                            </button>
                            <button
                                onClick={() => setBillingCycle('yearly')}
                                className="px-4 py-1.5 rounded-md text-[13px] font-medium transition-all"
                                style={{
                                    backgroundColor: billingCycle === 'yearly' ? colors.surfaceAlt : 'transparent',
                                    color: billingCycle === 'yearly' ? colors.textPrimary : colors.textSecondary
                                }}
                            >
                                Yearly <span className="text-[10px] ml-1 text-emerald-500 font-bold">-20%</span>
                            </button>
                        </div>
                    </div>

                    {/* Pricing Cards */}
                    <div className="grid gap-8 md:grid-cols-3">
                        {plans.map((plan, i) => (
                            <div
                                key={i}
                                className="relative rounded-xl p-8 flex flex-col"
                                style={{
                                    border: `1px solid ${plan.highlight ? colors.accent : colors.border}`,
                                    backgroundColor: colors.surface,
                                    boxShadow: plan.highlight ? `0 0 40px -10px ${colors.accent}30` : 'none'
                                }}
                            >
                                {plan.highlight && (
                                    <div
                                        className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
                                        style={{ backgroundColor: colors.accent, color: colors.bg }}
                                    >
                                        Most Popular
                                    </div>
                                )}

                                <h3 className="text-xl font-bold mb-2" style={{ color: colors.textPrimary }}>{plan.name}</h3>
                                <p className="text-[13px] min-h-[40px] mb-6" style={{ color: colors.textSecondary }}>{plan.description}</p>

                                <div className="mb-8">
                                    <span className="text-4xl font-bold" style={{ color: colors.textPrimary }}>{plan.price[billingCycle]}</span>
                                    {plan.price[billingCycle] !== 'Custom' && (
                                        <span className="text-[13px]" style={{ color: colors.textMuted }}> / month</span>
                                    )}
                                </div>

                                <button
                                    className="w-full py-2.5 rounded-lg text-[14px] font-medium transition-opacity hover:opacity-90 mb-8"
                                    style={{
                                        backgroundColor: plan.highlight ? colors.accent : colors.surfaceAlt,
                                        color: plan.highlight ? colors.bg : colors.textPrimary
                                    }}
                                >
                                    {plan.cta}
                                </button>

                                <div className="space-y-3 flex-1">
                                    {plan.features.map((feature, j) => (
                                        <div key={j} className="flex items-start gap-3">
                                            <Check className="h-4 w-4 mt-0.5 shrink-0" style={{ color: colors.accent }} />
                                            <span className="text-[13px]" style={{ color: colors.textSecondary }}>{feature}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Enterprise CTA */}
                    <div
                        className="mt-16 rounded-xl p-8 md:p-12 text-center"
                        style={{
                            border: `1px solid ${colors.border}`,
                            background: `linear-gradient(to bottom right, ${colors.surface}, ${colors.surfaceAlt})`
                        }}
                    >
                        <h2 className="text-2xl font-bold mb-4" style={{ color: colors.textPrimary }}>Need a custom solution?</h2>
                        <p className="max-w-2xl mx-auto mb-8 text-[15px]" style={{ color: colors.textSecondary }}>
                            We offer tailored privacy engineering solutions for large enterprises, government bodies, and highly regulated industries.
                            Let's discuss your specific compliance requirements.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <button
                                className="px-6 py-2.5 rounded-lg text-[14px] font-medium transition-opacity hover:opacity-90"
                                style={{ backgroundColor: colors.textPrimary, color: colors.bg }}
                            >
                                Contact Sales
                            </button>
                            <button
                                className="px-6 py-2.5 rounded-lg text-[14px] font-medium transition-colors hover:underline"
                                style={{ color: colors.textPrimary }}
                            >
                                Compare all features &rarr;
                            </button>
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
