'use client'

// Shared card shell for the Overview grid: white surface, generous rounded
// corners, a soft low-opacity shadow (no heavy border), and an optional
// header row (title + right-side action/link). Every Overview card wraps its
// content in this so the surface treatment stays consistent.

import { ReactNode } from 'react'
import { useTheme } from '@/lib/theme-context'

interface OverviewCardProps {
    title?: string
    /** Rendered on the right of the header row (e.g. a "View all" link). */
    action?: ReactNode
    children: ReactNode
    padding?: number
    /** Accessible label when there's no visible title. */
    ariaLabel?: string
    style?: React.CSSProperties
}

export function OverviewCard({ title, action, children, padding = 16, ariaLabel, style }: OverviewCardProps) {
    const { colors, isDark } = useTheme()
    return (
        <section
            aria-label={ariaLabel || title}
            style={{
                backgroundColor: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 18,
                padding,
                // Soft ink-tinted elevation reads on light canvases; on dark
                // themes the low opacity keeps it from muddying the surface.
                boxShadow: isDark
                    ? '0 1px 2px rgba(0,0,0,0.20)'
                    : '0 1px 2px rgba(16,16,16,0.04), 0 12px 28px -16px rgba(16,16,16,0.14)',
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0,
                // Grid stretches the wrapping grid-item div to match the
                // tallest card in its row, but a plain block child doesn't
                // inherit that height on its own -- height:100% is what
                // actually makes row-neighbors (e.g. Needs Attention <->
                // Surety Score, Quick Actions <-> Client Channels) match.
                height: '100%',
                ...style,
            }}
        >
            {(title || action) && (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        marginBottom: 12,
                    }}
                >
                    {title && (
                        <h2 style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary, letterSpacing: -0.2 }}>
                            {title}
                        </h2>
                    )}
                    {action}
                </div>
            )}
            {children}
        </section>
    )
}

/** A small text/link affordance used in card headers ("View all", "Manage"). */
export function CardLink({ label, onClick, href }: { label: string; onClick?: () => void; href?: string }) {
    const { colors } = useTheme()
    const shared: React.CSSProperties = {
        fontSize: 12,
        fontWeight: 500,
        color: colors.textSecondary,
        background: 'transparent',
        border: 'none',
        cursor: 'pointer',
        padding: 2,
    }
    if (href) {
        return (
            <a href={href} style={{ ...shared, textDecoration: 'none' }} className="hover:opacity-70 focus-visible:underline">
                {label} ›
            </a>
        )
    }
    return (
        <button type="button" onClick={onClick} style={shared} className="hover:opacity-70 focus-visible:underline">
            {label} ›
        </button>
    )
}
