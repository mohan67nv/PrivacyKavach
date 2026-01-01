'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

// User roles
export type UserRole = 'solo_owner' | 'enterprise_owner' | 'enterprise_staff' | 'ca_partner'

// Extended user profile
export interface UserProfile {
    id: string
    tenantId: string
    role: UserRole
    fullName: string
    email: string | null
    phone: string | null
    avatarUrl: string | null
    createdAt: string
}

// Tenant (Business) info
export interface Tenant {
    id: string
    businessName: string
    gstin: string | null
    industry: string
    subscriptionPlan: string
    complianceScore: number
    totalPiiVaulted: number
    totalConsentsCollected: number
}

// Auth context value
interface AuthContextValue {
    user: User | null
    profile: UserProfile | null
    tenant: Tenant | null
    session: Session | null
    loading: boolean
    signOut: () => Promise<void>
    refreshProfile: () => Promise<void>

    // Role checks
    isSoloOwner: boolean
    isEnterpriseOwner: boolean
    isEnterpriseStaff: boolean
    isCaPartner: boolean
    isAdmin: boolean // Owner of any type
    canManageTeam: boolean
    canAccessWebDashboard: boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [tenant, setTenant] = useState<Tenant | null>(null)
    const [session, setSession] = useState<Session | null>(null)
    const [loading, setLoading] = useState(true)

    const supabase = createClient()

    // Fetch user profile and tenant from database
    const fetchProfile = async (userId: string) => {
        try {
            // Get profile
            const { data: profileData, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single()

            if (profileError) throw profileError

            const userProfile: UserProfile = {
                id: profileData.id,
                tenantId: profileData.tenant_id,
                role: profileData.role as UserRole,
                fullName: profileData.full_name,
                email: profileData.email,
                phone: profileData.phone,
                avatarUrl: profileData.avatar_url,
                createdAt: profileData.created_at,
            }
            setProfile(userProfile)

            // Get tenant
            if (profileData.tenant_id) {
                const { data: tenantData, error: tenantError } = await supabase
                    .from('tenants')
                    .select('*')
                    .eq('id', profileData.tenant_id)
                    .single()

                if (!tenantError && tenantData) {
                    setTenant({
                        id: tenantData.id,
                        businessName: tenantData.business_name,
                        gstin: tenantData.gstin,
                        industry: tenantData.industry,
                        subscriptionPlan: tenantData.subscription_plan,
                        complianceScore: tenantData.compliance_score,
                        totalPiiVaulted: tenantData.total_pii_vaulted,
                        totalConsentsCollected: tenantData.total_consents_collected,
                    })
                }
            }
        } catch (error) {
            console.error('Error fetching profile:', error)
        }
    }

    // Initialize auth state
    useEffect(() => {
        const initAuth = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession()
                setSession(session)
                setUser(session?.user ?? null)

                if (session?.user) {
                    await fetchProfile(session.user.id)
                }
            } catch (error) {
                console.error('Auth init error:', error)
            } finally {
                setLoading(false)
            }
        }

        initAuth()

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                setSession(session)
                setUser(session?.user ?? null)

                if (session?.user) {
                    await fetchProfile(session.user.id)
                } else {
                    setProfile(null)
                    setTenant(null)
                }
            }
        )

        return () => subscription.unsubscribe()
    }, [])

    const signOut = async () => {
        await supabase.auth.signOut()
        setUser(null)
        setProfile(null)
        setTenant(null)
        setSession(null)
    }

    const refreshProfile = async () => {
        if (user) {
            await fetchProfile(user.id)
        }
    }

    // Role-based checks
    const role = profile?.role
    const isSoloOwner = role === 'solo_owner'
    const isEnterpriseOwner = role === 'enterprise_owner'
    const isEnterpriseStaff = role === 'enterprise_staff'
    const isCaPartner = role === 'ca_partner'
    const isAdmin = isSoloOwner || isEnterpriseOwner || isCaPartner
    const canManageTeam = isEnterpriseOwner
    const canAccessWebDashboard = isEnterpriseOwner || isCaPartner

    const value: AuthContextValue = {
        user,
        profile,
        tenant,
        session,
        loading,
        signOut,
        refreshProfile,
        isSoloOwner,
        isEnterpriseOwner,
        isEnterpriseStaff,
        isCaPartner,
        isAdmin,
        canManageTeam,
        canAccessWebDashboard,
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

// Hook for requiring specific roles
export function useRequireRole(allowedRoles: UserRole[]) {
    const { profile, loading } = useAuth()

    const isAllowed = profile && allowedRoles.includes(profile.role)

    return {
        isAllowed,
        loading,
        role: profile?.role,
    }
}
