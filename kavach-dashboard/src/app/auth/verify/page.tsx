'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Shield, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function VerifyPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const phone = searchParams.get('phone') || ''

    const [otp, setOtp] = useState(['', '', '', '', '', ''])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')
    const [resendTimer, setResendTimer] = useState(30)
    const inputRefs = useRef<(HTMLInputElement | null)[]>([])

    useEffect(() => {
        if (resendTimer > 0) {
            const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
            return () => clearTimeout(timer)
        }
    }, [resendTimer])

    useEffect(() => {
        inputRefs.current[0]?.focus()
    }, [])

    const handleChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return

        const newOtp = [...otp]
        newOtp[index] = value.slice(-1)
        setOtp(newOtp)

        // Auto-focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus()
        }

        // Auto-verify when complete
        if (newOtp.every((digit) => digit) && index === 5) {
            handleVerify(newOtp.join(''))
        }
    }

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }
    }

    const handleVerify = async (otpCode?: string) => {
        const code = otpCode || otp.join('')
        if (code.length !== 6) {
            setError('Please enter complete OTP')
            return
        }

        setIsLoading(true)
        setError('')

        try {
            // TODO: Verify OTP with Supabase
            router.push('/dashboard')
        } catch (err) {
            setError('Invalid OTP. Please try again.')
            setOtp(['', '', '', '', '', ''])
            inputRefs.current[0]?.focus()
        } finally {
            setIsLoading(false)
        }
    }

    const handleResend = () => {
        if (resendTimer > 0) return
        setResendTimer(30)
        // TODO: Resend OTP
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-surface-dark p-4">
            <div className="w-full max-w-md space-y-8">
                {/* Back button */}
                <Link
                    href="/auth/login"
                    className="inline-flex items-center gap-2 text-gray-400 hover:text-white"
                >
                    <ArrowLeft className="h-5 w-5" />
                    Back
                </Link>

                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold">Verify Phone</h1>
                    <p className="mt-2 text-gray-400">
                        Enter the 6-digit code sent to
                        <br />
                        <span className="text-white">+91 {phone}</span>
                    </p>
                </div>

                {/* OTP Inputs */}
                <div className="flex justify-between gap-3">
                    {otp.map((digit, index) => (
                        <input
                            key={index}
                            ref={(el) => { inputRefs.current[index] = el }}
                            type="text"
                            inputMode="numeric"
                            value={digit}
                            onChange={(e) => handleChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                            className="h-14 w-12 rounded-lg border border-border bg-surface-light text-center text-2xl font-bold focus:border-primary-500 focus:outline-none"
                            maxLength={1}
                        />
                    ))}
                </div>

                {error && (
                    <p className="text-center text-sm text-red-400">{error}</p>
                )}

                {/* Resend */}
                <div className="text-center">
                    {resendTimer > 0 ? (
                        <p className="text-gray-400">Resend OTP in {resendTimer}s</p>
                    ) : (
                        <button
                            onClick={handleResend}
                            className="text-primary-400 hover:underline"
                        >
                            Resend OTP
                        </button>
                    )}
                </div>

                {/* Verify button */}
                <button
                    onClick={() => handleVerify()}
                    disabled={isLoading || otp.some((d) => !d)}
                    className="w-full rounded-xl bg-primary-500 px-6 py-4 text-lg font-semibold text-white transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isLoading ? 'Verifying...' : 'Verify'}
                </button>
            </div>
        </div>
    )
}
