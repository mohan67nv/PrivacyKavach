'use client'

import React from 'react'
import Link from 'next/link'
import {
    Shield,
    Calendar,
    User,
    ArrowRight,
    ChevronRight,
    Twitter,
    Github,
    Linkedin,
    Heart
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

export default function BlogPage() {
    const { colors, isDark } = useTheme()

    const posts = [
        {
            title: 'Introducing Kavach V2',
            excerpt: 'A complete rewrite of our privacy stack, featuring a new Consent Manager, Data Vault, and enterprise-grade SLA.',
            author: 'Mohana NV',
            date: 'Oct 24, 2026',
            category: 'Product',
            image: '/blog/v2-launch.jpg' // Placeholder
        },
        {
            title: 'Understanding DPDP Act 2026',
            excerpt: 'A comprehensive guide for Indian MSMEs on how to comply with the new Digital Personal Data Protection Act.',
            author: 'Legal Team',
            date: 'Oct 15, 2026',
            category: 'Compliance',
            image: '/blog/dpdp-guide.jpg'
        },
        {
            title: 'Why we use Rust for our Core Engine',
            excerpt: 'Memory safety, performance, and concurrency. How Rust helps us process millions of consent records securely.',
            author: 'Engineering',
            date: 'Sep 28, 2026',
            category: 'Engineering',
            image: '/blog/rust.jpg'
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
                                    style={{ color: item === 'Blog' ? colors.textPrimary : colors.textSecondary }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.color = colors.textPrimary
                                        e.currentTarget.style.backgroundColor = colors.surfaceAlt
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.color = item === 'Blog' ? colors.textPrimary : colors.textSecondary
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
                            <span>Blog</span>
                        </div>
                        <h1
                            className="text-4xl sm:text-5xl font-bold mb-6 tracking-tight"
                            style={{ color: colors.textPrimary }}
                        >
                            Latest from Kavach
                        </h1>
                        <p className="text-xl max-w-2xl mx-auto" style={{ color: colors.textSecondary }}>
                            Updates, tutorials, and insights on privacy engineering and compliance.
                        </p>
                    </div>

                    {/* Featured Post (First one) */}
                    <div
                        className="mb-16 rounded-2xl overflow-hidden group cursor-pointer"
                        style={{
                            border: `1px solid ${colors.border}`,
                            backgroundColor: colors.surface
                        }}
                    >
                        <div className="grid md:grid-cols-2">
                            <div className="h-64 md:h-auto bg-gray-200 relative overflow-hidden">
                                {/* Placeholder for image */}
                                <div
                                    className="absolute inset-0 flex items-center justify-center text-4xl font-bold opacity-10"
                                    style={{ backgroundColor: colors.surfaceAlt, color: colors.textMuted }}
                                >
                                    Kavach V2
                                </div>
                            </div>
                            <div className="p-8 md:p-12 flex flex-col justify-center">
                                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-4" style={{ color: colors.accent }}>
                                    {posts[0].category}
                                </div>
                                <h2 className="text-2xl md:text-3xl font-bold mb-4 group-hover:text-emerald-500 transition-colors" style={{ color: colors.textPrimary }}>
                                    {posts[0].title}
                                </h2>
                                <p className="mb-6 text-[15px] leading-relaxed" style={{ color: colors.textSecondary }}>
                                    {posts[0].excerpt}
                                </p>
                                <div className="flex items-center gap-4 text-[13px]" style={{ color: colors.textMuted }}>
                                    <div className="flex items-center gap-1">
                                        <User className="w-3 h-3" /> {posts[0].author}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" /> {posts[0].date}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Posts List */}
                    <div className="grid gap-8 md:grid-cols-2">
                        {posts.slice(1).map((post, i) => (
                            <div
                                key={i}
                                className="group rounded-xl overflow-hidden flex flex-col h-full"
                                style={{
                                    border: `1px solid ${colors.border}`,
                                    backgroundColor: colors.surface
                                }}
                            >
                                <div className="h-48 bg-gray-100 flex items-center justify-center relative overflow-hidden">
                                    <div
                                        className="absolute inset-0 flex items-center justify-center text-2xl font-bold opacity-10"
                                        style={{ backgroundColor: colors.surfaceAlt, color: colors.textMuted }}
                                    >
                                        Blog Post
                                    </div>
                                </div>
                                <div className="p-6 flex flex-col flex-1">
                                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: colors.accent }}>
                                        {post.category}
                                    </div>
                                    <h3 className="text-xl font-bold mb-3 group-hover:text-emerald-500 transition-colors" style={{ color: colors.textPrimary }}>
                                        {post.title}
                                    </h3>
                                    <p className="text-[14px] leading-relaxed mb-6 flex-1" style={{ color: colors.textSecondary }}>
                                        {post.excerpt}
                                    </p>
                                    <div className="flex items-center justify-between border-t pt-4" style={{ borderColor: colors.border }}>
                                        <div className="flex items-center gap-3 text-[12px]" style={{ color: colors.textMuted }}>
                                            <span>{post.date}</span>
                                            <span>•</span>
                                            <span>{post.author}</span>
                                        </div>
                                        <div className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-10px] group-hover:translate-x-0">
                                            <ArrowRight className="w-4 h-4" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Newsletter */}
                    <div
                        className="mt-20 rounded-xl p-8 md:p-12 text-center"
                        style={{
                            border: `1px solid ${colors.border}`,
                            background: `linear-gradient(to bottom, ${colors.surface}, ${colors.surfaceAlt})`
                        }}
                    >
                        <h2 className="text-2xl font-bold mb-4" style={{ color: colors.textPrimary }}>Stay updated</h2>
                        <p className="max-w-lg mx-auto mb-8 text-[15px]" style={{ color: colors.textSecondary }}>
                            Get the latest updates on data privacy regulations and security best practices delivered to your inbox.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="flex-1 px-4 py-2.5 rounded-lg text-sm border focus:outline-none focus:ring-1"
                                style={{
                                    backgroundColor: colors.bg,
                                    borderColor: colors.border,
                                    color: colors.textPrimary
                                }}
                            />
                            <button
                                className="px-6 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
                                style={{ backgroundColor: colors.textPrimary, color: colors.bg }}
                            >
                                Subscribe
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
