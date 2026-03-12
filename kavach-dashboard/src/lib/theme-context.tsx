'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

/**
 * KAVACH THEME SYSTEM - Supabase-Inspired Design
 * 
 * Themes:
 * - dark: True dark (#171717) - Default
 * - light: Clean white (#ffffff)
 * - ghost: Ghost white (#E8ECF0) - Better for daytime
 * - system: Follows OS preference
 */

export type Theme = 'dark' | 'light' | 'ghost' | 'system'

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
    success: string
    warning: string
    error: string
    info: string
}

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
        success: '#3ecf8e',
        warning: '#fbbf24',
        error: '#f87171',
        info: '#60a5fa',
    },
    light: {
        bg: '#ffffff',
        surface: '#f8f9fa',
        surfaceAlt: '#f1f3f5',
        border: '#e5e7eb',
        borderHover: '#d1d5db',
        textPrimary: '#111827',
        textSecondary: '#4b5563',
        textMuted: '#9ca3af',
        accent: '#10b981',
        accentHover: '#059669',
        success: '#10b981',
        warning: '#f59e0b',
        error: '#ef4444',
        info: '#3b82f6',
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
        success: '#059669',
        warning: '#d97706',
        error: '#dc2626',
        info: '#2563eb',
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
    const [theme, setThemeState] = useState<Theme>('dark')
    const [systemTheme, setSystemTheme] = useState<'dark' | 'light'>('dark')

    // Detect system preference
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedTheme = localStorage.getItem('kavach-theme') as Theme | null
            if (savedTheme && ['dark', 'light', 'ghost', 'system'].includes(savedTheme)) {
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
