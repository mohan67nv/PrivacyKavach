'use client'

// Repurposed from the reference's "Connected Systems" card. Surety has no
// SaaS-integration concept (1Password/Proton/etc.), so this shows the real
// equivalent: how the CA's client businesses are reached -- the Surety mobile
// app vs the web upload portal -- as list rows with a live status dot.

import { useRouter } from 'next/navigation'
import { Smartphone, Globe, Info } from 'lucide-react'
import { useTheme } from '@/lib/theme-context'
import { OverviewCard, CardLink } from './OverviewCard'

interface ClientChannelsCardProps {
    appClients: number
    webClients: number
    manageHref: string
}

export function ClientChannelsCard({ appClients, webClients, manageHref }: ClientChannelsCardProps) {
    const { colors } = useTheme()
    const router = useRouter()

    const rows = [
        {
            key: 'app',
            icon: Smartphone,
            name: 'Surety App',
            desc: `${appClients} client${appClients === 1 ? '' : 's'}`,
            online: appClients > 0,
        },
        {
            key: 'web',
            icon: Globe,
            name: 'Web Upload Portal',
            desc: `${webClients} client${webClients === 1 ? '' : 's'}`,
            online: webClients > 0,
        },
    ]

    return (
        <OverviewCard title="Client Channels" action={<CardLink label="Manage" onClick={() => router.push(manageHref)} />}>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 4, listStyle: 'none', margin: 0, padding: 0 }}>
                {rows.map((row) => {
                    const Icon = row.icon
                    return (
                        <li
                            key={row.key}
                            style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 4px' }}
                        >
                            <span
                                style={{
                                    width: 26,
                                    height: 26,
                                    borderRadius: 999,
                                    backgroundColor: colors.surfaceAlt,
                                    color: colors.textSecondary,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <Icon className="h-3.5 w-3.5" aria-hidden />
                            </span>
                            <span style={{ flex: 1, minWidth: 0 }}>
                                <span style={{ display: 'block', fontSize: 13, fontWeight: 500, color: colors.textPrimary }}>
                                    {row.name}
                                </span>
                                <span style={{ fontSize: 11, color: colors.textMuted }}>{row.desc}</span>
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                <span
                                    aria-hidden
                                    style={{
                                        width: 7,
                                        height: 7,
                                        borderRadius: 999,
                                        backgroundColor: row.online ? colors.success : colors.textMuted,
                                    }}
                                />
                                <span style={{ fontSize: 11, color: row.online ? colors.success : colors.textMuted }}>
                                    {row.online ? 'Active' : 'None'}
                                </span>
                            </span>
                            <Info className="h-3.5 w-3.5" style={{ color: colors.textMuted }} aria-label={`About ${row.name}`} />
                        </li>
                    )
                })}
            </ul>
        </OverviewCard>
    )
}
