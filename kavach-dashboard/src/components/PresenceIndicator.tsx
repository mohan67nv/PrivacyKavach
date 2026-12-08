'use client'

import { useTheme } from '@/lib/theme-context'
import type { PresenceUser } from '@/lib/supabase/usePresence'

function initials(name: string): string {
    return name
        .split(' ')
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()
}

/**
 * Avatar stack + count showing who else is live on this page right now.
 * Reusable across any page wired to usePresence -- not vault-specific.
 */
export function PresenceIndicator({ users }: { users: PresenceUser[] }) {
    const { colors } = useTheme()

    if (users.length === 0) return null

    const visible = users.slice(0, 4)
    const overflow = users.length - visible.length

    return (
        <div
            className="flex items-center gap-2"
            role="status"
            aria-label={`${users.length} ${users.length === 1 ? 'person' : 'people'} currently viewing this page`}
        >
            <div className="flex -space-x-2">
                {visible.map((u) => (
                    <div
                        key={u.id}
                        title={u.name}
                        style={{
                            width: 26,
                            height: 26,
                            borderRadius: 9999,
                            backgroundColor: colors.accent,
                            color: colors.accentContrast,
                            border: `2px solid ${colors.surface}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 10,
                            fontWeight: 700,
                        }}
                    >
                        {initials(u.name)}
                    </div>
                ))}
                {overflow > 0 && (
                    <div
                        style={{
                            width: 26,
                            height: 26,
                            borderRadius: 9999,
                            backgroundColor: colors.surfaceAlt,
                            color: colors.textSecondary,
                            border: `2px solid ${colors.surface}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 10,
                            fontWeight: 600,
                        }}
                    >
                        +{overflow}
                    </div>
                )}
            </div>
            <span style={{ fontSize: 12, color: colors.textSecondary }}>
                {users.length} {users.length === 1 ? 'person' : 'people'} viewing
            </span>
        </div>
    )
}
