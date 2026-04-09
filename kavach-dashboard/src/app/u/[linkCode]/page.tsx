'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Upload,
    Shield,
    CheckCircle,
    FileText,
    AlertCircle,
    Loader2,
    X
} from 'lucide-react'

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
    const [files, setFiles] = useState<File[]>([])
    const [isUploading, setIsUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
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

    const handleFileDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        const droppedFiles = Array.from(e.dataTransfer.files)
        setFiles(prev => [...prev, ...droppedFiles])
    }, [])

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files)
            setFiles(prev => [...prev, ...selectedFiles])
        }
    }

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index))
    }

    const handleUpload = async () => {
        if (!consentChecked || files.length === 0) return

        setIsUploading(true)
        setError(null)

        try {
            const formData = new FormData()
            formData.append('linkCode', linkCode)

            files.forEach((file, index) => {
                formData.append(`file_${index}`, file)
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
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                        <AlertCircle className="h-8 w-8 text-red-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Invalid Link</h1>
                    <p className="mt-2 text-gray-600">
                        {linkData?.errorMessage || 'This upload link is not valid or has expired.'}
                    </p>
                </div>
            </div>
        )
    }

    if (uploadComplete) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Upload Complete!</h1>
                    <p className="mt-2 text-gray-600">
                        Your documents have been securely uploaded and encrypted.
                        {linkData.firmName} will be notified.
                    </p>
                    <div className="mt-6 rounded-lg bg-blue-50 p-4">
                        <p className="text-sm text-blue-700">
                            🔒 Your data is protected under DPDP Act 2023.
                            You can request deletion at any time by messaging your CA.
                        </p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 py-12">
            <div className="mx-auto max-w-2xl">
                {/* Header */}
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                        <Shield className="h-8 w-8 text-blue-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900">Secure Document Upload</h1>
                    <p className="mt-2 text-gray-600">
                        Powered by Kavach • DPDP 2026 Compliant
                    </p>
                </div>

                {/* Main Card */}
                <div className="rounded-2xl bg-white p-8 shadow-xl">
                    {/* Info */}
                    <div className="mb-6 rounded-lg bg-gray-50 p-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-500">Uploading for:</span>
                                <p className="font-medium text-gray-900">{linkData.clientName}</p>
                            </div>
                            <div>
                                <span className="text-gray-500">To:</span>
                                <p className="font-medium text-gray-900">{linkData.firmName}</p>
                            </div>
                            <div>
                                <span className="text-gray-500">Purpose:</span>
                                <p className="font-medium text-gray-900">{linkData.purpose}</p>
                            </div>
                            <div>
                                <span className="text-gray-500">Uploads:</span>
                                <p className="font-medium text-gray-900">
                                    {linkData.uploadsUsed} / {linkData.maxUploads}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* File Upload Area */}
                    <div
                        onDrop={handleFileDrop}
                        onDragOver={(e) => e.preventDefault()}
                        className="mb-6 rounded-xl border-2 border-dashed border-gray-300 p-8 text-center transition-colors hover:border-blue-400"
                    >
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <p className="mt-4 text-gray-600">
                            Drag and drop files here, or{' '}
                            <label className="cursor-pointer text-blue-600 hover:underline">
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
                        <p className="mt-2 text-xs text-gray-500">
                            Supported: PDF, Images, Excel (Max 10MB each)
                        </p>
                    </div>

                    {/* File List */}
                    {files.length > 0 && (
                        <div className="mb-6 space-y-2">
                            {files.map((file, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <FileText className="h-5 w-5 text-blue-600" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">{file.name}</p>
                                            <p className="text-xs text-gray-500">
                                                {(file.size / 1024 / 1024).toFixed(2)} MB
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => removeFile(index)}
                                        className="rounded p-1 hover:bg-gray-200"
                                    >
                                        <X className="h-4 w-4 text-gray-500" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Consent */}
                    <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
                        <h3 className="mb-2 font-medium text-amber-800">Consent Required</h3>
                        <p className="mb-4 text-sm text-amber-700">{linkData.consentText}</p>
                        <label className="flex cursor-pointer items-start gap-3">
                            <input
                                type="checkbox"
                                checked={consentChecked}
                                onChange={(e) => setConsentChecked(e.target.checked)}
                                className="mt-1 h-4 w-4 rounded border-gray-300"
                            />
                            <span className="text-sm text-gray-700">
                                I understand and consent to the collection and processing of my documents
                                as described above. This consent is recorded under DPDP Act 2023.
                            </span>
                        </label>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Upload Button */}
                    <button
                        onClick={handleUpload}
                        disabled={!consentChecked || files.length === 0 || isUploading}
                        className="w-full rounded-xl bg-blue-600 py-4 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                        {isUploading ? (
                            <span className="flex items-center justify-center gap-2">
                                <Loader2 className="h-5 w-5 animate-spin" />
                                Uploading...
                            </span>
                        ) : (
                            `Upload ${files.length} Document${files.length !== 1 ? 's' : ''}`
                        )}
                    </button>

                    {/* Footer */}
                    <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
                        <Shield className="h-4 w-4" />
                        <span>End-to-end encrypted • Your data is protected</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
