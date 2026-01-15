'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Shield, Phone, ArrowRight, Lock, CheckCircle } from 'lucide-react'

export default function LoginPage() {
    const router = useRouter()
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

        // Simulate OTP send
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

        // Simulate OTP verification
        await new Promise(r => setTimeout(r, 1500))

        // Demo: Accept any 6-digit OTP
        setLoading(false)
        router.push('/dashboard')
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-surface-dark to-[#001a33] flex items-center justify-center p-4">
            <div className="w-full max-w-md space-y-8">
                {/* Logo */}
                <div className="text-center">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <div className="relative">
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-emerald-500">
                                <Shield className="h-8 w-8 text-white" />
                            </div>
                            <div className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500">
                                <Lock className="h-3 w-3 text-white" />
                            </div>
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold">Privacy Kavach</h1>
                            <p className="text-xs text-gray-400">DPDP 2026 Compliant</p>
                        </div>
                    </Link>
                </div>

                {/* Login Card */}
                <div className="rounded-2xl border border-border bg-surface-light p-8">
                    <h2 className="text-xl font-bold text-center mb-2">Welcome Back</h2>
                    <p className="text-gray-400 text-center mb-6">
                        {step === 'phone'
                            ? 'Enter your phone number to continue'
                            : `Enter OTP sent to +91 ${phone}`}
                    </p>

                    {step === 'phone' ? (
                        <form onSubmit={handleSendOTP} className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm text-gray-400">Phone Number</label>
                                <div className="flex">
                                    <div className="flex items-center gap-2 rounded-l-xl border border-r-0 border-border bg-surface-dark px-4 text-gray-400">
                                        <span>🇮🇳</span>
                                        <span>+91</span>
                                    </div>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        placeholder="Enter 10-digit number"
                                        className="flex-1 rounded-r-xl border border-border bg-surface-dark px-4 py-3 focus:border-primary-500 focus:outline-none"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {error && (
                                <p className="text-sm text-red-400">{error}</p>
                            )}

                            <button
                                type="submit"
                                disabled={loading || phone.length !== 10}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-white transition hover:bg-primary-600 disabled:opacity-50"
                            >
                                {loading ? (
                                    <>Sending OTP...</>
                                ) : (
                                    <>
                                        Send OTP <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleVerifyOTP} className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm text-gray-400">Enter 6-Digit OTP</label>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="• • • • • •"
                                    className="w-full rounded-xl border border-border bg-surface-dark px-4 py-3 text-center text-2xl tracking-[0.5em] focus:border-primary-500 focus:outline-none"
                                    autoFocus
                                />
                            </div>

                            {error && (
                                <p className="text-sm text-red-400">{error}</p>
                            )}

                            <button
                                type="submit"
                                disabled={loading || otp.length !== 6}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-white transition hover:bg-primary-600 disabled:opacity-50"
                            >
                                {loading ? (
                                    <>Verifying...</>
                                ) : (
                                    <>
                                        <CheckCircle className="h-4 w-4" /> Verify & Login
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => setStep('phone')}
                                className="w-full text-center text-sm text-gray-400 hover:text-white"
                            >
                                ← Change Phone Number
                            </button>
                        </form>
                    )}
                </div>

                {/* Register Link */}
                <p className="text-center text-gray-400">
                    Don't have an account?{' '}
                    <Link href="/register" className="text-primary-400 hover:underline">
                        Register Now
                    </Link>
                </p>

                {/* Footer */}
                <p className="text-center text-xs text-gray-500">
                    © 2026 Kavach Privacy Technologies Pvt. Ltd.
                </p>
            </div>
        </div>
    )
}
