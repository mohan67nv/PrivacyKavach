'use client'

// Hero greeting: time-aware greeting + one-line subtitle + a primary
// call-to-action, with a "Summary" link and compact KPI chips top-right --
// the chips are what used to be dead gradient space with nothing in it.
// In Meridian specifically, the hero is a lemon-green gradient panel -- the
// same brand treatment used on the Surety mobile app's homescreen
// (docs/design/homescreen/surety_homescreen_dark_v6.html, "Green Hero +
// Dark"). Other themes (Dark/Light/Ghost/Executive) are untouched.
// Kept deliberately short (compact type scale, tight spacing) so it doesn't
// eat into the "most important cards visible without scrolling" budget.

import { useRouter } from 'next/navigation'
import { ArrowRight, ShieldCheck, type LucideIcon } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'

function greetingFor(date: Date): string {
    const h = date.getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
}

export interface HeroStat {
    icon: LucideIcon
    value: string | number
    label: string
}

interface HeroGreetingProps {
    name: string
    subtitle: string
    primaryLabel: string
    primaryHref: string
    summaryHref: string
    stats?: HeroStat[]
}

// Identical gradient stops to the mobile v6 "Green Hero" header-zone.
const LEMON_GRADIENT = 'linear-gradient(135deg, #a8d830 0%, #b8e63c 50%, #cef052 100%)'

export function HeroGreeting({ name, subtitle, primaryLabel, primaryHref, summaryHref, stats }: HeroGreetingProps) {
    const { colors, theme } = useTheme()
    const router = useRouter()
    const firstName = name.split(' ')[0] || name
    const isMeridian = theme === 'meridian'

    // Dark ink text (matching the mobile hero) reads far better on the
    // bright gradient than this theme's own light-canvas-tuned text colors.
    const textPrimary = isMeridian ? '#14210F' : colors.textPrimary
    const textSecondary = isMeridian ? 'rgba(20,33,15,0.7)' : colors.textSecondary
    const textMuted = isMeridian ? 'rgba(20,33,15,0.6)' : colors.textSecondary
    const chipBg = isMeridian ? 'rgba(0,0,0,0.08)' : colors.surfaceAlt
    const chipBorder = isMeridian ? 'none' : `1px solid ${colors.border}`

    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 20,
                flexWrap: 'wrap',
                ...(isMeridian
                    ? { background: LEMON_GRADIENT, borderRadius: 18, padding: '18px 24px' }
                    : {}),
            }}
        >
            <div style={{ minWidth: 0 }}>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: textPrimary, letterSpacing: -0.4 }}>
                    {greetingFor(new Date())}, {firstName} <span aria-hidden>👋</span>
                </h1>
                <p style={{ fontSize: 13, color: textSecondary, marginTop: 4, maxWidth: 480, lineHeight: 1.4, fontWeight: isMeridian ? 500 : 400 }}>
                    {subtitle}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10, flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        onClick={() => router.push(primaryHref)}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 7,
                            backgroundColor: isMeridian ? 'rgba(0,0,0,0.75)' : colors.accent,
                            color: isMeridian ? '#F5F6F5' : colors.accentContrast,
                            border: 'none',
                            borderRadius: 9,
                            padding: '8px 14px',
                            fontSize: 12.5,
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                        className="hover:opacity-90 transition-opacity focus-visible:ring-2"
                    >
                        {primaryLabel}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </button>
                    {isMeridian && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10.5, fontWeight: 600, color: textMuted, letterSpacing: 0.2 }}>
                            <ShieldCheck className="h-3 w-3" aria-hidden />
                            AES-256 · Client-Side Encrypted · DPDP 2023
                        </div>
                    )}
                </div>
            </div>

            {/* Right column: what used to be empty gradient real-estate now
                carries the summary link + a compact at-a-glance KPI strip. */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
                <button
                    type="button"
                    onClick={() => router.push(summaryHref)}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: textSecondary,
                        fontSize: 12.5,
                        fontWeight: 500,
                        cursor: 'pointer',
                        padding: 0,
                    }}
                    className="hover:opacity-70 focus-visible:underline"
                >
                    Summary ›
                </button>
                {stats && stats.length > 0 && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        {stats.map((s) => {
                            const Icon = s.icon
                            return (
                                <div
                                    key={s.label}
                                    style={{
                                        backgroundColor: chipBg,
                                        border: chipBorder,
                                        borderRadius: 10,
                                        padding: '7px 12px',
                                        minWidth: 82,
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                        <Icon className="h-3 w-3" style={{ color: textMuted, flexShrink: 0 }} aria-hidden />
                                        <span style={{ fontSize: 16, fontWeight: 700, color: textPrimary, lineHeight: 1 }}>{s.value}</span>
                                    </div>
                                    <span style={{ fontSize: 10, fontWeight: 600, color: textMuted }}>{s.label}</span>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
