'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
    LayoutDashboard,
    FileStack,
    Bell,
    Users,
    Settings,
    Shield,
    LogOut,
    Menu,
    ChevronLeft,
    ChevronRight,
    Building2,
    UserPlus,
    X
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useSidebar } from './sidebar-context'

interface SidebarProps {
    userRole: 'ca_partner' | 'enterprise_owner' | 'solo_owner' | 'enterprise_staff'
    userName?: string
    userEmail?: string
}

export function Sidebar({ userRole, userName = 'John Doe', userEmail }: SidebarProps) {
    const { isCollapsed, toggleCollapsed } = useSidebar()
    const [isMobileOpen, setIsMobileOpen] = useState(false)
    const pathname = usePathname()
    const router = useRouter()

    const navigation = getNavigationForRole(userRole)

    return (
        <>
            {/* Mobile toggle */}
            <button
                className="fixed left-4 top-4 z-50 rounded-lg bg-surface p-2 lg:hidden"
                onClick={() => setIsMobileOpen(!isMobileOpen)}
            >
                {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            {/* Mobile overlay */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/50 lg:hidden"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border bg-surface transition-all duration-300',
                    isCollapsed ? 'w-20' : 'w-64',
                    isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                )}
            >
                {/* Logo */}
                <div className={cn(
                    'flex h-16 items-center border-b border-border px-4',
                    isCollapsed ? 'justify-center' : 'gap-2 px-6'
                )}>
                    <Shield className="h-8 w-8 flex-shrink-0 text-primary-500" />
                    {!isCollapsed && <span className="text-xl font-bold">Kavach</span>}
                </div>

                {/* Collapse toggle - visible on desktop */}
                <button
                    onClick={toggleCollapsed}
                    className="absolute -right-3 top-20 hidden rounded-full border border-border bg-surface-light p-1.5 text-gray-400 shadow-lg transition hover:bg-surface-lighter hover:text-white lg:flex"
                    title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    {isCollapsed ? (
                        <ChevronRight className="h-4 w-4" />
                    ) : (
                        <ChevronLeft className="h-4 w-4" />
                    )}
                </button>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 px-3 py-4">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                title={isCollapsed ? item.label : undefined}
                                className={cn(
                                    'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                                    isActive
                                        ? 'bg-primary/10 text-primary-400'
                                        : 'text-gray-400 hover:bg-surface-light hover:text-white',
                                    isCollapsed && 'justify-center px-2'
                                )}
                            >
                                <item.icon className="h-5 w-5 flex-shrink-0" />
                                {!isCollapsed && (
                                    <>
                                        <span className="flex-1">{item.label}</span>
                                        {item.badge && (
                                            <span className="rounded-full bg-primary-500 px-2 py-0.5 text-xs text-white">
                                                {item.badge}
                                            </span>
                                        )}
                                    </>
                                )}
                                {isCollapsed && item.badge && (
                                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 text-[10px] text-white">
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        )
                    })}
                </nav>

                {/* User section */}
                <div className="border-t border-border p-3">
                    <button
                        onClick={() => router.push('/dashboard/profile')}
                        className={cn(
                            'flex w-full items-center gap-3 rounded-lg p-2 transition hover:bg-surface-light',
                            isCollapsed && 'justify-center'
                        )}
                        title={isCollapsed ? userName : undefined}
                    >
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary-400">
                            {userName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        {!isCollapsed && (
                            <div className="flex-1 text-left">
                                <p className="text-sm font-medium text-white">{userName}</p>
                                <p className="text-xs text-gray-500">{getRoleLabel(userRole)}</p>
                            </div>
                        )}
                    </button>
                    {!isCollapsed && (
                        <button
                            onClick={() => {/* TODO: Sign out */ }}
                            className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-gray-400 transition hover:bg-surface-light hover:text-white"
                        >
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </button>
                    )}
                    {isCollapsed && (
                        <button
                            onClick={() => {/* TODO: Sign out */ }}
                            className="mt-2 flex w-full items-center justify-center rounded-lg p-2 text-gray-400 transition hover:bg-surface-light hover:text-white"
                            title="Sign Out"
                        >
                            <LogOut className="h-5 w-5" />
                        </button>
                    )}
                </div>
            </aside>
        </>
    )
}

function getNavigationForRole(role: string) {
    if (role === 'ca_partner') {
        return [
            { href: '/dashboard/ca', label: 'Overview', icon: LayoutDashboard },
            { href: '/dashboard/ca/clients', label: 'Client Management', icon: Users },
            { href: '/dashboard/ca/invite', label: 'Invite Client', icon: UserPlus },
            { href: '/dashboard/vault', label: 'Vault', icon: FileStack },
            { href: '/dashboard/certificates', label: 'Certificates', icon: Shield },
            { href: '/dashboard/alerts', label: 'Alerts', icon: Bell, badge: '3' },
            { href: '/dashboard/settings', label: 'Settings', icon: Settings },
        ]
    }

    if (role === 'enterprise_owner') {
        return [
            { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/dashboard/vault', label: 'Vault', icon: FileStack },
            { href: '/dashboard/team', label: 'Team', icon: Users },
            { href: '/dashboard/departments', label: 'Departments', icon: Building2 },
            { href: '/dashboard/pricing', label: 'Plans & Pricing', icon: Shield },
            { href: '/dashboard/certificates', label: 'Certificates', icon: Shield },
            { href: '/dashboard/alerts', label: 'Alerts', icon: Bell, badge: '3' },
            { href: '/dashboard/settings', label: 'Settings', icon: Settings },
        ]
    }

    if (role === 'enterprise_staff') {
        return [
            { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { href: '/dashboard/vault', label: 'My Scans', icon: FileStack },
            { href: '/dashboard/alerts', label: 'Alerts', icon: Bell },
        ]
    }

    return [
        { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/dashboard/vault', label: 'Vault', icon: FileStack },
        { href: '/dashboard/certificates', label: 'Certificates', icon: Shield },
        { href: '/dashboard/alerts', label: 'Alerts', icon: Bell, badge: '3' },
        { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    ]
}

function getRoleLabel(role: string) {
    const labels: Record<string, string> = {
        ca_partner: 'CA Partner',
        enterprise_owner: 'Enterprise Admin',
        enterprise_staff: 'Staff Member',
        solo_owner: 'Business Owner',
    }
    return labels[role] || 'User'
}
