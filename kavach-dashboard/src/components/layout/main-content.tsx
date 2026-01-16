'use client'

import { cn } from '@/lib/utils'
import { useSidebar } from './sidebar-context'

export function MainContent({ children }: { children: React.ReactNode }) {
    const { isCollapsed } = useSidebar()

    return (
        <main
            className={cn(
                'min-h-screen bg-gray-50 transition-all duration-300',
                // Responsive padding based on sidebar state
                isCollapsed ? 'lg:pl-20' : 'lg:pl-64'
            )}
        >
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {children}
            </div>
        </main>
    )
}
