'use client'

import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import {
    Shield,
    CheckCircle,
    AlertTriangle,
    XCircle,
    Clock,
    Building2,
    Calendar,
    RefreshCw,
    ExternalLink,
    Lock,
    Activity,
    Users,
    FileText,
    Phone
} from 'lucide-react'

type VerificationStatus = 'loading' | 'verified' | 'at_risk' | 'suspended' | 'not_found'

interface VerificationData {
    businessName: string
    gstin?: string
    badgeTier: 'standard' | 'enterprise' | 'ca_audited'
    status: VerificationStatus
    complianceScore: number
    lastAudit: string
    validUntil: string
    staffNodes: number
    secureNodes: number
    issueDetails?: string[]
    caName?: string
    caVerifiedDate?: string
}

export default function VerifyPage() {
    const params = useParams()
    const verifyId = params.id as string
    const [loading, setLoading] = useState(true)
    const [data, setData] = useState<VerificationData | null>(null)
    const [refreshing, setRefreshing] = useState(false)

    // Simulate API call
    useEffect(() => {
        const fetchData = async () => {
            await new Promise((r) => setTimeout(r, 1500))

            // Sample verification data
            setData({
                businessName: 'Hassan City Diagnostics',
                gstin: '29AABCH1234P1Z5',
                badgeTier: 'enterprise',
                status: 'verified',
                complianceScore: 95,
                lastAudit: '2 hours ago',
                validUntil: '2027-01-15',
                staffNodes: 12,
                secureNodes: 12,
                caName: 'Anil Sharma, CA',
                caVerifiedDate: 'Jan 15, 2026',
            })
            setLoading(false)
        }
        fetchData()
    }, [verifyId])

    const handleRefresh = async () => {
        setRefreshing(true)
        await new Promise((r) => setTimeout(r, 1000))
        setRefreshing(false)
    }

    const getStatusConfig = (status: VerificationStatus) => {
        switch (status) {
            case 'verified':
                return {
                    icon: <CheckCircle className="h-16 w-16" />,
                    color: 'text-emerald-400',
                    bg: 'bg-emerald-500/10',
                    border: 'border-emerald-500',
                    title: 'VERIFIED SECURE',
                    subtitle: 'This business is currently compliant',
                }
            case 'at_risk':
                return {
                    icon: <AlertTriangle className="h-16 w-16" />,
                    color: 'text-amber-400',
                    bg: 'bg-amber-500/10',
                    border: 'border-amber-500',
                    title: 'COMPLIANCE AT RISK',
                    subtitle: 'Some staff members have unsecured data',
                }
            case 'suspended':
                return {
                    icon: <XCircle className="h-16 w-16" />,
                    color: 'text-red-400',
                    bg: 'bg-red-500/10',
                    border: 'border-red-500',
                    title: 'COMPLIANCE SUSPENDED',
                    subtitle: 'Certificate temporarily invalid',
                }
            case 'not_found':
                return {
                    icon: <XCircle className="h-16 w-16" />,
                    color: 'text-gray-400',
                    bg: 'bg-gray-500/10',
                    border: 'border-gray-500',
                    title: 'NOT FOUND',
                    subtitle: 'This certificate is not in our records',
                }
            default:
                return {
                    icon: <Clock className="h-16 w-16" />,
                    color: 'text-primary-400',
                    bg: 'bg-primary-500/10',
                    border: 'border-primary-500',
                    title: 'VERIFYING...',
                    subtitle: 'Checking compliance status',
                }
        }
    }

    const getBadgeLabel = (tier: string) => {
        switch (tier) {
            case 'standard':
                return { label: 'KAVACH SECURED', color: 'text-emerald-400 bg-emerald-500/10' }
            case 'enterprise':
                return { label: 'ENTERPRISE DATA VAULT', color: 'text-amber-400 bg-amber-500/10' }
            case 'ca_audited':
                return { label: 'CA VERIFIED', color: 'text-blue-300 bg-blue-500/10' }
            default:
                return { label: 'VERIFIED', color: 'text-gray-400 bg-gray-500/10' }
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-surface-dark p-4">
                <div className="text-center">
                    <RefreshCw className="mx-auto h-12 w-12 animate-spin text-primary-400" />
                    <p className="mt-4 text-lg text-gray-400">Verifying compliance status...</p>
                </div>
            </div>
        )
    }

    if (!data) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-surface-dark p-4">
                <div className="text-center">
                    <XCircle className="mx-auto h-16 w-16 text-red-400" />
                    <h1 className="mt-4 text-2xl font-bold">Certificate Not Found</h1>
                    <p className="mt-2 text-gray-400">This verification link is invalid or expired.</p>
                </div>
            </div>
        )
    }

    const statusConfig = getStatusConfig(data.status)
    const badgeConfig = getBadgeLabel(data.badgeTier)

    return (
        <div className="min-h-screen bg-gradient-to-b from-surface-dark to-[#001a33] p-4">
            <div className="mx-auto max-w-lg space-y-6 py-8">
                {/* Header */}
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/20">
                        <Shield className="h-6 w-6 text-primary-400" />
                    </div>
                    <h1 className="text-xl font-bold">KAVACH VERIFICATION</h1>
                    <p className="text-sm text-gray-400">Real-time compliance status check</p>
                </div>

                {/* Main Status Card */}
                <div className={`rounded-2xl border-2 ${statusConfig.border} ${statusConfig.bg} p-6 text-center`}>
                    <div className={statusConfig.color}>{statusConfig.icon}</div>
                    <h2 className={`mt-4 text-2xl font-bold ${statusConfig.color}`}>{statusConfig.title}</h2>
                    <p className="mt-1 text-gray-400">{statusConfig.subtitle}</p>

                    {/* Refresh Button */}
                    <button
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="mt-4 flex items-center justify-center gap-2 mx-auto rounded-lg bg-surface-light px-4 py-2 text-sm text-gray-400 transition hover:text-white"
                    >
                        <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                        {refreshing ? 'Refreshing...' : 'Refresh Status'}
                    </button>
                </div>

                {/* Business Details */}
                <div className="rounded-xl border border-border bg-surface-light p-5">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="rounded-lg bg-primary-500/10 p-2">
                            <Building2 className="h-5 w-5 text-primary-400" />
                        </div>
                        <div>
                            <h3 className="font-bold">{data.businessName}</h3>
                            {data.gstin && <p className="text-sm text-gray-400">{data.gstin}</p>}
                        </div>
                    </div>

                    {/* Badge Type */}
                    <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${badgeConfig.color}`}>
                        <Shield className="h-4 w-4" />
                        {badgeConfig.label}
                    </div>
                </div>

                {/* Compliance Stats */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-xl border border-border bg-surface-light p-4 text-center">
                        <div className="relative mx-auto h-16 w-16">
                            <svg className="h-16 w-16 -rotate-90">
                                <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
                                <circle
                                    cx="32" cy="32" r="28" fill="none"
                                    stroke={data.complianceScore >= 90 ? 'rgb(16 185 129)' : data.complianceScore >= 70 ? 'rgb(245 158 11)' : 'rgb(239 68 68)'}
                                    strokeWidth="6"
                                    strokeDasharray={`${2 * Math.PI * 28 * (data.complianceScore / 100)} ${2 * Math.PI * 28}`}
                                />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">
                                {data.complianceScore}%
                            </span>
                        </div>
                        <p className="mt-2 text-sm text-gray-400">Compliance Score</p>
                    </div>
                    <div className="rounded-xl border border-border bg-surface-light p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                            <Users className="h-5 w-5 text-primary-400" />
                            <span className="text-2xl font-bold">{data.secureNodes}/{data.staffNodes}</span>
                        </div>
                        <p className="mt-2 text-sm text-gray-400">Secure Staff Devices</p>
                    </div>
                </div>

                {/* Audit Info */}
                <div className="rounded-xl border border-border bg-surface-light p-5 space-y-3">
                    <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-sm text-gray-400">
                            <Clock className="h-4 w-4" />
                            Last Audit
                        </span>
                        <span className="font-medium text-emerald-400">{data.lastAudit}</span>
                    </div>
                    <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-sm text-gray-400">
                            <Calendar className="h-4 w-4" />
                            Valid Until
                        </span>
                        <span className="font-medium">{data.validUntil}</span>
                    </div>
                    {data.caName && (
                        <div className="flex items-center justify-between">
                            <span className="flex items-center gap-2 text-sm text-gray-400">
                                <FileText className="h-4 w-4" />
                                CA Verified By
                            </span>
                            <span className="font-medium text-blue-300">{data.caName}</span>
                        </div>
                    )}
                </div>

                {/* Issue Details (if any) */}
                {data.issueDetails && data.issueDetails.length > 0 && (
                    <div className="rounded-xl border border-amber-500/50 bg-amber-500/5 p-5">
                        <h4 className="flex items-center gap-2 font-semibold text-amber-400">
                            <AlertTriangle className="h-5 w-5" />
                            Compliance Issues Detected
                        </h4>
                        <ul className="mt-3 space-y-2">
                            {data.issueDetails.map((issue, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                                    <XCircle className="mt-0.5 h-4 w-4 text-amber-400 shrink-0" />
                                    {issue}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Footer */}
                <div className="text-center space-y-3">
                    <p className="text-xs text-gray-500">
                        Verified by Kavach Privacy Technologies Pvt. Ltd.
                    </p>
                    <p className="text-xs text-gray-600">
                        © 2026 Surety™ • DPDP Act 2026 Compliant • Patent Pending
                    </p>
                </div>
            </div>
        </div>
    )
}
