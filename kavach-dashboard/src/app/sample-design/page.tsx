'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
    Shield, Lock, CheckCircle, ArrowRight, Fingerprint,
    Eye, Database, Zap, Star, ChevronRight, Play,
    Users, Building2, Award
} from 'lucide-react'

// Sample page to experiment with UI design for security/trust theme
export default function SampleDesignPage() {
    const [activeTab, setActiveTab] = useState('features')

    return (
        <main className="min-h-screen bg-[#030712] text-white overflow-hidden">
            {/* Animated Background - Cyber Grid */}
            <div className="fixed inset-0 -z-10">
                {/* Deep gradient base */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0c1929] to-[#030712]" />

                {/* Animated grid pattern */}
                <div
                    className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: `
                            linear-gradient(rgba(6, 182, 212, 0.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(6, 182, 212, 0.1) 1px, transparent 1px)
                        `,
                        backgroundSize: '60px 60px',
                    }}
                />

                {/* Glowing orbs */}
                <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '1s' }} />
                <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }} />
            </div>

            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#030712]/80 backdrop-blur-xl">
                <div className="mx-auto max-w-7xl px-6 py-3 flex items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="relative">
                            {/* Glow ring */}
                            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 blur-md opacity-50 group-hover:opacity-80 transition" />
                            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500">
                                <Shield className="h-5 w-5 text-white" strokeWidth={2.5} />
                            </div>
                        </div>
                        <span className="text-lg font-semibold tracking-tight">Privacy Kavach</span>
                    </Link>

                    {/* Nav Links */}
                    <div className="hidden md:flex items-center gap-1">
                        {['Features', 'Security', 'Pricing', 'About'].map((item) => (
                            <button
                                key={item}
                                className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition"
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    {/* CTA Buttons */}
                    <div className="flex items-center gap-3">
                        <button className="text-sm font-medium text-gray-400 hover:text-white px-4 py-2 transition">
                            Login
                        </button>
                        <button className="group relative px-5 py-2 rounded-lg font-medium text-sm overflow-hidden">
                            {/* Button gradient background */}
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-emerald-500 transition group-hover:opacity-90" />
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-emerald-400 opacity-0 group-hover:opacity-100 blur-xl transition" />
                            <span className="relative text-white">Get Started</span>
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 px-6">
                <div className="mx-auto max-w-6xl text-center">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-1.5 text-xs font-medium text-cyan-400 mb-6">
                        <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                        DPDP 2026 Compliant Platform
                    </div>

                    {/* Main Headline */}
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
                        <span className="text-white">Protect Your Business Data</span>
                        <br />
                        <span className="bg-gradient-to-r from-cyan-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                            With Military-Grade Security
                        </span>
                    </h1>

                    {/* Subheadline */}
                    <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                        India's first privacy platform designed for MSMEs. Stop customer document leaks
                        from staff phones. Full DPDP compliance in minutes.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
                        <button className="group relative w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-emerald-500" />
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-emerald-400 opacity-0 group-hover:opacity-100 transition" />
                            <span className="relative flex items-center gap-2 text-white">
                                Start Free Trial <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                            </span>
                        </button>
                        <button className="group w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 transition">
                            <Play className="h-4 w-4 text-cyan-400" />
                            Watch Demo
                        </button>
                    </div>

                    {/* Trust Badges */}
                    <div className="flex flex-wrap justify-center gap-6 text-xs text-gray-500">
                        <div className="flex items-center gap-2">
                            <Lock className="h-4 w-4 text-emerald-500" />
                            <span>Bank-Grade Encryption</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Database className="h-4 w-4 text-cyan-500" />
                            <span>Indian Cloud Only</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-purple-500" />
                            <span>Audit-Ready Logs</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-6">
                <div className="mx-auto max-w-6xl">
                    {/* Section Header */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-medium text-emerald-400 mb-4">
                            <Zap className="h-3 w-3" />
                            CORE FEATURES
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
                            Enterprise Security for <span className="text-cyan-400">Every Business</span>
                        </h2>
                        <p className="text-gray-400 max-w-xl mx-auto text-sm">
                            Comprehensive protection that grows with your business
                        </p>
                    </div>

                    {/* Feature Cards */}
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            {
                                icon: Fingerprint,
                                title: 'On-Device AI',
                                description: 'Smart detection runs locally. Your data never leaves the device.',
                                gradient: 'from-cyan-500 to-blue-500',
                                glow: 'cyan'
                            },
                            {
                                icon: Lock,
                                title: 'Zero-Knowledge Vault',
                                description: 'Military-grade encryption. Even we cannot access your data.',
                                gradient: 'from-emerald-500 to-teal-500',
                                glow: 'emerald'
                            },
                            {
                                icon: Eye,
                                title: 'Real-Time Monitoring',
                                description: 'Instant alerts when sensitive data is detected.',
                                gradient: 'from-purple-500 to-pink-500',
                                glow: 'purple'
                            },
                            {
                                icon: Shield,
                                title: 'Auto Gallery Wipe',
                                description: 'Secure cloud transfer then automatic local deletion.',
                                gradient: 'from-orange-500 to-amber-500',
                                glow: 'orange'
                            },
                            {
                                icon: Database,
                                title: 'Sovereign Cloud',
                                description: 'Data stays in India. Never crosses borders.',
                                gradient: 'from-rose-500 to-red-500',
                                glow: 'rose'
                            },
                            {
                                icon: Award,
                                title: 'Compliance Ready',
                                description: 'Full DPDP 2026 compliance with audit trails.',
                                gradient: 'from-indigo-500 to-violet-500',
                                glow: 'indigo'
                            }
                        ].map((feature, idx) => (
                            <div
                                key={idx}
                                className="group relative p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300"
                            >
                                {/* Hover glow */}
                                <div className={`absolute inset-0 rounded-2xl bg-${feature.glow}-500/5 opacity-0 group-hover:opacity-100 transition-opacity`} />

                                {/* Icon */}
                                <div className={`relative w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} p-0.5 mb-5`}>
                                    <div className="w-full h-full rounded-xl bg-[#0a0f1a] flex items-center justify-center">
                                        <feature.icon className="h-5 w-5 text-white" />
                                    </div>
                                </div>

                                {/* Content */}
                                <h3 className="text-base font-semibold mb-2 text-white group-hover:text-cyan-400 transition">
                                    {feature.title}
                                </h3>
                                <p className="text-sm text-gray-500 leading-relaxed">
                                    {feature.description}
                                </p>

                                {/* Arrow */}
                                <ChevronRight className="absolute bottom-6 right-6 h-4 w-4 text-gray-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 px-6">
                <div className="mx-auto max-w-5xl">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[
                            { value: '7.5Cr+', label: 'MSMEs Protected', icon: Building2 },
                            { value: '99.9%', label: 'Uptime SLA', icon: Zap },
                            { value: '0', label: 'Data Breaches', icon: Shield },
                            { value: '24/7', label: 'Support', icon: Users },
                        ].map((stat, idx) => (
                            <div
                                key={idx}
                                className="relative text-center p-6 rounded-2xl border border-white/5 bg-gradient-to-b from-white/[0.03] to-transparent"
                            >
                                <stat.icon className="h-5 w-5 text-cyan-500 mx-auto mb-3" />
                                <div className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent mb-1">
                                    {stat.value}
                                </div>
                                <div className="text-xs text-gray-500">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Preview */}
            <section className="py-20 px-6">
                <div className="mx-auto max-w-4xl">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-medium text-purple-400 mb-4">
                            <Star className="h-3 w-3" />
                            SIMPLE PRICING
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight mb-4">
                            Start <span className="text-emerald-400">Free</span>, Scale as You Grow
                        </h2>
                    </div>

                    {/* Pricing Cards */}
                    <div className="grid gap-6 md:grid-cols-2">
                        {/* Basic */}
                        <div className="relative p-6 rounded-2xl border border-white/10 bg-white/[0.02]">
                            <div className="text-sm font-medium text-gray-400 mb-1">Basic</div>
                            <div className="flex items-baseline gap-1 mb-4">
                                <span className="text-4xl font-bold">₹499</span>
                                <span className="text-gray-500">/month</span>
                            </div>
                            <ul className="space-y-3 mb-6">
                                {['3 Staff Devices', '100 Doc Vault', 'Daily Wipe', 'Email Support'].map((f, i) => (
                                    <li key={i} className="flex items-center gap-2 text-sm text-gray-400">
                                        <CheckCircle className="h-4 w-4 text-emerald-500" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-2.5 rounded-xl border border-white/10 text-sm font-medium hover:bg-white/5 transition">
                                Get Started
                            </button>
                        </div>

                        {/* Premium */}
                        <div className="relative p-6 rounded-2xl border-2 border-cyan-500/50 bg-gradient-to-b from-cyan-500/10 to-transparent">
                            <div className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 text-xs font-bold text-white">
                                POPULAR
                            </div>
                            <div className="text-sm font-medium text-cyan-400 mb-1">Premium</div>
                            <div className="flex items-baseline gap-1 mb-4">
                                <span className="text-4xl font-bold">₹999</span>
                                <span className="text-gray-500">/month</span>
                            </div>
                            <ul className="space-y-3 mb-6">
                                {['10 Staff Devices', 'Unlimited Vault', 'Hourly Wipe', 'WhatsApp Support', 'Gold Badge'].map((f, i) => (
                                    <li key={i} className="flex items-center gap-2 text-sm text-gray-300">
                                        <CheckCircle className="h-4 w-4 text-cyan-500" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-sm font-semibold text-white hover:opacity-90 transition">
                                Start Free Trial
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-6">
                <div className="mx-auto max-w-3xl text-center">
                    <div className="relative p-10 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent overflow-hidden">
                        {/* Glow orbs */}
                        <div className="absolute top-0 left-1/4 w-64 h-64 bg-cyan-500/20 rounded-full blur-[80px]" />
                        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-emerald-500/20 rounded-full blur-[80px]" />

                        <div className="relative">
                            <h2 className="text-2xl sm:text-3xl font-bold mb-4">
                                Ready to Secure Your Business?
                            </h2>
                            <p className="text-gray-400 text-sm mb-8 max-w-lg mx-auto">
                                Join thousands of Indian businesses already protecting their customer data with Kavach.
                            </p>
                            <button className="group relative px-8 py-3 rounded-xl font-semibold overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-emerald-500" />
                                <span className="relative flex items-center gap-2 text-white">
                                    Get Started Free <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/5 py-8 px-6">
                <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-500 to-emerald-500">
                            <Shield className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-sm font-medium">Privacy Kavach</span>
                    </div>
                    <div className="flex items-center gap-6 text-xs text-gray-500">
                        <Link href="#" className="hover:text-white transition">Privacy</Link>
                        <Link href="#" className="hover:text-white transition">Terms</Link>
                        <Link href="#" className="hover:text-white transition">Contact</Link>
                    </div>
                    <div className="text-xs text-gray-600">
                        © 2026 Kavach Privacy Technologies Pvt. Ltd.
                    </div>
                </div>
            </footer>

            {/* Global Styles for Animations */}
            <style jsx global>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
            `}</style>
        </main>
    )
}
