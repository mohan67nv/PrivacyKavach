'use client'

import { useTheme } from '@/lib/theme-context'

/**
 * WCAG 2.4.1 "Bypass Blocks" -- lets a keyboard user jump straight past
 * repeated navigation (the sidebar, in this app) to the actual page
 * content, instead of tabbing through every nav item first. Visually
 * hidden until it receives keyboard focus, standard pattern.
 */
export function SkipLink({ targetId = 'main-content' }: { targetId?: string }) {
    const { colors } = useTheme()

    return (
        <a
            href={`#${targetId}`}
            style={{
                position: 'absolute',
                left: -9999,
                top: 'auto',
                width: 1,
                height: 1,
                overflow: 'hidden',
                zIndex: 9999,
                backgroundColor: colors.accent,
                color: colors.accentContrast,
                padding: '10px 16px',
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
            }}
            onFocus={(e) => {
                e.currentTarget.style.left = '16px'
                e.currentTarget.style.top = '16px'
                e.currentTarget.style.width = 'auto'
                e.currentTarget.style.height = 'auto'
                e.currentTarget.style.overflow = 'visible'
            }}
            onBlur={(e) => {
                e.currentTarget.style.left = '-9999px'
                e.currentTarget.style.width = '1px'
                e.currentTarget.style.height = '1px'
                e.currentTarget.style.overflow = 'hidden'
            }}
        >
            Skip to main content
        </a>
    )
}
