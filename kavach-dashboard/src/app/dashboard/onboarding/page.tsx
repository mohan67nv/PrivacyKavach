'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
    Building2,
    GraduationCap,
    Gem,
    Home,
    Briefcase,
    CreditCard,
    ArrowRight,
    CheckCircle,
    Shield,
    Users,
    FileText,
    Lock,
    Bell,
    Zap
} from 'lucide-react'

interface IndustryTemplate {
    id: string
    name: string
    icon: React.ReactNode
    color: string
    description: string
    departments: string[]
    documentTypes: string[]
    wipePolicies: { dept: string; hours: number }[]
    complianceTemplates: string[]
}

export default function OnboardingPage() {
    const router = useRouter()
    const [step, setStep] = useState(1)
    const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null)
    const [businessName, setBusinessName] = useState('')
    const [gstin, setGstin] = useState('')

    const industries: IndustryTemplate[] = [
        {
            id: 'healthcare',
            name: 'Healthcare & Hospitals',
            icon: <Building2 className="h-8 w-8" />,
            color: 'from-blue-500 to-cyan-500',
            description: 'Clinics, Hospitals, Diagnostic Centers',
            departments: ['Reception', 'Radiology', 'Billing', 'Pharmacy', 'OPD', 'IPD', 'Laboratory'],
            documentTypes: ['Patient Aadhaar', 'Health Records', 'Prescriptions', 'Lab Reports', 'Insurance Cards'],
            wipePolicies: [
                { dept: 'Radiology', hours: 2 },
                { dept: 'Laboratory', hours: 4 },
                { dept: 'Billing', hours: 24 },
            ],
            complianceTemplates: ['DPDP 2026', 'Clinical Establishments Act', 'HIPAA-style'],
        },
        {
            id: 'nbfc',
            name: 'NBFC & Lending',
            icon: <CreditCard className="h-8 w-8" />,
            color: 'from-emerald-500 to-teal-500',
            description: 'Microfinance, Loan Agents, Finance Companies',
            departments: ['Field Agents', 'Collections', 'Verification', 'Legal', 'Customer Support'],
            documentTypes: ['Aadhaar', 'PAN Card', 'Bank Statements', 'Salary Slips', 'ITR'],
            wipePolicies: [
                { dept: 'Field Agents', hours: 1 },
                { dept: 'Collections', hours: 2 },
                { dept: 'Verification', hours: 4 },
            ],
            complianceTemplates: ['DPDP 2026', 'RBI Guidelines', 'KYC/AML'],
        },
        {
            id: 'education',
            name: 'Schools & EdTech',
            icon: <GraduationCap className="h-8 w-8" />,
            color: 'from-purple-500 to-pink-500',
            description: 'Schools, Colleges, Coaching Centers',
            departments: ['Admissions', 'Teaching Staff', 'Admin Office', 'Transport', 'Hostel'],
            documentTypes: ['Student Photos', 'Birth Certificates', 'Parent Aadhaar', 'Academic Records'],
            wipePolicies: [
                { dept: 'Teaching Staff', hours: 24 },
                { dept: 'Admissions', hours: 12 },
            ],
            complianceTemplates: ['DPDP 2026', 'NCPCR Guidelines', 'RTE Act'],
        },
        {
            id: 'jewelry',
            name: 'Jewelry & Luxury',
            icon: <Gem className="h-8 w-8" />,
            color: 'from-amber-500 to-yellow-500',
            description: 'Jewelers, Luxury Retail, High-Value Goods',
            departments: ['Sales Floor', 'VIP Lounge', 'Billing', 'Security', 'Inventory'],
            documentTypes: ['Customer PAN', 'Aadhaar', 'Purchase Invoices', 'Security Photos'],
            wipePolicies: [
                { dept: 'Sales Floor', hours: 4 },
                { dept: 'VIP Lounge', hours: 2 },
            ],
            complianceTemplates: ['DPDP 2026', 'PML Act', 'KYC/AML'],
        },
        {
            id: 'realestate',
            name: 'Real Estate',
            icon: <Home className="h-8 w-8" />,
            color: 'from-rose-500 to-orange-500',
            description: 'Developers, Brokers, Property Management',
            departments: ['Sales Team', 'Legal', 'Documentation', 'Site Office', 'Customer Relations'],
            documentTypes: ['Buyer IDs', 'Sale Deeds', 'Tax Records', 'Property Photos'],
            wipePolicies: [
                { dept: 'Sales Team', hours: 12 },
                { dept: 'Site Office', hours: 24 },
            ],
            complianceTemplates: ['DPDP 2026', 'RERA Guidelines', 'Stamp Act'],
        },
        {
            id: 'hr',
            name: 'HR & Recruitment',
            icon: <Briefcase className="h-8 w-8" />,
            color: 'from-indigo-500 to-blue-500',
            description: 'Staffing Agencies, Corporate HR, Talent Acquisition',
            departments: ['Recruiters', 'Background Verification', 'Onboarding', 'Payroll'],
            documentTypes: ['Resumes', 'ID Proofs', 'Salary Slips', 'Education Certificates', 'BGV Reports'],
            wipePolicies: [
                { dept: 'Recruiters', hours: 4 },
                { dept: 'Background Verification', hours: 2 },
            ],
            complianceTemplates: ['DPDP 2026', 'ISO 27001', 'GDPR Compatible'],
        },
    ]

    const selectedTemplate = industries.find((i) => i.id === selectedIndustry)

    const handleComplete = () => {
        // In reality, this would save to database and create the tenant
        router.push('/dashboard/departments')
    }

    return (
        <div className="mx-auto max-w-4xl space-y-8">
            {/* Progress */}
            <div className="flex items-center justify-center gap-4">
                {[1, 2, 3].map((s) => (
                    <div key={s} className="flex items-center gap-2">
                        <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full font-bold ${step >= s ? 'bg-primary-500 text-white' : 'bg-surface-light text-gray-400'
                                }`}
                        >
                            {step > s ? <CheckCircle className="h-5 w-5" /> : s}
                        </div>
                        {s < 3 && <div className={`h-1 w-12 rounded ${step > s ? 'bg-primary-500' : 'bg-surface-light'}`} />}
                    </div>
                ))}
            </div>

            {/* Step 1: Industry Selection */}
            {step === 1 && (
                <div className="space-y-6">
                    <div className="text-center">
                        <h1 className="text-3xl font-bold">Select Your Industry</h1>
                        <p className="mt-2 text-gray-400">
                            We'll pre-configure departments, wipe policies, and compliance templates
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        {industries.map((industry) => (
                            <button
                                key={industry.id}
                                onClick={() => setSelectedIndustry(industry.id)}
                                className={`flex items-start gap-4 rounded-xl border p-5 text-left transition ${selectedIndustry === industry.id
                                        ? 'border-primary-500 bg-primary-500/5'
                                        : 'border-border bg-surface-light hover:border-primary-500/50'
                                    }`}
                            >
                                <div className={`rounded-xl bg-gradient-to-br ${industry.color} p-3 text-white`}>
                                    {industry.icon}
                                </div>
                                <div>
                                    <h3 className="font-semibold">{industry.name}</h3>
                                    <p className="text-sm text-gray-400">{industry.description}</p>
                                </div>
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => step === 1 && selectedIndustry && setStep(2)}
                        disabled={!selectedIndustry}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-4 font-medium text-white transition hover:bg-primary-600 disabled:opacity-50"
                    >
                        Continue
                        <ArrowRight className="h-5 w-5" />
                    </button>
                </div>
            )}

            {/* Step 2: Business Details */}
            {step === 2 && (
                <div className="space-y-6">
                    <div className="text-center">
                        <h1 className="text-3xl font-bold">Business Details</h1>
                        <p className="mt-2 text-gray-400">
                            Enter your organization information
                        </p>
                    </div>

                    <div className="rounded-xl border border-border bg-surface-light p-6 space-y-4">
                        <div>
                            <label className="mb-2 block text-sm font-medium">Business Name</label>
                            <input
                                type="text"
                                value={businessName}
                                onChange={(e) => setBusinessName(e.target.value)}
                                placeholder="e.g., Hassan Diagnostics Pvt Ltd"
                                className="w-full rounded-lg border border-border bg-surface-dark px-4 py-3 focus:border-primary-500 focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-medium">GSTIN (Optional)</label>
                            <input
                                type="text"
                                value={gstin}
                                onChange={(e) => setGstin(e.target.value)}
                                placeholder="e.g., 27AABCS1234B1Z5"
                                className="w-full rounded-lg border border-border bg-surface-dark px-4 py-3 focus:border-primary-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    {selectedTemplate && (
                        <div className="rounded-xl border border-border bg-surface-light p-6">
                            <h3 className="mb-4 font-semibold">Pre-configured for {selectedTemplate.name}</h3>

                            <div className="space-y-4">
                                <div>
                                    <p className="mb-2 text-sm text-gray-400">Departments to Create:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedTemplate.departments.map((dept) => (
                                            <span key={dept} className="rounded-lg bg-surface-lighter px-3 py-1 text-sm">
                                                {dept}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-2 text-sm text-gray-400">Document Types:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedTemplate.documentTypes.map((doc) => (
                                            <span key={doc} className="rounded-lg bg-primary-500/10 px-3 py-1 text-sm text-primary-400">
                                                {doc}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-2 text-sm text-gray-400">Compliance Templates:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedTemplate.complianceTemplates.map((comp) => (
                                            <span key={comp} className="flex items-center gap-1 rounded-lg bg-emerald-500/10 px-3 py-1 text-sm text-emerald-400">
                                                <Shield className="h-3 w-3" />
                                                {comp}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex gap-4">
                        <button
                            onClick={() => setStep(1)}
                            className="flex-1 rounded-xl bg-surface-light py-4 font-medium text-gray-400 transition hover:text-white"
                        >
                            Back
                        </button>
                        <button
                            onClick={() => businessName && setStep(3)}
                            disabled={!businessName}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-500 py-4 font-medium text-white transition hover:bg-primary-600 disabled:opacity-50"
                        >
                            Continue
                            <ArrowRight className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            )}

            {/* Step 3: Confirm & Create */}
            {step === 3 && selectedTemplate && (
                <div className="space-y-6">
                    <div className="text-center">
                        <h1 className="text-3xl font-bold">Ready to Launch!</h1>
                        <p className="mt-2 text-gray-400">
                            Review your configuration and start onboarding staff
                        </p>
                    </div>

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6">
                        <div className="mb-4 flex items-center gap-3">
                            <div className={`rounded-xl bg-gradient-to-br ${selectedTemplate.color} p-3 text-white`}>
                                {selectedTemplate.icon}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">{businessName}</h2>
                                <p className="text-gray-400">{selectedTemplate.name}</p>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="rounded-lg bg-surface-dark p-4 text-center">
                                <Users className="mx-auto mb-2 h-6 w-6 text-primary-400" />
                                <p className="text-2xl font-bold">{selectedTemplate.departments.length}</p>
                                <p className="text-sm text-gray-400">Departments</p>
                            </div>
                            <div className="rounded-lg bg-surface-dark p-4 text-center">
                                <FileText className="mx-auto mb-2 h-6 w-6 text-amber-400" />
                                <p className="text-2xl font-bold">{selectedTemplate.documentTypes.length}</p>
                                <p className="text-sm text-gray-400">Document Types</p>
                            </div>
                            <div className="rounded-lg bg-surface-dark p-4 text-center">
                                <Shield className="mx-auto mb-2 h-6 w-6 text-emerald-400" />
                                <p className="text-2xl font-bold">{selectedTemplate.complianceTemplates.length}</p>
                                <p className="text-sm text-gray-400">Compliance Rules</p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-border bg-surface-light p-6">
                        <h3 className="mb-4 font-semibold">Auto-configured Wipe Policies</h3>
                        <div className="space-y-3">
                            {selectedTemplate.wipePolicies.map((policy) => (
                                <div key={policy.dept} className="flex items-center justify-between rounded-lg bg-surface-lighter p-3">
                                    <span>{policy.dept}</span>
                                    <span className="rounded-full bg-amber-500/10 px-3 py-1 text-sm font-medium text-amber-400">
                                        Wipe every {policy.hours}h
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={() => setStep(2)}
                            className="flex-1 rounded-xl bg-surface-light py-4 font-medium text-gray-400 transition hover:text-white"
                        >
                            Back
                        </button>
                        <button
                            onClick={handleComplete}
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 py-4 font-medium text-white transition hover:bg-emerald-600"
                        >
                            <Zap className="h-5 w-5" />
                            Launch Kavach
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
