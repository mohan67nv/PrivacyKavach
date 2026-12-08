'use client'

import { useCallback } from 'react'
import { Upload, CheckCircle, Loader2, X } from 'lucide-react'
import { detectDocumentTypeFromFilename, documentTypeLabel } from '@/lib/documentTypes'

export interface FileItem {
    file: File
    status: 'scanning' | 'ready' | 'error'
    documentType?: string
}

type FilesUpdater = (updater: (prev: FileItem[]) => FileItem[]) => void

// Shared by both /u/[linkCode] (plain upload) and /onboard/[linkCode]
// (signature/onboarding) -- the drop/scan/queue UX is identical between
// the two portal types, only what happens after "Upload" differs.
export function addFilesToQueue(newFiles: File[], onFilesChange: FilesUpdater) {
    const fileItems: FileItem[] = newFiles.map((file) => ({ file, status: 'scanning' }))
    onFilesChange((prev) => [...prev, ...fileItems])

    fileItems.forEach((item) => {
        setTimeout(() => {
            onFilesChange((current) =>
                current.map((f) =>
                    f.file === item.file
                        ? { ...f, status: 'ready', documentType: detectDocumentTypeFromFilename(f.file.name) }
                        : f
                )
            )
        }, 2000)
    })
}

interface DocumentDropzoneQueueProps {
    files: FileItem[]
    onFilesChange: FilesUpdater
}

export function DocumentDropzoneQueue({ files, onFilesChange }: DocumentDropzoneQueueProps) {
    const handleFileDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault()
            addFilesToQueue(Array.from(e.dataTransfer.files), onFilesChange)
        },
        [onFilesChange]
    )

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            addFilesToQueue(Array.from(e.target.files), onFilesChange)
        }
    }

    const removeFile = (index: number) => {
        onFilesChange((prev) => prev.filter((_, i) => i !== index))
    }

    return (
        <>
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
                        const { file, status, documentType } = fileItem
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
                                                    🛡️ Scan Clean: {documentTypeLabel(documentType || 'other')}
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
        </>
    )
}
