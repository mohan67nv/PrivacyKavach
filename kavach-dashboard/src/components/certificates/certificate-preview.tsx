'use client'

import { useState } from 'react'
import {
    Shield,
    Download,
    QrCode,
    CheckCircle,
    Calendar,
    Building2,
    Lock,
    Award,
    FileText,
    Stamp,
    RefreshCw,
    ExternalLink
} from 'lucide-react'

interface CertificatePreviewProps {
    businessName: string
    gstin?: string
    address?: string
    certificateNo: string
    issuedDate: string
    validUntil: string
    complianceScore: number
    caName?: string
    badgeTier: 'standard' | 'enterprise' | 'ca_audited'
}

export function CertificatePreview({
    businessName,
    gstin,
    address,
    certificateNo,
    issuedDate,
    validUntil,
    complianceScore,
    caName,
    badgeTier
}: CertificatePreviewProps) {
    const [downloading, setDownloading] = useState(false)

    const handleDownload = async () => {
        setDownloading(true)
        // Simulate PDF generation
        await new Promise((r) => setTimeout(r, 2000))
        setDownloading(false)
        // In reality, this would trigger PDF download
    }

    const getTierColor = () => {
        switch (badgeTier) {
            case 'standard':
                return { primary: '#10B981', secondary: '#065F46' }
            case 'enterprise':
                return { primary: '#F59E0B', secondary: '#002366' }
            case 'ca_audited':
                return { primary: '#FF6B35', secondary: '#002366' }
            default:
                return { primary: '#10B981', secondary: '#065F46' }
        }
    }

    const colors = getTierColor()

    return (
        <div className="space-y-4">
            {/* Certificate Preview */}
            <div
                className="relative mx-auto max-w-2xl rounded-lg border-4 bg-white p-8 text-gray-900 shadow-2xl"
                style={{ borderColor: colors.primary }}
            >
                {/* Decorative Border Pattern */}
                <div
                    className="absolute inset-2 rounded border-2 border-dashed pointer-events-none"
                    style={{ borderColor: `${colors.primary}40` }}
                />

                {/* Header */}
                <div className="relative text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <div
                            className="flex items-center gap-3 rounded-xl px-6 py-3"
                            style={{ backgroundColor: colors.secondary }}
                        >
                            <Shield className="h-8 w-8 text-white" />
                            <span className="text-2xl font-bold text-white tracking-wide">KAVACH</span>
                        </div>
                    </div>
                    <h1 className="text-xl font-bold tracking-wide" style={{ color: colors.secondary }}>
                        CERTIFICATE OF DIGITAL PERSONAL DATA PROTECTION COMPLIANCE
                    </h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Certificate No: <span className="font-mono font-bold">{certificateNo}</span> | Issued: {issuedDate}
                    </p>
                </div>

                {/* Main Content */}
                <div className="relative mb-8">
                    <p className="text-center text-gray-700 mb-4">This is to certify that:</p>

                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">{businessName}</h2>
                        {gstin && (
                            <p className="text-sm text-gray-600">GSTIN: {gstin}</p>
                        )}
                        {address && (
                            <p className="text-sm text-gray-600">{address}</p>
                        )}
                    </div>

                    <p className="text-center text-gray-700 leading-relaxed mb-6">
                        has successfully implemented the <strong>Surety Privacy Framework</strong> and is hereby recognized as a
                        <strong> Compliant Data Fiduciary</strong> under the provisions of the
                        <strong> Digital Personal Data Protection (DPDP) Act, 2023</strong> and <strong>DPDP Rules, 2025/2026</strong>.
                    </p>
                </div>

                {/* Technical Specs */}
                <div className="mb-8 rounded-lg bg-gray-50 p-4">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        Audit Summary & Technical Safeguards
                    </h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                        <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 mt-0.5 text-emerald-500 shrink-0" />
                            <span><strong>Data Sovereignty:</strong> All digital personal data is processed and stored on Sovereign Indian Cloud Nodes.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 mt-0.5 text-emerald-500 shrink-0" />
                            <span><strong>Automated Protection:</strong> Active C++ Native Scanning deployed across all staff nodes.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 mt-0.5 text-emerald-500 shrink-0" />
                            <span><strong>Storage Limitation:</strong> Automated "Vault & Wipe" protocol ensures zero sensitive data on galleries.</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <CheckCircle className="h-4 w-4 mt-0.5 text-emerald-500 shrink-0" />
                            <span><strong>Consent Management:</strong> Valid Consent Artifacts logged via Surety WhatsApp Interface.</span>
                        </li>
                    </ul>
                </div>

                {/* Verification & Score */}
                <div className="mb-8 flex items-center justify-between border-t border-b border-gray-200 py-4">
                    <div>
                        <p className="text-sm text-gray-500">Compliance Score</p>
                        <p className="text-3xl font-bold" style={{ color: colors.primary }}>{complianceScore}%</p>
                    </div>
                    <div className="text-center">
                        <p className="text-sm text-gray-500">Status</p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-700">
                            <CheckCircle className="h-4 w-4" />
                            ACTIVE
                        </span>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Valid Until</p>
                        <p className="font-bold text-gray-900">{validUntil}</p>
                    </div>
                </div>

                {/* QR Code & Signature */}
                <div className="flex items-end justify-between">
                    {/* QR Code */}
                    <div className="text-center">
                        <div className="inline-flex h-24 w-24 items-center justify-center rounded-lg border-2 border-gray-200 bg-white">
                            <QrCode className="h-16 w-16 text-gray-400" />
                        </div>
                        <p className="mt-1 text-xs text-gray-500">Scan for Live Status</p>
                    </div>

                    {/* CA Seal */}
                    {caName && (
                        <div className="text-center">
                            <div
                                className="inline-flex h-20 w-20 items-center justify-center rounded-full border-4"
                                style={{ borderColor: colors.primary, backgroundColor: `${colors.primary}10` }}
                            >
                                <Award className="h-10 w-10" style={{ color: colors.primary }} />
                            </div>
                            <p className="mt-1 text-xs text-gray-500">CA VERIFIED</p>
                        </div>
                    )}

                    {/* Digital Signature */}
                    <div className="text-right">
                        <p className="font-signature text-lg text-gray-700 italic">
                            {caName || 'Surety Compliance Officer'}
                        </p>
                        <div className="mt-1 border-t border-gray-300 pt-1">
                            <p className="text-xs text-gray-500">Digitally Signed</p>
                            <p className="text-xs text-gray-400">Kavach Privacy Technologies Pvt. Ltd.</p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 pt-4 border-t border-gray-200 text-center">
                    <p className="text-xs text-gray-400">
                        © 2026 Kavach Privacy Technologies. All Rights Reserved. | Surety™ is a registered trademark. | Patent Pending
                    </p>
                </div>
            </div>

            {/* Download Button */}
            <div className="flex justify-center gap-4">
                <button
                    onClick={handleDownload}
                    disabled={downloading}
                    className="flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 font-medium text-slate-900 transition hover:bg-primary-600 disabled:opacity-50"
                >
                    {downloading ? (
                        <>
                            <RefreshCw className="h-5 w-5 animate-spin" />
                            Generating PDF...
                        </>
                    ) : (
                        <>
                            <Download className="h-5 w-5" />
                            Download Official Certificate
                        </>
                    )}
                </button>
                <button className="flex items-center gap-2 rounded-xl bg-surface-light px-6 py-3 font-medium text-gray-400 transition hover:text-white">
                    <ExternalLink className="h-5 w-5" />
                    Share Link
                </button>
            </div>
        </div>
    )
}
