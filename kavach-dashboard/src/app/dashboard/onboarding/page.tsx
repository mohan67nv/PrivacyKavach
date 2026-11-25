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
    Zap
} from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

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
    const { colors } = useTheme()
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
            color: '#06b6d4',
            description: 'Clinics, Hospitals, Diagnostic Centers',
            departments: ['Reception', 'Radiology', 'Billing', 'Pharmacy', 'OPD', 'IPD', 'Laboratory'],
            documentTypes: ['Patient Aadhaar', 'Health Records', 'Prescriptions', 'Lab Reports', 'Insurance Cards'],
            wipePolicies: [{ dept: 'Radiology', hours: 2 }, { dept: 'Laboratory', hours: 4 }, { dept: 'Billing', hours: 24 }],
            complianceTemplates: ['DPDP 2026', 'Clinical Establishments Act', 'HIPAA-style'],
        },
        {
            id: 'nbfc',
            name: 'NBFC & Lending',
            icon: <CreditCard className="h-8 w-8" />,
            color: '#10b981',
            description: 'Microfinance, Loan Agents, Finance Companies',
            departments: ['Field Agents', 'Collections', 'Verification', 'Legal', 'Customer Support'],
            documentTypes: ['Aadhaar', 'PAN Card', 'Bank Statements', 'Salary Slips', 'ITR'],
            wipePolicies: [{ dept: 'Field Agents', hours: 1 }, { dept: 'Collections', hours: 2 }, { dept: 'Verification', hours: 4 }],
            complianceTemplates: ['DPDP 2026', 'RBI Guidelines', 'KYC/AML'],
        },
        {
            id: 'education',
            name: 'Schools & EdTech',
            icon: <GraduationCap className="h-8 w-8" />,
            color: '#a855f7',
            description: 'Schools, Colleges, Coaching Centers',
            departments: ['Admissions', 'Teaching Staff', 'Admin Office', 'Transport', 'Hostel'],
            documentTypes: ['Student Photos', 'Birth Certificates', 'Parent Aadhaar', 'Academic Records'],
            wipePolicies: [{ dept: 'Teaching Staff', hours: 24 }, { dept: 'Admissions', hours: 12 }],
            complianceTemplates: ['DPDP 2026', 'NCPCR Guidelines', 'RTE Act'],
        },
        {
            id: 'jewelry',
            name: 'Jewelry & Luxury',
            icon: <Gem className="h-8 w-8" />,
            color: '#f59e0b',
            description: 'Jewelers, Luxury Retail, High-Value Goods',
            departments: ['Sales Floor', 'VIP Lounge', 'Billing', 'Security', 'Inventory'],
            documentTypes: ['Customer PAN', 'Aadhaar', 'Purchase Invoices', 'Security Photos'],
            wipePolicies: [{ dept: 'Sales Floor', hours: 4 }, { dept: 'VIP Lounge', hours: 2 }],
            complianceTemplates: ['DPDP 2026', 'PML Act', 'KYC/AML'],
        },
        {
            id: 'realestate',
            name: 'Real Estate',
            icon: <Home className="h-8 w-8" />,
            color: '#f43f5e',
            description: 'Developers, Brokers, Property Management',
            departments: ['Sales Team', 'Legal', 'Documentation', 'Site Office', 'Customer Relations'],
            documentTypes: ['Buyer IDs', 'Sale Deeds', 'Tax Records', 'Property Photos'],
            wipePolicies: [{ dept: 'Sales Team', hours: 12 }, { dept: 'Site Office', hours: 24 }],
            complianceTemplates: ['DPDP 2026', 'RERA Guidelines', 'Stamp Act'],
        },
        {
            id: 'hr',
            name: 'HR & Recruitment',
            icon: <Briefcase className="h-8 w-8" />,
            color: '#6366f1',
            description: 'Staffing Agencies, Corporate HR, Talent Acquisition',
            departments: ['Recruiters', 'Background Verification', 'Onboarding', 'Payroll'],
            documentTypes: ['Resumes', 'ID Proofs', 'Salary Slips', 'Education Certificates', 'BGV Reports'],
            wipePolicies: [{ dept: 'Recruiters', hours: 4 }, { dept: 'Background Verification', hours: 2 }],
            complianceTemplates: ['DPDP 2026', 'ISO 27001', 'GDPR Compatible'],
        },
    ]

    const selectedTemplate = industries.find((i) => i.id === selectedIndustry)

    const handleComplete = () => {
        router.push('/dashboard/departments')
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            {/* Progress */}
            <div className="flex items-center justify-center gap-4">
                {[1, 2, 3].map((s) => (
                    <div key={s} className="flex items-center gap-2">
                        <div style={{
                            width: 40,
                            height: 40,
                            borderRadius: 20,
                            backgroundColor: step >= s ? colors.accent : colors.surfaceAlt,
                            color: step >= s ? '#fff' : colors.textMuted,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                        }}>
                            {step > s ? <CheckCircle className="h-5 w-5" /> : s}
                        </div>
                        {s < 3 && <div style={{ width: 48, height: 4, borderRadius: 2, backgroundColor: step > s ? colors.accent : colors.surfaceAlt }} />}
                    </div>
                ))}
            </div>

            {/* Step 1: Industry Selection */}
            {step === 1 && (
                <div className="space-y-5">
                    <div className="text-center">
                        <h1 style={{ color: colors.textPrimary, fontSize: 26, fontWeight: 700 }}>Select Your Industry</h1>
                        <p style={{ color: colors.textSecondary, fontSize: 14, marginTop: 8 }}>
                            We'll pre-configure departments, wipe policies, and compliance templates
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        {industries.map((industry) => (
                            <button
                                key={industry.id}
                                onClick={() => setSelectedIndustry(industry.id)}
                                style={{
                                    backgroundColor: colors.surface,
                                    border: `2px solid ${selectedIndustry === industry.id ? colors.accent : colors.border}`,
                                    borderRadius: 12,
                                    padding: 18,
                                    textAlign: 'left',
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: 14,
                                }}
                                className="transition hover:opacity-90"
                            >
                                <div style={{
                                    backgroundColor: industry.color,
                                    borderRadius: 12,
                                    padding: 12,
                                    color: '#fff',
                                }}>
                                    {industry.icon}
                                </div>
                                <div>
                                    <h3 style={{ color: colors.textPrimary, fontWeight: 600 }}>{industry.name}</h3>
                                    <p style={{ color: colors.textSecondary, fontSize: 13, marginTop: 2 }}>{industry.description}</p>
                                </div>
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => step === 1 && selectedIndustry && setStep(2)}
                        disabled={!selectedIndustry}
                        style={{
                            width: '100%',
                            backgroundColor: selectedIndustry ? colors.accent : colors.surfaceAlt,
                            color: selectedIndustry ? '#fff' : colors.textMuted,
                            borderRadius: 12,
                            padding: 16,
                            fontSize: 15,
                            fontWeight: 500,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            opacity: selectedIndustry ? 1 : 0.5,
                        }}
                        className="transition hover:opacity-90"
                    >
                        Continue
                        <ArrowRight className="h-5 w-5" />
                    </button>
                </div>
            )}

            {/* Step 2: Business Details */}
            {step === 2 && (
                <div className="space-y-5">
                    <div className="text-center">
                        <h1 style={{ color: colors.textPrimary, fontSize: 26, fontWeight: 700 }}>Business Details</h1>
                        <p style={{ color: colors.textSecondary, fontSize: 14, marginTop: 8 }}>
                            Enter your organization information
                        </p>
                    </div>

                    <div style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 12,
                        padding: 24,
                    }} className="space-y-4">
                        <div>
                            <label style={{ color: colors.textSecondary, fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 8 }}>Business Name</label>
                            <input
                                type="text"
                                value={businessName}
                                onChange={(e) => setBusinessName(e.target.value)}
                                placeholder="e.g., Hassan Diagnostics Pvt Ltd"
                                style={{
                                    width: '100%',
                                    backgroundColor: colors.surfaceAlt,
                                    border: `1px solid ${colors.border}`,
                                    borderRadius: 8,
                                    padding: '12px 16px',
                                    color: colors.textPrimary,
                                    fontSize: 14,
                                }}
                                className="focus:outline-none"
                            />
                        </div>
                        <div>
                            <label style={{ color: colors.textSecondary, fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 8 }}>GSTIN (Optional)</label>
                            <input
                                type="text"
                                value={gstin}
                                onChange={(e) => setGstin(e.target.value)}
                                placeholder="e.g., 27AABCS1234B1Z5"
                                style={{
                                    width: '100%',
                                    backgroundColor: colors.surfaceAlt,
                                    border: `1px solid ${colors.border}`,
                                    borderRadius: 8,
                                    padding: '12px 16px',
                                    color: colors.textPrimary,
                                    fontSize: 14,
                                }}
                                className="focus:outline-none"
                            />
                        </div>
                    </div>

                    {selectedTemplate && (
                        <div style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            borderRadius: 12,
                            padding: 24,
                        }}>
                            <h3 style={{ color: colors.textPrimary, fontWeight: 600, marginBottom: 16 }}>Pre-configured for {selectedTemplate.name}</h3>

                            <div className="space-y-4">
                                <div>
                                    <p style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 8 }}>Departments to Create:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedTemplate.departments.map((dept) => (
                                            <span key={dept} style={{ backgroundColor: colors.surfaceAlt, borderRadius: 8, padding: '6px 12px', fontSize: 12, color: colors.textPrimary }}>
                                                {dept}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <p style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 8 }}>Document Types:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedTemplate.documentTypes.map((doc) => (
                                            <span key={doc} style={{ backgroundColor: `${colors.accent}15`, borderRadius: 8, padding: '6px 12px', fontSize: 12, color: colors.accent }}>
                                                {doc}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <p style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 8 }}>Compliance Templates:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedTemplate.complianceTemplates.map((comp) => (
                                            <span key={comp} style={{ backgroundColor: `${colors.success}15`, borderRadius: 8, padding: '6px 12px', fontSize: 12, color: colors.success, display: 'flex', alignItems: 'center', gap: 4 }}>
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
                            style={{
                                flex: 1,
                                backgroundColor: colors.surfaceAlt,
                                borderRadius: 12,
                                padding: 16,
                                fontSize: 15,
                                color: colors.textSecondary,
                            }}
                            className="hover:opacity-80 transition-opacity"
                        >
                            Back
                        </button>
                        <button
                            onClick={() => businessName && setStep(3)}
                            disabled={!businessName}
                            style={{
                                flex: 1,
                                backgroundColor: businessName ? colors.accent : colors.surfaceAlt,
                                borderRadius: 12,
                                padding: 16,
                                fontSize: 15,
                                fontWeight: 500,
                                color: businessName ? '#fff' : colors.textMuted,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 8,
                                opacity: businessName ? 1 : 0.5,
                            }}
                            className="transition hover:opacity-90"
                        >
                            Continue
                            <ArrowRight className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            )}

            {/* Step 3: Confirm & Create */}
            {step === 3 && selectedTemplate && (
                <div className="space-y-5">
                    <div className="text-center">
                        <h1 style={{ color: colors.textPrimary, fontSize: 26, fontWeight: 700 }}>Ready to Launch!</h1>
                        <p style={{ color: colors.textSecondary, fontSize: 14, marginTop: 8 }}>
                            Review your configuration and start onboarding staff
                        </p>
                    </div>

                    <div style={{
                        backgroundColor: `${colors.success}08`,
                        border: `1px solid ${colors.success}30`,
                        borderRadius: 12,
                        padding: 24,
                    }}>
                        <div className="mb-5 flex items-center gap-3">
                            <div style={{ backgroundColor: selectedTemplate.color, borderRadius: 12, padding: 12, color: '#fff' }}>
                                {selectedTemplate.icon}
                            </div>
                            <div>
                                <h2 style={{ color: colors.textPrimary, fontSize: 20, fontWeight: 700 }}>{businessName}</h2>
                                <p style={{ color: colors.textSecondary }}>{selectedTemplate.name}</p>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            <div style={{ backgroundColor: colors.surfaceAlt, borderRadius: 10, padding: 16, textAlign: 'center' }}>
                                <Users style={{ color: colors.accent }} className="mx-auto mb-2 h-6 w-6" />
                                <p style={{ color: colors.textPrimary, fontSize: 22, fontWeight: 700 }}>{selectedTemplate.departments.length}</p>
                                <p style={{ color: colors.textMuted, fontSize: 12 }}>Departments</p>
                            </div>
                            <div style={{ backgroundColor: colors.surfaceAlt, borderRadius: 10, padding: 16, textAlign: 'center' }}>
                                <FileText style={{ color: colors.warning }} className="mx-auto mb-2 h-6 w-6" />
                                <p style={{ color: colors.textPrimary, fontSize: 22, fontWeight: 700 }}>{selectedTemplate.documentTypes.length}</p>
                                <p style={{ color: colors.textMuted, fontSize: 12 }}>Document Types</p>
                            </div>
                            <div style={{ backgroundColor: colors.surfaceAlt, borderRadius: 10, padding: 16, textAlign: 'center' }}>
                                <Shield style={{ color: colors.success }} className="mx-auto mb-2 h-6 w-6" />
                                <p style={{ color: colors.textPrimary, fontSize: 22, fontWeight: 700 }}>{selectedTemplate.complianceTemplates.length}</p>
                                <p style={{ color: colors.textMuted, fontSize: 12 }}>Compliance Rules</p>
                            </div>
                        </div>
                    </div>

                    <div style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        borderRadius: 12,
                        padding: 24,
                    }}>
                        <h3 style={{ color: colors.textPrimary, fontWeight: 600, marginBottom: 16 }}>Auto-configured Wipe Policies</h3>
                        <div className="space-y-3">
                            {selectedTemplate.wipePolicies.map((policy) => (
                                <div key={policy.dept} style={{
                                    backgroundColor: colors.surfaceAlt,
                                    borderRadius: 8,
                                    padding: 12,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}>
                                    <span style={{ color: colors.textPrimary }}>{policy.dept}</span>
                                    <span style={{
                                        backgroundColor: `${colors.warning}15`,
                                        color: colors.warning,
                                        borderRadius: 12,
                                        padding: '4px 12px',
                                        fontSize: 12,
                                        fontWeight: 500,
                                    }}>
                                        Wipe every {policy.hours}h
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <button
                            onClick={() => setStep(2)}
                            style={{
                                flex: 1,
                                backgroundColor: colors.surfaceAlt,
                                borderRadius: 12,
                                padding: 16,
                                fontSize: 15,
                                color: colors.textSecondary,
                            }}
                            className="hover:opacity-80 transition-opacity"
                        >
                            Back
                        </button>
                        <button
                            onClick={handleComplete}
                            style={{
                                flex: 1,
                                backgroundColor: colors.success,
                                borderRadius: 12,
                                padding: 16,
                                fontSize: 15,
                                fontWeight: 500,
                                color: colors.accentContrast,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 8,
                            }}
                            className="transition hover:opacity-90"
                        >
                            <Zap className="h-5 w-5" />
                            Launch Surety
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
