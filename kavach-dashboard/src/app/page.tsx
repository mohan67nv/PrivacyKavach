'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    ArrowRight,
    Shield,
    Lock,
    FileCheck,
    Users,
    Building2,
    Briefcase,
    User,
    CheckCircle,
    ChevronDown,
    Phone,
    Mail,
    MessageCircle,
    Smartphone,
    Monitor,
    Zap,
    Clock,
    Star,
    Award,
    Key,
    Fingerprint,
    Eye,
    Database,
    Globe,
    ChevronRight,
    Play,
    Timer,
    Cpu,
    Menu,
    X
} from 'lucide-react'

export default function HomePage() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    return (
        <main className="min-h-screen bg-gradient-to-b from-[#E8ECF0] to-[#D8DEE4] text-slate-800 antialiased">
            {/* Animated gradient blob background - silver/ghost tones */}
            <div className="fixed inset-0 -z-10 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-[#F0F3F6] to-[#E0E5EA]" />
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
                <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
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

                    <div className="hidden md:flex items-center gap-8">
                        <a href="#about" className="text-slate-600 hover:text-slate-900 transition">About</a>
                        <a href="#products" className="text-slate-600 hover:text-slate-900 transition">Products</a>
                        <a href="#pricing" className="text-slate-600 hover:text-slate-900 transition">Pricing</a>
                        <a href="#faq" className="text-slate-600 hover:text-slate-900 transition">FAQ</a>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link href="/login" className="text-slate-600 hover:text-slate-900 transition px-4 py-2">
                            Login
                        </Link>
                        <Link
                            href="/register"
                            className="rounded-lg bg-gradient-to-r from-[#1C2938] to-[#2D4356] px-4 py-2 font-medium text-white hover:opacity-90 transition shadow-lg"
                        >
                            Get Started
                        </Link>
                        <button
                            className="md:hidden p-2"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        >
                            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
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
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] animate-fade-in-up">
                                <span className="text-slate-800">Data protection</span>
                                <br />
                                <span className="bg-gradient-to-r from-[#1C2938] via-cyan-700 to-[#2D4356] bg-clip-text text-transparent">
                                    for Indian businesses
                                </span>
                            </h1>

                            {/* Subheadline */}
                            <p className="text-lg text-slate-600 max-w-lg leading-relaxed">
                                Stop customer document leaks from staff phones. Get DPDP 2026 compliant
                                with military-grade security built for MSMEs.
                            </p>

                            {/* CTAs */}
                            <div className="flex flex-wrap items-center gap-4">
                                <Link
                                    href="/register"
                                    className="group flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-[#1C2938] to-[#2D4356] font-semibold text-white hover:opacity-90 transition shadow-lg shadow-slate-500/25"
                                >
                                    Start free trial
                                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                                </Link>
                                <Link
                                    href="/architecture"
                                    className="group flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-white/60 border border-slate-300 font-semibold text-slate-700 hover:bg-white/80 transition shadow-sm"
                                >
                                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
                                        <Play className="h-3 w-3 text-slate-700 ml-0.5" />
                                    </div>
                                    See How It Works
                                </Link>
                            </div>

                            {/* Social Proof */}
                            <div className="flex flex-wrap items-center gap-6 pt-4 text-sm text-slate-500">
                                <div className="flex items-center gap-2">
                                    <div className="flex -space-x-2">
                                        {[...Array(4)].map((_, i) => (
                                            <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-[#1C2938] to-cyan-700 border-2 border-[#E8ECF0]" />
                                        ))}
                                    </div>
                                    <span>7.5 Lakh+ businesses</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="flex">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className="h-4 w-4 text-amber-400 fill-amber-400" />
                                        ))}
                                    </div>
                                    <span className="ml-1">4.9/5</span>
                                </div>
                                <div className="flex items-center gap-1">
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
                            <div className="absolute -top-4 -right-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-xl animate-float hidden lg:block">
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
                            <div className="absolute -bottom-4 -left-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-xl animate-float animation-delay-1000 hidden lg:block">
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

                                {/* Activity Graph */}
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

            {/* About Section */}
            <section id="about" className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
                <div className="grid gap-12 lg:grid-cols-2 items-center">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-800 sm:text-4xl">
                            Why Privacy Kavach?
                        </h2>
                        <p className="mt-4 text-lg text-slate-600">
                            Under the <strong className="text-slate-800">DPDP Act 2026</strong>, businesses that collect customer IDs
                            (Aadhaar, PAN, Medical Reports) face fines up to ₹250 Crore if data is leaked
                            from staff phones.
                        </p>
                        <p className="mt-4 text-lg text-slate-600">
                            <strong className="text-cyan-700">Kavach</strong> is your legal shield. Our C++ native scanner
                            automatically detects, encrypts, and vaults sensitive documents - removing them
                            from staff galleries instantly.
                        </p>
                        <div className="mt-8 grid grid-cols-2 gap-4">
                            <div className="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                                <p className="text-3xl font-bold text-cyan-700">7.5 Cr+</p>
                                <p className="text-sm text-slate-500">MSMEs at Risk in India</p>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                                <p className="text-3xl font-bold text-emerald-600">₹250 Cr</p>
                                <p className="text-sm text-slate-500">Maximum Penalty per Breach</p>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <FeatureCard
                            icon={<Shield className="h-6 w-6" />}
                            title="Auto-Detection"
                            description="AI-powered scanner monitors gallery for PII documents"
                        />
                        <FeatureCard
                            icon={<Lock className="h-6 w-6" />}
                            title="Military Encryption"
                            description="ChaCha20-Poly1305 encryption on device"
                        />
                        <FeatureCard
                            icon={<FileCheck className="h-6 w-6" />}
                            title="Consent Management"
                            description="WhatsApp bot collects consent in 22 languages"
                        />
                        <FeatureCard
                            icon={<Users className="h-6 w-6" />}
                            title="Blind Vault"
                            description="Staff privacy protected from admin oversight"
                        />
                    </div>
                </div>
            </section>

            {/* Security Section */}
            <section id="security" className="bg-white/40 px-6 py-24 lg:px-8">
                <div className="mx-auto max-w-7xl">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-slate-800 sm:text-4xl">Enterprise-Grade Security</h2>
                        <p className="mt-4 text-lg text-slate-500">Multi-layered protection for staff, business, and cloud</p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
                        <div className="rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm hover:shadow-md transition">
                            <div className="mb-3 inline-flex rounded-lg bg-emerald-100 p-3 text-emerald-600">
                                <Zap className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 font-semibold text-slate-800">On-Device AI</h3>
                            <p className="text-sm text-slate-500">Smart detection runs locally on your staff's phones. Zero data leaves the device.</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm hover:shadow-md transition">
                            <div className="mb-3 inline-flex rounded-lg bg-blue-100 p-3 text-blue-600">
                                <Lock className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 font-semibold text-slate-800">Military-Grade Encryption</h3>
                            <p className="text-sm text-slate-500">Bank-level security at rest and in transit. Your data is always protected.</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm hover:shadow-md transition">
                            <div className="mb-3 inline-flex rounded-lg bg-cyan-100 p-3 text-cyan-600">
                                <Users className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 font-semibold text-slate-800">Privacy by Design</h3>
                            <p className="text-sm text-slate-500">AI learns without exposing your data. Staff privacy remains protected.</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm hover:shadow-md transition">
                            <div className="mb-3 inline-flex rounded-lg bg-amber-100 p-3 text-amber-600">
                                <Building2 className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 font-semibold text-slate-800">Indian Sovereign Cloud</h3>
                            <p className="text-sm text-slate-500">Data stays in India. Never crosses borders. Full DPDP 2026 compliance.</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm hover:shadow-md transition">
                            <div className="mb-3 inline-flex rounded-lg bg-purple-100 p-3 text-purple-600">
                                <FileCheck className="h-6 w-6" />
                            </div>
                            <h3 className="mb-2 font-semibold text-slate-800">Tamper-Proof Audit Trail</h3>
                            <p className="text-sm text-slate-500">Complete activity logs for regulatory compliance. Cannot be deleted or modified.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Products Section */}
            <section id="products" className="px-6 py-24 lg:px-8">
                <div className="mx-auto max-w-7xl">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-slate-800 sm:text-4xl">Two Products, One Solution</h2>
                        <p className="mt-4 text-lg text-slate-500">Mobile app for staff, Web dashboard for management</p>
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
                            <Link
                                href="/register"
                                className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#1C2938] to-[#2D4356] py-3 font-medium text-white hover:opacity-90 transition shadow-lg"
                            >
                                Access Dashboard <ArrowRight className="h-4 w-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="mx-auto max-w-7xl px-6 py-24 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-slate-800 sm:text-4xl">Simple, Transparent Pricing</h2>
                    <p className="mt-4 text-lg text-slate-500">Choose the plan that fits your business</p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Solo Owner */}
                    <div className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur p-6 shadow-sm hover:shadow-md transition">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="rounded-lg bg-emerald-100 p-2">
                                <User className="h-6 w-6 text-emerald-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-slate-800">Solo Owner</h3>
                                <p className="text-sm text-slate-500">Shops, Clinics, Freelancers</p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold text-slate-800">₹499</span>
                                <span className="text-slate-500">/month</span>
                            </div>
                            <p className="text-sm text-slate-500">Up to 3 staff devices</p>
                        </div>

                        <ul className="space-y-2 mb-6">
                            {['Gallery scanner', '100 doc vault', 'Daily wipe', 'Email support', 'Standard badge'].map((f) => (
                                <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                                    <CheckCircle className="h-4 w-4 text-emerald-500" /> {f}
                                </li>
                            ))}
                        </ul>

                        <div className="border-t border-slate-200 pt-4 mb-4">
                            <p className="text-sm text-amber-600 font-medium">Premium ₹999/mo</p>
                            <p className="text-xs text-slate-500">10 staff, Hourly wipe, WhatsApp support, Gold badge</p>
                        </div>

                        <Link
                            href="/register?role=solo"
                            className="block w-full rounded-lg bg-emerald-100 py-2.5 text-center font-medium text-emerald-700 hover:bg-emerald-200 transition"
                        >
                            Start Free Trial
                        </Link>
                    </div>

                    {/* CA Partner */}
                    <div className="rounded-2xl border-2 border-cyan-500 bg-gradient-to-b from-cyan-50 to-white p-6 relative shadow-lg">
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-600 to-teal-600 px-4 py-1 text-xs font-medium text-white shadow-md">
                            Most Popular
                        </div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="rounded-lg bg-cyan-100 p-2">
                                <Briefcase className="h-6 w-6 text-cyan-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-slate-800">CA Partner</h3>
                                <p className="text-sm text-slate-500">Manage Multiple Clients</p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold text-slate-800">₹499</span>
                                <span className="text-slate-500">/client/month</span>
                            </div>
                            <p className="text-sm text-slate-500">Unlimited clients</p>
                        </div>

                        <ul className="space-y-2 mb-6">
                            {['Fleet dashboard', 'Compliance scores', 'Consent logs', 'Audit reports', 'Partner badge'].map((f) => (
                                <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                                    <CheckCircle className="h-4 w-4 text-cyan-500" /> {f}
                                </li>
                            ))}
                        </ul>

                        <div className="border-t border-cyan-200 pt-4 mb-4">
                            <p className="text-sm text-amber-600 font-medium">Premium ₹999/client</p>
                            <p className="text-xs text-slate-500">Real-time alerts, Doc access, CA Verified Gold Badge</p>
                        </div>

                        <Link
                            href="/register?role=ca"
                            className="block w-full rounded-lg bg-gradient-to-r from-cyan-600 to-teal-600 py-2.5 text-center font-medium text-white hover:opacity-90 transition shadow-md"
                        >
                            Become a Partner
                        </Link>
                    </div>

                    {/* Enterprise */}
                    <div className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur p-6 shadow-sm hover:shadow-md transition">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="rounded-lg bg-amber-100 p-2">
                                <Building2 className="h-6 w-6 text-amber-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-slate-800">Enterprise</h3>
                                <p className="text-sm text-slate-500">Industry-Specific Plans</p>
                            </div>
                        </div>

                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 border border-slate-100">
                                <div className="flex items-center gap-2">
                                    <span>🏥</span>
                                    <span className="text-sm text-slate-600">Hospitals/Diagnostics</span>
                                </div>
                                <span className="text-sm font-bold text-amber-600">₹14,999/mo</span>
                            </div>
                            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 border border-slate-100">
                                <div className="flex items-center gap-2">
                                    <span>🏦</span>
                                    <span className="text-sm text-slate-600">NBFCs/Finance</span>
                                </div>
                                <span className="text-sm font-bold text-amber-600">₹19,999/mo</span>
                            </div>
                            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 border border-slate-100">
                                <div className="flex items-center gap-2">
                                    <span>🎓</span>
                                    <span className="text-sm text-slate-600">Schools/Coaching</span>
                                </div>
                                <span className="text-sm font-bold text-amber-600">₹9,999/mo</span>
                            </div>
                            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 border border-slate-100">
                                <div className="flex items-center gap-2">
                                    <span>🏠</span>
                                    <span className="text-sm text-slate-600">Real Estate</span>
                                </div>
                                <span className="text-sm font-bold text-amber-600">₹12,999/mo</span>
                            </div>
                            <div className="flex justify-between items-center p-2 rounded-lg bg-slate-50 border border-slate-100">
                                <div className="flex items-center gap-2">
                                    <span>💎</span>
                                    <span className="text-sm text-slate-600">Jewelry</span>
                                </div>
                                <span className="text-sm font-bold text-amber-600">₹11,999/mo</span>
                            </div>
                        </div>

                        <ul className="space-y-2 mb-6">
                            {['Department isolation', 'QR staff onboarding', 'Custom wipe policies', 'Dedicated account manager'].map((f) => (
                                <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
                                    <CheckCircle className="h-4 w-4 text-amber-500" /> {f}
                                </li>
                            ))}
                        </ul>

                        <Link
                            href="/register/enterprise"
                            className="block w-full rounded-lg bg-amber-100 py-2.5 text-center font-medium text-amber-700 hover:bg-amber-200 transition"
                        >
                            Get Started
                        </Link>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section id="faq" className="bg-white/40 px-6 py-24 lg:px-8">
                <div className="mx-auto max-w-4xl">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-slate-800 sm:text-4xl">Frequently Asked Questions</h2>
                        <p className="mt-4 text-lg text-slate-500">Everything you need to know about Kavach</p>
                    </div>

                    <div className="space-y-4">
                        <FAQItem
                            question="Why should I pay for Kavach when WhatsApp is free?"
                            answer="WhatsApp is a communication tool; Kavach is a Legal Shield. In 2026, the DPDP Act makes you responsible for any customer data (Aadhaar, reports) on your staff's phones. Kavach automates compliance, saving you from fines of up to ₹250 Crore."
                            category="Business Owner"
                        />
                        <FAQItem
                            question="Will I lose access to my customer's documents?"
                            answer="No. Kavach moves the documents from a staff member's risky 'Phone Gallery' to your Secure Business Vault. You have more control and better organization than ever before."
                            category="Business Owner"
                        />
                        <FAQItem
                            question="Can I manage all my clients from one place?"
                            answer="Yes. The CA Web Command Center gives you a 'Fleet View.' You can monitor the privacy health of 100+ clients (Hospitals, Jewellers, etc.) without having to visit their offices."
                            category="CA Partner"
                        />
                        <FAQItem
                            question="Is Kavach spying on my personal photos and WhatsApp chats?"
                            answer="Absolutely not. Kavach uses 'Secure Enclave' technology that creates a digital wall on your phone. The AI is specifically trained to only detect Work Documents (Aadhaar, Medical Reports). It ignores your selfies, family photos, and private messages."
                            category="Employee"
                        />
                        <FAQItem
                            question="Will this app drain my battery or slow down my phone?"
                            answer="No. Kavach uses Native C++ code—the most efficient tech available in 2026. It runs silently in the background and uses less battery than a standard weather app."
                            category="Employee"
                        />
                        <FAQItem
                            question="Where is the data stored?"
                            answer="Kavach is a 'Sovereign First' platform. All data is stored on Indian Cloud Nodes and never leaves Indian borders, complying with 2026 Data Residency rules."
                            category="Government"
                        />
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
                        {industries.map((industry) => (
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

            {/* CTA Section */}
            <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
                <div className="rounded-2xl bg-gradient-to-r from-[#1C2938] to-[#2D4356] p-12 text-center shadow-2xl">
                    <h2 className="text-3xl font-bold text-white sm:text-4xl">
                        Ready to Protect Your Business?
                    </h2>
                    <p className="mt-4 text-lg text-cyan-100/80">
                        Start your free trial today. No credit card required.
                    </p>
                    <Link
                        href="/register"
                        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-lg font-semibold text-[#1C2938] transition hover:bg-slate-100 shadow-lg"
                    >
                        Get Started Free <ArrowRight className="h-5 w-5" />
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-200 bg-white/60 backdrop-blur px-6 py-12">
                <div className="mx-auto max-w-7xl">
                    <div className="grid gap-8 md:grid-cols-4">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="relative">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md">
                                        <Shield className="h-5 w-5 text-white" strokeWidth={2.5} />
                                    </div>
                                </div>
                                <span className="text-lg font-bold text-slate-800">Privacy Kavach</span>
                            </div>
                            <p className="text-sm text-slate-500">
                                India's first DPDP 2026 compliant privacy platform for MSMEs.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-800 mb-4">Legal & Compliance</h4>
                            <ul className="space-y-2 text-sm text-slate-500">
                                <li><Link href="/privacy" className="hover:text-slate-800">Privacy Policy</Link></li>
                                <li><Link href="/terms" className="hover:text-slate-800">Terms of Service</Link></li>
                                <li><Link href="/grievance" className="hover:text-slate-800">Grievance Redressal</Link></li>
                                <li><Link href="/rights" className="hover:text-slate-800">Data Principal Rights</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-800 mb-4">Resources</h4>
                            <ul className="space-y-2 text-sm text-slate-500">
                                <li><Link href="/trust" className="hover:text-slate-800">Trust Center</Link></li>
                                <li><Link href="/sla" className="hover:text-slate-800">SLA</Link></li>
                                <li><a href="#faq" className="hover:text-slate-800">FAQ</a></li>
                                <li><a href="#pricing" className="hover:text-slate-800">Pricing</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-slate-800 mb-4">Company</h4>
                            <ul className="space-y-2 text-sm text-slate-500">
                                <li><Link href="/about" className="hover:text-slate-800">About Kavach</Link></li>
                                <li><Link href="/impressum" className="hover:text-slate-800">Impressum</Link></li>
                                <li><Link href="/contact" className="hover:text-slate-800">Contact Us</Link></li>
                            </ul>
                        </div>
                    </div>
                    <div className="mt-12 pt-8 border-t border-slate-200 text-center text-sm text-slate-500">
                        <p>© 2026 Kavach Privacy Technologies Pvt. Ltd. All Rights Reserved. | Kavach™ is a registered trademark. | Patent Pending</p>
                        <p className="mt-2">Made with ❤️ for 7.5 Crore Indian MSMEs</p>
                    </div>
                </div>
            </footer>
        </main>
    )
}

function FeatureCard({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode
    title: string
    description: string
}) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white/80 p-5 shadow-sm hover:shadow-md transition">
            <div className="mb-3 inline-flex rounded-lg bg-cyan-100 p-3 text-cyan-600">
                {icon}
            </div>
            <h3 className="mb-2 font-semibold text-slate-800">{title}</h3>
            <p className="text-sm text-slate-500">{description}</p>
        </div>
    )
}

function FAQItem({
    question,
    answer,
    category,
}: {
    question: string
    answer: string
    category: string
}) {
    return (
        <details className="group rounded-xl border border-slate-200 bg-white/80 shadow-sm">
            <summary className="flex cursor-pointer items-center justify-between p-5">
                <div className="flex items-center gap-3">
                    <span className="rounded-full bg-cyan-100 px-2 py-1 text-xs text-cyan-700 font-medium">
                        {category}
                    </span>
                    <span className="font-medium text-slate-800">{question}</span>
                </div>
                <ChevronDown className="h-5 w-5 text-slate-400 transition group-open:rotate-180" />
            </summary>
            <div className="border-t border-slate-200 px-5 py-4 text-slate-600">
                {answer}
            </div>
        </details>
    )
}

const industries = [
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
]
