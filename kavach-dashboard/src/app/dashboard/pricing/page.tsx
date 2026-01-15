'use client'

import { useState } from 'react'
import {
    Building2,
    GraduationCap,
    Gem,
    Home,
    Users,
    Briefcase,
    CreditCard,
    Shield,
    CheckCircle,
    ArrowRight,
    Phone,
    Mail,
    Star,
    Zap,
    Lock,
    FileText
} from 'lucide-react'

interface PricingTier {
    name: string
    price: number
    priceUnit: string
    nodes: string
    features: string[]
    recommended?: boolean
}

interface IndustryPricing {
    id: string
    name: string
    icon: React.ReactNode
    tagline: string
    color: string
    tiers: PricingTier[]
    keyFeatures: string[]
    compliance: string[]
}

export default function PricingPage() {
    const [selectedIndustry, setSelectedIndustry] = useState<string>('nbfc')
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual')

    const industries: IndustryPricing[] = [
        {
            id: 'nbfc',
            name: 'NBFC & Lending',
            icon: <CreditCard className="h-6 w-6" />,
            tagline: 'RBI-Ready Agent Accountability',
            color: 'from-blue-500 to-cyan-500',
            keyFeatures: [
                'Field Agent Vaulting',
                'Real-time Gallery Wipe',
                '1000+ Agent Monitoring',
                'Loan Document Chain of Custody',
                'RBI Audit Ready Reports',
            ],
            compliance: ['DPDP Act 2026', 'RBI Guidelines', 'KYC/AML'],
            tiers: [
                {
                    name: 'Branch',
                    price: 4999,
                    priceUnit: '/month',
                    nodes: 'Up to 50 agents',
                    features: [
                        '50 Staff Nodes',
                        'Aadhaar/PAN Vaulting',
                        'Daily Gallery Wipe',
                        'Basic Audit Logs',
                        'Email Support',
                    ],
                },
                {
                    name: 'Regional',
                    price: 14999,
                    priceUnit: '/month',
                    nodes: 'Up to 200 agents',
                    features: [
                        '200 Staff Nodes',
                        'All Document Types',
                        'Hourly Gallery Wipe',
                        'Advanced Audit Logs',
                        'CA Partner Integration',
                        'Priority Support',
                    ],
                    recommended: true,
                },
                {
                    name: 'Enterprise',
                    price: 49999,
                    priceUnit: '/month',
                    nodes: 'Unlimited agents',
                    features: [
                        'Unlimited Staff Nodes',
                        'Custom Wipe Policies',
                        'Real-time Monitoring',
                        'Government API Ready',
                        'Dedicated Account Manager',
                        'SLA Guarantee',
                    ],
                },
            ],
        },
        {
            id: 'education',
            name: 'Schools & EdTech',
            icon: <GraduationCap className="h-6 w-6" />,
            tagline: 'Child Data Safety & Parental Consent',
            color: 'from-purple-500 to-pink-500',
            keyFeatures: [
                'Parental Consent Manager',
                'Verifiable Consent Artifacts',
                'Teacher Device Control',
                'Student Photo Protection',
                'NCPCR Compliance',
            ],
            compliance: ['DPDP Act 2026', 'NCPCR Guidelines', 'Child Protection'],
            tiers: [
                {
                    name: 'School',
                    price: 2999,
                    priceUnit: '/month',
                    nodes: 'Up to 30 staff',
                    features: [
                        '30 Staff Nodes',
                        'Parental Consent Flow',
                        'Student Data Vault',
                        'Teacher Gallery Shield',
                        'Email Support',
                    ],
                },
                {
                    name: 'Institution',
                    price: 9999,
                    priceUnit: '/month',
                    nodes: 'Up to 100 staff',
                    features: [
                        '100 Staff Nodes',
                        'Multi-Branch Support',
                        'Consent Artifact Storage',
                        'Academic Records Vault',
                        'CA Partner Integration',
                        'Priority Support',
                    ],
                    recommended: true,
                },
                {
                    name: 'University',
                    price: 29999,
                    priceUnit: '/month',
                    nodes: 'Unlimited staff',
                    features: [
                        'Unlimited Staff Nodes',
                        'Department Isolation',
                        'Research Data Shield',
                        'API Integration',
                        'Dedicated Account Manager',
                        'SLA Guarantee',
                    ],
                },
            ],
        },
        {
            id: 'jewelry',
            name: 'Jewelry & Luxury',
            icon: <Gem className="h-6 w-6" />,
            tagline: 'Premium Customer Privacy',
            color: 'from-amber-500 to-yellow-500',
            keyFeatures: [
                'HNI Customer Shield',
                'Premium Trust Badge',
                'Multi-Showroom Control',
                'VIP Data Isolation',
                'Brand Reputation Guard',
            ],
            compliance: ['DPDP Act 2026', 'PML Act', 'KYC/AML'],
            tiers: [
                {
                    name: 'Boutique',
                    price: 3999,
                    priceUnit: '/month',
                    nodes: 'Up to 10 staff',
                    features: [
                        '10 Staff Nodes',
                        'PAN/Aadhaar Vault',
                        'Customer Privacy Shield',
                        'Basic Audit Trail',
                        'Email Support',
                    ],
                },
                {
                    name: 'Chain',
                    price: 12999,
                    priceUnit: '/month',
                    nodes: 'Up to 50 showrooms',
                    features: [
                        '100 Staff Nodes',
                        '50 Showroom Support',
                        'VIP Customer Tags',
                        'Brand Trust Badge',
                        'CA Integration',
                        'Priority Support',
                    ],
                    recommended: true,
                },
                {
                    name: 'Flagship',
                    price: 39999,
                    priceUnit: '/month',
                    nodes: 'Unlimited showrooms',
                    features: [
                        'Unlimited Nodes',
                        'Multi-City Dashboard',
                        'Celebrity Privacy Mode',
                        'White-label Badge',
                        'Dedicated Manager',
                        'Insurance Ready',
                    ],
                },
            ],
        },
        {
            id: 'realestate',
            name: 'Real Estate',
            icon: <Home className="h-6 w-6" />,
            tagline: 'Property Document Chain of Custody',
            color: 'from-emerald-500 to-teal-500',
            keyFeatures: [
                'Sale Deed Vaulting',
                'Broker Accountability',
                'Buyer/Seller Privacy',
                'Document Handover Logs',
                'RERA Compliance',
            ],
            compliance: ['DPDP Act 2026', 'RERA Guidelines', 'Stamp Act'],
            tiers: [
                {
                    name: 'Agency',
                    price: 3499,
                    priceUnit: '/month',
                    nodes: 'Up to 20 brokers',
                    features: [
                        '20 Broker Nodes',
                        'Property Doc Vault',
                        'Chain of Custody',
                        'Basic Audit Logs',
                        'Email Support',
                    ],
                },
                {
                    name: 'Developer',
                    price: 11999,
                    priceUnit: '/month',
                    nodes: 'Up to 100 staff',
                    features: [
                        '100 Staff Nodes',
                        'Multi-Project Support',
                        'Buyer Data Isolation',
                        'RERA Audit Reports',
                        'CA Integration',
                        'Priority Support',
                    ],
                    recommended: true,
                },
                {
                    name: 'Enterprise',
                    price: 34999,
                    priceUnit: '/month',
                    nodes: 'Unlimited',
                    features: [
                        'Unlimited Nodes',
                        'Multi-City Operations',
                        'Government API Ready',
                        'Legal Handover Logs',
                        'Dedicated Manager',
                        'SLA Guarantee',
                    ],
                },
            ],
        },
        {
            id: 'hr',
            name: 'HR & Recruitment',
            icon: <Briefcase className="h-6 w-6" />,
            tagline: 'Candidate Data Storage Limitation',
            color: 'from-rose-500 to-red-500',
            keyFeatures: [
                'Resume Auto-Expiry',
                'Background Check Vault',
                'Purpose Limitation Proof',
                'Candidate Consent Flow',
                'ISO 27001 Ready',
            ],
            compliance: ['DPDP Act 2026', 'ISO 27001', 'GDPR Compatible'],
            tiers: [
                {
                    name: 'Startup',
                    price: 2499,
                    priceUnit: '/month',
                    nodes: 'Up to 10 recruiters',
                    features: [
                        '10 Recruiter Nodes',
                        'Resume Vaulting',
                        'Auto-Expiry (90 days)',
                        'Consent Tracking',
                        'Email Support',
                    ],
                },
                {
                    name: 'Agency',
                    price: 8999,
                    priceUnit: '/month',
                    nodes: 'Up to 50 recruiters',
                    features: [
                        '50 Recruiter Nodes',
                        'Client Isolation',
                        'Custom Retention',
                        'Audit Proof Reports',
                        'API Integration',
                        'Priority Support',
                    ],
                    recommended: true,
                },
                {
                    name: 'Enterprise',
                    price: 24999,
                    priceUnit: '/month',
                    nodes: 'Unlimited',
                    features: [
                        'Unlimited Nodes',
                        'Multi-Region Support',
                        'GDPR/DPDP Ready',
                        'SSO Integration',
                        'Dedicated Manager',
                        'SLA Guarantee',
                    ],
                },
            ],
        },
    ]

    const currentIndustry = industries.find((i) => i.id === selectedIndustry)!

    const getAnnualPrice = (monthly: number) => Math.round(monthly * 10) // 2 months free

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-3xl font-bold">Enterprise Pricing</h1>
                <p className="mt-2 text-gray-400">
                    DPDP 2026 Compliance for Every Industry
                </p>
            </div>

            {/* Industry Selector */}
            <div className="flex flex-wrap justify-center gap-3">
                {industries.map((industry) => (
                    <button
                        key={industry.id}
                        onClick={() => setSelectedIndustry(industry.id)}
                        className={`flex items-center gap-2 rounded-xl px-4 py-3 font-medium transition ${selectedIndustry === industry.id
                                ? `bg-gradient-to-r ${industry.color} text-white`
                                : 'bg-surface-light text-gray-400 hover:text-white'
                            }`}
                    >
                        {industry.icon}
                        {industry.name}
                    </button>
                ))}
            </div>

            {/* Industry Header */}
            <div className={`rounded-2xl bg-gradient-to-r ${currentIndustry.color} p-6 text-white`}>
                <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/20">
                        {currentIndustry.icon}
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold">{currentIndustry.name}</h2>
                        <p className="text-white/80">{currentIndustry.tagline}</p>
                    </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                    {currentIndustry.compliance.map((c) => (
                        <span key={c} className="rounded-full bg-white/20 px-3 py-1 text-sm">
                            {c}
                        </span>
                    ))}
                </div>
            </div>

            {/* Billing Toggle */}
            <div className="flex justify-center">
                <div className="flex items-center gap-4 rounded-lg bg-surface-light p-1">
                    <button
                        onClick={() => setBillingCycle('monthly')}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${billingCycle === 'monthly'
                                ? 'bg-primary-500 text-white'
                                : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setBillingCycle('annual')}
                        className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${billingCycle === 'annual'
                                ? 'bg-primary-500 text-white'
                                : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Annual
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-400">
                            2 months free
                        </span>
                    </button>
                </div>
            </div>

            {/* Pricing Cards */}
            <div className="grid gap-6 md:grid-cols-3">
                {currentIndustry.tiers.map((tier) => (
                    <div
                        key={tier.name}
                        className={`relative rounded-2xl border p-6 ${tier.recommended
                                ? 'border-primary-500 bg-primary-500/5'
                                : 'border-border bg-surface-light'
                            }`}
                    >
                        {tier.recommended && (
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-500 px-4 py-1 text-xs font-medium text-white">
                                Recommended
                            </div>
                        )}
                        <div className="mb-4 text-center">
                            <h3 className="text-xl font-bold">{tier.name}</h3>
                            <p className="text-sm text-gray-400">{tier.nodes}</p>
                        </div>
                        <div className="mb-6 text-center">
                            <span className="text-4xl font-bold">
                                ₹{billingCycle === 'annual' ? getAnnualPrice(tier.price).toLocaleString() : tier.price.toLocaleString()}
                            </span>
                            <span className="text-gray-400">
                                {billingCycle === 'annual' ? '/year' : tier.priceUnit}
                            </span>
                        </div>
                        <ul className="mb-6 space-y-3">
                            {tier.features.map((feature) => (
                                <li key={feature} className="flex items-center gap-2 text-sm">
                                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                                    {feature}
                                </li>
                            ))}
                        </ul>
                        <button
                            className={`w-full rounded-lg py-3 font-medium transition ${tier.recommended
                                    ? 'bg-primary-500 text-white hover:bg-primary-600'
                                    : 'bg-surface-lighter text-white hover:bg-surface-dark'
                                }`}
                        >
                            Get Started
                        </button>
                    </div>
                ))}
            </div>

            {/* Key Features */}
            <div className="rounded-xl border border-border bg-surface-light p-6">
                <h3 className="mb-4 text-lg font-semibold">Key Features for {currentIndustry.name}</h3>
                <div className="grid gap-4 md:grid-cols-5">
                    {currentIndustry.keyFeatures.map((feature) => (
                        <div key={feature} className="flex items-center gap-2 text-sm">
                            <Shield className="h-4 w-4 text-primary-400" />
                            {feature}
                        </div>
                    ))}
                </div>
            </div>

            {/* Contact CTA */}
            <div className="rounded-xl border border-primary-500/30 bg-primary-500/5 p-6 text-center">
                <h3 className="mb-2 text-xl font-bold">Need Custom Pricing?</h3>
                <p className="mb-4 text-gray-400">
                    For 500+ nodes or custom integrations, contact our enterprise team
                </p>
                <div className="flex justify-center gap-4">
                    <button className="flex items-center gap-2 rounded-lg bg-primary-500 px-6 py-3 font-medium text-white transition hover:bg-primary-600">
                        <Phone className="h-4 w-4" />
                        Schedule Demo
                    </button>
                    <button className="flex items-center gap-2 rounded-lg bg-surface-light px-6 py-3 font-medium text-gray-400 transition hover:text-white">
                        <Mail className="h-4 w-4" />
                        Contact Sales
                    </button>
                </div>
            </div>
        </div>
    )
}
