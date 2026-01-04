'use client'

import { useState, useEffect } from 'react'
import { Shield, Smartphone, CheckCircle, XCircle, Loader2 } from 'lucide-react'

interface TwoFactorLoginProps {
    userId: string
    onSuccess: () => void
    onCancel: () => void
}

/**
 * TwoFactorLogin Component
 * 
 * Shows a waiting screen while user approves login on their Kavach app.
 * 
 * Flow:
 * 1. Dashboard creates challenge in authenticator_sessions
 * 2. Edge Function sends FCM push to user's app
 * 3. User approves on app with biometric
 * 4. This component polls/subscribes for approval
 * 5. On approval, onSuccess is called
 */
export function TwoFactorLogin({ userId, onSuccess, onCancel }: TwoFactorLoginProps) {
    const [status, setStatus] = useState<'pending' | 'approved' | 'denied' | 'expired'>('pending')
    const [secondsRemaining, setSecondsRemaining] = useState(60)
    const [error, setError] = useState<string | null>(null)
    const [challengeId, setChallengeId] = useState<string | null>(null)

    // Create challenge on mount
    useEffect(() => {
        createChallenge()
    }, [])

    // Countdown timer
    useEffect(() => {
        if (status !== 'pending') return

        const timer = setInterval(() => {
            setSecondsRemaining((prev) => {
                if (prev <= 1) {
                    setStatus('expired')
                    clearInterval(timer)
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => clearInterval(timer)
    }, [status])

    // Poll for status updates
    useEffect(() => {
        if (status !== 'pending' || !challengeId) return

        const pollInterval = setInterval(async () => {
            try {
                const response = await fetch(`/api/2fa/check-status?challengeId=${challengeId}`)
                const data = await response.json()

                if (data.status === 'approved') {
                    setStatus('approved')
                    clearInterval(pollInterval)
                    setTimeout(() => onSuccess(), 1500) // Show success briefly
                } else if (data.status === 'denied') {
                    setStatus('denied')
                    clearInterval(pollInterval)
                }
            } catch {
                // Ignore polling errors
            }
        }, 2000)

        return () => clearInterval(pollInterval)
    }, [challengeId, status, onSuccess])

    const createChallenge = async () => {
        try {
            const response = await fetch('/api/2fa/create-challenge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    sessionType: 'web_login',
                    contextTitle: 'Dashboard Login',
                    contextDescription: 'Someone is trying to login to the Kavach Dashboard',
                }),
            })

            const data = await response.json()

            if (data.error) {
                setError(data.error)
                return
            }

            setChallengeId(data.challengeId)
        } catch (err) {
            setError('Failed to create authentication challenge')
        }
    }

    const handleRetry = () => {
        setStatus('pending')
        setSecondsRemaining(60)
        setError(null)
        createChallenge()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
                {/* Header */}
                <div className="mb-6 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                        {status === 'pending' && (
                            <Smartphone className="h-8 w-8 text-blue-600" />
                        )}
                        {status === 'approved' && (
                            <CheckCircle className="h-8 w-8 text-green-600" />
                        )}
                        {status === 'denied' && (
                            <XCircle className="h-8 w-8 text-red-600" />
                        )}
                        {status === 'expired' && (
                            <Shield className="h-8 w-8 text-gray-400" />
                        )}
                    </div>

                    <h2 className="text-2xl font-bold text-gray-900">
                        {status === 'pending' && 'Waiting for Approval'}
                        {status === 'approved' && 'Approved!'}
                        {status === 'denied' && 'Access Denied'}
                        {status === 'expired' && 'Request Expired'}
                    </h2>

                    <p className="mt-2 text-gray-600">
                        {status === 'pending' && 'Open your Kavach app and approve this login request'}
                        {status === 'approved' && 'Redirecting to dashboard...'}
                        {status === 'denied' && 'The login request was denied on your device'}
                        {status === 'expired' && 'The login request has expired'}
                    </p>
                </div>

                {/* Status Display */}
                {status === 'pending' && (
                    <div className="mb-6">
                        {/* Animated waiting indicator */}
                        <div className="relative mx-auto h-32 w-32">
                            {/* Outer ring */}
                            <svg className="h-32 w-32 -rotate-90">
                                <circle
                                    cx="64"
                                    cy="64"
                                    r="56"
                                    stroke="#e5e7eb"
                                    strokeWidth="8"
                                    fill="none"
                                />
                                <circle
                                    cx="64"
                                    cy="64"
                                    r="56"
                                    stroke="#3b82f6"
                                    strokeWidth="8"
                                    fill="none"
                                    strokeLinecap="round"
                                    strokeDasharray={351.86}
                                    strokeDashoffset={351.86 * (1 - secondsRemaining / 60)}
                                    className="transition-all duration-1000"
                                />
                            </svg>

                            {/* Center text */}
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                                <span className="mt-1 text-2xl font-bold text-gray-900">
                                    {secondsRemaining}s
                                </span>
                            </div>
                        </div>

                        {/* Instructions */}
                        <div className="mt-6 rounded-lg bg-blue-50 p-4">
                            <div className="flex items-start gap-3">
                                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                                    1
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">Check your phone</p>
                                    <p className="text-sm text-gray-600">
                                        You should receive a notification on your Kavach app
                                    </p>
                                </div>
                            </div>
                            <div className="mt-4 flex items-start gap-3">
                                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
                                    2
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">Approve with biometric</p>
                                    <p className="text-sm text-gray-600">
                                        Use your fingerprint or face to approve the login
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Approved animation */}
                {status === 'approved' && (
                    <div className="mb-6 flex justify-center">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
                            <CheckCircle className="h-12 w-12 text-green-600" />
                        </div>
                    </div>
                )}

                {/* Error message */}
                {error && (
                    <div className="mb-6 rounded-lg bg-red-50 p-4 text-center text-red-700">
                        {error}
                    </div>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                    {status === 'pending' && (
                        <button
                            onClick={onCancel}
                            className="flex-1 rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                    )}

                    {(status === 'denied' || status === 'expired') && (
                        <>
                            <button
                                onClick={onCancel}
                                className="flex-1 rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRetry}
                                className="flex-1 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700"
                            >
                                Try Again
                            </button>
                        </>
                    )}
                </div>

                {/* Footer note */}
                <p className="mt-6 text-center text-xs text-gray-500">
                    Don't have the Kavach app?{' '}
                    <a href="#" className="text-blue-600 hover:underline">
                        Download it here
                    </a>
                </p>
            </div>
        </div>
    )
}
