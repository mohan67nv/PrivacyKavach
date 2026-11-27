'use client'

// Hero greeting that sits directly on the canvas (not a card): time-aware
// greeting + one-line subtitle + a primary call-to-action, with a "Summary"
// link top-right. Copy is real (no reference-mockup typos).

import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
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

export function HeroGreeting({ name, subtitle, primaryLabel, primaryHref, summaryHref }: HeroGreetingProps) {
    const { colors } = useTheme()
    const router = useRouter()
    const firstName = name.split(' ')[0] || name

    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
            <div style={{ minWidth: 0 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary, letterSpacing: -0.6 }}>
                    {greetingFor(new Date())}, {firstName} <span aria-hidden>👋</span>
                </h1>
                <p style={{ fontSize: 14, color: colors.textSecondary, marginTop: 6, maxWidth: 520, lineHeight: 1.5 }}>
                    {subtitle}
                </p>
                <button
                    type="button"
                    onClick={() => router.push(primaryHref)}
                    style={{
                        marginTop: 16,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        backgroundColor: colors.accent,
                        color: colors.accentContrast,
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
                    color: colors.textSecondary,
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
