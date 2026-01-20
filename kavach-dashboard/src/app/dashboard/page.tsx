'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Shield } from 'lucide-react'

// This page acts as a router based on user_type
// In production, this would fetch user data from Supabase
export default function PortalRouter() {
    const router = useRouter()

    useEffect(() => {
        // TODO: Fetch actual user type from Supabase auth context
        // For now, redirect to CA dashboard as default
        const userType: string = 'ca' // Would come from user profile

        switch (userType) {
            case 'ca':
                router.replace('/dashboard/ca')
                break
            case 'staff':
                router.replace('/dashboard/staff')
                break
            case 'business_owner':
                router.replace('/dashboard/owner')
                break
            case 'solo':
                router.replace('/dashboard/solo')
                break
            default:
                router.replace('/dashboard/ca')
        }
    }, [router])

    // Show loading while redirecting
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <Shield className="h-12 w-12 text-emerald-500 animate-pulse" />
            <p className="text-gray-500">Redirecting to your dashboard...</p>
        </div>
    )
}
