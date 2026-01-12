'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Target,
    GraduationCap,
    Cpu,
    Heart,
    Globe,
    ArrowRight,
    ChevronRight,
    Twitter,
    Github,
    Linkedin
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function AboutPage() {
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
                    {/* Hero */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full text-[12px] font-medium" style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}>
                            <Link href="/">Home</Link>
                            <ChevronRight className="w-3 h-3" />
                            <span>About</span>
                        </div>
                        <h1
                            className="text-4xl sm:text-5xl font-bold mb-6 tracking-tight"
                            style={{ color: colors.textPrimary }}
                        >
                            From Germany to Bharat
                        </h1>
                        <p className="text-xl" style={{ color: colors.accent }}>The Kavach Story</p>
                    </div>

                    {/* Origin Story */}
                    <section className="mb-16">
                        <div
                            className="rounded-2xl p-8"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="flex items-start gap-4 mb-6">
                                <div className="rounded-xl p-4" style={{ backgroundColor: '#3b82f620' }}>
                                    <GraduationCap className="h-8 w-8" style={{ color: '#3b82f6' }} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold" style={{ color: colors.textPrimary }}>The Beginning</h2>
                                    <p className="text-sm" style={{ color: colors.textMuted }}>University of Hildesheim, Germany</p>
                                </div>
                            </div>

                            <p className="text-[16px] leading-relaxed" style={{ color: colors.textSecondary }}>
                                Kavach was born out of a simple observation at the <strong style={{ color: '#3b82f6' }}>University of Hildesheim, Germany</strong>.
                                Our founder, <strong style={{ color: colors.textPrimary }}>Mohana Nyamanahalli Venkatesha</strong>, while pursuing his M.Sc. in Data Analytics,
                                realized that while Europe was protected by GDPR, Indian small and medium enterprises (MSMEs) were dangerously
                                exposed to data leaks via common apps like WhatsApp.
                            </p>
                        </div>
                    </section>

                    {/* Mission */}
                    <section className="mb-16">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#10b98120' }}>
                                <Target className="h-5 w-5" style={{ color: '#10b981' }} />
                            </div>
                            Our Mission
                        </h2>

                        <div
                            className="rounded-xl p-8"
                            style={{
                                border: '1px solid #10b98130',
                                backgroundColor: '#10b98105'
                            }}
                        >
                            <p className="text-xl leading-relaxed" style={{ color: colors.textSecondary }}>
                                To bring <strong style={{ color: '#10b981' }}>world-class, German-standard data privacy</strong> to the heart of India.
                                We started in <strong style={{ color: '#10b981' }}>Hassan, Karnataka</strong>, with a vision to protect
                                <strong style={{ color: '#10b981' }}> 7.5 crore Indian businesses</strong> from regulatory fines and digital identity theft.
                            </p>
                        </div>
                    </section>

                    {/* Technology */}
                    <section className="mb-16">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#3b82f620' }}>
                                <Cpu className="h-5 w-5" style={{ color: '#3b82f6' }} />
                            </div>
                            Our Technology
                        </h2>

                        <div
                            className="rounded-xl p-6"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <p className="text-[16px] mb-8" style={{ color: colors.textSecondary }}>
                                We don't just build apps; we build <strong style={{ color: '#3b82f6' }}>"Unkillable" C++ engines</strong> that run silently
                                in the background, ensuring that a staff member's convenience never becomes a business owner's legal nightmare.
                            </p>

                            <div className="grid gap-4 md:grid-cols-3">
                                {[
                                    { t: 'C++', s: 'Native Engine' },
                                    { t: 'LiteRT', s: 'On-Device AI' },
                                    { t: 'AES-256', s: 'Military Encryption' }
                                ].map((item, i) => (
                                    <div
                                        key={i}
                                        className="rounded-lg p-4 text-center"
                                        style={{ backgroundColor: colors.surfaceAlt }}
                                    >
                                        <p className="text-2xl font-bold mb-1" style={{ color: colors.accent }}>{item.t}</p>
                                        <p className="text-sm" style={{ color: colors.textMuted }}>{item.s}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Founder */}
                    <section className="mb-16">
                        <h2 className="text-xl font-medium mb-6" style={{ color: colors.textPrimary }}>The Founder</h2>

                        <div
                            className="rounded-xl p-8"
                            style={{
                                border: `1px solid ${colors.border}`,
                                backgroundColor: colors.surface
                            }}
                        >
                            <div className="flex flex-col md:flex-row items-center gap-6">
                                <div
                                    className="flex h-32 w-32 items-center justify-center rounded-full text-5xl font-bold shrink-0"
                                    style={{
                                        background: `linear-gradient(to bottom right, ${colors.accent}, #10b981)`,
                                        color: colors.bg
                                    }}
                                >
                                    MV
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold mb-2" style={{ color: colors.textPrimary }}>Mohana Nyamanahalli Venkatesha</h3>
                                    <p className="text-[14px] mb-4" style={{ color: colors.accent }}>Founder & Managing Director</p>
                                    <div className="flex flex-wrap gap-2">
                                        <span className="rounded-full px-3 py-1 text-sm" style={{ backgroundColor: '#3b82f620', color: '#3b82f6' }}>M.Sc. Data Analytics</span>
                                        <span className="rounded-full px-3 py-1 text-sm" style={{ backgroundColor: '#f59e0b20', color: '#f59e0b' }}>Hildesheim, Germany</span>
                                        <span className="rounded-full px-3 py-1 text-sm" style={{ backgroundColor: '#10b98120', color: '#10b981' }}>Hassan, Karnataka</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Values */}
                    <section className="mb-16">
                        <h2
                            className="text-xl font-medium mb-6 flex items-center gap-3"
                            style={{ color: colors.textPrimary }}
                        >
                            <div className="p-2 rounded-md bg-opacity-10" style={{ backgroundColor: '#ef444420' }}>
                                <Heart className="h-5 w-5" style={{ color: '#ef4444' }} />
                            </div>
                            Our Values
                        </h2>

                        <div className="grid gap-4 md:grid-cols-2">
                            {[
                                { title: 'Privacy First', desc: 'Your data never leaves your device unless encrypted' },
                                { title: 'Transparency', desc: 'Clear policies in English and Kannada' },
                                { title: 'Local Focus', desc: 'Built for Indian businesses, by Indians' },
                                { title: 'German Engineering', desc: 'World-class standards, Bharat pricing' },
                            ].map((value, idx) => (
                                <div
                                    key={idx}
                                    className="rounded-xl p-5"
                                    style={{
                                        border: `1px solid ${colors.border}`,
                                        backgroundColor: colors.surface
                                    }}
                                >
                                    <h3 className="font-bold mb-1" style={{ color: colors.textPrimary }}>{value.title}</h3>
                                    <p className="text-sm" style={{ color: colors.textMuted }}>{value.desc}</p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* CTA */}
                    <section className="mb-12">
                        <div
                            className="rounded-xl p-8 text-center"
                            style={{
                                background: `linear-gradient(to right, ${colors.accent}20, #10b98120)`,
                                border: `1px solid ${colors.accent}30`
                            }}
                        >
                            <h2 className="text-2xl font-bold mb-4" style={{ color: colors.textPrimary }}>Ready to Protect Your Business?</h2>
                            <p className="mb-6" style={{ color: colors.textSecondary }}>Join 7.5 lakh Indian MSMEs on the path to DPDP 2026 compliance.</p>
                            <Link
                                href="/pricing"
                                className="inline-flex items-center gap-2 rounded-lg px-6 py-2.5 font-semibold transition hover:opacity-90"
                                style={{ backgroundColor: colors.accent, color: colors.bg }}
                            >
                                Get Started <ArrowRight className="h-4 w-4" />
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
