'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Shield } from 'lucide-react'

export default function LoginPage() {
    const router = useRouter()
    const [phone, setPhone] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    const validatePhone = (value: string) => {
        const cleaned = value.replace(/\D/g, '')
        if (cleaned.length <= 10) {
            setPhone(cleaned)
        }
    }

    const handleSendOTP = async () => {
        if (phone.length !== 10) {
            setError('Please enter a valid 10-digit phone number')
            return
        }
        if (!phone.match(/^[6-9]/)) {
            setError('Phone number must start with 6, 7, 8, or 9')
            return
        }

        setIsLoading(true)
        setError('')

        try {
            // TODO: Call Supabase auth
            router.push(`/auth/verify?phone=${phone}`)
        } catch (err) {
            setError('Failed to send OTP. Please try again.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-surface-dark p-4">
            <div className="w-full max-w-md space-y-8">
                {/* Logo */}
                <div className="flex flex-col items-center">
                    <div className="mb-4 rounded-2xl bg-primary-500/10 p-4">
                        <Shield className="h-12 w-12 text-primary-500" />
                    </div>
                    <h1 className="text-3xl font-bold">Welcome to Kavach</h1>
                    <p className="mt-2 text-gray-400">
                        Protect your business data with DPDP compliance
                    </p>
                </div>

                {/* Form */}
                <div className="space-y-6">
                    <div>
                        <label className="mb-2 block text-sm text-gray-400">
                            Phone Number
                        </label>
                        <div className="flex">
                            <div className="flex items-center gap-2 rounded-l-lg border border-r-0 border-border bg-surface-light px-4 text-gray-400">
                                <span>🇮🇳</span>
                                <span>+91</span>
                            </div>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => validatePhone(e.target.value)}
                                placeholder="10 digit mobile number"
                                className="flex-1 rounded-r-lg border border-border bg-surface-light px-4 py-3 text-lg focus:border-primary-500 focus:outline-none"
                                maxLength={10}
                            />
                        </div>
                        {error && (
                            <p className="mt-2 text-sm text-red-400">{error}</p>
                        )}
                    </div>

                    <button
                        onClick={handleSendOTP}
                        disabled={isLoading || phone.length !== 10}
                        className="w-full rounded-xl bg-primary-500 px-6 py-4 text-lg font-semibold text-white transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isLoading ? 'Sending...' : 'Get OTP'}
                    </button>

                    <p className="text-center text-sm text-gray-400">
                        By continuing, you agree to our{' '}
                        <a href="#" className="text-primary-400 hover:underline">
                            Terms of Service
                        </a>{' '}
                        and{' '}
                        <a href="#" className="text-primary-400 hover:underline">
                            Privacy Policy
                        </a>
                    </p>
                </div>
            </div>
        </div>
    )
}
