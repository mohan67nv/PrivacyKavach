'use client'

import React, { useState } from 'react'
import { useTheme, type Theme } from '@/lib/theme-context'
import { Sun, Moon, Monitor, Ghost, Check, Leaf, Waves, Crown, Accessibility, Palette } from 'lucide-react'

export function ThemeSwitcher() {
    const { theme, setTheme, colors } = useTheme()
    const [isOpen, setIsOpen] = useState(false)

    const themes: { id: Theme; name: string; icon: typeof Sun; badge?: string }[] = [
        { id: 'executive_paper', name: 'Executive Paper', icon: Sun },
        { id: 'cyber_midnight', name: 'Cyber Midnight', icon: Moon },
        { id: 'high_contrast', name: 'High Contrast', icon: Accessibility },
        { id: 'terracotta_executive', name: 'Terracotta', icon: Palette, badge: 'Beta' },
        { id: 'forest_professional', name: 'Forest', icon: Leaf, badge: 'Labs' },
        { id: 'ocean_blue', name: 'Ocean', icon: Waves, badge: 'Labs' },
        { id: 'royal_purple', name: 'Royal Purple', icon: Crown, badge: 'Labs' },
        { id: 'light', name: 'Legacy Light', icon: Sun, badge: 'Legacy' },
        { id: 'dark', name: 'Legacy Dark', icon: Moon, badge: 'Legacy' },
        { id: 'ghost', name: 'Ghost', icon: Ghost, badge: 'Legacy' },
        { id: 'system', name: 'System', icon: Monitor },
    ]

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-md transition-colors flex items-center justify-center border"
                style={{
                    backgroundColor: isOpen ? colors.surfaceAlt : 'transparent',
                    color: colors.textSecondary,
                    borderColor: colors.border
                }}
                title="Theme Options"
            >
                <Palette className="w-4 h-4" />
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />
                    <div
                        className="absolute right-0 top-full mt-2 w-56 max-h-[70vh] overflow-y-auto rounded-lg shadow-xl border z-50"
                        style={{
                            backgroundColor: colors.surface,
                            borderColor: colors.border
                        }}
                    >
                        {themes.map((t) => (
                            <button
                                key={t.id}
                                onClick={() => {
                                    setTheme(t.id)
                                    setIsOpen(false)
                                }}
                                className="w-full flex items-center justify-between px-3 py-2 text-[13px] transition-colors"
                                style={{
                                    backgroundColor: theme === t.id ? colors.surfaceAlt : 'transparent',
                                    color: theme === t.id ? colors.textPrimary : colors.textSecondary
                                }}
                                onMouseEnter={(e) => {
                                    if (theme !== t.id) {
                                        e.currentTarget.style.backgroundColor = `${colors.surfaceAlt}80` // slightly transparent hover
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (theme !== t.id) {
                                        e.currentTarget.style.backgroundColor = 'transparent'
                                    }
                                }}
                            >
                                <div className="flex items-center gap-2">
                                    <t.icon className="w-3.5 h-3.5" />
                                    <span>{t.name}</span>
                                    {t.badge && (
                                        <span className="text-[10px] opacity-70">{t.badge}</span>
                                    )}
                                </div>
                                {theme === t.id && <Check className="w-3 h-3" style={{ color: colors.accent }} />}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}
