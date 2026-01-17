'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
    Shield, Lock, CheckCircle, ArrowRight, Users, Building2, Award,
    Fingerprint, Database, Eye, Key, Zap, Star, Play,
    Smartphone, Monitor, Globe, Menu, X, ChevronRight
} from 'lucide-react'

/**
 * =============================================================================
 * KAVACH ENTERPRISE THEME - LANDING PAGE
 * =============================================================================
 * 
 * Professional landing page for India's premier privacy platform.
 * Uses a refined color palette that conveys trust and security.
 * 
 * COLOR PHILOSOPHY:
 * - Deep Navy (#0A1628) for authority and trust
 * - Royal Blue (#1E40AF) for CTAs and emphasis
 * - Teal (#0D9488) for success and positive indicators
 * - Clean whites and slates for content areas
 * =============================================================================
 */

export default function EnterpriseLandingPage() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    const features = [
        {
            icon: Fingerprint,
            title: 'On-Device AI Detection',
            description: 'Smart PII detection runs locally on staff phones. Aadhaar, PAN, and sensitive data never leaves the device unprotected.',
        },
        {
            icon: Lock,
            title: 'Zero-Knowledge Vault',
            description: 'Military-grade AES-256 encryption. Even we cannot access your data. Only you hold the keys.',
        },
        {
            icon: Eye,
            title: 'Real-Time Monitoring',
            description: 'Instant alerts when sensitive documents are detected. Full audit trail for DPDP compliance.',
        },
        {
            icon: Database,
            title: 'Indian Cloud Only',
            description: 'Your data stays in India. Sovereign cloud infrastructure with no cross-border transfers.',
        },
        {
            icon: Key,
            title: 'Consent Management',
            description: 'Automated consent collection via WhatsApp and SMS. Full DPDP Section 6 compliance.',
        },
        {
            icon: Shield,
            title: 'Auto Gallery Wipe',
            description: 'Secure cloud transfer followed by automatic deletion from staff devices. Zero local exposure.',
        },
    ]

    const stats = [
        { value: '7.5L+', label: 'Businesses Protected' },
        { value: '25Cr+', label: 'Documents Secured' },
        { value: '99.9%', label: 'Uptime SLA' },
        { value: '< 2s', label: 'Detection Speed' },
    ]

    const testimonials = [
        {
            quote: "Kavach helped us become DPDP compliant in just 2 weeks. Our CA recommended it and we haven't looked back.",
            author: 'Rajesh Kumar',
            role: 'Owner, Kumar Diagnostics',
            location: 'Hassan, Karnataka',
        },
        {
            quote: "Before Kavach, customer photos on staff phones were a nightmare. Now everything is automated and secure.",
            author: 'Dr. Priya Sharma',
            role: 'Director, City Hospital',
            location: 'Bengaluru',
        },
        {
            quote: "The ROI was immediate. We prevented a potential ₹50L fine with Kavach's audit trail feature.",
            author: 'Amit Patel',
            role: 'CFO, Sunrise NBFC',
            location: 'Mumbai',
        },
    ]

    return (
        <main className="min-h-screen bg-white antialiased">
            {/* ========== NAVIGATION ========== */}
            <nav className="fixed top-0 left-0 right-0 z-50 border-b border-slate-100 bg-white/80 backdrop-blur-xl">
                <div className="mx-auto max-w-7xl px-6 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <Link href="/enterprise-theme/landing" className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500">
                                <Shield className="h-5 w-5 text-white" strokeWidth={2.5} />
                            </div>
                            <span className="text-xl font-bold text-slate-900">Privacy Kavach</span>
                        </Link>

                        {/* Desktop Nav */}
                        <div className="hidden lg:flex items-center gap-8">
                            {['Features', 'Security', 'Pricing', 'Enterprise', 'About'].map((item) => (
                                <a
                                    key={item}
                                    href={`#${item.toLowerCase()}`}
                                    className="text-sm font-medium text-slate-600 hover:text-slate-900 transition"
                                >
                                    {item}
                                </a>
                            ))}
                        </div>

                        {/* CTA Buttons */}
                        <div className="flex items-center gap-3">
                            <Link
                                href="/enterprise-theme/login"
                                className="hidden sm:block text-sm font-medium text-slate-600 hover:text-slate-900 transition px-4 py-2"
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/register"
                                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition shadow-sm"
                            >
                                Start Free Trial
                            </Link>
                            <button
                                className="lg:hidden p-2 text-slate-600"
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            >
                                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* ========== HERO SECTION ========== */}
            <section className="relative pt-32 pb-20 overflow-hidden">
                {/* Background Elements */}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-50 to-white" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-100/50 to-teal-100/50 rounded-full blur-3xl opacity-50" />

                <div className="relative mx-auto max-w-7xl px-6">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        {/* Left - Content */}
                        <div className="space-y-8">
                            {/* Badge */}
                            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-4 py-1.5">
                                <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                                <span className="text-sm font-medium text-blue-700">DPDP 2026 Compliant Platform</span>
                            </div>

                            {/* Headline */}
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-[1.1]">
                                Data protection for
                                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-teal-500">
                                    Indian businesses
                                </span>
                            </h1>

                            {/* Subheadline */}
                            <p className="text-lg text-slate-600 max-w-lg">
                                Stop customer document leaks from staff phones. Get DPDP 2026 compliant with military-grade security built for MSMEs.
                            </p>

                            {/* CTAs */}
                            <div className="flex flex-wrap items-center gap-4">
                                <Link
                                    href="/register"
                                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 font-semibold text-white hover:bg-blue-700 transition shadow-lg shadow-blue-500/25"
                                >
                                    Start Free Trial
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                                <button className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-6 py-3.5 font-semibold text-slate-700 hover:bg-slate-50 transition">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100">
                                        <Play className="h-3 w-3 text-slate-700 ml-0.5" />
                                    </div>
                                    Watch Demo
                                </button>
                            </div>

                            {/* Social Proof */}
                            <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-slate-500">
                                <div className="flex items-center gap-2">
                                    <div className="flex -space-x-2">
                                        {[...Array(4)].map((_, i) => (
                                            <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 border-2 border-white" />
                                        ))}
                                    </div>
                                    <span>7.5L+ businesses</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                                    ))}
                                    <span className="ml-1">4.9/5</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Award className="h-4 w-4 text-teal-500" />
                                    <span>DPDP Certified</span>
                                </div>
                            </div>
                        </div>

                        {/* Right - Product Visual */}
                        <div className="relative">
                            {/* Main Card */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl shadow-slate-200/50">
                                {/* Shield Animation */}
                                <div className="relative mx-auto w-32 h-32 mb-8">
                                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500/20 to-teal-500/20 blur-2xl animate-pulse" />
                                    <div className="absolute inset-2 rounded-2xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center">
                                        <Shield className="h-12 w-12 text-white" />
                                        <Lock className="h-5 w-5 text-white/80 absolute mt-2" />
                                    </div>
                                </div>

                                {/* Feature Pills */}
                                <div className="grid grid-cols-3 gap-3 mb-6">
                                    {[
                                        { icon: Lock, label: 'AES-256', color: 'text-blue-600 bg-blue-50' },
                                        { icon: Fingerprint, label: 'Biometric', color: 'text-purple-600 bg-purple-50' },
                                        { icon: Globe, label: 'India Only', color: 'text-teal-600 bg-teal-50' },
                                    ].map((item, i) => (
                                        <div key={i} className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-100">
                                            <div className={`w-10 h-10 rounded-lg ${item.color} flex items-center justify-center`}>
                                                <item.icon className="h-5 w-5" />
                                            </div>
                                            <span className="text-xs font-medium text-slate-600">{item.label}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Status */}
                                <div className="flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-50 border border-emerald-100">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="text-sm font-medium text-emerald-700">All systems secure</span>
                                </div>
                            </div>

                            {/* Floating Badges */}
                            <div className="absolute -top-4 -right-4 p-4 rounded-xl bg-white border border-slate-100 shadow-lg">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center">
                                        <CheckCircle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">DPDP 2026</p>
                                        <p className="text-sm font-bold text-emerald-600">Compliant</p>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute -bottom-4 -left-4 p-4 rounded-xl bg-white border border-slate-100 shadow-lg">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center">
                                        <Key className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Zero-Knowledge</p>
                                        <p className="text-sm font-bold text-slate-800">Encryption</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ========== STATS BAR ========== */}
            <section className="py-12 bg-[#0A1628]">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {stats.map((stat, i) => (
                            <div key={i} className="text-center">
                                <p className="text-3xl sm:text-4xl font-bold text-white">{stat.value}</p>
                                <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ========== FEATURES SECTION ========== */}
            <section id="features" className="py-24 bg-slate-50">
                <div className="mx-auto max-w-7xl px-6">
                    {/* Section Header */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-100 px-4 py-1.5 mb-4">
                            <Zap className="h-4 w-4 text-teal-600" />
                            <span className="text-sm font-medium text-teal-700">Core Features</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
                            Enterprise security for <span className="text-blue-600">every business</span>
                        </h2>
                        <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
                            Comprehensive data protection that scales with your business. Built specifically for Indian MSMEs.
                        </p>
                    </div>

                    {/* Feature Grid */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, i) => (
                            <div
                                key={i}
                                className="group rounded-xl border border-slate-200 bg-white p-6 hover:shadow-lg hover:border-blue-200 transition-all duration-300"
                            >
                                <div className="mb-4 inline-flex rounded-lg bg-gradient-to-br from-blue-50 to-teal-50 p-3 group-hover:from-blue-100 group-hover:to-teal-100 transition">
                                    <feature.icon className="h-6 w-6 text-blue-600" />
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900 mb-2">{feature.title}</h3>
                                <p className="text-slate-600">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ========== PLATFORM SECTION ========== */}
            <section className="py-24">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                        {/* Left - Content */}
                        <div className="space-y-8">
                            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
                                One platform. <span className="text-blue-600">Complete protection.</span>
                            </h2>
                            <p className="text-lg text-slate-600">
                                From mobile app scanning to enterprise dashboard, Kavach provides end-to-end data protection for your entire organization.
                            </p>

                            <div className="space-y-4">
                                {[
                                    { icon: Smartphone, title: 'Mobile App for Staff', desc: 'On-device AI detection with automatic cloud sync' },
                                    { icon: Monitor, title: 'Web Dashboard for CAs', desc: 'Manage all clients from a single portal' },
                                    { icon: Building2, title: 'Enterprise Console', desc: 'Full team management and compliance reporting' },
                                ].map((item, i) => (
                                    <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                                        <div className="rounded-lg bg-blue-100 p-2.5">
                                            <item.icon className="h-5 w-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-slate-900">{item.title}</h4>
                                            <p className="text-sm text-slate-600">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <Link
                                href="/enterprise-theme"
                                className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700"
                            >
                                See Dashboard Demo
                                <ChevronRight className="h-4 w-4" />
                            </Link>
                        </div>

                        {/* Right - Dashboard Preview */}
                        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xl">
                            {/* Browser Chrome */}
                            <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
                                <div className="flex gap-1.5">
                                    <div className="w-3 h-3 rounded-full bg-rose-400" />
                                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                                    <div className="w-3 h-3 rounded-full bg-emerald-400" />
                                </div>
                                <div className="flex-1 flex justify-center">
                                    <div className="px-4 py-1 rounded-lg bg-white border border-slate-200 text-xs text-slate-500">
                                        <span className="text-emerald-500">🔒</span> dashboard.kavachprivacy.com
                                    </div>
                                </div>
                            </div>

                            {/* Dashboard Content */}
                            <div className="p-6 bg-[#F8FAFC]">
                                <div className="grid grid-cols-2 gap-4">
                                    {[
                                        { label: 'Secured', value: '1,847', color: 'text-blue-600 bg-blue-50' },
                                        { label: 'Compliance', value: '94%', color: 'text-emerald-600 bg-emerald-50' },
                                        { label: 'Auto-Wiped', value: '823', color: 'text-teal-600 bg-teal-50' },
                                        { label: 'Consents', value: '2,341', color: 'text-purple-600 bg-purple-50' },
                                    ].map((stat, i) => (
                                        <div key={i} className="p-4 rounded-lg bg-white border border-slate-200">
                                            <p className={`text-2xl font-bold ${stat.color.split(' ')[0]}`}>{stat.value}</p>
                                            <p className="text-xs text-slate-500">{stat.label}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ========== TESTIMONIALS ========== */}
            <section className="py-24 bg-[#0A1628]">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold text-white">
                            Trusted by businesses across India
                        </h2>
                        <p className="mt-4 text-slate-400">
                            See what our customers have to say
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {testimonials.map((t, i) => (
                            <div key={i} className="rounded-xl bg-white/5 border border-white/10 p-6 backdrop-blur">
                                <div className="flex gap-1 mb-4">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                                    ))}
                                </div>
                                <p className="text-white mb-6">"{t.quote}"</p>
                                <div>
                                    <p className="font-semibold text-white">{t.author}</p>
                                    <p className="text-sm text-slate-400">{t.role}</p>
                                    <p className="text-sm text-slate-500">{t.location}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ========== CTA SECTION ========== */}
            <section className="py-24">
                <div className="mx-auto max-w-4xl px-6 text-center">
                    <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6">
                        Ready to protect your business data?
                    </h2>
                    <p className="text-lg text-slate-600 mb-8">
                        Start your free 14-day trial. No credit card required. Full access to all features.
                    </p>
                    <div className="flex flex-wrap justify-center gap-4">
                        <Link
                            href="/register"
                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-8 py-4 font-semibold text-white hover:bg-blue-700 transition shadow-lg shadow-blue-500/25"
                        >
                            Start Free Trial
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            href="/contact"
                            className="rounded-lg border border-slate-200 bg-white px-8 py-4 font-semibold text-slate-700 hover:bg-slate-50 transition"
                        >
                            Talk to Sales
                        </Link>
                    </div>
                </div>
            </section>

            {/* ========== FOOTER ========== */}
            <footer className="border-t border-slate-200 bg-slate-50 py-12">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-teal-500">
                                <Shield className="h-4 w-4 text-white" />
                            </div>
                            <span className="font-semibold text-slate-900">Privacy Kavach</span>
                        </div>
                        <div className="flex items-center gap-6 text-sm text-slate-500">
                            <a href="/privacy" className="hover:text-slate-700">Privacy</a>
                            <a href="/terms" className="hover:text-slate-700">Terms</a>
                            <a href="/contact" className="hover:text-slate-700">Contact</a>
                        </div>
                        <p className="text-sm text-slate-500">
                            © 2026 Privacy Kavach. Made in India 🇮🇳
                        </p>
                    </div>
                </div>
            </footer>

            {/* Demo Navigation */}
            <div className="fixed bottom-6 right-6 flex flex-col gap-2">
                <Link
                    href="/enterprise-theme"
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-slate-800"
                >
                    View Dashboard →
                </Link>
                <Link
                    href="/enterprise-theme/login"
                    className="rounded-lg bg-white border border-slate-200 px-4 py-2 text-sm font-medium text-slate-900 shadow-lg hover:bg-slate-50"
                >
                    View Login →
                </Link>
            </div>
        </main>
    )
}
