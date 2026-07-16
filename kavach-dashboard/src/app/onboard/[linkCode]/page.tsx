'use client'

import { useState, useEffect } from 'react'
import {
    Shield,
    CheckCircle,
    AlertCircle,
    Loader2,
    Lock,
    Sparkles,
    Database,
    ShieldCheck,
    Circle,
} from 'lucide-react'
import Image from 'next/image'
import { DocumentDropzoneQueue, type FileItem } from '@/components/upload-portal/DocumentDropzoneQueue'
import { SignatureCapture } from '@/components/SignatureCapture'
import { DOCUMENT_TYPES, documentTypeLabel } from '@/lib/documentTypes'

interface OnboardLinkPageProps {
    params: { linkCode: string }
}

interface LinkData {
    clientName: string
    firmName: string
    purpose: string
    consentText: string
    expiresAt: string
    maxUploads: number
    uploadsUsed: number
    portalType: string
    requiresSignature: boolean
    requiredDocs: string[]
    isValid: boolean
    errorMessage?: string
}

/**
 * Public Onboarding Link Page
 *
 * The signature/onboarding counterpart to /u/[linkCode]: instead of a
 * consent checkbox, the client draws/types/uploads a signature (which
 * itself is the recorded consent mechanism), and the CA can require
 * specific document types be present before submission is allowed.
 */
export default function OnboardLinkPage({ params }: OnboardLinkPageProps) {
    const { linkCode } = params

    const [linkData, setLinkData] = useState<LinkData | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [files, setFiles] = useState<FileItem[]>([])
    const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadComplete, setUploadComplete] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        loadLinkData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [linkCode])

    const loadLinkData = async () => {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : ''
        const isLocal = hostname === 'localhost' ||
            hostname === '127.0.0.1' ||
            hostname === '::1' ||
            hostname.startsWith('192.168.') ||
            hostname.startsWith('10.') ||
            hostname.startsWith('172.')
        const isDevToken = linkCode === 'test-token' ||
            linkCode === 'demo-token' ||
            linkCode === 'test-code' ||
            linkCode === 'demo-code'

        if (isLocal && isDevToken) {
            setLinkData({
                clientName: 'Rahul Sharma',
                firmName: 'Gupta & Associates',
                purpose: 'Client Onboarding',
                consentText: 'By signing below, I consent to the collection and processing of my documents for onboarding under the DPDP Act 2023.',
                expiresAt: new Date(Date.now() + 86400000 * 7).toISOString(),
                maxUploads: 10,
                uploadsUsed: 0,
                portalType: 'onboard',
                requiresSignature: true,
                requiredDocs: ['aadhaar', 'pan'],
                isValid: true,
            })
            setIsLoading(false)
            return
        }

        try {
            const response = await fetch(`/api/upload-link/${linkCode}`)
            const data = await response.json()

            if (data.error) {
                setLinkData({
                    clientName: '', firmName: '', purpose: '', consentText: '', expiresAt: '',
                    maxUploads: 0, uploadsUsed: 0, portalType: 'onboard', requiresSignature: false,
                    requiredDocs: [], isValid: false, errorMessage: data.error,
                })
            } else {
                setLinkData({ ...data, isValid: true })
            }
        } catch {
            setLinkData({
                clientName: '', firmName: '', purpose: '', consentText: '', expiresAt: '',
                maxUploads: 0, uploadsUsed: 0, portalType: 'onboard', requiresSignature: false,
                requiredDocs: [], isValid: false, errorMessage: 'Failed to load onboarding link',
            })
        } finally {
            setIsLoading(false)
        }
    }

    const handleUpload = async () => {
        if (!linkData) return
        if (files.length === 0 || files.some((f) => f.status === 'scanning')) return
        if (linkData.requiresSignature && !signatureDataUrl) {
            setError('Please provide a signature before submitting.')
            return
        }
        const missingDocs = linkData.requiredDocs.filter(
            (docType) => !files.some((f) => f.documentType === docType)
        )
        if (missingDocs.length > 0) {
            setError(`Missing required document(s): ${missingDocs.map(documentTypeLabel).join(', ')}`)
            return
        }

        setIsUploading(true)
        setError(null)

        try {
            const formData = new FormData()
            formData.append('linkCode', linkCode)
            if (signatureDataUrl) {
                formData.append('signatureDataUrl', signatureDataUrl)
            }
            files.forEach((fileItem, index) => {
                formData.append(`file_${index}`, fileItem.file)
            })

            const response = await fetch('/api/process-web-upload', {
                method: 'POST',
                body: formData,
            })
            const result = await response.json()

            if (result.error) {
                setError(result.error)
            } else {
                setUploadComplete(true)
            }
        } catch {
            setError('Submission failed. Please try again.')
        } finally {
            setIsUploading(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                    <p className="mt-4 text-gray-600">Loading onboarding link...</p>
                </div>
            </div>
        )
    }

    if (!linkData?.isValid) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4 font-sans">
                <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-card relative overflow-hidden border border-gray-150">
                    <div className="absolute top-0 left-0 w-full h-2 bg-red-500" />
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
                        <AlertCircle className="h-10 w-10 text-red-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Invalid Link</h1>
                    <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                        {linkData?.errorMessage || 'This onboarding link is not valid or has expired.'}
                    </p>
                </div>
            </div>
        )
    }

    if (uploadComplete) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4 font-sans">
                <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-card relative overflow-hidden border border-gray-150">
                    <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500" />
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
                        <CheckCircle className="h-10 w-10 text-emerald-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Onboarding Complete!</h1>
                    <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                        Your documents and signature have been securely submitted.
                    </p>
                    <p className="text-xs font-semibold text-gray-700 mt-2">
                        {linkData.firmName} has been notified.
                    </p>
                </div>
            </div>
        )
    }

    const missingDocs = linkData.requiredDocs.filter(
        (docType) => !files.some((f) => f.documentType === docType)
    )
    const canUpload = files.length > 0
        && !files.some((f) => f.status === 'scanning')
        && (!linkData.requiresSignature || !!signatureDataUrl)
        && missingDocs.length === 0

    return (
        <div className="min-h-screen bg-hero-gradient p-2 md:p-6 font-sans flex justify-center items-center">
            <div className="max-w-6xl w-full">

                {/* Header Section */}
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-xl shadow-sm border border-gray-200 flex items-center justify-center overflow-hidden relative bg-white">
                        <Image src="/surety_logo_v4.png" alt="Surety Logo" width={48} height={48} className="object-cover w-full h-full scale-[1.3]" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 tracking-tight">Surety</h1>
                </div>

                <div className="md:grid md:grid-cols-12 md:gap-8 items-start">

                    {/* Left Column - Security & Info */}
                    <div className="md:col-span-5 mb-6 md:mb-0">
                        <div className="mb-4">
                            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
                                Secure Onboarding Portal
                            </h2>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                Complete your onboarding below by uploading the requested documents and signing.
                                Your signature and files are transmitted over an encrypted connection.
                            </p>
                        </div>

                        <div className="mb-4 p-5 rounded-2xl bg-white border-2 border-emerald-500 shadow-glow-primary relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500" />
                            <div className="flex items-start gap-4 relative z-10">
                                <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-600">
                                    <ShieldCheck className="w-7 h-7" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                                        Encrypted Transfer
                                        <Lock className="w-3.5 h-3.5 text-emerald-500" />
                                    </h4>
                                    <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                                        Your documents and signature are sent over a TLS-encrypted connection, so they can&apos;t be intercepted in transit.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="p-5 rounded-2xl bg-white border-2 border-emerald-500 shadow-glow-primary relative overflow-hidden group">
                            <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500" />
                            <div className="flex items-start gap-4 relative z-10">
                                <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-600 shadow-inner">
                                    <Database className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                                        Access-Controlled Storage Vault
                                        <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                                    </h4>
                                    <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">
                                        Only {linkData.firmName} and authorized Surety staff can access your documents. Every access is logged to an immutable audit trail.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="hidden md:block text-[10px] text-gray-400 font-medium tracking-wide uppercase mt-8">
                            Powered by Privacy Surety
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="md:col-span-7">
                        <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-5 md:p-6 shadow-card border border-white">

                            {/* Request Info Box */}
                            <div className="mb-6 rounded-2xl bg-slate-50 border border-slate-100 p-4">
                                <div className="grid grid-cols-2 gap-4 text-xs md:text-sm">
                                    <div>
                                        <span className="text-gray-500 block">Onboarding for:</span>
                                        <p className="font-semibold text-gray-900">{linkData.clientName}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-500 block">Requesting Organization:</span>
                                        <p className="font-semibold text-gray-900">{linkData.firmName}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-500 block">Purpose:</span>
                                        <p className="font-semibold text-gray-900">{linkData.purpose}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Required documents checklist */}
                            {linkData.requiredDocs.length > 0 && (
                                <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
                                    <h3 className="mb-2 text-sm font-bold text-gray-900">Required Documents</h3>
                                    <ul className="space-y-1.5">
                                        {linkData.requiredDocs.map((docType) => {
                                            const satisfied = files.some((f) => f.documentType === docType)
                                            return (
                                                <li key={docType} className="flex items-center gap-2 text-xs">
                                                    {satisfied ? (
                                                        <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                                    ) : (
                                                        <Circle className="w-4 h-4 text-gray-300 flex-shrink-0" />
                                                    )}
                                                    <span className={satisfied ? 'text-gray-700' : 'text-gray-500'}>
                                                        {documentTypeLabel(docType)}
                                                    </span>
                                                </li>
                                            )
                                        })}
                                    </ul>
                                </div>
                            )}

                            <DocumentDropzoneQueue files={files} onFilesChange={setFiles} />

                            {/* Signature Section */}
                            <div className="mb-6">
                                <h3 className="mb-2 text-sm font-bold text-gray-900 flex items-center gap-1.5">
                                    <Shield className="w-4 h-4 text-emerald-600" /> Signature
                                </h3>
                                <p className="mb-3 text-xs text-gray-600 leading-relaxed">{linkData.consentText}</p>
                                {signatureDataUrl ? (
                                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 flex items-center justify-between gap-4">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={signatureDataUrl} alt="Captured signature" className="h-16 bg-white rounded-lg border border-gray-200 px-2" />
                                        <button
                                            type="button"
                                            onClick={() => setSignatureDataUrl(null)}
                                            className="text-xs font-semibold text-emerald-700 hover:underline flex-shrink-0"
                                        >
                                            Redo
                                        </button>
                                    </div>
                                ) : (
                                    <SignatureCapture onCapture={setSignatureDataUrl} />
                                )}
                            </div>

                            {/* Error Section */}
                            {error && (
                                <div className="mb-6 rounded-xl bg-red-50 border border-red-100 p-4 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            {/* Submit Button */}
                            <button
                                onClick={handleUpload}
                                disabled={!canUpload || isUploading}
                                className={`w-full py-4 rounded-2xl font-semibold text-lg flex items-center justify-center gap-2 transition-all duration-300
                                    ${canUpload && !isUploading
                                        ? 'bg-primary-600 text-slate-900 hover:bg-primary-700 shadow-glow-primary hover:-translate-y-1'
                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    }
                                `}
                            >
                                {isUploading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                        Submitting...
                                    </span>
                                ) : (
                                    'Complete Onboarding'
                                )}
                            </button>

                            <div className="mt-4 text-center">
                                <p className="text-[10px] text-gray-400">
                                    End-to-end encrypted under Privacy Surety protocols.
                                </p>
                            </div>
                        </div>

                        <div className="md:hidden text-center mt-8 mb-12">
                            <p className="text-xs text-gray-400 font-medium tracking-wide uppercase">
                                Powered by Privacy Surety
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
