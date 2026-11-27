'use client'

// Small, dependency-free SVG chart primitives for the Overview cards.
// They read colors from the active theme so they work across every theme
// (Meridian, dark, light, ...), with the accent showing up only on the
// filled arc -- matching the reference's restrained use of color.

import { ReactNode } from 'react'
import { useTheme } from '@/lib/theme-context'

/**
 * Top semicircle gauge (the "Surety Score" dial). `value` is 0-100 and maps
 * to how much of the half-arc is filled. Uses pathLength=100 so the dash
 * math is just the value itself.
 */
export function SemiGauge({ value, size = 220 }: { value: number; size?: number }) {
    const { colors } = useTheme()
    const stroke = 16
    const r = (size - stroke) / 2
    const cx = size / 2
    const cy = r + stroke / 2
    const height = r + stroke
    const clamped = Math.max(0, Math.min(100, value))
    const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`

    return (
        <svg
            width="100%"
            viewBox={`0 0 ${size} ${height}`}
            role="img"
            aria-label={`Score gauge at ${Math.round(clamped)} out of 100`}
            style={{ display: 'block', maxWidth: size }}
        >
            <path d={arc} fill="none" stroke={colors.surfaceAlt} strokeWidth={stroke} strokeLinecap="round" />
            <path
                d={arc}
                fill="none"
                stroke={colors.accent}
                strokeWidth={stroke}
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={`${clamped} 100`}
            />
        </svg>
    )
}

/**
 * Full circular progress ring with a centered label slot. `value` 0-100.
 */
export function RingProgress({
    value,
    size = 92,
    stroke = 9,
    children,
    tone,
}: {
    value: number
    size?: number
    stroke?: number
    children?: ReactNode
    tone?: string
}) {
    const { colors } = useTheme()
    const r = (size - stroke) / 2
    const clamped = Math.max(0, Math.min(100, value))
    const color = tone || colors.accent

    return (
        <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
            <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                style={{ transform: 'rotate(-90deg)' }}
                role="img"
                aria-label={`${Math.round(clamped)} percent`}
            >
                <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.surfaceAlt} strokeWidth={stroke} />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke={color}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    pathLength={100}
                    strokeDasharray={`${clamped} 100`}
                />
            </svg>
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column',
                }}
            >
                {children}
            </div>
        </div>
    )
}
