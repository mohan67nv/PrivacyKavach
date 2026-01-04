'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Shield, Lock, Key, Fingerprint,
    Eye, Database, CheckCircle, ArrowUpRight,
    Users, Building2, Award, Globe, Sparkles,
    ChevronRight, Play, Star, Zap
} from 'lucide-react'

// DESIGN CONCEPT: "The Vault"
// Inspired by: 1Password, Okta, CrowdStrike, Cloudflare
// Theme: Premium dark with warm gold/amber accents - trust & security
// Layout: Bento grid, asymmetric, bold typography, floating elements

export default function SampleDesign2Page() {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({ x: e.clientX, y: e.clientY })
        }
        window.addEventListener('mousemove', handleMouseMove)
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [])

    return (
        <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-amber-500/30">
            {/* Noise texture overlay */}
            <div
                className="fixed inset-0 pointer-events-none opacity-[0.015] z-50"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
                }}
            />

            {/* Spotlight follow cursor */}
            <div
                className="fixed pointer-events-none z-10 w-[600px] h-[600px] rounded-full opacity-10 blur-[100px] transition-all duration-300"
                style={{
                    background: 'radial-gradient(circle, rgba(251, 191, 36, 0.4) 0%, transparent 70%)',
                    left: mousePosition.x - 300,
                    top: mousePosition.y - 300,
                }}
            />

            {/* Navigation - Minimal & Clean */}
            <nav className="fixed top-0 left-0 right-0 z-40 px-6 py-5">
                <div className="mx-auto max-w-7xl flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                            <Shield className="h-4 w-4 text-black" strokeWidth={2.5} />
                        </div>
                        <span className="text-base font-semibold tracking-tight">Kavach</span>
                    </Link>

                    {/* Center Nav */}
                    <div className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-full bg-white/[0.03] border border-white/[0.05]">
                        {['Product', 'Solutions', 'Pricing', 'Resources'].map((item) => (
                            <button
                                key={item}
                                className="px-4 py-1.5 text-[13px] font-medium text-gray-400 hover:text-white rounded-full hover:bg-white/[0.05] transition"
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    {/* Right */}
                    <div className="flex items-center gap-4">
                        <button className="text-[13px] font-medium text-gray-400 hover:text-white transition">
                            Sign In
                        </button>
                        <button className="px-4 py-2 rounded-full bg-white text-black text-[13px] font-semibold hover:bg-gray-100 transition">
                            Start Free
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section - Bold & Asymmetric */}
            <section className="relative min-h-screen flex items-center pt-20 px-6">
                <div className="mx-auto max-w-7xl w-full">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        {/* Left - Content */}
                        <div className="space-y-8">
                            {/* Trust badge */}
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                                <div className="flex -space-x-1">
                                    {[...Array(3)].map((_, i) => (
                                        <div key={i} className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 border-2 border-[#0a0a0a]" />
                                    ))}
                                </div>
                                <span className="text-[11px] font-medium text-amber-400">Trusted by 7.5 Lakh+ businesses</span>
                            </div>

                            {/* Headline */}
                            <h1 className="text-[3.5rem] lg:text-[4.5rem] font-bold leading-[0.95] tracking-tight">
                                <span className="text-white">The privacy vault</span>
                                <br />
                                <span className="text-gray-500">India trusts.</span>
                            </h1>

                            {/* Subheadline */}
                            <p className="text-lg text-gray-500 max-w-md leading-relaxed">
                                Stop customer data leaks before they happen.
                                Military-grade protection for every MSME.
                            </p>

                            {/* CTAs */}
                            <div className="flex flex-wrap items-center gap-4 pt-4">
                                <button className="group flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-black font-semibold hover:opacity-90 transition">
                                    Start protecting today
                                    <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                                </button>
                                <button className="flex items-center gap-2 px-6 py-3.5 text-gray-400 font-medium hover:text-white transition">
                                    <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center">
                                        <Play className="h-4 w-4 text-white ml-0.5" />
                                    </div>
                                    Watch demo
                                </button>
                            </div>
                        </div>

                        {/* Right - Bento Preview */}
                        <div className="relative">
                            {/* Main card */}
                            <div className="relative rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-8 backdrop-blur-sm">
                                {/* Glowing shield */}
                                <div className="relative mx-auto w-32 h-32 mb-8">
                                    <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-amber-500/30 to-orange-500/30 blur-2xl" />
                                    <div className="relative w-full h-full rounded-3xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center">
                                        <Shield className="h-12 w-12 text-amber-400" strokeWidth={1.5} />
                                    </div>
                                </div>

                                {/* Security features grid */}
                                <div className="grid grid-cols-3 gap-3">
                                    {[
                                        { icon: Lock, label: 'AES-256' },
                                        { icon: Fingerprint, label: 'Biometric' },
                                        { icon: Globe, label: 'India Only' },
                                    ].map((item, i) => (
                                        <div key={i} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.05]">
                                            <item.icon className="h-5 w-5 text-amber-400" />
                                            <span className="text-[11px] font-medium text-gray-500">{item.label}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Status indicator */}
                                <div className="mt-6 flex items-center justify-center gap-2 text-[12px] text-emerald-400">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                    All systems secure
                                </div>
                            </div>

                            {/* Floating elements */}
                            <div className="absolute -top-4 -right-4 p-4 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-2xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                                        <CheckCircle className="h-5 w-5 text-emerald-400" />
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-medium text-gray-500">DPDP 2026</div>
                                        <div className="text-sm font-semibold text-emerald-400">Compliant</div>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute -bottom-4 -left-4 p-4 rounded-2xl bg-[#0a0a0a] border border-white/10 shadow-2xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                                        <Key className="h-5 w-5 text-amber-400" />
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-medium text-gray-500">Zero-Knowledge</div>
                                        <div className="text-sm font-semibold text-white">Encryption</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Logos Section */}
            <section className="py-16 px-6 border-t border-white/[0.03]">
                <div className="mx-auto max-w-5xl">
                    <p className="text-center text-[11px] font-medium text-gray-600 uppercase tracking-widest mb-8">
                        Protected industries across India
                    </p>
                    <div className="flex flex-wrap justify-center items-center gap-x-12 gap-y-6 text-gray-600">
                        {['🏥 Hospitals', '🏦 NBFCs', '🎓 Schools', '🏠 Real Estate', '💎 Jewelry'].map((item) => (
                            <span key={item} className="text-sm font-medium hover:text-white transition cursor-default">
                                {item}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            {/* Bento Features Grid */}
            <section className="py-24 px-6">
                <div className="mx-auto max-w-6xl">
                    {/* Section header */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/[0.05] text-[11px] font-medium text-gray-500 uppercase tracking-wider mb-4">
                            <Sparkles className="h-3 w-3" />
                            How it works
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-bold tracking-tight">
                            Protection that's <span className="text-amber-400">invisible</span>
                        </h2>
                    </div>

                    {/* Bento Grid */}
                    <div className="grid grid-cols-6 gap-4">
                        {/* Large feature - spans 4 cols */}
                        <div className="col-span-6 lg:col-span-4 p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20">
                            <div className="flex items-start justify-between mb-6">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                                    <Eye className="h-6 w-6 text-black" />
                                </div>
                                <ArrowUpRight className="h-5 w-5 text-amber-400" />
                            </div>
                            <h3 className="text-2xl font-bold mb-3">On-Device AI Detection</h3>
                            <p className="text-gray-500 leading-relaxed max-w-lg">
                                Our AI runs entirely on your staff's phones. Sensitive documents are detected
                                in milliseconds without any data ever leaving the device.
                            </p>
                        </div>

                        {/* Small feature - spans 2 cols */}
                        <div className="col-span-6 sm:col-span-3 lg:col-span-2 p-6 rounded-3xl bg-white/[0.02] border border-white/[0.05] flex flex-col">
                            <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-auto">
                                <Database className="h-5 w-5 text-purple-400" />
                            </div>
                            <div className="mt-8">
                                <h3 className="text-lg font-bold mb-2">Sovereign Cloud</h3>
                                <p className="text-sm text-gray-500">Your data stays in India. Always.</p>
                            </div>
                        </div>

                        {/* Medium features - spans 3 cols each */}
                        <div className="col-span-6 sm:col-span-3 p-6 rounded-3xl bg-white/[0.02] border border-white/[0.05]">
                            <div className="flex items-start justify-between mb-6">
                                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                                    <Shield className="h-5 w-5 text-emerald-400" />
                                </div>
                            </div>
                            <h3 className="text-lg font-bold mb-2">Auto Gallery Wipe</h3>
                            <p className="text-sm text-gray-500">
                                Secure transfer to vault, then automatic deletion from staff phones.
                            </p>
                        </div>

                        <div className="col-span-6 sm:col-span-3 p-6 rounded-3xl bg-white/[0.02] border border-white/[0.05]">
                            <div className="flex items-start justify-between mb-6">
                                <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                                    <Lock className="h-5 w-5 text-blue-400" />
                                </div>
                            </div>
                            <h3 className="text-lg font-bold mb-2">Immutable Audit Trail</h3>
                            <p className="text-sm text-gray-500">
                                Every action logged. Tamper-proof. Regulator-ready at all times.
                            </p>
                        </div>

                        {/* Wide feature */}
                        <div className="col-span-6 p-8 rounded-3xl bg-gradient-to-r from-white/[0.03] to-transparent border border-white/[0.05] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-rose-500/20 flex items-center justify-center">
                                    <Zap className="h-6 w-6 text-rose-400" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold">Setup in 5 minutes</h3>
                                    <p className="text-gray-500">QR scan onboarding. No IT support needed.</p>
                                </div>
                            </div>
                            <button className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 text-sm font-medium hover:bg-white/20 transition">
                                Learn more <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats - Horizontal scroll on mobile */}
            <section className="py-16 px-6 border-y border-white/[0.03]">
                <div className="mx-auto max-w-5xl">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4">
                        {[
                            { value: '₹50 Cr+', label: 'Fines Prevented' },
                            { value: '0', label: 'Data Breaches' },
                            { value: '99.9%', label: 'Uptime SLA' },
                            { value: '24/7', label: 'Indian Support' },
                        ].map((stat, i) => (
                            <div key={i} className="text-center lg:text-left">
                                <div className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing - Dark cards */}
            <section className="py-24 px-6">
                <div className="mx-auto max-w-5xl">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold tracking-tight mb-4">
                            Simple, transparent pricing
                        </h2>
                        <p className="text-gray-500">Start free. Upgrade when you're ready.</p>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Basic */}
                        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/[0.05]">
                            <div className="text-sm font-medium text-gray-500 mb-1">Basic</div>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-bold">₹499</span>
                                <span className="text-gray-600">/mo</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                {['3 Staff Devices', '100 Doc Vault', 'Daily Wipe', 'Email Support'].map((f) => (
                                    <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
                                        <CheckCircle className="h-4 w-4 text-gray-600" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl border border-white/10 text-sm font-semibold hover:bg-white/5 transition">
                                Get Started
                            </button>
                        </div>

                        {/* Premium - Featured */}
                        <div className="relative p-6 rounded-3xl bg-gradient-to-b from-amber-500/20 to-orange-500/10 border border-amber-500/30">
                            <div className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-[11px] font-bold text-black">
                                MOST POPULAR
                            </div>
                            <div className="text-sm font-medium text-amber-400 mb-1">Premium</div>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-bold">₹999</span>
                                <span className="text-gray-600">/mo</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                {['10 Staff Devices', 'Unlimited Vault', 'Hourly Wipe', 'WhatsApp Support', 'Gold Badge'].map((f) => (
                                    <li key={f} className="flex items-center gap-2 text-sm text-gray-300">
                                        <CheckCircle className="h-4 w-4 text-amber-400" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-sm font-bold text-black hover:opacity-90 transition">
                                Start Free Trial
                            </button>
                        </div>

                        {/* Enterprise */}
                        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/[0.05]">
                            <div className="text-sm font-medium text-gray-500 mb-1">Enterprise</div>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-bold">Custom</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                {['Unlimited Staff', 'Custom Policies', 'Dedicated Manager', 'SLA Guarantee', 'API Access'].map((f) => (
                                    <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
                                        <CheckCircle className="h-4 w-4 text-gray-600" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl border border-white/10 text-sm font-semibold hover:bg-white/5 transition">
                                Contact Sales
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA - Minimal */}
            <section className="py-24 px-6">
                <div className="mx-auto max-w-3xl text-center">
                    <h2 className="text-4xl lg:text-5xl font-bold tracking-tight mb-6">
                        Ready to protect<br />your business?
                    </h2>
                    <p className="text-lg text-gray-500 mb-10 max-w-lg mx-auto">
                        Join thousands of Indian MSMEs securing their customer data with Kavach.
                    </p>
                    <button className="group inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-black font-semibold hover:opacity-90 transition">
                        Get started for free
                        <ArrowUpRight className="h-5 w-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                    </button>
                </div>
            </section>

            {/* Footer - Simple */}
            <footer className="py-8 px-6 border-t border-white/[0.03]">
                <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                            <Shield className="h-3.5 w-3.5 text-black" strokeWidth={2.5} />
                        </div>
                        <span className="text-sm font-medium text-gray-500">Privacy Kavach</span>
                    </div>
                    <div className="flex items-center gap-8 text-xs text-gray-600">
                        <Link href="#" className="hover:text-white transition">Privacy</Link>
                        <Link href="#" className="hover:text-white transition">Terms</Link>
                        <Link href="#" className="hover:text-white transition">Security</Link>
                        <Link href="#" className="hover:text-white transition">Contact</Link>
                    </div>
                    <div className="text-xs text-gray-700">
                        © 2026 Kavach Privacy Technologies
                    </div>
                </div>
            </footer>
        </main>
    )
}
