'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/layout/sidebar'
import { MainContent } from '@/components/layout/main-content'
import { SidebarProvider } from '@/components/layout/sidebar-context'

// Role types - in production this comes from Supabase auth
type UserRole = 'ca_partner' | 'enterprise_owner' | 'enterprise_staff' | 'solo_owner'

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // TODO: Get user role from Supabase auth context
    // For demo purposes, we show a role switcher
    const [userRole, setUserRole] = useState<UserRole>('ca_partner')

    const roleNames: Record<UserRole, { name: string; label: string }> = {
        ca_partner: { name: 'Anil Sharma, CA', label: 'CA Partner' },
        enterprise_owner: { name: 'Rajesh Kumar', label: 'Enterprise Admin' },
        enterprise_staff: { name: 'Priya Patel', label: 'Staff Member' },
        solo_owner: { name: 'Amit Singh', label: 'Solo Owner' },
    }

    return (
        <SidebarProvider>
            <div className="min-h-screen bg-surface-dark">
                {/* Demo Role Switcher - Remove in production */}
                <div className="fixed right-4 top-4 z-50 rounded-lg border border-border bg-surface-light p-2 shadow-lg">
                    <div className="mb-1 text-xs text-gray-500">Demo Role:</div>
                    <select
                        value={userRole}
                        onChange={(e) => setUserRole(e.target.value as UserRole)}
                        className="rounded-lg border border-border bg-surface-dark px-3 py-1.5 text-sm font-medium text-white focus:border-primary-500 focus:outline-none"
                    >
                        <option value="ca_partner">CA Partner</option>
                        <option value="enterprise_owner">Enterprise Admin</option>
                        <option value="enterprise_staff">Staff Member</option>
                        <option value="solo_owner">Solo Owner</option>
                    </select>
                </div>

                <Sidebar
                    userRole={userRole}
                    userName={roleNames[userRole].name}
                />
                <MainContent>
                    {children}
                </MainContent>
            </div>
        </SidebarProvider>
    )
}
