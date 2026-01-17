'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Code,
    Brain,
    Rocket,
    MapPin,
    Briefcase,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    ArrowRight,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function CareersPage() {
    const { colors, isDark } = useTheme()

    const jobs = [
        {
            title: 'Senior Systems Engineer (C++/Rust)',
            team: 'Core Engine',
            location: 'Remote (India)',
            type: 'Full-time',
            icon: Code,
            color: '#3b82f6'
        },
        {
            title: 'Privacy Research Scientist',
            team: 'R&D',
            location: 'Bangalore / Remote',
            type: 'Full-time',
            icon: Brain,
            color: '#ec4899'
        },
        {
            title: 'Product Designer',
            team: 'Design',
            location: 'Remote (India)',
            type: 'Contract',
            icon: Rocket,
            color: '#f59e0b'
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
                <div className="mx-auto max-w-[1000px]">
                    {/* Header */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 rounded-full text-[12px] font-medium" style={{ backgroundColor: colors.surfaceAlt, color: colors.textSecondary }}>
                            <Link href="/">Home</Link>
                            <ChevronRight className="w-3 h-3" />
                            <span>Careers</span>
                        </div>
                        <h1
                            className="text-4xl sm:text-5xl font-bold mb-6 tracking-tight"
                            style={{ color: colors.textPrimary }}
                        >
                            Join Our Mission
                        </h1>
                        <p className="text-xl max-w-2xl mx-auto" style={{ color: colors.textSecondary }}>
                            Help us build the privacy infrastructure for India's digital future.
                        </p>
                    </div>

                    {/* Culture / Values */}
                    <div className="grid gap-6 md:grid-cols-3 mb-20">
                        {[
                            {
                                title: 'Work Remotely',
                                desc: "We're a distributed team. Work from anywhere in India, or join us at our office in Hassan.",
                                color: '#10b981'
                            },
                            {
                                title: 'Open Source',
                                desc: 'We believe in transparency. A significant portion of our work is open source.',
                                color: '#3b82f6'
                            },
                            {
                                title: 'Privacy First',
                                desc: 'We practice what we preach. We protect our team\'s privacy just as we protect our users.',
                                color: '#f59e0b'
                            }
                        ].map((item, i) => (
                            <div
                                key={i}
                                className="rounded-xl p-6"
                                style={{
                                    border: `1px solid ${colors.border}`,
                                    backgroundColor: colors.surface
                                }}
                            >
                                <h3 className="font-bold text-lg mb-2" style={{ color: item.color }}>{item.title}</h3>
                                <p className="text-[14px]" style={{ color: colors.textSecondary }}>{item.desc}</p>
                            </div>
                        ))}
                    </div>

                    {/* Positions */}
                    <div className="mb-20">
                        <h2 className="text-2xl font-bold mb-8" style={{ color: colors.textPrimary }}>Open Positions</h2>
                        <div className="space-y-4">
                            {jobs.map((job, i) => (
                                <div
                                    key={i}
                                    className="group rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:bg-opacity-50"
                                    style={{
                                        border: `1px solid ${colors.border}`,
                                        backgroundColor: colors.surface,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <div className="flex items-start gap-4">
                                        <div
                                            className="rounded-lg w-10 h-10 flex items-center justify-center shrink-0"
                                            style={{ backgroundColor: `${job.color}20` }}
                                        >
                                            <job.icon className="h-5 w-5" style={{ color: job.color }} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-lg" style={{ color: colors.textPrimary }}>{job.title}</h3>
                                            <div className="flex flex-wrap gap-2 md:gap-4 mt-1 text-[13px]" style={{ color: colors.textSecondary }}>
                                                <span className="flex items-center gap-1">
                                                    <Briefcase className="w-3 h-3" /> {job.team}
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="w-3 h-3" /> {job.location}
                                                </span>
                                                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium" style={{ backgroundColor: colors.surfaceAlt }}>
                                                    {job.type}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm font-medium self-end sm:self-center" style={{ color: colors.accent }}>
                                        Apply <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* CTA */}
                    <div
                        className="rounded-xl p-10 text-center"
                        style={{
                            border: `1px solid ${colors.border}`,
                            background: `linear-gradient(to bottom, ${colors.surface}, ${colors.surfaceAlt})`
                        }}
                    >
                        <h2 className="text-xl font-bold mb-4" style={{ color: colors.textPrimary }}>Don't see a role for you?</h2>
                        <p className="mb-6 max-w-lg mx-auto" style={{ color: colors.textSecondary }}>
                            We're always looking for talented individuals. If you're passionate about privacy, we want to hear from you.
                        </p>
                        <a
                            href="mailto:careers@kavachprivacy.com"
                            className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
                            style={{ backgroundColor: colors.textPrimary, color: colors.bg }}
                        >
                            Email us your Resume
                        </a>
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
