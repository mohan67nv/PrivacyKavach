'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
    Shield,
    Phone,
    ArrowRight,
    Lock,
    CheckCircle,
    Building2,
    Users,
    Briefcase,
    User,
    ArrowLeft
} from 'lucide-react'

type Role = 'solo_owner' | 'ca_partner' | 'enterprise_owner'
type Step = 'role' | 'details' | 'otp' | 'complete'

interface RoleOption {
    id: Role
    title: string
    description: string
    icon: React.ReactNode
    color: string
    price: string
}

export default function RegisterPage() {
    const router = useRouter()
    const [step, setStep] = useState<Step>('role')
    const [selectedRole, setSelectedRole] = useState<Role | null>(null)
    const [phone, setPhone] = useState('')
    const [businessName, setBusinessName] = useState('')
    const [gstin, setGstin] = useState('')
    const [otp, setOtp] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const roles: RoleOption[] = [
        {
            id: 'solo_owner',
            title: 'Solo Business Owner',
            description: 'Small shops, clinics, freelancers with 1-10 staff',
            icon: <User className="h-8 w-8" />,
            color: 'from-emerald-500 to-teal-500',
            price: 'Starting ₹499/mo',
        },
        {
            id: 'ca_partner',
            title: 'CA Partner',
            description: 'Manage multiple business clients from one dashboard',
            icon: <Briefcase className="h-8 w-8" />,
            color: 'from-blue-500 to-cyan-500',
            price: '₹499/client',
        },
        {
            id: 'enterprise_owner',
            title: 'Enterprise',
            description: 'Hospitals, NBFCs, Schools with 50+ staff',
            icon: <Building2 className="h-8 w-8" />,
            color: 'from-amber-500 to-orange-500',
            price: 'Custom Pricing',
        },
    ]

    const handleRoleContinue = () => {
        if (selectedRole) setStep('details')
    }

    const handleDetailsContinue = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!businessName || phone.length !== 10) {
            setError('Please fill all required fields')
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

        // Simulate registration
        await new Promise(r => setTimeout(r, 2000))

        setLoading(false)
        setStep('complete')
    }

    const getStepNumber = () => {
        switch (step) {
            case 'role': return 1
            case 'details': return 2
            case 'otp': return 3
            case 'complete': return 4
            default: return 1
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-surface-dark to-[#001a33] flex items-center justify-center p-4">
            <div className="w-full max-w-xl space-y-6">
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

                {/* Progress Steps */}
                {step !== 'complete' && (
                    <div className="flex items-center justify-center gap-2">
                        {[1, 2, 3].map((s) => (
                            <div key={s} className="flex items-center gap-2">
                                <div className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${getStepNumber() >= s
                                        ? 'bg-primary-500 text-white'
                                        : 'bg-surface-light text-gray-500'
                                    }`}>
                                    {getStepNumber() > s ? <CheckCircle className="h-4 w-4" /> : s}
                                </div>
                                {s < 3 && (
                                    <div className={`h-1 w-8 rounded ${getStepNumber() > s ? 'bg-primary-500' : 'bg-surface-light'
                                        }`} />
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Step 1: Role Selection */}
                {step === 'role' && (
                    <div className="rounded-2xl border border-border bg-surface-light p-6 space-y-6">
                        <div className="text-center">
                            <h2 className="text-xl font-bold">Choose Your Account Type</h2>
                            <p className="text-gray-400">Select the option that best describes you</p>
                        </div>

                        <div className="space-y-3">
                            {roles.map((role) => (
                                <button
                                    key={role.id}
                                    onClick={() => setSelectedRole(role.id)}
                                    className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${selectedRole === role.id
                                            ? 'border-primary-500 bg-primary-500/5'
                                            : 'border-border hover:border-primary-500/50'
                                        }`}
                                >
                                    <div className={`rounded-xl bg-gradient-to-br ${role.color} p-3 text-white`}>
                                        {role.icon}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-semibold">{role.title}</h3>
                                        <p className="text-sm text-gray-400">{role.description}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-medium text-primary-400">{role.price}</p>
                                    </div>
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={handleRoleContinue}
                            disabled={!selectedRole}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-white transition hover:bg-primary-600 disabled:opacity-50"
                        >
                            Continue <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Step 2: Business Details */}
                {step === 'details' && (
                    <div className="rounded-2xl border border-border bg-surface-light p-6 space-y-6">
                        <button
                            onClick={() => setStep('role')}
                            className="flex items-center gap-2 text-gray-400 hover:text-white"
                        >
                            <ArrowLeft className="h-4 w-4" /> Change Account Type
                        </button>

                        <div className="text-center">
                            <h2 className="text-xl font-bold">Business Details</h2>
                            <p className="text-gray-400">Tell us about your business</p>
                        </div>

                        <form onSubmit={handleDetailsContinue} className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm text-gray-400">
                                    {selectedRole === 'ca_partner' ? 'CA Firm Name *' : 'Business Name *'}
                                </label>
                                <div className="relative">
                                    <Building2 className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        value={businessName}
                                        onChange={(e) => setBusinessName(e.target.value)}
                                        placeholder={selectedRole === 'ca_partner' ? 'e.g., Sharma & Associates' : 'e.g., Hassan City Diagnostics'}
                                        className="w-full rounded-xl border border-border bg-surface-dark py-3 pl-10 pr-4 focus:border-primary-500 focus:outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-gray-400">GSTIN (Optional)</label>
                                <input
                                    type="text"
                                    value={gstin}
                                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                                    placeholder="e.g., 29AABCH1234P1Z5"
                                    className="w-full rounded-xl border border-border bg-surface-dark px-4 py-3 focus:border-primary-500 focus:outline-none"
                                    maxLength={15}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm text-gray-400">WhatsApp Number *</label>
                                <div className="flex">
                                    <div className="flex items-center gap-2 rounded-l-xl border border-r-0 border-border bg-surface-dark px-4 text-gray-400">
                                        <span>🇮🇳</span>
                                        <span>+91</span>
                                    </div>
                                    <input
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        placeholder="10 digit mobile number"
                                        className="flex-1 rounded-r-xl border border-border bg-surface-dark px-4 py-3 focus:border-primary-500 focus:outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            {error && <p className="text-sm text-red-400">{error}</p>}

                            <button
                                type="submit"
                                disabled={loading || !businessName || phone.length !== 10}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-white transition hover:bg-primary-600 disabled:opacity-50"
                            >
                                {loading ? 'Sending OTP...' : <>Send OTP <ArrowRight className="h-4 w-4" /></>}
                            </button>
                        </form>
                    </div>
                )}

                {/* Step 3: OTP Verification */}
                {step === 'otp' && (
                    <div className="rounded-2xl border border-border bg-surface-light p-6 space-y-6">
                        <button
                            onClick={() => setStep('details')}
                            className="flex items-center gap-2 text-gray-400 hover:text-white"
                        >
                            <ArrowLeft className="h-4 w-4" /> Change Details
                        </button>

                        <div className="text-center">
                            <h2 className="text-xl font-bold">Verify Phone Number</h2>
                            <p className="text-gray-400">Enter OTP sent to +91 {phone}</p>
                        </div>

                        <form onSubmit={handleVerifyOTP} className="space-y-4">
                            <div>
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    placeholder="• • • • • •"
                                    className="w-full rounded-xl border border-border bg-surface-dark px-4 py-4 text-center text-2xl tracking-[0.5em] focus:border-primary-500 focus:outline-none"
                                    autoFocus
                                />
                            </div>

                            {error && <p className="text-sm text-red-400">{error}</p>}

                            <button
                                type="submit"
                                disabled={loading || otp.length !== 6}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-white transition hover:bg-primary-600 disabled:opacity-50"
                            >
                                {loading ? 'Creating Account...' : <>
                                    <CheckCircle className="h-4 w-4" /> Verify & Create Account
                                </>}
                            </button>
                        </form>
                    </div>
                )}

                {/* Step 4: Complete */}
                {step === 'complete' && (
                    <div className="rounded-2xl border border-emerald-500/50 bg-emerald-500/5 p-8 text-center space-y-6">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20">
                            <CheckCircle className="h-10 w-10 text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold">Welcome to Kavach!</h2>
                            <p className="mt-2 text-gray-400">
                                Your account has been created successfully.
                            </p>
                        </div>
                        <div className="rounded-xl bg-surface-light p-4">
                            <p className="text-sm text-gray-400">Registered as</p>
                            <p className="font-bold text-lg">{businessName}</p>
                            <p className="text-primary-400">
                                {selectedRole === 'solo_owner' && 'Solo Business Owner'}
                                {selectedRole === 'ca_partner' && 'CA Partner'}
                                {selectedRole === 'enterprise_owner' && 'Enterprise'}
                            </p>
                        </div>
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-3 font-semibold text-white transition hover:bg-primary-600"
                        >
                            Go to Dashboard <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Login Link */}
                {step !== 'complete' && (
                    <p className="text-center text-gray-400">
                        Already have an account?{' '}
                        <Link href="/login" className="text-primary-400 hover:underline">
                            Login
                        </Link>
                    </p>
                )}

                {/* Footer */}
                <p className="text-center text-xs text-gray-500">
                    © 2026 Kavach Privacy Technologies Pvt. Ltd.
                </p>
            </div>
        </div>
    )
}
