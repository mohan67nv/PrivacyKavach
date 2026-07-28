'use client'

import React, { useState, useEffect } from 'react'
import { X, Cookie, Shield, ChevronDown, Check } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'

type ConsentCategory = 'essential' | 'functional' | 'analytics' | 'marketing'

interface ConsentState {
    essential: boolean
    functional: boolean
    analytics: boolean
    marketing: boolean
}

export function ConsentManager() {
    const { colors, isDark } = useTheme()
    const [isVisible, setIsVisible] = useState(false)
    const [showPreferences, setShowPreferences] = useState(false)
    const [consent, setConsent] = useState<ConsentState>({
        essential: true,
        functional: true,
        analytics: false,
        marketing: false,
    })

    useEffect(() => {
        // Check if consent has already been given
        const savedConsent = localStorage.getItem('kavach_consent_status')
        if (!savedConsent) {
            // Small delay for animation
            const timer = setTimeout(() => setIsVisible(true), 1000)
            return () => clearTimeout(timer)
        }
    }, [])

    const handleAcceptAll = () => {
        const fullConsent = {
            essential: true,
            functional: true,
            analytics: true,
            marketing: true,
        }
        saveConsent(fullConsent)
    }

    const handleSavePreferences = () => {
        saveConsent(consent)
    }

    const handleRejectAll = () => {
        const minConsent = {
            essential: true,
            functional: false,
            analytics: false,
            marketing: false,
        }
        saveConsent(minConsent)
    }

    const saveConsent = async (preferences: ConsentState) => {
        localStorage.setItem('kavach_consent_status', JSON.stringify(preferences))
        localStorage.setItem('kavach_consent_timestamp', new Date().toISOString())
        setIsVisible(false)
        setShowPreferences(false)

        await saveToSupabase(preferences)
    }

    const saveToSupabase = async (preferences: ConsentState) => {
        try {
            let visitorId = localStorage.getItem('kavach_visitor_id')
            if (!visitorId) {
                // Use built-in crypto API
                visitorId = crypto.randomUUID()
                localStorage.setItem('kavach_visitor_id', visitorId)
            }

            const supabase = createClient()
            await supabase.from('consent_logs').insert({
                visitor_id: visitorId,
                preferences: preferences,
                user_agent: navigator.userAgent,
                // ip_hash handled by edge function or ignored for now if not critical
            })
        } catch (error) {
            console.error('Failed to log consent:', error)
        }
    }

    if (!isVisible) return null

    return (
        <div
            className="fixed inset-0 z-[100] flex items-end justify-start pointer-events-none p-4 sm:p-6"
        >
            {/* Backdrop for preferences modal */}
            {showPreferences && (
                <div
                    className="absolute inset-0 pointer-events-auto bg-black/40 backdrop-blur-sm transition-opacity"
                    onClick={() => setShowPreferences(false)}
                />
            )}

            <div
                className={`
                    pointer-events-auto w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden transition-all duration-300
                    ${showPreferences ? 'scale-100 opacity-100 translate-y-0 fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2' : 'scale-100 translate-y-0'}
                `}
                style={{
                    backgroundColor: colors.surface,
                    border: `1px solid ${colors.border}`,
                    boxShadow: isDark ? '0 0 50px -10px rgba(0,0,0,0.5)' : '0 10px 40px -10px rgba(0,0,0,0.1)'
                }}
            >
                {/* Main Banner Content */}
                {!showPreferences ? (
                    <div className="p-6">
                        <div className="flex gap-4">
                            <div
                                className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: `${colors.accent}20` }}
                            >
                                <Cookie className="w-5 h-5" style={{ color: colors.accent }} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold mb-2" style={{ color: colors.textPrimary }}>
                                    We respect your privacy
                                </h3>
                                <p className="text-[14px] leading-relaxed mb-6" style={{ color: colors.textSecondary }}>
                                    We use cookies to enhance your experience, analyze site traffic, and deliver personalized content.
                                    Review our <a href="/privacy-policy" className="underline hover:text-emerald-500">Privacy Policy</a> to learn more.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <button
                                        onClick={handleAcceptAll}
                                        className="flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
                                        style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                                    >
                                        Accept All
                                    </button>
                                    <button
                                        onClick={() => setShowPreferences(true)}
                                        className="flex-1 px-4 py-2 rounded-lg text-sm font-medium border transition-colors hover:bg-opacity-50"
                                        style={{ borderColor: colors.border, color: colors.textPrimary }}
                                    >
                                        Customize
                                    </button>
                                    <button
                                        onClick={handleRejectAll}
                                        className="px-4 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-red-500/10 hover:text-red-500"
                                        style={{ color: colors.textSecondary }}
                                    >
                                        Reject All
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* Preferences Modal Content */
                    <div className="flex flex-col max-h-[85vh]">
                        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: colors.border }}>
                            <div className="flex items-center gap-2">
                                <Shield className="w-5 h-5" style={{ color: colors.accent }} />
                                <h3 className="font-bold" style={{ color: colors.textPrimary }}>Privacy Preferences</h3>
                            </div>
                            <button
                                onClick={() => setShowPreferences(false)}
                                className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            >
                                <X className="w-5 h-5" style={{ color: colors.textSecondary }} />
                            </button>
                        </div>

                        <div className="p-4 overflow-y-auto space-y-4">
                            <p className="text-sm mb-4" style={{ color: colors.textSecondary }}>
                                Customize your cookie preferences below. Essential cookies are always required for the website to function.
                            </p>

                            {[
                                {
                                    id: 'essential',
                                    label: 'Strictly Necessary',
                                    desc: 'Required for core functionality like security, network management, and accessibility.',
                                    disabled: true
                                },
                                {
                                    id: 'functional',
                                    label: 'Functional',
                                    desc: 'Enable enhanced functionality and personalization, such as remembering your preferences.',
                                    disabled: false
                                },
                                {
                                    id: 'analytics',
                                    label: 'Analytics',
                                    desc: 'Help us understand how visitors interact with our website by collecting and reporting information anonymously.',
                                    disabled: false
                                },
                                {
                                    id: 'marketing',
                                    label: 'Marketing',
                                    desc: 'Used to track visitors across websites to display relevant ads.',
                                    disabled: false
                                }
                            ].map((item) => (
                                <div
                                    key={item.id}
                                    className="p-4 rounded-xl border flex items-start gap-4"
                                    style={{ borderColor: colors.border, backgroundColor: colors.surfaceAlt }}
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-medium text-sm" style={{ color: colors.textPrimary }}>{item.label}</span>
                                            {item.disabled && (
                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-medium">
                                                    Required
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[13px]" style={{ color: colors.textSecondary }}>{item.desc}</p>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={consent[item.id as keyof ConsentState]}
                                            disabled={item.disabled}
                                            onChange={(e) => setConsent(prev => ({ ...prev, [item.id]: e.target.checked }))}
                                        />
                                        <div className={`
                                            w-11 h-6 rounded-full peer peer-focus:ring-4 peer-focus:ring-emerald-300 dark:peer-focus:ring-emerald-800 
                                            peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] 
                                            after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 
                                            after:border after:rounded-full after:h-5 after:w-5 after:transition-all
                                            ${consent[item.id as keyof ConsentState]
                                                ? 'bg-emerald-500'
                                                : 'bg-gray-200 dark:bg-gray-700'
                                            }
                                        `}></div>
                                    </label>
                                </div>
                            ))}
                        </div>

                        <div className="p-4 border-t" style={{ borderColor: colors.border }}>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowPreferences(false)}
                                    className="px-4 py-2 rounded-lg text-sm font-medium hover:underline"
                                    style={{ color: colors.textMuted }}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSavePreferences}
                                    className="flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-opacity hover:opacity-90"
                                    style={{ backgroundColor: colors.accent, color: colors.accentContrast }}
                                >
                                    Save Preferences
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
