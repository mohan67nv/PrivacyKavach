'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Shield, Lock, Key, Fingerprint, Eye, Database,
    CheckCircle, ArrowRight, Users, Building2, Award,
    Globe, ChevronRight, Play, Zap, Star, Phone,
    FileCheck, Cpu, Timer, Menu, X, Smartphone, Monitor,
    User, Briefcase
} from 'lucide-react'
import KavachLogo from '@/components/KavachLogo'

// DESIGN 6: Original Design-5 Content + Silver/Ghost Colors from Reference
// Light silver background, dark teal cards, cyan/purple accents
// CONTENT UNCHANGED - ONLY COLORS UPDATED

export default function Design6Page() {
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
            {/* Animated gradient blob background - silver/ghost tones */}
            <div className="fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-[#F0F3F6] to-[#E0E5EA]" />

                {/* Animated gradient blobs - silver tones */}
                <div
                    className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] rounded-full opacity-30 blur-3xl animate-blob"
                    style={{ background: 'radial-gradient(circle, #B8C5D0 0%, transparent 70%)' }}
                />
                <div
                    className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full opacity-30 blur-3xl animate-blob animation-delay-2000"
                    style={{ background: 'radial-gradient(circle, #A0B0C0 0%, transparent 70%)' }}
                />
                <div
                    className="absolute top-[40%] left-[50%] w-[400px] h-[400px] rounded-full opacity-20 blur-3xl animate-blob animation-delay-4000"
                    style={{ background: 'radial-gradient(circle, #90A5B5 0%, transparent 70%)' }}
                />
            </div>

            {/* Navigation */}
            <nav className="sticky top-0 z-50 border-b border-slate-300/50 bg-[#E8ECF0]/80 backdrop-blur-xl">
                <div className="mx-auto max-w-7xl px-6 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo - Custom for light background */}
                        <Link href="/" className="flex items-center gap-3">
                            <div className="relative">
                                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 blur-lg opacity-40" />
                                <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
                                    <Shield className="h-5 w-5 text-white" strokeWidth={2.5} />
                                </div>
                            </div>
                            <div>
                                <span className="text-lg font-bold text-slate-800">Privacy Kavach</span>
                            </div>
                        </Link>

                        {/* Desktop Nav */}
                        <div className="hidden lg:flex items-center gap-8">
                            {['Features', 'Security', 'Pricing', 'Enterprise', 'About'].map((item) => (
                                <button
                                    key={item}
                                    className="text-sm font-medium text-slate-600 hover:text-slate-900 transition"
                                >
                                    {item}
                                </button>
                            ))}
                        </div>

                        {/* CTA */}
                        <div className="flex items-center gap-4">
                            <button className="hidden sm:block text-sm font-medium text-slate-600 hover:text-slate-900 transition">
                                Sign In
                            </button>
                            <button className="group relative px-5 py-2.5 rounded-lg overflow-hidden shadow-md shadow-slate-500/20">
                                <div className="absolute inset-0 bg-gradient-to-r from-[#1C2938] to-[#2D4356]" />
                                <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-teal-600 opacity-0 group-hover:opacity-100 transition" />
                                <span className="relative text-sm font-semibold text-white">Start Free</span>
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

            {/* Hero Section - 2 Column Layout */}
            <section className="relative pt-24 pb-16 px-6 overflow-hidden">
                <div className="mx-auto max-w-7xl w-full">
                    <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                        {/* Left - Content */}
                        <div className="space-y-8">


                            {/* Headline */}
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] animate-fade-in-up animation-delay-200">
                                <span className="text-slate-800">Data protection</span>
                                <br />
                                <span className="bg-gradient-to-r from-[#1C2938] via-cyan-700 to-[#2D4356] bg-clip-text text-transparent">
                                    for Indian businesses
                                </span>
                            </h1>

                            {/* Subheadline */}
                            <p className="text-lg text-slate-600 max-w-lg leading-relaxed animate-fade-in-up animation-delay-400">
                                Stop customer document leaks from staff phones. Get DPDP 2026 compliant
                                with military-grade security built for MSMEs.
                            </p>

                            {/* CTAs */}
                            <div className="flex flex-wrap items-center gap-4 animate-fade-in-up animation-delay-600">
                                <button className="group flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-[#1C2938] to-[#2D4356] font-semibold text-white hover:opacity-90 transition shadow-lg shadow-slate-500/25">
                                    Start free trial
                                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                                </button>
                                <button className="group flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-white/60 border border-slate-300 font-semibold text-slate-700 hover:bg-white/80 transition shadow-sm">
                                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
                                        <Play className="h-3 w-3 text-slate-700 ml-0.5" />
                                    </div>
                                    Watch demo
                                </button>
                            </div>

                            {/* Social Proof */}
                            <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-slate-500 animate-fade-in-up animation-delay-800">
                                <div className="flex items-center gap-2">
                                    <div className="flex -space-x-2">
                                        {[...Array(4)].map((_, i) => (
                                            <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-[#1C2938] to-cyan-700 border-2 border-[#E8ECF0]" />
                                        ))}
                                    </div>
                                    <span>7.5L+ businesses</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="flex">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                                        ))}
                                    </div>
                                    <span>4.9/5</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Award className="h-4 w-4 text-emerald-500" />
                                    <span>DPDP Certified</span>
                                </div>
                            </div>
                        </div>

                        {/* Right - Product Visualization Bento Card */}
                        <div className="relative animate-fade-in-up animation-delay-400">
                            {/* Main Bento Card */}
                            <div className="relative rounded-3xl border border-slate-300 bg-gradient-to-b from-white/90 to-slate-100/90 backdrop-blur p-8 shadow-2xl shadow-slate-300/50">
                                {/* Glow Effect */}
                                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-cyan-500/10 to-purple-500/10 blur-xl" />

                                <div className="relative">
                                    {/* POWERFUL Shield with Multiple Layers */}
                                    <div className="relative mx-auto w-36 h-36 mb-8">
                                        {/* Outer pulsing glow */}
                                        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-cyan-500/40 to-teal-500/40 blur-3xl animate-pulse" />

                                        {/* Outer ring */}
                                        <div className="absolute inset-0 rounded-full border-4 border-cyan-400/30 animate-[spin_20s_linear_infinite]" />

                                        {/* Middle ring */}
                                        <div className="absolute inset-3 rounded-full border-2 border-teal-400/40 animate-[spin_15s_linear_infinite_reverse]" />

                                        {/* Inner glowing core */}
                                        <div className="absolute inset-6 rounded-2xl bg-gradient-to-br from-[#1C2938] via-cyan-800 to-[#2D4356] shadow-2xl shadow-cyan-500/30">
                                            {/* Shield with Lock inside */}
                                            <div className="w-full h-full flex items-center justify-center relative">
                                                <Shield className="h-12 w-12 text-cyan-400 absolute" strokeWidth={1.5} />
                                                <Lock className="h-5 w-5 text-white absolute mt-1" strokeWidth={2.5} />
                                            </div>
                                        </div>

                                        {/* Corner accents */}
                                        <div className="absolute top-0 right-0 w-4 h-4 bg-cyan-400 rounded-full animate-ping" />
                                        <div className="absolute bottom-0 left-0 w-3 h-3 bg-teal-400 rounded-full animate-ping animation-delay-1000" />
                                    </div>

                                    {/* Security Features Grid */}
                                    <div className="grid grid-cols-3 gap-3 mb-6">
                                        {[
                                            { icon: Lock, label: 'AES-256', color: 'text-cyan-600 bg-cyan-100' },
                                            { icon: Fingerprint, label: 'Biometric', color: 'text-purple-600 bg-purple-100' },
                                            { icon: Globe, label: 'India Only', color: 'text-teal-600 bg-teal-100' },
                                        ].map((item, i) => (
                                            <div key={i} className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white/80 border border-slate-200 shadow-sm hover:shadow-md transition">
                                                <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center`}>
                                                    <item.icon className="h-5 w-5" />
                                                </div>
                                                <span className="text-[11px] font-medium text-slate-600">{item.label}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Status Indicator */}
                                    <div className="flex items-center justify-center gap-2 text-sm text-emerald-600 py-3 rounded-xl bg-emerald-50 border border-emerald-200">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="font-medium">All systems secure</span>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Badge - DPDP Compliant */}
                            <div className="absolute -top-4 -right-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-xl animate-float">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
                                        <CheckCircle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-medium text-slate-500">DPDP 2026</div>
                                        <div className="text-sm font-bold text-emerald-600">Compliant</div>
                                    </div>
                                </div>
                            </div>

                            {/* Floating Badge - Zero Knowledge */}
                            <div className="absolute -bottom-4 -left-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-xl animate-float animation-delay-1000">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1C2938] to-cyan-700 flex items-center justify-center">
                                        <Key className="h-5 w-5 text-cyan-400" />
                                    </div>
                                    <div>
                                        <div className="text-[11px] font-medium text-slate-500">Zero-Knowledge</div>
                                        <div className="text-sm font-bold text-slate-800">Encryption</div>
                                    </div>
                                </div>
                            </div>


                        </div>
                    </div>
                </div>
            </section>

            {/* Dashboard Preview Section - Animated */}
            <section className="py-16 px-6">
                <div className="mx-auto max-w-6xl">
                    <div className="text-center mb-10">
                        <p className="text-xs font-medium text-cyan-600 uppercase tracking-widest mb-2">LIVE DASHBOARD</p>
                        <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">See Your Compliance in Real-Time</h2>
                    </div>

                    <div className="relative">
                        {/* Dashboard Card */}
                        <div className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur overflow-hidden shadow-2xl shadow-slate-300/40 hover:shadow-slate-400/50 transition-shadow duration-500">
                            {/* Browser chrome */}
                            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50">
                                <div className="flex gap-1.5">
                                    <div className="w-3 h-3 rounded-full bg-red-400 hover:bg-red-500 transition" />
                                    <div className="w-3 h-3 rounded-full bg-amber-400 hover:bg-amber-500 transition" />
                                    <div className="w-3 h-3 rounded-full bg-emerald-400 hover:bg-emerald-500 transition" />
                                </div>
                                <div className="flex-1 flex justify-center">
                                    <div className="px-4 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-500 shadow-sm">
                                        <span className="text-emerald-500">🔒</span> dashboard.kavachprivacy.com
                                    </div>
                                </div>
                            </div>

                            {/* Dashboard content */}
                            <div className="p-6 sm:p-8 bg-gradient-to-b from-slate-50 to-white">
                                <div className="grid sm:grid-cols-4 gap-4">
                                    {[
                                        { label: 'Documents Secured', value: '24,847', change: '+12%', icon: FileCheck, color: 'text-cyan-600 bg-cyan-50 border-cyan-200' },
                                        { label: 'Auto Wiped', value: '8,291', change: '+8%', icon: Timer, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
                                        { label: 'Staff Protected', value: '156', change: '+3', icon: Users, color: 'text-purple-600 bg-purple-50 border-purple-200' },
                                        { label: 'Compliance Score', value: '98%', change: '+5%', icon: Award, color: 'text-amber-600 bg-amber-50 border-amber-200' },
                                    ].map((stat, i) => (
                                        <div key={i} className={`p-5 rounded-xl border ${stat.color.split(' ')[2]} bg-white shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 group`}>
                                            <div className="flex items-center justify-between mb-4">
                                                <div className={`w-10 h-10 rounded-xl ${stat.color.split(' ').slice(0, 2).join(' ')} flex items-center justify-center group-hover:scale-110 transition`}>
                                                    <stat.icon className="h-5 w-5" />
                                                </div>
                                                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">{stat.change}</span>
                                            </div>
                                            <div className="text-3xl font-bold text-slate-800 mb-1">{stat.value}</div>
                                            <div className="text-sm text-slate-500">{stat.label}</div>
                                        </div>
                                    ))}
                                </div>

                                {/* Activity Graph Placeholder */}
                                <div className="mt-6 p-6 rounded-xl bg-slate-50 border border-slate-100">
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-sm font-semibold text-slate-700">Weekly Activity</span>
                                        <span className="text-xs text-emerald-600 font-medium">↑ 23% from last week</span>
                                    </div>
                                    <div className="flex items-end gap-2 h-20">
                                        {[40, 65, 45, 80, 55, 90, 70].map((height, i) => (
                                            <div key={i} className="flex-1 group">
                                                <div
                                                    className="bg-gradient-to-t from-cyan-500 to-teal-400 rounded-t-sm group-hover:from-cyan-600 group-hover:to-teal-500 transition-all duration-300"
                                                    style={{ height: `${height}%` }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-between mt-2 text-[10px] text-slate-400">
                                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                                            <span key={day}>{day}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Floating badges */}
                        <div className="absolute -left-4 top-1/4 p-3 rounded-2xl bg-white border border-slate-200 shadow-lg animate-float hidden lg:block">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1C2938] to-[#2D4356] flex items-center justify-center">
                                    <Fingerprint className="h-4 w-4 text-cyan-400" />
                                </div>
                                <div className="pr-2">
                                    <div className="text-[10px] text-slate-500">Biometric</div>
                                    <div className="text-xs font-semibold text-slate-800">Protected</div>
                                </div>
                            </div>
                        </div>

                        <div className="absolute -right-4 top-1/3 p-3 rounded-2xl bg-white border border-slate-200 shadow-lg animate-float animation-delay-1000 hidden lg:block">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
                                    <CheckCircle className="h-4 w-4 text-white" />
                                </div>
                                <div className="pr-2">
                                    <div className="text-[10px] text-slate-500">DPDP 2026</div>
                                    <div className="text-xs font-semibold text-emerald-600">Compliant</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Industries - All 13 */}
            <section className="py-16 px-6 border-y border-slate-300/50">
                <div className="mx-auto max-w-6xl">
                    <p className="text-center text-xs font-medium text-slate-500 uppercase tracking-widest mb-8">
                        Built for 13+ Industries
                    </p>
                    <div className="flex flex-wrap justify-center items-center gap-3">
                        {[
                            { icon: '🧪', name: 'Diagnostic Labs' },
                            { icon: '🏥', name: 'Hospitals' },
                            { icon: '📋', name: 'CA Firms' },
                            { icon: '✈️', name: 'Visa Agents' },
                            { icon: '🏠', name: 'Real Estate' },
                            { icon: '💎', name: 'Jewelry' },
                            { icon: '🏦', name: 'NBFCs' },
                            { icon: '📚', name: 'Coaching Centers' },
                            { icon: '🎓', name: 'Schools' },
                            { icon: '💒', name: 'Marriage Bureaus' },
                            { icon: '🛒', name: 'E-commerce' },
                            { icon: '🚗', name: 'Automotive' },
                            { icon: '💰', name: 'Finance' },
                        ].map((industry) => (
                            <span key={industry.name} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 border border-slate-200 text-sm text-slate-600 hover:shadow-md transition">
                                <span>{industry.icon}</span>
                                {industry.name}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            {/* Partners Count Section */}
            <section className="py-12 px-6">
                <div className="mx-auto max-w-4xl">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="p-6 rounded-2xl bg-white/70 border border-slate-200 text-center shadow-sm hover:shadow-md transition">
                            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <User className="h-6 w-6 text-emerald-600" />
                            </div>
                            <div className="text-3xl font-bold text-slate-800 mb-1">7.5L+</div>
                            <div className="text-sm text-slate-500">Self Businesses</div>
                        </div>
                        <div className="p-6 rounded-2xl bg-white/70 border border-slate-200 text-center shadow-sm hover:shadow-md transition">
                            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-cyan-100 flex items-center justify-center">
                                <Briefcase className="h-6 w-6 text-cyan-600" />
                            </div>
                            <div className="text-3xl font-bold text-slate-800 mb-1">1,200+</div>
                            <div className="text-sm text-slate-500">CA Partners</div>
                        </div>
                        <div className="p-6 rounded-2xl bg-white/70 border border-slate-200 text-center shadow-sm hover:shadow-md transition">
                            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-amber-100 flex items-center justify-center">
                                <Building2 className="h-6 w-6 text-amber-600" />
                            </div>
                            <div className="text-3xl font-bold text-slate-800 mb-1">850+</div>
                            <div className="text-sm text-slate-500">Enterprise</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Two Products, One Solution */}
            <section className="py-24 px-6 bg-white/40">
                <div className="mx-auto max-w-6xl">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4 text-slate-800">Two Products, One Solution</h2>
                        <p className="text-lg text-slate-500">Mobile app for staff, Web dashboard for management</p>
                    </div>

                    <div className="grid gap-8 lg:grid-cols-2">
                        {/* Mobile App */}
                        <div className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur p-8 shadow-sm hover:shadow-lg transition">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-14 h-14 rounded-xl bg-emerald-100 flex items-center justify-center">
                                    <Smartphone className="h-7 w-7 text-emerald-600" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800">Kavach Mobile App</h3>
                                    <p className="text-slate-500">For Staff Devices</p>
                                </div>
                            </div>
                            <ul className="space-y-3 mb-6">
                                {[
                                    'C++ native gallery scanner (zero battery drain)',
                                    'Auto-detect Aadhaar, PAN, Medical Reports',
                                    'Instant vault & wipe from gallery',
                                    'WhatsApp consent collection',
                                    'Works offline - syncs when online',
                                ].map((feature) => (
                                    <li key={feature} className="flex items-start gap-2 text-slate-600">
                                        <CheckCircle className="h-5 w-5 mt-0.5 text-emerald-500 shrink-0" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                            <div className="flex gap-3">
                                <button className="flex-1 rounded-lg bg-slate-100 py-3 text-center font-medium text-slate-700 hover:bg-slate-200 transition">
                                    📱 iOS App
                                </button>
                                <button className="flex-1 rounded-lg bg-slate-100 py-3 text-center font-medium text-slate-700 hover:bg-slate-200 transition">
                                    🤖 Android App
                                </button>
                            </div>
                        </div>

                        {/* Web Dashboard */}
                        <div className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur p-8 shadow-sm hover:shadow-lg transition">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-14 h-14 rounded-xl bg-cyan-100 flex items-center justify-center">
                                    <Monitor className="h-7 w-7 text-cyan-600" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800">Kavach Dashboard</h3>
                                    <p className="text-slate-500">For Owners, CAs, Enterprise</p>
                                </div>
                            </div>
                            <ul className="space-y-3 mb-6">
                                {[
                                    'Fleet view of all staff compliance',
                                    'Real-time privacy health monitoring',
                                    'One-click government audit reports',
                                    'Team & department management',
                                    'CA partner portal for multi-client view',
                                ].map((feature) => (
                                    <li key={feature} className="flex items-start gap-2 text-slate-600">
                                        <CheckCircle className="h-5 w-5 mt-0.5 text-cyan-500 shrink-0" />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#1C2938] to-[#2D4356] py-3 font-medium text-white hover:opacity-90 transition shadow-lg">
                                Access Dashboard <ArrowRight className="h-4 w-4" />
                            </button>
                        </div>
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
                            Enterprise Security for <span className="text-cyan-700">Every Business</span>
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
                                gradient: 'from-cyan-600 to-teal-600'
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
                                gradient: 'from-[#1C2938] to-cyan-700'
                            }
                        ].map((feature, idx) => (
                            <div
                                key={idx}
                                className={`group relative p-6 rounded-2xl bg-white/70 backdrop-blur border border-slate-200 hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-1 transition-all duration-300 ${isVisible['enterprise'] ? 'animate-fade-in-up' : 'opacity-0'}`}
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                {/* Icon */}
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} p-0.5 mb-5 group-hover:scale-110 transition`}>
                                    <div className="w-full h-full rounded-xl bg-white/90 flex items-center justify-center">
                                        <feature.icon className="h-5 w-5 text-slate-700" />
                                    </div>
                                </div>

                                {/* Content */}
                                <h3 className="text-base font-semibold mb-2 text-slate-800 group-hover:text-cyan-700 transition">
                                    {feature.title}
                                </h3>
                                <p className="text-sm text-slate-500 leading-relaxed">
                                    {feature.description}
                                </p>

                                {/* Arrow */}
                                <ChevronRight className="absolute bottom-6 right-6 h-4 w-4 text-slate-300 group-hover:text-cyan-600 group-hover:translate-x-1 transition-all" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Stats Banner */}
            <section className="py-16 px-6 bg-gradient-to-r from-[#1C2938] via-[#2D4356] to-[#1C2938]">
                <div className="mx-auto max-w-5xl">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
                        {[
                            { value: '7.5L+', label: 'Businesses Protected' },
                            { value: '₹50Cr+', label: 'Potential Fines Saved' },
                            { value: '99.9%', label: 'Uptime Guarantee' },
                            { value: '0', label: 'Data Breaches' },
                        ].map((stat, i) => (
                            <div key={i}>
                                <div className="text-4xl lg:text-5xl font-bold text-cyan-400 mb-2">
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
                                className={`p-6 rounded-2xl bg-white/70 backdrop-blur border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 ${isVisible['testimonials'] ? 'animate-fade-in-up' : 'opacity-0'}`}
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
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1C2938] to-cyan-700 flex items-center justify-center text-white font-bold text-sm">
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
                                {['3 Staff Devices', '100 Document Vault', 'Daily Wipe Schedule', 'Email Support', 'Standard Badge'].map((f) => (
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

                        {/* Premium */}
                        <div className="relative p-8 rounded-2xl bg-gradient-to-b from-[#1C2938] to-[#2D4356] text-white shadow-2xl">
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-cyan-500 to-teal-500 text-xs font-bold text-white shadow-lg">
                                MOST POPULAR
                            </div>
                            <div className="text-sm font-medium text-cyan-400 mb-2">Premium</div>
                            <div className="flex items-baseline gap-1 mb-2">
                                <span className="text-5xl font-bold text-white">₹999</span>
                                <span className="text-slate-400">/mo</span>
                            </div>
                            <p className="text-sm text-slate-300 mb-8">For growing teams</p>
                            <ul className="space-y-4 mb-8">
                                {['10 Staff Devices', 'Unlimited Vault', 'Hourly Wipe Schedule', 'WhatsApp Support', 'Gold Verified Badge', 'Priority Onboarding'].map((f) => (
                                    <li key={f} className="flex items-center gap-3 text-sm text-slate-200">
                                        <CheckCircle className="h-4 w-4 text-cyan-400" />
                                        {f}
                                    </li>
                                ))}
                            </ul>
                            <button className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 font-bold text-white hover:opacity-90 transition shadow-lg shadow-cyan-500/25">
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
                                {['Unlimited Staff', 'Custom Retention', 'Dedicated Manager', 'SLA Guarantee', 'API Access', 'Custom Integration'].map((f) => (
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
                    <div className="relative p-12 sm:p-16 rounded-3xl bg-gradient-to-br from-[#1C2938] via-[#2D4356] to-[#1C2938] text-center overflow-hidden shadow-2xl">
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
                                <button className="group w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-slate-900 font-semibold hover:bg-slate-100 transition shadow-lg">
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
            <footer className="py-12 px-6 border-t border-slate-300/50 bg-white/40">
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
                                            <Link href="#" className="text-sm text-slate-500 hover:text-cyan-700 transition">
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
