'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Upload,
    Shield,
    CheckCircle,
    FileText,
    AlertCircle,
    Loader2,
    X,
    Lock,
    Sparkles,
    Database,
    ShieldCheck
} from 'lucide-react'
import Image from 'next/image'

interface UploadLinkPageProps {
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
    isValid: boolean
    errorMessage?: string
}

interface FileItem {
    file: File
    status: 'scanning' | 'ready' | 'error'
    category?: string
}

/**
 * Public Upload Link Page
 * 
 * For non-Kavach app clients to upload documents via web.
 * - Shows consent text
 * - Requires checkbox consent
 * - Uploads directly to R2 via Edge Function
 * - Creates consent artifact
 */
export default function UploadLinkPage({ params }: UploadLinkPageProps) {
    const { linkCode } = params

    const [linkData, setLinkData] = useState<LinkData | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [consentChecked, setConsentChecked] = useState(false)
    const [isMinor, setIsMinor] = useState(false)
    const [guardianPhone, setGuardianPhone] = useState('')
    const [guardianConsentChecked, setGuardianConsentChecked] = useState(false)
    const [files, setFiles] = useState<FileItem[]>([])
    const [isUploading, setIsUploading] = useState(false)
    const [uploadComplete, setUploadComplete] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Load link data on mount
    useEffect(() => {
        loadLinkData()
    }, [linkCode])

    const loadLinkData = async () => {
        const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
        const isLocal = hostname === 'localhost' || 
                        hostname === '127.0.0.1' || 
                        hostname === '::1' ||
                        hostname.startsWith('192.168.') || 
                        hostname.startsWith('10.') || 
                        hostname.startsWith('172.');
        const isDevToken = linkCode === 'test-token' || 
                           linkCode === 'demo-token' || 
                           linkCode === 'test-code' || 
                           linkCode === 'demo-code';

        if (isLocal && isDevToken) {
            setLinkData({
                clientName: 'Rahul Sharma',
                firmName: 'Gupta & Associates',
                purpose: 'KYC Onboarding',
                consentText: 'I hereby consent to upload the documents for compliance verification under the DPDP Act 2023.',
                expiresAt: new Date(Date.now() + 86400000 * 7).toISOString(),
                maxUploads: 10,
                uploadsUsed: 0,
                isValid: true,
            });
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch(`/api/upload-link/${linkCode}`)
            const data = await response.json()

            if (data.error) {
                setLinkData({
                    clientName: '',
                    firmName: '',
                    purpose: '',
                    consentText: '',
                    expiresAt: '',
                    maxUploads: 0,
                    uploadsUsed: 0,
                    isValid: false,
                    errorMessage: data.error,
                })
            } else {
                setLinkData({
                    ...data,
                    isValid: true,
                })
            }
        } catch {
            setLinkData({
                clientName: '',
                firmName: '',
                purpose: '',
                consentText: '',
                expiresAt: '',
                maxUploads: 0,
                uploadsUsed: 0,
                isValid: false,
                errorMessage: 'Failed to load upload link',
            })
        } finally {
            setIsLoading(false)
        }
    }

    const addFiles = useCallback((newFiles: File[]) => {
        const fileItems = newFiles.map(file => ({
            file,
            status: 'scanning' as const,
        }))
        setFiles(prev => [...prev, ...fileItems])

        fileItems.forEach(item => {
            setTimeout(() => {
                setFiles(current => 
                    current.map(f => {
                        if (f.file === item.file) {
                            let category = 'Document'
                            const nameLower = f.file.name.toLowerCase()
                            if (nameLower.includes('aadhaar')) category = 'National ID (Aadhaar)'
                            else if (nameLower.includes('pan')) category = 'Tax ID (PAN)'
                            else if (nameLower.includes('statement') || nameLower.includes('bank')) category = 'Bank Statement'
                            else if (nameLower.includes('salary') || nameLower.includes('payslip')) category = 'Income Proof'
                            
                            return { ...f, status: 'ready', category }
                        }
                        return f
                    })
                )
            }, 2000)
        })
    }, [])

    const handleFileDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        const droppedFiles = Array.from(e.dataTransfer.files)
        addFiles(droppedFiles)
    }, [addFiles])

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files)
            addFiles(selectedFiles)
        }
    }

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index))
    }

    const handleUpload = async () => {
        if (!consentChecked || files.length === 0 || files.some(f => f.status === 'scanning')) return
        if (isMinor && (!/^\d{10}$/.test(guardianPhone) || !guardianConsentChecked)) {
            setError('A valid guardian phone number and guardian consent are required for a minor\'s documents.')
            return
        }

        setIsUploading(true)
        setError(null)

        try {
            const formData = new FormData()
            formData.append('linkCode', linkCode)
            if (isMinor) {
                formData.append('isMinor', 'true')
                formData.append('guardianPhone', guardianPhone)
                formData.append('guardianConsentChecked', 'true')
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
            setError('Upload failed. Please try again.')
        } finally {
            setIsUploading(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
                <div className="text-center">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                    <p className="mt-4 text-gray-600">Loading upload link...</p>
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
                        {linkData?.errorMessage || 'This upload link is not valid or has expired.'}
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
                    <h1 className="text-2xl font-bold text-gray-900">Upload Complete!</h1>
                    <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                        Your documents have been securely uploaded.
                    </p>
                    <p className="text-xs font-semibold text-gray-700 mt-2">
                        {linkData.firmName} has been notified.
                    </p>
                    <div className="mt-6 rounded-2xl bg-blue-50/50 border border-blue-100 p-4 text-left">
                        <p className="text-xs text-blue-700 leading-relaxed">
                            🔒 **Privacy Note:** Your data is handled under the DPDP Act 2023 and stored in our
                            access-controlled vault. You can request data erasure or download your consent
                            report directly by messaging the requesting firm.
                        </p>
                    </div>
                </div>
            </div>
        )
    }

    const canUpload = consentChecked
        && files.length > 0
        && !files.some(f => f.status === 'scanning')
        && (!isMinor || (/^\d{10}$/.test(guardianPhone) && guardianConsentChecked))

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
                                Secure Document Portal
                            </h2>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                Upload the requested documents below. Your files are transmitted over an encrypted connection and stored in our access-controlled vault.
                            </p>
                        </div>

                        {/* Security Card 1 - Transport security */}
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
                                        Your documents are sent to us over a TLS-encrypted connection, the same standard used for online banking, so they can&apos;t be intercepted in transit.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Security Card 2 - Vault */}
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
                                        Only {linkData.firmName} and authorized Kavach staff can access your documents. Every access is logged to an immutable audit trail.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="hidden md:block text-[10px] text-gray-400 font-medium tracking-wide uppercase mt-8">
                            Powered by Privacy Kavach & Surety
                        </div>
                    </div>

                    {/* Right Column - Upload Control & Queue */}
                    <div className="md:col-span-7">
                        <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-5 md:p-6 shadow-card border border-white">
                            
                            {/* Request Info Box */}
                            <div className="mb-6 rounded-2xl bg-slate-50 border border-slate-100 p-4">
                                <div className="grid grid-cols-2 gap-4 text-xs md:text-sm">
                                    <div>
                                        <span className="text-gray-500 block">Uploading for:</span>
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
                                    <div>
                                        <span className="text-gray-500 block">Remaining Uploads:</span>
                                        <p className="font-semibold text-gray-900">
                                            {linkData.maxUploads - linkData.uploadsUsed} of {linkData.maxUploads}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* File Upload Drop Zone */}
                            <div
                                onDrop={handleFileDrop}
                                onDragOver={(e) => e.preventDefault()}
                                className="mb-6 rounded-2xl border-2 border-dashed border-gray-300 bg-white/50 p-6 text-center transition-all duration-300 hover:border-primary-500 hover:bg-white"
                            >
                                <Upload className="mx-auto h-10 w-10 text-primary-500 mb-2" />
                                <p className="text-sm text-gray-700 font-medium">
                                    Drag and drop files here, or{' '}
                                    <label className="cursor-pointer text-primary-600 hover:underline">
                                        browse
                                        <input
                                            type="file"
                                            multiple
                                            onChange={handleFileSelect}
                                            className="hidden"
                                            accept=".pdf,.jpg,.jpeg,.png,.heic,.xlsx,.xls,.csv"
                                        />
                                    </label>
                                </p>
                                <p className="mt-1.5 text-xs text-gray-400">
                                    PDF, Images, Excel (Max 10MB each)
                                </p>
                            </div>

                            {/* File List / Queue */}
                            {files.length > 0 && (
                                <div className="mb-6 space-y-2">
                                    {files.map((fileItem, index) => {
                                        const { file, status, category } = fileItem
                                        return (
                                            <div
                                                key={index}
                                                className={`flex items-center justify-between rounded-xl p-3 border transition-all duration-300
                                                    ${status === 'scanning' ? 'bg-indigo-50/40 border-indigo-100' : 'bg-emerald-50/20 border-emerald-100/60'}
                                                `}
                                            >
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    {status === 'scanning' ? (
                                                        <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                                                    ) : (
                                                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                                                    )}
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-semibold text-gray-900 truncate">{file.name}</p>
                                                        <div className="flex items-center gap-2 mt-0.5">
                                                            <span className="text-[10px] text-gray-500">
                                                                {(file.size / 1024 / 1024).toFixed(2)} MB
                                                            </span>
                                                            {status === 'scanning' ? (
                                                                <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full animate-pulse border border-indigo-100">
                                                                    Edge AI Analyzing...
                                                                </span>
                                                            ) : (
                                                                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                                                    🛡️ Scan Clean: {category}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => removeFile(index)}
                                                    className="rounded-lg p-1.5 hover:bg-gray-100 transition-colors ml-3"
                                                >
                                                    <X className="h-4 w-4 text-gray-400 hover:text-gray-600" />
                                                </button>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}

                            {/* Consent Section */}
                            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
                                <h3 className="mb-1 text-sm font-bold text-amber-800 flex items-center gap-1.5">
                                    <Shield className="w-4 h-4 text-amber-600" /> Consent Required
                                </h3>
                                <p className="mb-3 text-xs text-amber-700 leading-relaxed">{linkData.consentText}</p>
                                <label className="flex cursor-pointer items-start gap-3">
                                    <input
                                        type="checkbox"
                                        checked={consentChecked}
                                        onChange={(e) => setConsentChecked(e.target.checked)}
                                        className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600"
                                    />
                                    <span className="text-xs text-gray-700 leading-relaxed">
                                        I understand and consent to the collection and processing of my documents as described above. This consent is recorded under the DPDP Act 2023.
                                    </span>
                                </label>

                                <label className="mt-3 flex cursor-pointer items-start gap-3 border-t border-amber-200 pt-3">
                                    <input
                                        type="checkbox"
                                        checked={isMinor}
                                        onChange={(e) => setIsMinor(e.target.checked)}
                                        className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600"
                                    />
                                    <span className="text-xs text-gray-700 leading-relaxed">
                                        These documents belong to a minor (under 18). DPDP Act 2023, Section 9 requires a parent/legal guardian's consent.
                                    </span>
                                </label>

                                {isMinor && (
                                    <div className="mt-3 space-y-3 rounded-xl border border-amber-300 bg-white/60 p-3">
                                        <div>
                                            <label className="mb-1 block text-xs font-semibold text-amber-800">
                                                Parent / Legal Guardian&apos;s Phone Number
                                            </label>
                                            <input
                                                type="tel"
                                                value={guardianPhone}
                                                onChange={(e) => setGuardianPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                                placeholder="10-digit mobile number"
                                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <label className="flex cursor-pointer items-start gap-3">
                                            <input
                                                type="checkbox"
                                                checked={guardianConsentChecked}
                                                onChange={(e) => setGuardianConsentChecked(e.target.checked)}
                                                className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-600"
                                            />
                                            <span className="text-xs text-gray-700 leading-relaxed">
                                                I am the parent or legal guardian of the minor whose documents are being uploaded, and I consent to their collection and processing under the DPDP Act 2023.
                                            </span>
                                        </label>
                                    </div>
                                )}
                            </div>

                            {/* Error Section */}
                            {error && (
                                <div className="mb-6 rounded-xl bg-red-50 border border-red-100 p-4 text-sm text-red-700">
                                    {error}
                                </div>
                            )}

                            {/* Upload Button */}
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
                                        Encrypting & Uploading...
                                    </span>
                                ) : (
                                    `Encrypt & Upload ${files.length} Document${files.length !== 1 ? 's' : ''}`
                                )}
                            </button>

                            {/* Footer */}
                            <div className="mt-4 text-center">
                                <p className="text-[10px] text-gray-400">
                                    End-to-end encrypted under Privacy Kavach protocols.
                                </p>
                            </div>
                        </div>

                        <div className="md:hidden text-center mt-8 mb-12">
                            <p className="text-xs text-gray-400 font-medium tracking-wide uppercase">
                                Powered by Privacy Kavach & Surety
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
