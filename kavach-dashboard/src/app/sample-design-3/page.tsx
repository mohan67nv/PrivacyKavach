'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import {
    Shield, Lock, Key, Fingerprint,
    Eye, Database, CheckCircle, ArrowRight,
    Users, Building2, Award, Globe, Sparkles,
    ChevronRight, Play, Layers, Timer, Cpu
} from 'lucide-react'

// DESIGN CONCEPT: "Aurora Shield"
// Inspired by: Linear, Vercel, Stripe, Loom
// Theme: Light cream/warm with vibrant gradient accents
// Features: Smooth scroll animations, morphing shapes, parallax

export default function SampleDesign3Page() {
    const [scrollY, setScrollY] = useState(0)
    const [isVisible, setIsVisible] = useState<{ [key: string]: boolean }>({})

    useEffect(() => {
        const handleScroll = () => setScrollY(window.scrollY)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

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
        <main className="min-h-screen bg-[#FAFAF8] text-[#1a1a1a] overflow-hidden">
            {/* Animated gradient blob background */}
            <div className="fixed inset-0 -z-10 overflow-hidden">
                {/* Base warm cream */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#FEFDFB] to-[#F5F3EF]" />

                {/* Animated gradient blobs */}
                <div
                    className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] rounded-full opacity-40 blur-3xl animate-blob"
                    style={{ background: 'radial-gradient(circle, #E8D5B7 0%, transparent 70%)' }}
                />
                <div
                    className="absolute bottom-[-20%] left-[-10%] w-[700px] h-[700px] rounded-full opacity-30 blur-3xl animate-blob animation-delay-2000"
                    style={{ background: 'radial-gradient(circle, #C7D2E8 0%, transparent 70%)' }}
                />
                <div
                    className="absolute top-[30%] left-[40%] w-[500px] h-[500px] rounded-full opacity-20 blur-3xl animate-blob animation-delay-4000"
                    style={{ background: 'radial-gradient(circle, #D4E8D7 0%, transparent 70%)' }}
                />
            </div>

            {/* Floating Navigation */}
            <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50">
                <div className="flex items-center gap-2 px-2 py-2 rounded-2xl bg-white/80 backdrop-blur-xl border border-[#e5e3df] shadow-lg shadow-black/[0.03]">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 pl-2 pr-4">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2D3436] to-[#636E72] flex items-center justify-center">
                            <Shield className="h-4 w-4 text-white" strokeWidth={2.5} />
                        </div>
                        <span className="text-sm font-semibold">Kavach</span>
                    </Link>

                    <div className="w-px h-6 bg-[#e5e3df]" />

                    {/* Nav Links */}
                    <div className="flex items-center">
                        {['Product', 'Pricing', 'About'].map((item) => (
                            <button
                                key={item}
                                className="px-4 py-2 text-[13px] font-medium text-[#636E72] hover:text-[#1a1a1a] transition"
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    <div className="w-px h-6 bg-[#e5e3df]" />

                    {/* CTA */}
                    <button className="px-5 py-2 rounded-xl bg-[#1a1a1a] text-white text-[13px] font-medium hover:bg-[#2d2d2d] transition">
                        Get Started
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center pt-20 px-6">
                <div className="mx-auto max-w-5xl text-center">
                    {/* Animated badge */}
                    <div
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#e5e3df] shadow-sm mb-8 animate-fade-in-up"
                    >
                        <span className="flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span className="text-xs font-medium text-[#636E72]">India's #1 Privacy Platform · DPDP 2026 Ready</span>
                    </div>

                    {/* Main headline with gradient */}
                    <h1
                        className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] mb-8 animate-fade-in-up animation-delay-200"
                    >
                        <span className="text-[#1a1a1a]">Security that feels</span>
                        <br />
                        <span className="bg-gradient-to-r from-[#667EEA] via-[#764BA2] to-[#F093A0] bg-clip-text text-transparent">
                            invisible
                        </span>
                    </h1>

                    {/* Subheadline */}
                    <p
                        className="text-lg text-[#636E72] max-w-xl mx-auto mb-12 leading-relaxed animate-fade-in-up animation-delay-400"
                    >
                        Stop customer data leaks from staff phones.
                        Military-grade protection, beautifully simple.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20 animate-fade-in-up animation-delay-600">
                        <button className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#1a1a1a] text-white font-semibold hover:bg-[#2d2d2d] transition shadow-xl shadow-black/10">
                            Start free trial
                            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                        </button>
                        <button className="group flex items-center gap-2 px-6 py-4 rounded-2xl text-[#636E72] font-medium hover:text-[#1a1a1a] transition">
                            <div className="w-10 h-10 rounded-full bg-white border border-[#e5e3df] flex items-center justify-center shadow-sm group-hover:shadow-md transition">
                                <Play className="h-4 w-4 text-[#1a1a1a] ml-0.5" />
                            </div>
                            See how it works
                        </button>
                    </div>

                    {/* Hero visual - 3D card stack */}
                    <div
                        className="relative mx-auto max-w-3xl animate-fade-in-up animation-delay-800"
                        style={{ perspective: '1000px' }}
                    >
                        {/* Main dashboard card */}
                        <div
                            className="relative rounded-3xl bg-white border border-[#e5e3df] shadow-2xl shadow-black/[0.08] overflow-hidden"
                            style={{
                                transform: `rotateX(${Math.min(scrollY * 0.02, 8)}deg)`,
                                transformOrigin: 'top center'
                            }}
                        >
                            {/* Mock dashboard header */}
                            <div className="flex items-center gap-2 px-6 py-4 border-b border-[#f0eeeb]">
                                <div className="flex gap-1.5">
                                    <div className="w-3 h-3 rounded-full bg-[#FF5F57]" />
                                    <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                                    <div className="w-3 h-3 rounded-full bg-[#28CA41]" />
                                </div>
                                <div className="flex-1 flex justify-center">
                                    <div className="px-4 py-1 rounded-lg bg-[#f5f3ef] text-[10px] text-[#636E72]">
                                        dashboard.kavachprivacy.com
                                    </div>
                                </div>
                            </div>

                            {/* Dashboard content */}
                            <div className="p-8 bg-gradient-to-b from-white to-[#FAFAF8]">
                                <div className="grid grid-cols-3 gap-4 mb-6">
                                    {[
                                        { label: 'Protected Docs', value: '12,847', color: 'emerald' },
                                        { label: 'Auto Wiped', value: '3,291', color: 'blue' },
                                        { label: 'Staff Devices', value: '24', color: 'purple' },
                                    ].map((stat, i) => (
                                        <div key={i} className="p-4 rounded-2xl bg-white border border-[#e5e3df]">
                                            <div className="text-2xl font-bold text-[#1a1a1a] mb-1">{stat.value}</div>
                                            <div className="text-xs text-[#636E72]">{stat.label}</div>
                                        </div>
                                    ))}
                                </div>

                                {/* Activity feed mock */}
                                <div className="space-y-3">
                                    {[
                                        { icon: Shield, text: 'Aadhaar detected & secured', time: '2m ago', color: 'bg-emerald-50 text-emerald-600' },
                                        { icon: Lock, text: 'Gallery wipe completed', time: '5m ago', color: 'bg-blue-50 text-blue-600' },
                                        { icon: Eye, text: 'PAN card uploaded to vault', time: '12m ago', color: 'bg-purple-50 text-purple-600' },
                                    ].map((item, i) => (
                                        <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#e5e3df]">
                                            <div className={`w-8 h-8 rounded-lg ${item.color} flex items-center justify-center`}>
                                                <item.icon className="h-4 w-4" />
                                            </div>
                                            <span className="flex-1 text-sm text-[#1a1a1a]">{item.text}</span>
                                            <span className="text-xs text-[#999]">{item.time}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Floating badges */}
                        <div className="absolute -left-8 top-1/4 p-3 rounded-2xl bg-white border border-[#e5e3df] shadow-lg animate-float">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#667EEA] to-[#764BA2] flex items-center justify-center">
                                    <Fingerprint className="h-4 w-4 text-white" />
                                </div>
                                <div className="pr-2">
                                    <div className="text-[10px] text-[#636E72]">Biometric</div>
                                    <div className="text-xs font-semibold">Protected</div>
                                </div>
                            </div>
                        </div>

                        <div className="absolute -right-8 top-1/3 p-3 rounded-2xl bg-white border border-[#e5e3df] shadow-lg animate-float animation-delay-1000">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                                    <CheckCircle className="h-4 w-4 text-white" />
                                </div>
                                <div className="pr-2">
                                    <div className="text-[10px] text-[#636E72]">DPDP 2026</div>
                                    <div className="text-xs font-semibold text-emerald-600">Compliant</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Trust Section */}
            <section className="py-16 px-6">
                <div className="mx-auto max-w-5xl">
                    <p className="text-center text-xs font-medium text-[#999] uppercase tracking-widest mb-8">
                        Protecting businesses across India
                    </p>
                    <div className="flex flex-wrap justify-center items-center gap-x-12 gap-y-4 text-[#999]">
                        {['🏥 Hospitals', '🏦 NBFCs', '🎓 Schools', '🏠 Real Estate', '💎 Jewelry', '⚖️ Law Firms'].map((item) => (
                            <span key={item} className="text-sm font-medium hover:text-[#1a1a1a] transition cursor-default">
                                {item}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features - Horizontal Scroll Cards */}
            <section id="features" data-animate className="py-24 px-6">
                <div className="mx-auto max-w-6xl">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#e5e3df] text-xs font-medium text-[#636E72] mb-4">
                            <Sparkles className="h-3 w-3" />
                            Features
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-bold tracking-tight mb-4">
                            How <span className="bg-gradient-to-r from-[#667EEA] to-[#764BA2] bg-clip-text text-transparent">Kavach</span> protects you
                        </h2>
                    </div>

                    {/* Feature cards */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            {
                                icon: Cpu,
                                title: 'On-Device AI',
                                description: 'Smart detection runs locally. Zero data leaves your device.',
                                gradient: 'from-[#667EEA] to-[#764BA2]'
                            },
                            {
                                icon: Lock,
                                title: 'Zero-Knowledge Vault',
                                description: 'AES-256 encryption. Even we cannot access your data.',
                                gradient: 'from-[#11998E] to-[#38EF7D]'
                            },
                            {
                                icon: Timer,
                                title: 'Auto Gallery Wipe',
                                description: 'Secure cloud transfer, then automatic local deletion.',
                                gradient: 'from-[#F093A0] to-[#F5576C]'
                            },
                            {
                                icon: Globe,
                                title: 'Indian Sovereign Cloud',
                                description: 'Your data stays in India. Compliant with local laws.',
                                gradient: 'from-[#4FACFE] to-[#00F2FE]'
                            },
                            {
                                icon: Layers,
                                title: 'Immutable Audit Trail',
                                description: 'Every action logged. Tamper-proof. Regulator-ready.',
                                gradient: 'from-[#FA709A] to-[#FEE140]'
                            },
                            {
                                icon: Users,
                                title: 'Team Management',
                                description: 'Role-based access. Know who touched what, when.',
                                gradient: 'from-[#A8EDEA] to-[#FED6E3]'
                            },
                        ].map((feature, i) => (
                            <div
                                key={i}
                                className={`group p-6 rounded-3xl bg-white border border-[#e5e3df] hover:shadow-xl hover:shadow-black/[0.05] transition-all duration-300 hover:-translate-y-1 ${isVisible['features'] ? 'animate-fade-in-up' : 'opacity-0'}`}
                                style={{ animationDelay: `${i * 100}ms` }}
                            >
                                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 group-hover:scale-110 transition`}>
                                    <feature.icon className="h-5 w-5 text-white" />
                                </div>
                                <h3 className="text-lg font-bold mb-2 text-[#1a1a1a]">{feature.title}</h3>
                                <p className="text-sm text-[#636E72] leading-relaxed">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats - Animated counters */}
            <section className="py-20 px-6 bg-[#1a1a1a]">
                <div className="mx-auto max-w-5xl">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { value: '7.5L+', label: 'MSMEs Protected' },
                            { value: '₹50Cr+', label: 'Fines Prevented' },
                            { value: '99.9%', label: 'Uptime SLA' },
                            { value: '0', label: 'Data Breaches' },
                        ].map((stat, i) => (
                            <div key={i} className="text-center">
                                <div className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-white to-[#999] bg-clip-text text-transparent mb-2">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-[#636E72]">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing */}
            <section className="py-24 px-6">
                <div className="mx-auto max-w-4xl">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-bold tracking-tight mb-4">
                            Simple, transparent pricing
                        </h2>
                        <p className="text-[#636E72]">Start free. Scale as you grow.</p>
                    </div>

                    <div className="grid lg:grid-cols-3 gap-6">
                        {/* Basic */}
                        <div className="p-6 rounded-3xl bg-white border border-[#e5e3df]">
                            <div className="text-sm font-medium text-[#636E72] mb-1">Basic</div>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-bold">₹499</span>
                                <span className="text-[#999]">/mo</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                {['3 Staff Devices', '100 Doc Vault', 'Daily Wipe', 'Email Support'].map((f) => (
                                    <li key={f} className="flex items-center gap-2 text-sm text-[#636E72]">
                                        <CheckCircle className="h-4 w-4 text-[#999]" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl border border-[#e5e3df] text-sm font-semibold hover:bg-[#f5f3ef] transition">
                                Get Started
                            </button>
                        </div>

                        {/* Premium */}
                        <div className="relative p-6 rounded-3xl bg-gradient-to-b from-[#667EEA]/10 to-[#764BA2]/10 border-2 border-[#667EEA]/30">
                            <div className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-gradient-to-r from-[#667EEA] to-[#764BA2] text-[11px] font-bold text-white">
                                POPULAR
                            </div>
                            <div className="text-sm font-medium text-[#667EEA] mb-1">Premium</div>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-bold">₹999</span>
                                <span className="text-[#999]">/mo</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                {['10 Staff Devices', 'Unlimited Vault', 'Hourly Wipe', 'WhatsApp Support', 'Gold Badge'].map((f) => (
                                    <li key={f} className="flex items-center gap-2 text-sm text-[#1a1a1a]">
                                        <CheckCircle className="h-4 w-4 text-[#667EEA]" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl bg-gradient-to-r from-[#667EEA] to-[#764BA2] text-sm font-bold text-white hover:opacity-90 transition">
                                Start Free Trial
                            </button>
                        </div>

                        {/* Enterprise */}
                        <div className="p-6 rounded-3xl bg-white border border-[#e5e3df]">
                            <div className="text-sm font-medium text-[#636E72] mb-1">Enterprise</div>
                            <div className="flex items-baseline gap-1 mb-6">
                                <span className="text-4xl font-bold">Custom</span>
                            </div>
                            <ul className="space-y-3 mb-8">
                                {['Unlimited Staff', 'Custom Policies', 'Dedicated Manager', 'SLA Guarantee', 'API Access'].map((f) => (
                                    <li key={f} className="flex items-center gap-2 text-sm text-[#636E72]">
                                        <CheckCircle className="h-4 w-4 text-[#999]" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl border border-[#e5e3df] text-sm font-semibold hover:bg-[#f5f3ef] transition">
                                Contact Sales
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-24 px-6">
                <div className="mx-auto max-w-3xl text-center">
                    <h2 className="text-4xl lg:text-5xl font-bold tracking-tight mb-6">
                        Ready to protect your business?
                    </h2>
                    <p className="text-lg text-[#636E72] mb-10">
                        Join thousands of Indian MSMEs securing their customer data.
                    </p>
                    <button className="group inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#1a1a1a] text-white font-semibold hover:bg-[#2d2d2d] transition shadow-xl shadow-black/10">
                        Get started for free
                        <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition" />
                    </button>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-6 border-t border-[#e5e3df]">
                <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#2D3436] to-[#636E72] flex items-center justify-center">
                            <Shield className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
                        </div>
                        <span className="text-sm font-medium text-[#636E72]">Privacy Kavach</span>
                    </div>
                    <div className="flex items-center gap-8 text-xs text-[#999]">
                        <Link href="#" className="hover:text-[#1a1a1a] transition">Privacy</Link>
                        <Link href="#" className="hover:text-[#1a1a1a] transition">Terms</Link>
                        <Link href="#" className="hover:text-[#1a1a1a] transition">Security</Link>
                        <Link href="#" className="hover:text-[#1a1a1a] transition">Contact</Link>
                    </div>
                    <div className="text-xs text-[#999]">
                        © 2026 Kavach Privacy Technologies
                    </div>
                </div>
            </footer>

            {/* Global Animation Styles */}
            <style jsx global>{`
                @keyframes blob {
                    0%, 100% { transform: translate(0, 0) scale(1); }
                    25% { transform: translate(20px, -30px) scale(1.1); }
                    50% { transform: translate(-20px, 20px) scale(0.95); }
                    75% { transform: translate(30px, 10px) scale(1.05); }
                }
                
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
                
                .animate-blob {
                    animation: blob 20s infinite ease-in-out;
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
                .animation-delay-2000 { animation-delay: 2000ms; }
                .animation-delay-4000 { animation-delay: 4000ms; }
            `}</style>
        </main>
    )
}
