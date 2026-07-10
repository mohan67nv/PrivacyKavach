'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Terminal,
    Code2,
    Cpu,
    BookOpen,
    ChevronRight,
    ArrowRight,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function DevelopersPage() {
    const { colors, isDark } = useTheme()

    const sections = [
        {
            title: 'Consent Widget',
            description: 'Drop a compliant consent capture flow onto any website in two lines of HTML. No build step, no framework dependency.',
            icon: Code2,
            href: '/sdk/demo.html',
            language: 'html',
            code: `<script src="https://wdfcnjhvfhabxewsnwvs.supabase.co/storage/v1/object/public/sdk/v1/kavach-consent.js"></script>
<kavach-consent
  data-api-key="pk_live_..."
  data-purpose-code="MARKETING"
></kavach-consent>`
        },
        {
            title: 'Consent SDK API',
            description: 'Create consent requests and record grant/deny decisions directly from your own backend or a native app, no widget required.',
            icon: Terminal,
            href: '/openapi.yaml',
            language: 'bash',
            code: `curl -X POST https://wdfcnjhvfhabxewsnwvs.supabase.co/functions/v1/sdk-create-consent-request \\
  -H "Authorization: Bearer pk_live_..." \\
  -d '{
    "purposeCode": "MARKETING",
    "dataPrincipalPhone": "9876543210"
  }'`
        },
        {
            title: 'Webhooks',
            description: 'Get notified the moment a consent request changes status. HMAC-SHA256 signed so you can verify every payload.',
            icon: Cpu,
            href: '/openapi.yaml',
            language: 'javascript',
            code: `// Verify the X-Kavach-Signature header against your webhook secret
const expected = createHmac('sha256', webhookSecret)
  .update(rawBody)
  .digest('hex')

if (expected !== signature.replace('sha256=', '')) {
  throw new Error('Invalid webhook signature')
}
// event: "consent.active" | "consent.denied" | "consent.expired" | ...`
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

            {/* Hero Section */}
            <div className="relative pt-24 pb-20 px-4">
                <div className="mx-auto max-w-[1200px]">
                    <div className="text-center mb-24">
                        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full text-[12px] font-medium" style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}>
                            <Link href="/">Home</Link>
                            <ChevronRight className="w-3 h-3" />
                            <span>Developers</span>
                        </div>
                        <h1
                            className="text-4xl sm:text-6xl font-bold mb-6 tracking-tight"
                            style={{ color: colors.textPrimary }}
                        >
                            Built for Developers.<br />
                            Designed for Privacy.
                        </h1>
                        <p className="text-xl max-w-2xl mx-auto mb-8" style={{ color: colors.textSecondary }}>
                            Powerful APIs and SDKs to integrate DPDP compliance into your app in minutes, not months.
                        </p>
                        <div className="flex items-center justify-center gap-4">
                            <a
                                href="/sdk/demo.html"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-6 py-2.5 rounded-lg text-[14px] font-medium transition-opacity hover:opacity-90"
                                style={{ backgroundColor: colors.textPrimary, color: colors.bg }}
                            >
                                Try the Widget
                            </a>
                            <a
                                href="/openapi.yaml"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-6 py-2.5 rounded-lg text-[14px] font-medium transition-colors hover:underline"
                                style={{ color: colors.textPrimary }}
                            >
                                View API Reference &rarr;
                            </a>
                        </div>
                    </div>

                    {/* Developer Experience Section */}
                    <div className="space-y-24">
                        {sections.map((section, i) => (
                            <div key={i} className={`flex flex-col ${i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-12 sm:gap-20`}>
                                {/* Text Content */}
                                <div className="flex-1 space-y-6">
                                    <div className="p-3 rounded-xl inline-block" style={{ backgroundColor: colors.surfaceAlt }}>
                                        <section.icon className="w-6 h-6" style={{ color: colors.accent }} />
                                    </div>
                                    <h2 className="text-3xl font-bold" style={{ color: colors.textPrimary }}>
                                        {section.title}
                                    </h2>
                                    <p className="text-lg leading-relaxed" style={{ color: colors.textSecondary }}>
                                        {section.description}
                                    </p>
                                    <a
                                        href={section.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 text-sm font-medium cursor-pointer hover:underline w-fit"
                                        style={{ color: colors.accent }}
                                    >
                                        Learn more about {section.title} <ArrowRight className="w-4 h-4" />
                                    </a>
                                </div>

                                {/* Code Snippet */}
                                <div className="flex-1 w-full max-w-2xl">
                                    <div
                                        className="rounded-xl overflow-hidden shadow-2xl"
                                        style={{
                                            backgroundColor: '#1a1b26', // Always dark for code
                                            border: `1px solid ${colors.border}`
                                        }}
                                    >
                                        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5">
                                            <div className="flex gap-2">
                                                <div className="w-3 h-3 rounded-full bg-red-500/50" />
                                                <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                                                <div className="w-3 h-3 rounded-full bg-green-500/50" />
                                            </div>
                                            <div className="text-[12px] font-mono text-white/50">{section.language}</div>
                                        </div>
                                        <div className="p-6 overflow-x-auto">
                                            <pre className="font-mono text-sm leading-relaxed text-blue-100">
                                                <code>{section.code}</code>
                                            </pre>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Call to Action */}
                    <div
                        className="mt-32 rounded-2xl p-12 text-center relative overflow-hidden"
                        style={{
                            border: `1px solid ${colors.border}`,
                            background: `linear-gradient(to bottom right, ${colors.surface}, ${colors.surfaceAlt})`
                        }}
                    >
                        <h2 className="relative z-10 text-3xl font-bold mb-6" style={{ color: colors.textPrimary }}>
                            Ready to start building?
                        </h2>
                        <p className="relative z-10 max-w-xl mx-auto mb-8 text-lg" style={{ color: colors.textSecondary }}>
                            Register your business, then generate a publishable API key from Settings &rarr; Developer. No credit card required.
                        </p>
                        <div className="relative z-10">
                            <Link
                                href="/register"
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-bold transition-transform hover:scale-105"
                                style={{ backgroundColor: colors.accent, color: colors.bg }}
                            >
                                Get API Keys <ChevronRight className="w-4 h-4" />
                            </Link>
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
