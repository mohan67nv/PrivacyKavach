'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/layout/sidebar'
import { MainContent } from '@/components/layout/main-content'
import { SidebarProvider } from '@/components/layout/sidebar-context'

// Role types - matches V2 spec
type UserRole = 'ca' | 'staff' | 'business_owner' | 'solo'

export default function PortalLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // TODO: Get user role from Supabase auth context
    // For demo purposes, we show a role switcher
    const [userRole, setUserRole] = useState<UserRole>('ca')

    const roleNames: Record<UserRole, { name: string; label: string; color: string }> = {
        ca: { name: 'Anil Sharma, CA', label: 'CA Partner', color: 'bg-emerald-100 text-emerald-700' },
        staff: { name: 'Priya Patel', label: 'Staff Member', color: 'bg-blue-100 text-blue-700' },
        business_owner: { name: 'Rajesh Kumar', label: 'Business Owner', color: 'bg-violet-100 text-violet-700' },
        solo: { name: 'Amit Singh', label: 'Solo Owner', color: 'bg-amber-100 text-amber-700' },
    }

    return (
        <SidebarProvider>
            <div className="min-h-screen bg-surface-light">
                {/* Demo Role Switcher - Remove in production */}
                <div className="fixed right-4 top-4 z-50 rounded-xl border border-gray-200 bg-white p-3 shadow-card">
                    <div className="mb-2 flex items-center gap-2">
                        <span className="text-xs font-medium text-gray-500">Demo Mode</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleNames[userRole].color}`}>
                            {roleNames[userRole].label}
                        </span>
                    </div>
                    <select
                        value={userRole}
                        onChange={(e) => setUserRole(e.target.value as UserRole)}
                        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none transition-all"
                    >
                        <option value="ca">CA Partner</option>
                        <option value="staff">Staff Member</option>
                        <option value="business_owner">Business Owner</option>
                        <option value="solo">Solo Owner</option>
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
