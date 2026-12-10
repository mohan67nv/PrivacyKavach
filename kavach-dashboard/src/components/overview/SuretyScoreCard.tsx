'use client'

// Wide "Surety Score" card: the semicircle gauge shows the real
// portfolio-average compliance score. The reference pairs the gauge with a
// 30-day trend line, but Surety has no compliance time-series yet -- rather
// than fabricate a trend, the right side shows real contributing metrics and
// a clearly-labeled note that trend history is not tracked yet.

import { useRouter } from 'next/navigation'
import { TrendingUp, ArrowRight, ShieldCheck } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard } from './OverviewCard'
import { SemiGauge } from './charts'

interface SuretyScoreCardProps {
    score: number
    /** Real trailing-period change in points, or null when unknown (default). */
    trend?: number | null
    contributors: { label: string; value: string | number }[]
    greetingName?: string
    greetingSubtitle?: string
    greetingPrimaryLabel?: string
    greetingPrimaryHref?: string
}

// Kept modest on purpose: a big gauge was what forced this card (and its
// row-neighbor Needs Attention, which now matches its height) to be much
// taller than everything else on the page.
const GAUGE_SIZE = 150

function scoreTier(score: number, colors: { success: string; accent: string; warning: string; error: string }) {
    if (score >= 90) return { label: 'Excellent', color: colors.success }
    if (score >= 75) return { label: 'Good', color: colors.accent }
    if (score >= 60) return { label: 'Fair', color: colors.warning }
    return { label: 'Needs Attention', color: colors.error }
}

function greetingFor(date: Date): string {
    const h = date.getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
}

export function SuretyScoreCard({ score, trend = null, contributors, greetingName, greetingSubtitle, greetingPrimaryLabel, greetingPrimaryHref }: SuretyScoreCardProps) {
    const { colors } = useTheme()
    const router = useRouter()
    const tier = scoreTier(score, colors)
    const firstName = greetingName ? (greetingName.split(' ')[0] || greetingName) : ''

    return (
        <OverviewCard ariaLabel="Surety compliance score">
            {greetingName && (
                <div style={{ marginBottom: 12 }}>
                    <h1 style={{ fontSize: 20, fontWeight: 700, color: colors.textPrimary, letterSpacing: -0.4 }}>
                        {greetingFor(new Date())}, {firstName} <span aria-hidden>👋</span>
                    </h1>
                    <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4, maxWidth: 480, lineHeight: 1.4 }}>
                        {greetingSubtitle}
                    </p>
                    {greetingPrimaryLabel && greetingPrimaryHref && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10, flexWrap: 'wrap' }}>
                            <button
                                type="button"
                                onClick={() => router.push(greetingPrimaryHref)}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 7,
                                    backgroundColor: colors.accent,
                                    color: colors.accentContrast,
                                    border: 'none',
                                    borderRadius: 9,
                                    padding: '8px 14px',
                                    fontSize: 12.5,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                                className="hover:opacity-90 transition-opacity focus-visible:ring-2"
                            >
                                {greetingPrimaryLabel}
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                            </button>
                        </div>
                    )}
                </div>
            )}
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
                {/* Gauge side -- fixed-width column, centered as a unit so the
                    arc and the overlaid number never drift apart regardless
                    of how wide the surrounding flex item is. */}
                <div style={{ flex: '0 0 auto', width: Math.max(GAUGE_SIZE, 150), margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, justifyContent: 'center' }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary }}>Surety Score</span>
                        {trend !== null && (
                            <span
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 3,
                                    fontSize: 11,
                                    fontWeight: 600,
                                    color: trend >= 0 ? colors.success : colors.error,
                                }}
                            >
                                <TrendingUp className="h-3 w-3" aria-hidden />
                                {trend >= 0 ? '+' : ''}
                                {trend}%
                            </span>
                        )}
                    </div>

                    <div style={{ position: 'relative', marginTop: 8 }}>
                        <SemiGauge value={score} size={GAUGE_SIZE} tone={tier.color} />
                        <div
                            style={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 1,
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                                <span style={{ fontSize: 30, fontWeight: 800, color: colors.textPrimary, letterSpacing: -1 }}>
                                    {score}
                                </span>
                                <span style={{ fontSize: 12, fontWeight: 600, color: colors.textMuted }}>/100</span>
                            </div>
                            <span
                                style={{
                                    fontSize: 10,
                                    fontWeight: 700,
                                    color: tier.color,
                                    backgroundColor: `${tier.color}17`,
                                    borderRadius: 999,
                                    padding: '1px 8px',
                                    letterSpacing: 0.2,
                                }}
                            >
                                {tier.label}
                            </span>
                        </div>
                    </div>
                    <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4, textAlign: 'center' }}>
                        Portfolio average compliance
                    </p>
                </div>

                {/* Divider between gauge and contributors on wide screens. */}
                <div
                    aria-hidden
                    style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.border, minHeight: 90 }}
                    className="hidden md:block"
                />

                {/* Contributors side (real data in place of a fabricated trend line) */}
                <div style={{ flex: '1 1 240px', minWidth: 220 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                        {contributors.map((c) => (
                            <div
                                key={c.label}
                                style={{
                                    backgroundColor: colors.surfaceAlt,
                                    borderRadius: 10,
                                    padding: '10px 12px',
                                }}
                            >
                                <p style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary }}>{c.value}</p>
                                <p style={{ fontSize: 11, color: colors.textSecondary, marginTop: 1 }}>{c.label}</p>
                            </div>
                        ))}
                    </div>
                    <p style={{ fontSize: 10.5, color: colors.textMuted, marginTop: 6, lineHeight: 1.4 }}>
                        30-day trend charting begins once enough score history is recorded.
                    </p>
                </div>
            </div>
        </OverviewCard>
    )
}
