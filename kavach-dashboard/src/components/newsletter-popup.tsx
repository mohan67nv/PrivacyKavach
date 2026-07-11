'use client'

import React, { useState, useEffect } from 'react'
import { X, Mail, ArrowRight, Check } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { createClient } from '@/lib/supabase/client'

export function NewsletterPopup() {
    const { colors, isDark } = useTheme()
    const [isVisible, setIsVisible] = useState(false)
    const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
    const [email, setEmail] = useState('')

    useEffect(() => {
        // Show popup after 10 seconds or scroll?
        // Let's use a simple timer for now + scroll handler
        const dismissed = localStorage.getItem('kavach_newsletter_dismissed')
        if (dismissed) return

        const timer = setTimeout(() => {
            setIsVisible(true)
        }, 15000) // 15 seconds delay

        return () => clearTimeout(timer)
    }, [])

    const handleDismiss = () => {
        setIsVisible(false)
        localStorage.setItem('kavach_newsletter_dismissed', 'true')
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!email) return

        setState('loading')

        try {
            const supabase = createClient()
            const { error } = await supabase
                .from('newsletter_subscriptions')
                .insert({ email })

            if (error) {
                // Ignore unique constraint error (means already subscribed)
                if (error.code !== '23505') throw error
            }

            setState('success')
            localStorage.setItem('kavach_newsletter_dismissed', 'true')

            setTimeout(() => {
                setIsVisible(false)
            }, 3000)
        } catch (error) {
            console.error('Subscription error:', error)
            setState('error')
            setTimeout(() => setState('idle'), 3000)
        }
    }

    if (!isVisible) return null

    return (
        <div
            className="fixed bottom-4 right-4 z-[90] max-w-sm w-full animate-in slide-in-from-bottom-10 fade-in duration-500"
        >
            <div
                className="relative rounded-xl p-6 shadow-2xl border backdrop-blur-md"
                style={{
                    backgroundColor: isDark ? 'rgba(23, 23, 23, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                    borderColor: colors.border
                }}
            >
                <button
                    onClick={handleDismiss}
                    className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                >
                    <X className="w-4 h-4" style={{ color: colors.textSecondary }} />
                </button>

                {state === 'success' ? (
                    <div className="text-center py-4">
                        <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-3">
                            <Check className="w-6 h-6 text-emerald-500" />
                        </div>
                        <h3 className="font-bold text-lg mb-1" style={{ color: colors.textPrimary }}>You're in!</h3>
                        <p className="text-sm" style={{ color: colors.textSecondary }}>
                            Thanks for subscribing to our privacy updates.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2.5 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                                <Mail className="w-5 h-5 text-blue-500" />
                            </div>
                            <div>
                                <h3 className="font-bold text-[15px]" style={{ color: colors.textPrimary }}>
                                    Join the Privacy Revolution
                                </h3>
                                <p className="text-[12px]" style={{ color: colors.textSecondary }}>
                                    Get weekly insights on DPDP 2026.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="flex gap-2">
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="flex-1 px-3 py-2 rounded-lg text-sm border focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                    style={{
                                        backgroundColor: colors.bg,
                                        borderColor: colors.border,
                                        color: colors.textPrimary
                                    }}
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={state === 'loading'}
                                    className="px-3 py-2 rounded-lg bg-blue-500 text-slate-900 hover:bg-blue-600 transition-colors disabled:opacity-70"
                                >
                                    {state === 'loading' ? (
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <ArrowRight className="w-4 h-4" />
                                    )}
                                </button>
                            </div>
                            <p className="mt-3 text-[11px] text-center" style={{ color: colors.textMuted }}>
                                No spam. Unsubscribe anytime.
                            </p>
                        </form>
                    </>
                )}
            </div>
        </div>
    )
}
