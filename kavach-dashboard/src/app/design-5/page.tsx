'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Shield, Lock, Key, Fingerprint, Eye, Database,
    CheckCircle, ArrowRight, ArrowUpRight, Users, Building2, Award,
    Globe, ChevronRight, Play, Zap, Star, Phone,
    FileCheck, Cpu, Timer, Menu, X, Sparkles, Cloud
} from 'lucide-react'

// DESIGN 5 v4: Silver/Ghost Theme with Teal & Purple Accents
// Light silver background, dark slate cards, cyan/purple feature circles

export default function SampleDesign5Page() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [isVisible, setIsVisible] = useState<{ [key: string]: boolean }>({})

    const testimonials = [
        {
            quote: "Kavach helped us become DPDP compliant in just 2 weeks. Our CA recommended it and we haven't looked back.",
            author: "Rajesh Kumar",
            role: "Owner, Kumar Diagnostics",
            location: "Hassan, Karnataka",
            rating: 5
        },
        {
            quote: "Before Kavach, our staff photos were a compliance nightmare. Now everything is automated and secure.",
            author: "Dr. Priya Sharma",
            role: "Director, City Hospital",
            location: "Bengaluru",
            rating: 5
        },
        {
            quote: "The ROI was immediate. We prevented a potential ₹50L fine with Kavach's audit trail feature.",
            author: "Amit Patel",
            role: "CFO, Sunrise NBFC",
            location: "Mumbai",
            rating: 5
        }
    ]

    // Intersection observer for fade-in animations
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        setIsVisible(prev => ({ ...prev, [entry.target.id]: true }))
                    }
                })
            },
            { threshold: 0.1 }
        )

        document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el))
        return () => observer.disconnect()
    }, [])

    return (
        <main className="min-h-screen bg-gradient-to-b from-[#E8ECF0] to-[#D8DEE4] text-slate-800 antialiased">
            {/* Subtle pattern overlay */}
            <div className="fixed inset-0 opacity-[0.02] pointer-events-none z-0"
                style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, #94a3b8 1px, transparent 0)`,
                    backgroundSize: '40px 40px'
                }}
            />

            {/* Navigation */}
            <nav className="sticky top-0 z-50 border-b border-slate-300/50 bg-[#E8ECF0]/90 backdrop-blur-xl">
                <div className="mx-auto max-w-7xl px-6 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1C2938] to-[#2D4356] flex items-center justify-center shadow-lg">
                                <Shield className="h-5 w-5 text-cyan-400" strokeWidth={2.5} />
                            </div>
                            <div>
                                <span className="text-lg font-bold text-slate-800">Privacy Kavach</span>
                                <span className="ml-2 px-2 py-0.5 rounded text-[9px] font-bold bg-cyan-100 text-cyan-700 uppercase">Beta</span>
                            </div>
                        </Link>

                        {/* Center Nav */}
                        <div className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-full bg-white/50 border border-slate-300/50 shadow-sm">
                            {['Features', 'Security', 'Pricing', 'Enterprise', 'About'].map((item) => (
                                <button
                                    key={item}
                                    className="px-4 py-1.5 text-[13px] font-medium text-slate-600 hover:text-slate-900 rounded-full hover:bg-white/80 transition"
                                >
                                    {item}
                                </button>
                            ))}
                        </div>

                        {/* Right */}
                        <div className="flex items-center gap-4">
                            <button className="hidden sm:block text-[13px] font-medium text-slate-600 hover:text-slate-900 transition">
                                Sign In
                            </button>
                            <button className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#1C2938] to-[#2D4356] text-white text-[13px] font-semibold hover:opacity-90 transition shadow-lg">
                                Start Free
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

            {/* Hero Section - Silver Ghost Style */}
            <section className="relative py-20 px-6">
                <div className="mx-auto max-w-7xl w-full">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Left - Dark Slate Card */}
                        <div className="relative rounded-3xl bg-gradient-to-br from-[#1C2938] to-[#2D4356] p-8 lg:p-10 text-white shadow-2xl animate-fade-in-up">
                            {/* Glow effect */}
                            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-3xl blur-xl opacity-50" />

                            <div className="relative">
                                {/* Badge */}
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 mb-6">
                                    <div className="flex -space-x-1">
                                        {[...Array(3)].map((_, i) => (
                                            <div key={i} className="w-5 h-5 rounded-full bg-gradient-to-br from-cyan-400 to-teal-500 border-2 border-[#1C2938]" />
                                        ))}
                                    </div>
                                    <span className="text-[11px] font-medium text-cyan-300">7.5 Lakh+ businesses</span>
                                </div>

                                {/* Headline */}
                                <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6">
                                    <span className="text-white">IMPREGNABLE.</span>
                                    <br />
                                    <span className="text-cyan-400">INTELLIGENT.</span>
                                    <br />
                                    <span className="text-white">INVINCIBLE.</span>
                                </h1>

                                {/* Subheadline */}
                                <p className="text-base text-slate-300 max-w-md leading-relaxed mb-8">
                                    Harnessing-combining AI and blockchain,
                                    we built barriers, no cyber threat can
                                    penetrate.
                                </p>

                                {/* Feature icons row */}
                                <div className="flex flex-wrap gap-4 mb-8">
                                    {[
                                        { icon: Shield, label: 'AI Defense' },
                                        { icon: Database, label: 'Blockchain Security' },
                                        { icon: Eye, label: 'Threat Monitoring' },
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10">
                                            <item.icon className="h-4 w-4 text-cyan-400" />
                                            <span className="text-xs font-medium text-slate-300">{item.label}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* CTAs */}
                                <div className="flex flex-wrap items-center gap-4">
                                    <button className="group flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-semibold hover:opacity-90 transition shadow-lg shadow-cyan-500/30">
                                        Start protecting today
                                        <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                                    </button>
                                    <button className="flex items-center gap-2 px-4 py-3 text-slate-300 font-medium hover:text-white transition">
                                        <div className="w-10 h-10 rounded-full border border-white/30 flex items-center justify-center">
                                            <Play className="h-4 w-4 text-white ml-0.5" />
                                        </div>
                                        Watch demo
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right - Security Preview Cards */}
                        <div className="space-y-6 animate-fade-in-up animation-delay-200">
                            {/* Cloud Shield Card */}
                            <div className="relative rounded-2xl bg-gradient-to-br from-[#0D3B4C] to-[#1A5066] p-6 overflow-hidden shadow-xl">
                                <div className="absolute inset-0 bg-gradient-to-t from-transparent to-cyan-500/10" />
                                <div className="relative flex items-center justify-center py-8">
                                    <div className="relative">
                                        <div className="absolute inset-0 bg-cyan-400/30 rounded-full blur-3xl animate-pulse" />
                                        <div className="relative w-32 h-32 rounded-full bg-gradient-to-br from-cyan-400/20 to-teal-500/20 border border-cyan-400/30 flex items-center justify-center">
                                            <Cloud className="h-16 w-16 text-cyan-400" strokeWidth={1} />
                                        </div>
                                    </div>
                                </div>
                                <div className="relative text-center">
                                    <h3 className="text-xl font-bold text-white mb-2">ENTERPRISE PROTECTION</h3>
                                    <p className="text-sm text-slate-300">• Start Infrastructure • Gentelscarnate</p>
                                    <button className="mt-4 px-6 py-2 rounded-full bg-slate-800 text-white text-sm font-medium hover:bg-slate-700 transition">
                                        EXPLORE DEMOS
                                    </button>
                                </div>
                            </div>

                            {/* Enterprise Grade Card */}
                            <div className="rounded-2xl bg-white/60 backdrop-blur border border-slate-200 p-6 shadow-lg">
                                <h3 className="text-lg font-bold text-slate-800 mb-4">ENTERPRISE-GRADE PROTECTION</h3>
                                <div className="flex justify-center gap-6">
                                    {[
                                        { icon: Award, label: 'Certified', color: 'text-slate-600' },
                                        { icon: Cpu, label: 'Intelligent', color: 'text-slate-600' },
                                        { icon: Cloud, label: 'Adaptable', color: 'text-cyan-500' },
                                    ].map((item, i) => (
                                        <div key={i} className="flex flex-col items-center gap-2">
                                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                                                <item.icon className={`h-5 w-5 ${item.color}`} />
                                            </div>
                                            <span className="text-xs font-medium text-slate-600">{item.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Feature Circles */}
            <section className="py-16 px-6">
                <div className="mx-auto max-w-5xl">
                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: Lock,
                                title: 'Secure Data Protection',
                                desc: 'Encryption at rest and in transit by steeds.',
                                gradient: 'from-teal-600 to-cyan-600',
                                ring: 'ring-cyan-400/30'
                            },
                            {
                                icon: Shield,
                                title: 'Real-time Threat Detection',
                                desc: 'Proactive threat analysis by elite protection by steeds.',
                                gradient: 'from-purple-700 to-violet-600',
                                ring: 'ring-purple-400/30'
                            },
                            {
                                icon: Globe,
                                title: 'Compliance Management',
                                desc: 'Centrify protection, tid this entity focuses.',
                                gradient: 'from-slate-700 to-slate-600',
                                ring: 'ring-slate-400/30'
                            },
                        ].map((feature, i) => (
                            <div key={i} className="text-center">
                                <div className={`relative mx-auto w-32 h-32 rounded-full bg-gradient-to-br ${feature.gradient} ring-4 ${feature.ring} ring-offset-4 ring-offset-[#E8ECF0] flex items-center justify-center mb-6 shadow-xl`}>
                                    <feature.icon className="h-10 w-10 text-white" strokeWidth={1.5} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-800 mb-2">{feature.title}</h3>
                                <p className="text-sm text-slate-500">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Industries */}
            <section className="py-12 px-6 border-y border-slate-300/50">
                <div className="mx-auto max-w-6xl">
                    <div className="flex flex-wrap justify-center items-center gap-x-12 gap-y-4 text-slate-500">
                        {['🏥 Hospitals', '🏦 NBFCs', '🎓 Schools', '🏠 Real Estate', '💎 Jewelry', '⚖️ Legal'].map((item) => (
                            <span key={item} className="text-sm font-medium hover:text-slate-800 transition cursor-default">
                                {item}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            {/* Enterprise Security Section */}
            <section id="enterprise" data-animate className="py-24 px-6">
                <div className="mx-auto max-w-6xl">
                    {/* Section Header */}
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-100 border border-cyan-200 text-xs font-medium text-cyan-700 mb-4">
                            <Zap className="h-3 w-3" />
                            CORE FEATURES
                        </div>
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4 text-slate-800">
                            Enterprise Security for <span className="text-cyan-600">Every Business</span>
                        </h2>
                        <p className="text-slate-500 max-w-xl mx-auto">
                            Comprehensive protection that grows with your business
                        </p>
                    </div>

                    {/* Feature Cards */}
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            {
                                icon: Fingerprint,
                                title: 'On-Device AI',
                                description: 'Smart detection runs locally. Your data never leaves the device.',
                                gradient: 'from-cyan-500 to-teal-500'
                            },
                            {
                                icon: Lock,
                                title: 'Zero-Knowledge Vault',
                                description: 'Military-grade encryption. Even we cannot access your data.',
                                gradient: 'from-purple-600 to-violet-600'
                            },
                            {
                                icon: Eye,
                                title: 'Real-Time Monitoring',
                                description: 'Instant alerts when sensitive data is detected.',
                                gradient: 'from-slate-600 to-slate-700'
                            },
                            {
                                icon: Shield,
                                title: 'Auto Gallery Wipe',
                                description: 'Secure cloud transfer then automatic local deletion.',
                                gradient: 'from-teal-600 to-emerald-600'
                            },
                            {
                                icon: Database,
                                title: 'Sovereign Cloud',
                                description: 'Data stays in India. Never crosses borders.',
                                gradient: 'from-indigo-600 to-purple-600'
                            },
                            {
                                icon: Award,
                                title: 'Compliance Ready',
                                description: 'Full DPDP 2026 compliance with audit trails.',
                                gradient: 'from-cyan-600 to-blue-600'
                            }
                        ].map((feature, idx) => (
                            <div
                                key={idx}
                                className={`group relative p-6 rounded-2xl bg-white/70 backdrop-blur border border-slate-200 hover:border-slate-300 hover:shadow-xl transition-all duration-300 ${isVisible['enterprise'] ? 'animate-fade-in-up' : 'opacity-0'}`}
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                {/* Icon */}
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 group-hover:scale-110 transition shadow-lg`}>
                                    <feature.icon className="h-5 w-5 text-white" />
                                </div>

                                {/* Content */}
                                <h3 className="text-base font-semibold mb-2 text-slate-800 group-hover:text-cyan-700 transition">
                                    {feature.title}
                                </h3>
                                <p className="text-sm text-slate-500 leading-relaxed">
                                    {feature.description}
                                </p>

                                {/* Arrow */}
                                <ChevronRight className="absolute bottom-6 right-6 h-4 w-4 text-slate-300 group-hover:text-cyan-500 group-hover:translate-x-1 transition-all" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats Banner */}
            <section className="py-16 px-6 bg-gradient-to-r from-[#1C2938] to-[#2D4356]">
                <div className="mx-auto max-w-5xl">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
                        {[
                            { value: '7.5L+', label: 'Businesses Protected' },
                            { value: '₹50Cr+', label: 'Potential Fines Saved' },
                            { value: '99.9%', label: 'Uptime Guarantee' },
                            { value: '0', label: 'Data Breaches' },
                        ].map((stat, i) => (
                            <div key={i}>
                                <div className="text-3xl lg:text-4xl font-bold text-cyan-400 mb-1">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-slate-300">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials - Grid View */}
            <section id="testimonials" data-animate className="py-24 px-6">
                <div className="mx-auto max-w-6xl">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-100 border border-purple-200 text-xs font-medium text-purple-700 mb-4">
                            <Star className="h-3 w-3" />
                            TESTIMONIALS
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4 text-slate-800">
                            Loved by businesses across India
                        </h2>
                        <p className="text-slate-500">See what our customers have to say</p>
                    </div>

                    {/* Testimonials Grid */}
                    <div className="grid md:grid-cols-3 gap-6">
                        {testimonials.map((testimonial, i) => (
                            <div
                                key={i}
                                className={`p-6 rounded-2xl bg-white/70 backdrop-blur border border-slate-200 hover:shadow-lg transition-all duration-300 ${isVisible['testimonials'] ? 'animate-fade-in-up' : 'opacity-0'}`}
                                style={{ animationDelay: `${i * 150}ms` }}
                            >
                                {/* Stars */}
                                <div className="flex gap-1 mb-4">
                                    {[...Array(testimonial.rating)].map((_, j) => (
                                        <Star key={j} className="h-4 w-4 text-amber-400 fill-amber-400" />
                                    ))}
                                </div>

                                {/* Quote */}
                                <blockquote className="text-slate-700 leading-relaxed mb-6">
                                    "{testimonial.quote}"
                                </blockquote>

                                {/* Author */}
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm">
                                        {testimonial.author.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-slate-800">{testimonial.author}</div>
                                        <div className="text-xs text-slate-500">{testimonial.role}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing */}
            <section className="py-24 px-6 bg-white/40">
                <div className="mx-auto max-w-5xl">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold tracking-tight mb-4 text-slate-800">
                            Simple, transparent pricing
                        </h2>
                        <p className="text-slate-500">Start free. Upgrade as you grow.</p>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Basic */}
                        <div className="p-8 rounded-2xl bg-white/80 backdrop-blur border border-slate-200 shadow-sm">
                            <div className="text-sm font-medium text-slate-500 mb-2">Basic</div>
                            <div className="flex items-baseline gap-1 mb-2">
                                <span className="text-5xl font-bold text-slate-800">₹499</span>
                                <span className="text-slate-500">/mo</span>
                            </div>
                            <p className="text-sm text-slate-500 mb-8">For solo businesses</p>
                            <ul className="space-y-4 mb-8">
                                {['3 Staff Devices', '100 Doc Vault', 'Daily Wipe', 'Email Support'].map((f) => (
                                    <li key={f} className="flex items-center gap-3 text-sm text-slate-600">
                                        <CheckCircle className="h-4 w-4 text-slate-400" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50 transition">
                                Get Started
                            </button>
                        </div>

                        {/* Premium - Featured */}
                        <div className="relative p-8 rounded-2xl bg-gradient-to-b from-[#1C2938] to-[#2D4356] text-white shadow-2xl">
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-cyan-400 to-teal-500 text-xs font-bold text-white shadow-lg">
                                MOST POPULAR
                            </div>
                            <div className="text-sm font-medium text-cyan-400 mb-2">Premium</div>
                            <div className="flex items-baseline gap-1 mb-2">
                                <span className="text-5xl font-bold text-white">₹999</span>
                                <span className="text-slate-400">/mo</span>
                            </div>
                            <p className="text-sm text-slate-300 mb-8">For growing teams</p>
                            <ul className="space-y-4 mb-8">
                                {['10 Staff Devices', 'Unlimited Vault', 'Hourly Wipe', 'WhatsApp Support', 'Gold Badge'].map((f) => (
                                    <li key={f} className="flex items-center gap-3 text-sm text-slate-200">
                                        <CheckCircle className="h-4 w-4 text-cyan-400" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 font-bold text-white hover:opacity-90 transition shadow-lg">
                                Start Free Trial
                            </button>
                        </div>

                        {/* Enterprise */}
                        <div className="p-8 rounded-2xl bg-white/80 backdrop-blur border border-slate-200 shadow-sm">
                            <div className="text-sm font-medium text-slate-500 mb-2">Enterprise</div>
                            <div className="flex items-baseline gap-1 mb-2">
                                <span className="text-5xl font-bold text-slate-800">Custom</span>
                            </div>
                            <p className="text-sm text-slate-500 mb-8">For large organizations</p>
                            <ul className="space-y-4 mb-8">
                                {['Unlimited Staff', 'Custom Policies', 'Dedicated Manager', 'SLA Guarantee', 'API Access'].map((f) => (
                                    <li key={f} className="flex items-center gap-3 text-sm text-slate-600">
                                        <CheckCircle className="h-4 w-4 text-slate-400" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50 transition">
                                Contact Sales
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-24 px-6">
                <div className="mx-auto max-w-4xl">
                    <div className="relative p-12 sm:p-16 rounded-3xl bg-gradient-to-br from-[#1C2938] to-[#2D4356] text-center overflow-hidden shadow-2xl">
                        {/* Glow orbs */}
                        <div className="absolute top-0 left-1/4 w-64 h-64 bg-cyan-500/20 rounded-full blur-[80px]" />
                        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-purple-500/20 rounded-full blur-[80px]" />

                        <div className="relative">
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-6 text-white">
                                Ready to protect your business?
                            </h2>
                            <p className="text-lg text-slate-300 mb-10 max-w-xl mx-auto">
                                Join thousands of Indian MSMEs securing their customer data with Kavach.
                            </p>
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                                <button className="group w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-semibold hover:opacity-90 transition shadow-lg">
                                    Get started for free
                                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                                </button>
                                <button className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-white/30 font-semibold text-white hover:bg-white/10 transition">
                                    <Phone className="h-4 w-4" />
                                    Schedule a call
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-6 border-t border-slate-300/50 bg-white/30">
                <div className="mx-auto max-w-6xl">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
                        {/* Brand */}
                        <div className="lg:col-span-2">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1C2938] to-[#2D4356] flex items-center justify-center">
                                    <Shield className="h-4 w-4 text-cyan-400" strokeWidth={2.5} />
                                </div>
                                <span className="font-bold text-slate-800">Privacy Kavach</span>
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
                                <h4 className="font-semibold text-slate-800 mb-4">{group.title}</h4>
                                <ul className="space-y-2">
                                    {group.links.map((link) => (
                                        <li key={link}>
                                            <Link href="#" className="text-sm text-slate-500 hover:text-cyan-600 transition">
                                                {link}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-slate-300/50">
                        <p className="text-xs text-slate-500">
                            © 2026 Kavach Privacy Technologies Pvt. Ltd. All rights reserved.
                        </p>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                            <span>🇮🇳 Made in India</span>
                            <span>•</span>
                            <span>Hassan, Karnataka</span>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Global Animation Styles */}
            <style jsx global>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
                
                @keyframes fade-in-up {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                
                .animate-float {
                    animation: float 4s infinite ease-in-out;
                }
                
                .animate-fade-in-up {
                    animation: fade-in-up 0.8s ease-out forwards;
                }
                
                .animation-delay-200 { animation-delay: 200ms; }
                .animation-delay-400 { animation-delay: 400ms; }
                .animation-delay-600 { animation-delay: 600ms; }
                .animation-delay-800 { animation-delay: 800ms; }
                .animation-delay-1000 { animation-delay: 1000ms; }
            `}</style>
        </main>
    )
}
