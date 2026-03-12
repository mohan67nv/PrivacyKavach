'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Shield, Phone, ArrowRight, CheckCircle, Lock, Key, Eye } from 'lucide-react'

/**
 * =============================================================================
 * KAVACH ENTERPRISE THEME - LOGIN PAGE
 * =============================================================================
 * 
 * Professional, clean login experience with trust indicators.
 * Uses deep navy and subtle gradients to convey security.
 * =============================================================================
 */

export default function EnterpriseLoginPage() {
    const [step, setStep] = useState<'phone' | 'otp'>('phone')
    const [phone, setPhone] = useState('')
    const [otp, setOtp] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault()
        if (phone.length !== 10) {
            setError('Please enter a valid 10-digit phone number')
            return
        }
        setError('')
        setLoading(true)
        await new Promise(r => setTimeout(r, 1500))
        setLoading(false)
        setStep('otp')
    }

    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault()
        if (otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP')
            return
        }
        setError('')
        setLoading(true)
        await new Promise(r => setTimeout(r, 1500))
        setLoading(false)
        // Navigate to dashboard
        window.location.href = '/enterprise-theme'
    }

    return (
        <div className="min-h-screen bg-[#0A1628] flex">
            {/* Left Panel - Branding & Trust */}
            <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                    <div
                        className="absolute inset-0"
                        style={{
                            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)`,
                            backgroundSize: '40px 40px'
                        }}
                    />
                </div>

                {/* Gradient Orbs */}
                <div className="absolute top-1/4 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 left-0 w-80 h-80 bg-teal-500/20 rounded-full blur-[100px]" />

                {/* Logo */}
                <div className="relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-teal-500">
                            <Shield className="h-6 w-6 text-white" strokeWidth={2.5} />
                        </div>
                        <div>
                            <span className="text-2xl font-bold text-white">Privacy Kavach</span>
                            <p className="text-sm text-slate-400">Enterprise DPDP Compliance</p>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="relative z-10 space-y-8">
                    <div>
                        <h1 className="text-4xl font-bold text-white leading-tight">
                            Secure your business data.
                            <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-400">
                                Stay DPDP compliant.
                            </span>
                        </h1>
                        <p className="mt-4 text-lg text-slate-400 max-w-md">
                            India's most trusted privacy platform for MSMEs. Protect customer documents from staff phone leaks.
                        </p>
                    </div>

                    {/* Trust Indicators */}
                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { icon: Lock, label: 'Bank-Grade Encryption', sublabel: 'AES-256 Standard' },
                            { icon: Eye, label: 'Zero-Knowledge Vault', sublabel: 'We can\'t see your data' },
                            { icon: Key, label: 'Indian Cloud Only', sublabel: 'Data never leaves India' },
                            { icon: CheckCircle, label: 'DPDP 2026 Ready', sublabel: 'Full compliance' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-4">
                                <div className="rounded-lg bg-gradient-to-br from-blue-500/20 to-teal-500/20 p-2.5">
                                    <item.icon className="h-5 w-5 text-teal-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-white">{item.label}</p>
                                    <p className="text-xs text-slate-500">{item.sublabel}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="relative z-10 text-sm text-slate-500">
                    <p>Trusted by 7.5 Lakh+ businesses across India</p>
                </div>
            </div>

            {/* Right Panel - Login Form */}
            <div className="flex w-full lg:w-1/2 items-center justify-center p-8 bg-[#F8FAFC]">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="lg:hidden mb-8 text-center">
                        <div className="inline-flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-teal-500">
                                <Shield className="h-5 w-5 text-white" strokeWidth={2.5} />
                            </div>
                            <span className="text-xl font-bold text-slate-900">Privacy Kavach</span>
                        </div>
                    </div>

                    {/* Login Card */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-slate-900">Welcome Back</h2>
                            <p className="mt-2 text-slate-500">
                                {step === 'phone'
                                    ? 'Enter your phone number to sign in'
                                    : `Enter the OTP sent to +91 ${phone}`}
                            </p>
                        </div>

                        {step === 'phone' ? (
                            <form onSubmit={handleSendOTP} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Phone Number
                                    </label>
                                    <div className="flex">
                                        <div className="flex items-center gap-2 rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-4 text-slate-600">
                                            <span>🇮🇳</span>
                                            <span className="font-medium">+91</span>
                                        </div>
                                        <input
                                            type="tel"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                            placeholder="Enter 10-digit number"
                                            className="flex-1 rounded-r-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                            autoFocus
                                        />
                                    </div>
                                </div>

                                {error && (
                                    <div className="rounded-lg bg-rose-50 border border-rose-200 p-3">
                                        <p className="text-sm text-rose-600">{error}</p>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading || phone.length !== 10}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            Sending OTP...
                                        </>
                                    ) : (
                                        <>
                                            Send OTP
                                            <ArrowRight className="h-4 w-4" />
                                        </>
                                    )}
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={handleVerifyOTP} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Enter 6-Digit OTP
                                    </label>
                                    <input
                                        type="text"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        placeholder="• • • • • •"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-center text-2xl tracking-[0.5em] text-slate-900 placeholder:text-slate-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                        autoFocus
                                    />
                                </div>

                                {error && (
                                    <div className="rounded-lg bg-rose-50 border border-rose-200 p-3">
                                        <p className="text-sm text-rose-600">{error}</p>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading || otp.length !== 6}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            Verifying...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="h-4 w-4" />
                                            Verify & Sign In
                                        </>
                                    )}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setStep('phone')}
                                    className="w-full text-center text-sm text-slate-500 hover:text-slate-700"
                                >
                                    ← Change Phone Number
                                </button>
                            </form>
                        )}

                        {/* Resend Timer */}
                        {step === 'otp' && (
                            <div className="mt-4 text-center">
                                <p className="text-sm text-slate-500">
                                    Didn't receive OTP?{' '}
                                    <button className="font-medium text-blue-600 hover:text-blue-700">
                                        Resend in 30s
                                    </button>
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Register Link */}
                    <div className="mt-6 text-center">
                        <p className="text-sm text-slate-500">
                            Don't have an account?{' '}
                            <Link href="/register" className="font-medium text-blue-600 hover:text-blue-700">
                                Register your business
                            </Link>
                        </p>
                    </div>

                    {/* Trust Footer */}
                    <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-400">
                        <span className="flex items-center gap-1.5">
                            <Lock className="h-3.5 w-3.5" />
                            256-bit SSL
                        </span>
                        <span className="flex items-center gap-1.5">
                            <Shield className="h-3.5 w-3.5" />
                            DPDP Certified
                        </span>
                        <span className="flex items-center gap-1.5">
                            <CheckCircle className="h-3.5 w-3.5" />
                            SOC 2 Type II
                        </span>
                    </div>
                </div>
            </div>

            {/* Navigation Links */}
            <div className="fixed bottom-6 right-6 flex flex-col gap-2">
                <Link
                    href="/enterprise-theme"
                    className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-900 shadow-lg hover:bg-slate-50"
                >
                    View Dashboard →
                </Link>
            </div>
        </div>
    )
}
