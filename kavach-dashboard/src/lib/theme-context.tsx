'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import {
    THEMES as suretyThemes,
    type ThemeId as SuretyThemeId,
} from '../../../packages/platform/design-tokens'

/**
 * KAVACH THEME SYSTEM - Supabase-Inspired Design
 * 
 * Themes:
 * - dark: True dark (#171717) - Default
 * - light: Clean white (#ffffff)
 * - ghost: Ghost white (#E8ECF0) - Better for daytime
 * - system: Follows OS preference
 */

export type Theme = SuretyThemeId | 'ghost' | 'system'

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

const tokenThemeConfigs = Object.fromEntries(
    Object.values(suretyThemes).map((theme) => {
        const colors = theme.colors
        return [theme.id, {
            bg: colors.bg.hex,
            surface: colors.surface.hex,
            surfaceAlt: colors.surfaceAlt.hex,
            border: colors.border.hex,
            borderHover: colors.accent.hex,
            textPrimary: colors.textPrimary.hex,
            textSecondary: colors.textSecondary.hex,
            textMuted: colors.textMuted.hex,
            accent: colors.accent.hex,
            accentHover: colors.accentOnDark.hex,
            accentContrast: readableText(colors.accent.hex),
            success: colors.success.hex,
            warning: colors.warning.hex,
            warningContrast: readableText(colors.warning.hex),
            error: colors.error.hex,
            errorContrast: readableText(colors.error.hex),
            info: colors.info.hex,
            infoContrast: readableText(colors.info.hex),
        } satisfies ThemeColors]
    })
) as Record<SuretyThemeId, ThemeColors>

const themeConfigs: Record<Exclude<Theme, 'system'>, ThemeColors> = {
    ...tokenThemeConfigs,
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
}

interface ThemeContextValue {
    theme: Theme
    setTheme: (theme: Theme) => void
    colors: ThemeColors
    isDark: boolean
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>('executive_paper')
    const [systemTheme, setSystemTheme] = useState<'dark' | 'light'>('dark')

    // Detect system preference
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedTheme = localStorage.getItem('kavach-theme') as Theme | null
            const supportedThemes: Theme[] = [...Object.keys(suretyThemes) as SuretyThemeId[], 'ghost', 'system']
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
    const isDark = ['dark', 'cyber_midnight', 'obsidian'].includes(resolvedTheme)

    useEffect(() => {
        const root = document.documentElement
        root.dataset.suretyTheme = resolvedTheme
        const variables: Record<string, string> = {
            '--surety-bg': colors.bg,
            '--surety-surface': colors.surface,
            '--surety-surface-alt': colors.surfaceAlt,
            '--surety-border': colors.border,
            '--surety-text-primary': colors.textPrimary,
            '--surety-text-secondary': colors.textSecondary,
            '--surety-text-muted': colors.textMuted,
            '--surety-accent': colors.accent,
            '--surety-success': colors.success,
            '--surety-warning': colors.warning,
            '--surety-error': colors.error,
            '--surety-info': colors.info,
        }
        Object.entries(variables).forEach(([name, value]) => root.style.setProperty(name, value))
    }, [colors, resolvedTheme])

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
