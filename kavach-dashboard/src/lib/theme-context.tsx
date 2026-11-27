'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { THEMES as suretyThemes } from '../../../packages/platform/design-tokens'

/**
 * KAVACH THEME SYSTEM - Supabase-Inspired Design
 *
 * Themes:
 * - dark: True dark (#171717) - Default
 * - light: Clean white (#ffffff)
 * - ghost: Ghost white (#E8ECF0) - Better for daytime
 * - executive_paper: Warm paper/executive palette (shared with mobile's design tokens)
 * - meridian: Soft off-white canvas + white cards + deep teal-green accent,
 *   with a WHITE sidebar rail (the one theme that opts out of the shared
 *   dark ink rail -- see meridianSidebarColors / layout.tsx)
 * - system: Follows OS preference
 *
 * The mobile app has its own, separate multi-theme system driven by the full
 * shared design-tokens package -- this dashboard intentionally only surfaces
 * a small, curated set here rather than every token theme.
 */

export type Theme = 'dark' | 'light' | 'ghost' | 'executive_paper' | 'meridian' | 'system'

export interface ThemeColors {
    bg: string
    surface: string
    surfaceAlt: string
    border: string
    borderHover: string
    textPrimary: string
    textSecondary: string
    textMuted: string
    accent: string
    accentHover: string
    /**
     * Text color for content placed ON TOP of an accent-colored background
     * (e.g. a primary button's label). White fails WCAG AA contrast against
     * this brand green in every theme (as low as 2.0:1 in dark, needs
     * 4.5:1) -- verified by computing the actual WCAG relative-luminance
     * contrast ratio for every theme color pairing, not eyeballed. #0f172a
     * passes 4.5:1+ against all three themes' accent shades.
     */
    accentContrast: string
    // success is always the same hex value as accent in every theme here --
    // accentContrast covers it too, no separate successContrast needed.
    success: string
    warning: string
    /** Text color for content on a warning-colored background; see accentContrast. */
    warningContrast: string
    error: string
    /** Text color for content on an error-colored background; see accentContrast. */
    errorContrast: string
    info: string
    /** Text color for content on an info-colored background; see accentContrast. */
    infoContrast: string
}

const readableText = (background: string) => {
    const value = background.replace('#', '')
    const [red, green, blue] = [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16))
    const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255
    return luminance > 0.55 ? '#0f172a' : '#ffffff'
}

const executiveColors = suretyThemes.executive_paper.colors

const themeConfigs: Record<Exclude<Theme, 'system'>, ThemeColors> = {
    dark: {
        bg: '#171717',
        surface: '#1f1f1f',
        surfaceAlt: '#1a1a1a',
        border: '#2e2e2e',
        borderHover: '#3a3a3a',
        textPrimary: '#ededed',
        textSecondary: '#a1a1a1',
        textMuted: '#525252',
        accent: '#3ecf8e',
        accentHover: '#34b97a',
        accentContrast: '#0f172a',
        success: '#3ecf8e',
        warning: '#fbbf24',
        warningContrast: '#0f172a',
        error: '#f87171',
        errorContrast: '#0f172a',
        info: '#60a5fa',
        infoContrast: '#0f172a',
    },
    light: {
        // "Venruk" palette: near-black nav + warm-gray canvas + white cards +
        // dark text + muted gray metadata + powder-blue success/accent +
        // muted coral attention. warning has no equivalent in that palette,
        // so it's kept from the previous Light theme.
        bg: '#E4E4E4',
        surface: '#FFFFFF',
        surfaceAlt: '#F7F7F7',
        border: 'rgba(16, 20, 26, 0.06)',
        borderHover: 'rgba(16, 20, 26, 0.12)',
        textPrimary: '#10141A',
        textSecondary: '#6B7280',
        textMuted: '#A1A7B0',
        accent: '#83A2DB',
        accentHover: '#426596',
        accentContrast: readableText('#83A2DB'),
        success: '#83A2DB',
        warning: '#f59e0b',
        warningContrast: '#0f172a',
        error: '#CE6969',
        errorContrast: readableText('#CE6969'),
        info: '#83A2DB',
        infoContrast: readableText('#83A2DB'),
    },
    ghost: {
        bg: '#E8ECF0',
        surface: '#ffffff',
        surfaceAlt: '#f5f7f9',
        border: '#cbd5e1',
        borderHover: '#94a3b8',
        textPrimary: '#1e293b',
        textSecondary: '#475569',
        textMuted: '#94a3b8',
        accent: '#059669',
        accentHover: '#047857',
        accentContrast: '#0f172a',
        success: '#059669',
        warning: '#d97706',
        warningContrast: '#0f172a',
        // Unlike every other case here, ghost's error/info are dark/saturated
        // enough that even pure black text can't reach 4.5:1 against them --
        // white is the correct contrast-safe choice for these two specifically.
        error: '#dc2626',
        errorContrast: '#ffffff',
        info: '#2563eb',
        infoContrast: '#ffffff',
    },
    meridian: {
        // "Meridian" palette (final theme): soft warm off-white canvas +
        // white cards + deep teal-green accent used sparingly (score gauge,
        // trend line, primary button, status dots), warm-red priority
        // indicator, restrained neutral text. Unlike the other light themes
        // this one keeps a WHITE sidebar with a sage active pill instead of
        // the shared dark ink rail (see meridianSidebarColors + layout.tsx).
        bg: '#F5F6F5',
        surface: '#FFFFFF',
        surfaceAlt: '#EFF1EF',
        border: 'rgba(16, 16, 16, 0.06)',
        borderHover: 'rgba(16, 16, 16, 0.12)',
        textPrimary: '#1A1A1A',
        textSecondary: '#6B7280',
        textMuted: '#9AA0A6',
        accent: '#1F6F5C',
        accentHover: '#185A4A',
        accentContrast: readableText('#1F6F5C'),
        success: '#1F6F5C',
        warning: '#B45309',
        warningContrast: readableText('#B45309'),
        error: '#E2574C',
        errorContrast: readableText('#E2574C'),
        info: '#3E6DB5',
        infoContrast: readableText('#3E6DB5'),
    },
    executive_paper: {
        bg: executiveColors.bg.hex,
        surface: executiveColors.surface.hex,
        surfaceAlt: executiveColors.surfaceAlt.hex,
        border: executiveColors.border.hex,
        borderHover: executiveColors.accent.hex,
        textPrimary: executiveColors.textPrimary.hex,
        textSecondary: executiveColors.textSecondary.hex,
        textMuted: executiveColors.textMuted.hex,
        accent: executiveColors.accent.hex,
        accentHover: executiveColors.accentOnDark.hex,
        accentContrast: readableText(executiveColors.accent.hex),
        success: executiveColors.success.hex,
        warning: executiveColors.warning.hex,
        warningContrast: readableText(executiveColors.warning.hex),
        error: executiveColors.error.hex,
        errorContrast: readableText(executiveColors.error.hex),
        info: executiveColors.info.hex,
        infoContrast: readableText(executiveColors.info.hex),
    },
}

// The dashboard's left nav rail is a fixed dark "ink" surface regardless of
// the active color theme (premium direction: dark sidebar against a light
// canvas, not a generic all-gray dashboard template) -- these don't vary
// with `theme` the way ThemeColors does.
export const sidebarColors = {
    bg: '#10141A',
    border: 'rgba(255, 255, 255, 0.08)',
    textMuted: '#89919D',
    textActive: '#FFFFFF',
}

// Meridian is the one theme that deliberately opts OUT of the dark ink rail:
// its reference is a white sidebar with a soft sage/mint active pill and dark
// text/icons (see layout.tsx, which switches to these when theme === 'meridian').
export const meridianSidebarColors = {
    bg: '#FFFFFF',
    border: 'rgba(16, 16, 16, 0.07)',
    textMuted: '#8A9199',
    inactiveText: '#4B5563',
    inactiveIcon: '#9AA0A6',
    textActive: '#14342B',
    activePill: '#E3F1E9',
    roleBoxBg: '#F1F4F1',
}

interface ThemeContextValue {
    theme: Theme
    setTheme: (theme: Theme) => void
    colors: ThemeColors
    isDark: boolean
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>('dark')
    const [systemTheme, setSystemTheme] = useState<'dark' | 'light'>('dark')

    // Detect system preference
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedTheme = localStorage.getItem('kavach-theme') as Theme | null
            const supportedThemes: Theme[] = ['dark', 'light', 'ghost', 'executive_paper', 'meridian', 'system']
            if (savedTheme && supportedThemes.includes(savedTheme)) {
                setThemeState(savedTheme)
            }

            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
            setSystemTheme(mediaQuery.matches ? 'dark' : 'light')

            const handler = (e: MediaQueryListEvent) => {
                setSystemTheme(e.matches ? 'dark' : 'light')
            }
            mediaQuery.addEventListener('change', handler)
            return () => mediaQuery.removeEventListener('change', handler)
        }
    }, [])

    const setTheme = (newTheme: Theme) => {
        setThemeState(newTheme)
        if (typeof window !== 'undefined') {
            localStorage.setItem('kavach-theme', newTheme)
        }
    }

    const resolvedTheme = theme === 'system' ? systemTheme : theme
    const colors = themeConfigs[resolvedTheme]
    const isDark = resolvedTheme === 'dark'

    // Keep styles/tokens.css's design tokens in sync with the active theme.
    // --color-ink is intentionally left alone here -- it's the fixed
    // dark-sidebar color (see sidebarColors above), not theme-reactive.
    useEffect(() => {
        const root = document.documentElement
        root.style.setProperty('--color-canvas', colors.bg)
        root.style.setProperty('--color-surface', colors.surface)
        root.style.setProperty('--color-text', colors.textPrimary)
        root.style.setProperty('--color-text-muted', colors.textMuted)
        root.style.setProperty('--color-accent-blue', colors.accent)
        root.style.setProperty('--color-accent-coral', colors.error)
    }, [colors])

    return (
        <ThemeContext.Provider value={{ theme, setTheme, colors, isDark }}>
            {children}
        </ThemeContext.Provider>
    )
}

export function useTheme() {
    const context = useContext(ThemeContext)
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider')
    }
    return context
}

// Utility function for conditional styling
export function themeClass(isDark: boolean, darkClass: string, lightClass: string) {
    return isDark ? darkClass : lightClass
}
