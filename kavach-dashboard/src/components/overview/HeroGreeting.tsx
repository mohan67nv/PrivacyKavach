'use client'

// Hero greeting: time-aware greeting + one-line subtitle + a primary
// call-to-action, with a "Summary" link top-right. Copy is real (no
// reference-mockup typos). In Meridian specifically, the hero is a
// lemon-green gradient panel -- the same brand treatment used on the Surety
// mobile app's homescreen (docs/design/homescreen/surety_homescreen_dark_v6.html,
// "Green Hero + Dark"), so the web dashboard's first-screen moment matches
// the mobile app rather than reading as a disconnected product. Other themes
// (Dark/Light/Ghost/Executive) are untouched -- this treatment wasn't asked
// for there and their sidebar/canvas colors weren't designed around it.

import { useRouter } from 'next/navigation'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

function greetingFor(date: Date): string {
    const h = date.getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
}

interface HeroGreetingProps {
    name: string
    subtitle: string
    primaryLabel: string
    primaryHref: string
    summaryHref: string
}

// Identical gradient stops to the mobile v6 "Green Hero" header-zone.
const LEMON_GRADIENT = 'linear-gradient(135deg, #a8d830 0%, #b8e63c 50%, #cef052 100%)'

export function HeroGreeting({ name, subtitle, primaryLabel, primaryHref, summaryHref }: HeroGreetingProps) {
    const { colors, theme } = useTheme()
    const router = useRouter()
    const firstName = name.split(' ')[0] || name
    const isMeridian = theme === 'meridian'

    // Dark ink text (matching the mobile hero) reads far better on the
    // bright gradient than this theme's own light-canvas-tuned text colors.
    const textPrimary = isMeridian ? '#14210F' : colors.textPrimary
    const textSecondary = isMeridian ? 'rgba(20,33,15,0.7)' : colors.textSecondary
    const textMuted = isMeridian ? 'rgba(20,33,15,0.6)' : colors.textSecondary

    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 16,
                ...(isMeridian
                    ? { background: LEMON_GRADIENT, borderRadius: 20, padding: '26px 28px' }
                    : {}),
            }}
        >
            <div style={{ minWidth: 0 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, color: textPrimary, letterSpacing: -0.6 }}>
                    {greetingFor(new Date())}, {firstName} <span aria-hidden>👋</span>
                </h1>
                <p
                    style={{
                        fontSize: 14,
                        color: textSecondary,
                        marginTop: 6,
                        maxWidth: 520,
                        lineHeight: 1.5,
                        fontWeight: isMeridian ? 500 : 400,
                    }}
                >
                    {subtitle}
                </p>
                {isMeridian && (
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            marginTop: 12,
                            fontSize: 11,
                            fontWeight: 600,
                            color: textMuted,
                            letterSpacing: 0.2,
                        }}
                    >
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                        AES-256 · Zero-Knowledge · DPDP 2023
                    </div>
                )}
                <button
                    type="button"
                    onClick={() => router.push(primaryHref)}
                    style={{
                        marginTop: 16,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        backgroundColor: isMeridian ? 'rgba(0,0,0,0.75)' : colors.accent,
                        color: isMeridian ? '#F5F6F5' : colors.accentContrast,
                        border: 'none',
                        borderRadius: 10,
                        padding: '10px 16px',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                    }}
                    className="hover:opacity-90 transition-opacity focus-visible:ring-2"
                >
                    {primaryLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
            </div>
            <button
                type="button"
                onClick={() => router.push(summaryHref)}
                style={{
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'transparent',
                    border: 'none',
                    color: textSecondary,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                }}
                className="hover:opacity-70 focus-visible:underline"
            >
                Summary ›
            </button>
        </div>
    )
}
