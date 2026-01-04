'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Shield, Lock, Key, Fingerprint, Eye, Database,
    CheckCircle, ArrowRight, Users, Building2, Award,
    Globe, ChevronRight, Play, Zap, Star, Phone,
    FileCheck, Cpu, Timer, Menu, X
} from 'lucide-react'

// DESIGN CONCEPT: "Fortress" - Deep Violet/Slate Premium
// Inspired by: Stripe, Raycast, Arc, Vercel
// Theme: Rich dark slate with violet/indigo accents
// Full polished webpage with all sections

export default function SampleDesign4Page() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [activeTestimonial, setActiveTestimonial] = useState(0)

    const testimonials = [
        {
            quote: "Kavach helped us become DPDP compliant in just 2 weeks. Our CA recommended it and we haven't looked back.",
            author: "Rajesh Kumar",
            role: "Owner, Kumar Diagnostics",
            location: "Hassan, Karnataka"
        },
        {
            quote: "Before Kavach, our staff photos were a compliance nightmare. Now everything is automated and secure.",
            author: "Dr. Priya Sharma",
            role: "Director, City Hospital",
            location: "Bengaluru"
        },
        {
            quote: "The ROI was immediate. We prevented a potential ₹50L fine with Kavach's audit trail feature.",
            author: "Amit Patel",
            role: "CFO, Sunrise NBFC",
            location: "Mumbai"
        }
    ]

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveTestimonial((prev) => (prev + 1) % testimonials.length)
        }, 5000)
        return () => clearInterval(timer)
    }, [])

    return (
        <main className="min-h-screen bg-[#0F0F12] text-white antialiased">
            {/* Gradient Background Layers */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-[#0F0F12]" />
                <div className="absolute top-0 left-1/4 w-[800px] h-[600px] bg-violet-600/10 rounded-full blur-[150px]" />
                <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[150px]" />
                {/* Grid overlay */}
                <div
                    className="absolute inset-0 opacity-[0.02]"
                    style={{
                        backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
                        backgroundSize: '40px 40px'
                    }}
                />
            </div>

            {/* Navigation */}
            <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#0F0F12]/80 backdrop-blur-xl">
                <div className="mx-auto max-w-7xl px-6 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-3">
                            <div className="relative">
                                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 blur-lg opacity-50" />
                                <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                                    <Shield className="h-5 w-5 text-white" strokeWidth={2.5} />
                                </div>
                            </div>
                            <div>
                                <span className="text-lg font-bold">Privacy Kavach</span>
                                <span className="hidden sm:inline ml-2 px-2 py-0.5 rounded text-[10px] font-bold bg-violet-500/20 text-violet-400 uppercase">Beta</span>
                            </div>
                        </Link>

                        {/* Desktop Nav */}
                        <div className="hidden lg:flex items-center gap-8">
                            {['Features', 'Security', 'Pricing', 'Enterprise', 'About'].map((item) => (
                                <button
                                    key={item}
                                    className="text-sm font-medium text-slate-400 hover:text-white transition"
                                >
                                    {item}
                                </button>
                            ))}
                        </div>

                        {/* CTA */}
                        <div className="flex items-center gap-4">
                            <button className="hidden sm:block text-sm font-medium text-slate-400 hover:text-white transition">
                                Sign In
                            </button>
                            <button className="group relative px-5 py-2.5 rounded-lg overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600" />
                                <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition" />
                                <span className="relative text-sm font-semibold">Start Free</span>
                            </button>
                            <button
                                className="lg:hidden p-2"
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            >
                                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-20 pb-32 px-6 overflow-hidden">
                <div className="mx-auto max-w-6xl">
                    <div className="text-center max-w-4xl mx-auto">
                        {/* Announcement */}
                        <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
                            <span className="px-2 py-0.5 rounded bg-violet-500 text-[10px] font-bold uppercase">New</span>
                            <span className="text-sm text-slate-300">DPDP 2026 Compliance Dashboard now live</span>
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                        </div>

                        {/* Headline */}
                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-8">
                            Data protection
                            <br />
                            <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
                                for Indian businesses
                            </span>
                        </h1>

                        {/* Subheadline */}
                        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed">
                            Stop customer document leaks from staff phones. Get DPDP 2026 compliant
                            with military-grade security built for MSMEs.
                        </p>

                        {/* CTAs */}
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
                            <button className="group w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 font-semibold hover:opacity-90 transition shadow-lg shadow-violet-500/25">
                                Start free trial
                                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                            </button>
                            <button className="group w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-white/5 border border-white/10 font-semibold hover:bg-white/10 transition">
                                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                    <Play className="h-3 w-3 text-white ml-0.5" />
                                </div>
                                Watch demo
                            </button>
                        </div>

                        {/* Social Proof */}
                        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm text-slate-500">
                            <div className="flex items-center gap-2">
                                <div className="flex -space-x-2">
                                    {[...Array(4)].map((_, i) => (
                                        <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 border-2 border-[#0F0F12]" />
                                    ))}
                                </div>
                                <span>7.5 Lakh+ businesses</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                                    ))}
                                </div>
                                <span>4.9/5 rating</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Award className="h-4 w-4 text-emerald-400" />
                                <span>DPDP Certified</span>
                            </div>
                        </div>
                    </div>

                    {/* Dashboard Preview */}
                    <div className="relative mt-20">
                        <div className="absolute inset-x-0 top-1/2 h-1/2 bg-gradient-to-t from-[#0F0F12] to-transparent z-10" />
                        <div className="relative rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-sm overflow-hidden shadow-2xl">
                            {/* Browser chrome */}
                            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
                                <div className="flex gap-1.5">
                                    <div className="w-3 h-3 rounded-full bg-red-500" />
                                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                                </div>
                                <div className="flex-1 flex justify-center">
                                    <div className="px-4 py-1 rounded-lg bg-white/5 text-xs text-slate-500">
                                        dashboard.kavachprivacy.com
                                    </div>
                                </div>
                            </div>

                            {/* Dashboard content */}
                            <div className="p-6 sm:p-8 bg-gradient-to-b from-slate-900/50 to-[#0F0F12]">
                                <div className="grid sm:grid-cols-4 gap-4 mb-6">
                                    {[
                                        { label: 'Documents Secured', value: '24,847', change: '+12%', icon: FileCheck },
                                        { label: 'Auto Wiped', value: '8,291', change: '+8%', icon: Timer },
                                        { label: 'Staff Protected', value: '156', change: '+3', icon: Users },
                                        { label: 'Compliance Score', value: '98%', change: '+5%', icon: Award },
                                    ].map((stat, i) => (
                                        <div key={i} className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                                            <div className="flex items-center justify-between mb-3">
                                                <stat.icon className="h-4 w-4 text-slate-500" />
                                                <span className="text-[10px] font-medium text-emerald-400">{stat.change}</span>
                                            </div>
                                            <div className="text-2xl font-bold mb-1">{stat.value}</div>
                                            <div className="text-xs text-slate-500">{stat.label}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Industries */}
            <section className="py-16 px-6 border-y border-white/5">
                <div className="mx-auto max-w-6xl">
                    <p className="text-center text-xs font-medium text-slate-600 uppercase tracking-widest mb-8">
                        Trusted by leading industries
                    </p>
                    <div className="flex flex-wrap justify-center items-center gap-x-12 gap-y-6">
                        {[
                            { icon: '🏥', name: 'Healthcare' },
                            { icon: '🏦', name: 'Finance & NBFCs' },
                            { icon: '🎓', name: 'Education' },
                            { icon: '🏠', name: 'Real Estate' },
                            { icon: '💎', name: 'Jewelry' },
                            { icon: '⚖️', name: 'Legal' },
                        ].map((industry) => (
                            <div key={industry.name} className="flex items-center gap-2 text-slate-500 hover:text-white transition cursor-default">
                                <span className="text-lg">{industry.icon}</span>
                                <span className="text-sm font-medium">{industry.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 px-6">
                <div className="mx-auto max-w-6xl">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-medium text-violet-400 mb-4">
                            <Zap className="h-3 w-3" />
                            FEATURES
                        </div>
                        <h2 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
                            Everything you need
                        </h2>
                        <p className="text-slate-400 max-w-xl mx-auto">
                            Comprehensive data protection that works silently in the background
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            {
                                icon: Cpu,
                                title: 'On-Device AI',
                                description: 'Intelligent document detection runs locally. Your sensitive data never leaves the device.',
                                color: 'from-violet-500 to-purple-600'
                            },
                            {
                                icon: Lock,
                                title: 'Zero-Knowledge Vault',
                                description: 'AES-256 military-grade encryption. Even we cannot access your protected documents.',
                                color: 'from-indigo-500 to-blue-600'
                            },
                            {
                                icon: Timer,
                                title: 'Auto Gallery Wipe',
                                description: 'Secure cloud transfer followed by automatic local deletion. No traces left behind.',
                                color: 'from-emerald-500 to-teal-600'
                            },
                            {
                                icon: Globe,
                                title: 'Indian Sovereign Cloud',
                                description: 'Your data stays in India. Fully compliant with DPDP 2026 data residency requirements.',
                                color: 'from-amber-500 to-orange-600'
                            },
                            {
                                icon: Eye,
                                title: 'Immutable Audit Trail',
                                description: 'Every action logged with timestamps. Tamper-proof records for regulators.',
                                color: 'from-rose-500 to-pink-600'
                            },
                            {
                                icon: Users,
                                title: 'Team Management',
                                description: 'Role-based access control. Know exactly who touched what document, when.',
                                color: 'from-cyan-500 to-sky-600'
                            },
                        ].map((feature, i) => (
                            <div
                                key={i}
                                className="group p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.04] transition-all duration-300"
                            >
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition`}>
                                    <feature.icon className="h-5 w-5 text-white" />
                                </div>
                                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats Banner */}
            <section className="py-16 px-6 bg-gradient-to-r from-violet-600/10 via-indigo-600/10 to-purple-600/10 border-y border-white/5">
                <div className="mx-auto max-w-5xl">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
                        {[
                            { value: '7.5L+', label: 'Businesses Protected' },
                            { value: '₹50Cr+', label: 'Potential Fines Saved' },
                            { value: '99.9%', label: 'Uptime Guarantee' },
                            { value: '0', label: 'Data Breaches' },
                        ].map((stat, i) => (
                            <div key={i}>
                                <div className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent mb-2">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-slate-400">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-24 px-6">
                <div className="mx-auto max-w-4xl text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-400 mb-4">
                        <Star className="h-3 w-3" />
                        TESTIMONIALS
                    </div>
                    <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-16">
                        Loved by businesses across India
                    </h2>

                    <div className="relative">
                        {testimonials.map((testimonial, i) => (
                            <div
                                key={i}
                                className={`transition-all duration-500 ${i === activeTestimonial ? 'opacity-100' : 'opacity-0 absolute inset-0'}`}
                            >
                                <blockquote className="text-xl sm:text-2xl text-slate-300 leading-relaxed mb-8">
                                    "{testimonial.quote}"
                                </blockquote>
                                <div>
                                    <div className="text-lg font-semibold">{testimonial.author}</div>
                                    <div className="text-sm text-slate-500">{testimonial.role} · {testimonial.location}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Dots */}
                    <div className="flex justify-center gap-2 mt-8">
                        {testimonials.map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setActiveTestimonial(i)}
                                className={`w-2 h-2 rounded-full transition ${i === activeTestimonial ? 'bg-violet-500 w-6' : 'bg-slate-600 hover:bg-slate-500'}`}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing */}
            <section className="py-24 px-6">
                <div className="mx-auto max-w-5xl">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold tracking-tight mb-4">
                            Simple, transparent pricing
                        </h2>
                        <p className="text-slate-400">Start free. Upgrade as you grow.</p>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Basic */}
                        <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/5">
                            <div className="text-sm font-medium text-slate-500 mb-2">Basic</div>
                            <div className="flex items-baseline gap-1 mb-2">
                                <span className="text-5xl font-bold">₹499</span>
                                <span className="text-slate-500">/mo</span>
                            </div>
                            <p className="text-sm text-slate-500 mb-8">For solo businesses</p>
                            <ul className="space-y-4 mb-8">
                                {['3 Staff Devices', '100 Document Vault', 'Daily Wipe Schedule', 'Email Support', 'Standard Badge'].map((f) => (
                                    <li key={f} className="flex items-center gap-3 text-sm text-slate-300">
                                        <CheckCircle className="h-4 w-4 text-slate-500" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl border border-white/10 font-semibold hover:bg-white/5 transition">
                                Get Started
                            </button>
                        </div>

                        {/* Premium */}
                        <div className="relative p-8 rounded-2xl bg-gradient-to-b from-violet-600/20 to-indigo-600/10 border-2 border-violet-500/50">
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 text-xs font-bold">
                                MOST POPULAR
                            </div>
                            <div className="text-sm font-medium text-violet-400 mb-2">Premium</div>
                            <div className="flex items-baseline gap-1 mb-2">
                                <span className="text-5xl font-bold">₹999</span>
                                <span className="text-slate-500">/mo</span>
                            </div>
                            <p className="text-sm text-slate-400 mb-8">For growing teams</p>
                            <ul className="space-y-4 mb-8">
                                {['10 Staff Devices', 'Unlimited Vault', 'Hourly Wipe Schedule', 'WhatsApp Support', 'Gold Verified Badge', 'Priority Onboarding'].map((f) => (
                                    <li key={f} className="flex items-center gap-3 text-sm">
                                        <CheckCircle className="h-4 w-4 text-violet-400" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 font-bold hover:opacity-90 transition">
                                Start Free Trial
                            </button>
                        </div>

                        {/* Enterprise */}
                        <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/5">
                            <div className="text-sm font-medium text-slate-500 mb-2">Enterprise</div>
                            <div className="flex items-baseline gap-1 mb-2">
                                <span className="text-5xl font-bold">Custom</span>
                            </div>
                            <p className="text-sm text-slate-500 mb-8">For large organizations</p>
                            <ul className="space-y-4 mb-8">
                                {['Unlimited Staff', 'Custom Retention', 'Dedicated Manager', 'SLA Guarantee', 'API Access', 'Custom Integration'].map((f) => (
                                    <li key={f} className="flex items-center gap-3 text-sm text-slate-300">
                                        <CheckCircle className="h-4 w-4 text-slate-500" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl border border-white/10 font-semibold hover:bg-white/5 transition">
                                Contact Sales
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-24 px-6">
                <div className="mx-auto max-w-4xl">
                    <div className="relative p-12 sm:p-16 rounded-3xl bg-gradient-to-br from-violet-600/20 via-indigo-600/20 to-purple-600/20 border border-violet-500/20 text-center overflow-hidden">
                        {/* Glow */}
                        <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 to-indigo-600/10" />

                        <div className="relative">
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-6">
                                Ready to protect your business?
                            </h2>
                            <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto">
                                Join thousands of Indian MSMEs securing their customer data with Kavach.
                            </p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                <button className="group w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-slate-900 font-semibold hover:bg-slate-100 transition">
                                    Get started for free
                                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                                </button>
                                <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-white/20 font-semibold hover:bg-white/5 transition">
                                    <Phone className="h-4 w-4" />
                                    Schedule a call
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-6 border-t border-white/5">
                <div className="mx-auto max-w-6xl">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
                        {/* Brand */}
                        <div className="lg:col-span-2">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
                                    <Shield className="h-4 w-4 text-white" strokeWidth={2.5} />
                                </div>
                                <span className="font-bold">Privacy Kavach</span>
                            </div>
                            <p className="text-sm text-slate-500 max-w-xs">
                                India's first DPDP 2026 compliant data protection platform for MSMEs.
                            </p>
                        </div>

                        {/* Links */}
                        {[
                            { title: 'Product', links: ['Features', 'Security', 'Pricing', 'Enterprise'] },
                            { title: 'Company', links: ['About', 'Careers', 'Press', 'Contact'] },
                            { title: 'Legal', links: ['Privacy', 'Terms', 'SLA', 'Grievance'] },
                        ].map((group) => (
                            <div key={group.title}>
                                <h4 className="font-semibold mb-4">{group.title}</h4>
                                <ul className="space-y-2">
                                    {group.links.map((link) => (
                                        <li key={link}>
                                            <Link href="#" className="text-sm text-slate-500 hover:text-white transition">
                                                {link}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-white/5">
                        <p className="text-xs text-slate-600">
                            © 2026 Kavach Privacy Technologies Pvt. Ltd. All rights reserved.
                        </p>
                        <div className="flex items-center gap-4 text-xs text-slate-600">
                            <span>🇮🇳 Made in India</span>
                            <span>•</span>
                            <span>Hassan, Karnataka</span>
                        </div>
                    </div>
                </div>
            </footer>
        </main>
    )
}
