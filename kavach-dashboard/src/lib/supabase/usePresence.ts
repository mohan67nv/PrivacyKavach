'use client'

import { useEffect, useState } from 'react'
import { createClient } from './client'

export interface PresenceUser {
    id: string
    name: string
    onlineAt: string
}

/**
 * Tracks who else is currently subscribed to a given Supabase Realtime
 * Presence channel -- e.g. every dashboard session viewing the same
 * tenant's vault. Distinct from Postgres Changes (which streams row-level
 * DB events): Presence answers "who's here right now," not "what
 * changed." Verified against the actual installed
 * @supabase/realtime-js type definitions (presenceState<T>(), track(),
 * the 'presence'/'sync' event shape) rather than assumed.
 *
 * Scope the channel name per-tenant (e.g. `vault-presence:${tenantId}`)
 * so presence from different tenants never mixes -- there's no RLS on a
 * Realtime channel name itself, it's just a string both sides agree on.
 */
export function usePresence(channelName: string | null, currentUser: PresenceUser | null) {
    const [users, setUsers] = useState<PresenceUser[]>([])

    useEffect(() => {
        if (!channelName || !currentUser) {
            setUsers([])
            return
        }

        const supabase = createClient()
        const channel = supabase.channel(channelName, {
            config: { presence: { key: currentUser.id } },
        })

        channel
            .on('presence', { event: 'sync' }, () => {
                const state = channel.presenceState<PresenceUser>()
                const allUsers = Object.values(state).flat()
                // De-dupe by id -- a user with multiple tabs/devices open
                // tracks multiple presence entries under the same key.
                const uniqueById = Array.from(new Map(allUsers.map((u) => [u.id, u])).values())
                setUsers(uniqueById)
            })
            .subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    await channel.track(currentUser)
                }
            })

        return () => {
            supabase.removeChannel(channel)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [channelName, currentUser?.id])

    return users
}
