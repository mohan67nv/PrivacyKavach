'use client'

import { Lock, Eye, Shield } from 'lucide-react'

interface PrivacyOverlayProps {
    isLocked: boolean
    onRequestAccess: () => void
    requesting?: boolean
    message?: string
}

export function PrivacyOverlay({
    isLocked,
    onRequestAccess,
    requesting = false,
    message = 'This data requires owner approval to view'
}: PrivacyOverlayProps) {
    if (!isLocked) return null

    return (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl bg-surface-dark/95 backdrop-blur-md">
            <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-500/10">
                    <Lock className="h-8 w-8 text-primary-400" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">Protected Data</h3>
                <p className="mb-6 max-w-xs text-sm text-gray-400">
                    {message}
                </p>
                <button
                    onClick={onRequestAccess}
                    disabled={requesting}
                    className="flex items-center gap-2 rounded-lg bg-primary-500 px-6 py-3 font-medium text-slate-900 transition hover:bg-primary-600 disabled:opacity-50"
                >
                    {requesting ? (
                        <>
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            Requesting Access...
                        </>
                    ) : (
                        <>
                            <Eye className="h-4 w-4" />
                            Request Audit Access
                        </>
                    )}
                </button>
                <p className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                    <Shield className="h-3 w-3" />
                    Access logged for DPDP compliance
                </p>
            </div>
        </div>
    )
}

interface BlurOverlayProps {
    isBlurred: boolean
    children: React.ReactNode
}

export function BlurOverlay({ isBlurred, children }: BlurOverlayProps) {
    return (
        <div className="relative">
            <div className={isBlurred ? 'blur-md pointer-events-none select-none' : ''}>
                {children}
            </div>
            {isBlurred && (
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="rounded-lg bg-surface-dark/80 px-4 py-2 text-sm text-gray-400">
                        <Lock className="mr-2 inline h-4 w-4" />
                        Request access to view
                    </div>
                </div>
            )}
        </div>
    )
}
