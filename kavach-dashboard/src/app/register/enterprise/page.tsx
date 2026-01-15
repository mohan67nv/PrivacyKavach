'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
    Shield,
    ArrowRight,
    CheckCircle,
    Building2,
    ArrowLeft,
    Crown,
    Zap,
    ChevronDown
} from 'lucide-react'

interface Industry {
    id: string
    icon: string
    name: string
    description: string
    basicPrice: string
    premiumPrice: string
    features: { name: string; basic: boolean; premium: boolean }[]
}

export default function EnterpriseIndustryPage() {
    const router = useRouter()
    const [selectedIndustry, setSelectedIndustry] = useState<string>('hospitals')
    const [selectedPlan, setSelectedPlan] = useState<'basic' | 'premium'>('basic')

    const industries: Industry[] = [
        {
            id: 'hospitals',
            icon: '🏥',
            name: 'Hospitals & Diagnostics',
            description: 'Medical reports, patient IDs, insurance cards',
            basicPrice: '₹14,999',
            premiumPrice: '₹29,999',
            features: [
                { name: 'Staff Devices', basic: true, premium: true },
                { name: 'Department Isolation', basic: true, premium: true },
                { name: 'Daily Wipe Schedule', basic: true, premium: true },
                { name: 'Standard Trust Badge', basic: true, premium: true },
                { name: 'Email Support', basic: true, premium: true },
                { name: 'Hourly Wipe Schedule', basic: false, premium: true },
                { name: 'HIPAA Templates', basic: false, premium: true },
                { name: 'Gold Verified Badge', basic: false, premium: true },
                { name: 'Dedicated Manager', basic: false, premium: true },
                { name: 'Custom Integrations', basic: false, premium: true },
            ],
        },
        {
            id: 'nbfc',
            icon: '🏦',
            name: 'NBFCs & Finance',
            description: 'Loan docs, bank statements, KYC proofs',
            basicPrice: '₹19,999',
            premiumPrice: '₹39,999',
            features: [
                { name: 'Staff Devices', basic: true, premium: true },
                { name: 'RBI Audit Templates', basic: true, premium: true },
                { name: 'Daily Wipe Schedule', basic: true, premium: true },
                { name: 'Standard Trust Badge', basic: true, premium: true },
                { name: 'Email Support', basic: true, premium: true },
                { name: 'Real-Time Wipe', basic: false, premium: true },
                { name: 'Custom Retention Policies', basic: false, premium: true },
                { name: 'Gold Verified Badge', basic: false, premium: true },
                { name: 'Dedicated Manager', basic: false, premium: true },
                { name: 'API Integration', basic: false, premium: true },
            ],
        },
        {
            id: 'schools',
            icon: '🎓',
            name: 'Schools & Coaching',
            description: 'Student IDs, parent KYC, certificates',
            basicPrice: '₹9,999',
            premiumPrice: '₹19,999',
            features: [
                { name: 'Staff Devices (50)', basic: true, premium: true },
                { name: 'Student Data Isolation', basic: true, premium: true },
                { name: 'Daily Wipe Schedule', basic: true, premium: true },
                { name: 'Standard Trust Badge', basic: true, premium: true },
                { name: 'Email Support', basic: true, premium: true },
                { name: 'Unlimited Staff', basic: false, premium: true },
                { name: 'Parent Consent Portal', basic: false, premium: true },
                { name: 'Gold Verified Badge', basic: false, premium: true },
                { name: 'Dedicated Manager', basic: false, premium: true },
                { name: 'Multi-Branch Support', basic: false, premium: true },
            ],
        },
        {
            id: 'realestate',
            icon: '🏠',
            name: 'Real Estate',
            description: 'Property docs, Aadhaar, PAN, agreements',
            basicPrice: '₹12,999',
            premiumPrice: '₹24,999',
            features: [
                { name: 'Staff Devices (75)', basic: true, premium: true },
                { name: 'Deal-Based Isolation', basic: true, premium: true },
                { name: 'Daily Wipe Schedule', basic: true, premium: true },
                { name: 'Standard Trust Badge', basic: true, premium: true },
                { name: 'Email Support', basic: true, premium: true },
                { name: 'Hourly Wipe Schedule', basic: false, premium: true },
                { name: 'RERA Templates', basic: false, premium: true },
                { name: 'Gold Verified Badge', basic: false, premium: true },
                { name: 'Dedicated Manager', basic: false, premium: true },
                { name: 'Broker Portal', basic: false, premium: true },
            ],
        },
        {
            id: 'jewelry',
            icon: '💎',
            name: 'Jewelry',
            description: 'High-value KYC, customer IDs, invoices',
            basicPrice: '₹11,999',
            premiumPrice: '₹22,999',
            features: [
                { name: 'Staff Devices (50)', basic: true, premium: true },
                { name: 'Store Isolation', basic: true, premium: true },
                { name: 'Daily Wipe Schedule', basic: true, premium: true },
                { name: 'Standard Trust Badge', basic: true, premium: true },
                { name: 'Email Support', basic: true, premium: true },
                { name: 'Real-Time Wipe', basic: false, premium: true },
                { name: 'HNI Privacy Mode', basic: false, premium: true },
                { name: 'Gold Verified Badge', basic: false, premium: true },
                { name: 'Dedicated Manager', basic: false, premium: true },
                { name: 'Luxury Branding', basic: false, premium: true },
            ],
        },
    ]

    const selectedIndustryData = industries.find(i => i.id === selectedIndustry)!

    const handleContinue = () => {
        router.push(`/register?role=enterprise&industry=${selectedIndustry}&plan=${selectedPlan}`)
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-surface-dark to-[#001a33] py-8 px-4">
            <div className="mx-auto max-w-4xl space-y-6">
                {/* Header */}
                <div className="text-center space-y-4">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-emerald-500">
                            <Shield className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold">Privacy Kavach</span>
                    </Link>

                    <div className="block">
                        <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-4 py-1 text-sm text-amber-400">
                            <Building2 className="h-4 w-4" />
                            Enterprise Registration
                        </span>
                    </div>
                </div>

                {/* Industry Selector */}
                <div className="rounded-2xl border border-border bg-surface-light p-6">
                    <label className="block text-sm text-gray-400 mb-2">Select Your Industry</label>
                    <div className="relative">
                        <select
                            value={selectedIndustry}
                            onChange={(e) => setSelectedIndustry(e.target.value)}
                            className="w-full appearance-none rounded-xl border border-border bg-surface-dark px-4 py-3 pr-10 text-lg font-medium focus:border-amber-500 focus:outline-none cursor-pointer"
                        >
                            {industries.map((ind) => (
                                <option key={ind.id} value={ind.id}>
                                    {ind.icon} {ind.name}
                                </option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                    </div>
                    <p className="mt-2 text-sm text-gray-500">{selectedIndustryData.description}</p>
                </div>

                {/* Plan Comparison */}
                <div className="rounded-2xl border border-border bg-surface-light overflow-hidden">
                    {/* Plan Headers */}
                    <div className="grid grid-cols-3 border-b border-border">
                        <div className="p-4">
                            <p className="text-sm text-gray-400">Feature</p>
                        </div>
                        <button
                            onClick={() => setSelectedPlan('basic')}
                            className={`p-4 text-center transition ${selectedPlan === 'basic' ? 'bg-primary-500/10' : 'hover:bg-surface-dark'
                                }`}
                        >
                            <div className="flex items-center justify-center gap-2 mb-1">
                                <Shield className="h-4 w-4 text-gray-400" />
                                <span className="font-bold">Basic</span>
                            </div>
                            <p className="text-xl font-bold text-primary-400">{selectedIndustryData.basicPrice}<span className="text-sm text-gray-500">/mo</span></p>
                            {selectedPlan === 'basic' && (
                                <span className="inline-block mt-2 rounded-full bg-primary-500 px-2 py-0.5 text-xs text-white">Selected</span>
                            )}
                        </button>
                        <button
                            onClick={() => setSelectedPlan('premium')}
                            className={`p-4 text-center transition relative ${selectedPlan === 'premium' ? 'bg-amber-500/10' : 'hover:bg-surface-dark'
                                }`}
                        >
                            <div className="absolute -top-0 right-2 rounded-b-lg bg-amber-500 px-2 py-0.5 text-xs font-bold text-black">
                                RECOMMENDED
                            </div>
                            <div className="flex items-center justify-center gap-2 mb-1">
                                <Crown className="h-4 w-4 text-amber-400" />
                                <span className="font-bold">Premium</span>
                            </div>
                            <p className="text-xl font-bold text-amber-400">{selectedIndustryData.premiumPrice}<span className="text-sm text-gray-500">/mo</span></p>
                            {selectedPlan === 'premium' && (
                                <span className="inline-block mt-2 rounded-full bg-amber-500 px-2 py-0.5 text-xs text-black">Selected</span>
                            )}
                        </button>
                    </div>

                    {/* Features List */}
                    <div className="divide-y divide-border/50">
                        {selectedIndustryData.features.map((feature, idx) => (
                            <div key={idx} className="grid grid-cols-3">
                                <div className="p-3 text-sm text-gray-300">{feature.name}</div>
                                <div className={`p-3 text-center ${selectedPlan === 'basic' ? 'bg-primary-500/5' : ''}`}>
                                    {feature.basic ? (
                                        <CheckCircle className="h-5 w-5 text-emerald-400 mx-auto" />
                                    ) : (
                                        <span className="text-gray-600">—</span>
                                    )}
                                </div>
                                <div className={`p-3 text-center ${selectedPlan === 'premium' ? 'bg-amber-500/5' : ''}`}>
                                    {feature.premium ? (
                                        <Zap className="h-5 w-5 text-amber-400 mx-auto" />
                                    ) : (
                                        <span className="text-gray-600">—</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-4">
                    <Link
                        href="/#pricing"
                        className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface-light px-6 py-3 font-medium text-gray-400 transition hover:text-white hover:border-gray-500"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back
                    </Link>
                    <button
                        onClick={handleContinue}
                        className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 font-semibold transition ${selectedPlan === 'premium'
                            ? 'bg-amber-500 text-black hover:bg-amber-400'
                            : 'bg-primary-500 text-white hover:bg-primary-600'
                            }`}
                    >
                        Continue with {selectedPlan === 'premium' ? 'Premium' : 'Basic'} <ArrowRight className="h-4 w-4" />
                    </button>
                </div>

                <p className="text-center text-xs text-gray-500">© 2026 Kavach Privacy Technologies Pvt. Ltd.</p>
            </div>
        </div>
    )
}
