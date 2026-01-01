'use client'

import { useState } from 'react'
import {
    User,
    Building2,
    Phone,
    Mail,
    MapPin,
    Shield,
    Calendar,
    Edit,
    Camera,
    Bell,
    Lock,
    CreditCard,
    FileText,
    Download,
    CheckCircle,
    TrendingUp
} from 'lucide-react'

export default function ProfilePage() {
    const [isEditing, setIsEditing] = useState(false)

    // Sample profile data - would come from auth context
    const profile = {
        name: 'John Doe',
        role: 'ca_partner', // or 'enterprise_owner', 'enterprise_staff'
        email: 'john.doe@capartner.com',
        phone: '+91 98765 43210',
        avatar: null,
        businessName: 'John Doe & Associates',
        gstin: '27AABCJ1234D1Z5',
        address: {
            line1: '456 CA Block, Business District',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400001',
        },
        joinedAt: '2024-01-15',
        subscription: {
            plan: 'Professional',
            validUntil: '2025-01-15',
            clients: 10,
            maxClients: 25,
        },
        stats: {
            totalClients: 4,
            documentsProcessed: 524,
            reportsGenerated: 12,
            complianceAvg: 83,
        },
    }

    const getRoleLabel = (role: string) => {
        const labels: Record<string, string> = {
            ca_partner: 'CA Partner',
            enterprise_owner: 'Enterprise Admin',
            enterprise_staff: 'Staff Member',
            solo_owner: 'Business Owner',
        }
        return labels[role] || 'User'
    }

    const getRoleDescription = (role: string) => {
        const descriptions: Record<string, string> = {
            ca_partner: 'Chartered Accountant managing multiple client businesses for DPDP compliance',
            enterprise_owner: 'Business administrator with full access to vault, team, and settings',
            enterprise_staff: 'Field staff with scanning and limited vault access',
            solo_owner: 'Solo business owner using mobile app for compliance',
        }
        return descriptions[role] || ''
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            {/* Header Card */}
            <div className="rounded-2xl bg-gradient-to-r from-primary-500/20 to-accent-500/20 p-8">
                <div className="flex items-start gap-6">
                    {/* Avatar */}
                    <div className="relative">
                        <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-primary-500/20 text-3xl font-bold text-primary-400">
                            {profile.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <button className="absolute -bottom-2 -right-2 rounded-full bg-surface-light p-2 text-gray-400 hover:bg-surface-lighter hover:text-white">
                            <Camera className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                        <div className="flex items-start justify-between">
                            <div>
                                <h1 className="text-2xl font-bold">{profile.name}</h1>
                                <div className="mt-1 flex items-center gap-2">
                                    <span className="rounded-full bg-primary-500/20 px-3 py-1 text-sm font-medium text-primary-400">
                                        {getRoleLabel(profile.role)}
                                    </span>
                                    <span className="flex items-center gap-1 text-sm text-emerald-400">
                                        <CheckCircle className="h-4 w-4" />
                                        Verified
                                    </span>
                                </div>
                                <p className="mt-2 text-sm text-gray-400">
                                    {getRoleDescription(profile.role)}
                                </p>
                            </div>
                            <button
                                onClick={() => setIsEditing(true)}
                                className="flex items-center gap-2 rounded-xl bg-surface-light px-4 py-2 font-medium transition hover:bg-surface-lighter"
                            >
                                <Edit className="h-4 w-4" />
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid gap-4 sm:grid-cols-4">
                <StatCard icon={<Building2 />} value={profile.stats.totalClients} label="Clients" />
                <StatCard icon={<FileText />} value={profile.stats.documentsProcessed} label="Documents" />
                <StatCard icon={<Download />} value={profile.stats.reportsGenerated} label="Reports" />
                <StatCard icon={<TrendingUp />} value={`${profile.stats.complianceAvg}%`} label="Avg Compliance" />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Contact Information */}
                <div className="bento-card">
                    <h2 className="mb-4 text-lg font-semibold">Contact Information</h2>
                    <div className="space-y-4">
                        <InfoRow icon={<Mail />} label="Email" value={profile.email} />
                        <InfoRow icon={<Phone />} label="Phone" value={profile.phone} />
                        <InfoRow
                            icon={<MapPin />}
                            label="Address"
                            value={`${profile.address.line1}, ${profile.address.city}, ${profile.address.state} - ${profile.address.pincode}`}
                        />
                        <InfoRow icon={<Calendar />} label="Member Since" value={profile.joinedAt} />
                    </div>
                </div>

                {/* Business Details */}
                <div className="bento-card">
                    <h2 className="mb-4 text-lg font-semibold">Business Details</h2>
                    <div className="space-y-4">
                        <InfoRow icon={<Building2 />} label="Business Name" value={profile.businessName} />
                        <InfoRow icon={<FileText />} label="GSTIN" value={profile.gstin} />
                        <InfoRow
                            icon={<Shield />}
                            label="Subscription"
                            value={
                                <span className="flex items-center gap-2">
                                    <span className="rounded-lg bg-primary-500/10 px-2 py-1 text-primary-400">
                                        {profile.subscription.plan}
                                    </span>
                                    <span className="text-gray-400">
                                        until {profile.subscription.validUntil}
                                    </span>
                                </span>
                            }
                        />
                        <InfoRow
                            icon={<User />}
                            label="Client Slots"
                            value={`${profile.subscription.clients} / ${profile.subscription.maxClients} used`}
                        />
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bento-card">
                <h2 className="mb-4 text-lg font-semibold">Account Settings</h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <ActionButton icon={<Bell />} label="Notifications" description="Manage alerts" />
                    <ActionButton icon={<Lock />} label="Security" description="Password & 2FA" />
                    <ActionButton icon={<CreditCard />} label="Billing" description="Plans & invoices" />
                    <ActionButton icon={<Download />} label="Export Data" description="Download reports" />
                </div>
            </div>

            {/* Danger Zone */}
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
                <h2 className="mb-2 text-lg font-semibold text-red-400">Danger Zone</h2>
                <p className="mb-4 text-sm text-gray-400">
                    Permanently delete your account and all associated data. This action cannot be undone.
                </p>
                <button className="rounded-lg border border-red-500/50 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/10">
                    Delete Account
                </button>
            </div>
        </div>
    )
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string | number; label: string }) {
    return (
        <div className="bento-card text-center">
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary-500/10 text-primary-400">
                {icon}
            </div>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm text-gray-400">{label}</p>
        </div>
    )
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-start gap-3">
            <div className="mt-0.5 text-gray-400">{icon}</div>
            <div>
                <p className="text-sm text-gray-400">{label}</p>
                <p className="font-medium">{typeof value === 'string' ? value : value}</p>
            </div>
        </div>
    )
}

function ActionButton({ icon, label, description }: { icon: React.ReactNode; label: string; description: string }) {
    return (
        <button className="flex items-center gap-3 rounded-xl border border-border p-4 text-left transition hover:border-primary-500/30 hover:bg-surface-light">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-lighter text-gray-400">
                {icon}
            </div>
            <div>
                <p className="font-medium">{label}</p>
                <p className="text-xs text-gray-400">{description}</p>
            </div>
        </button>
    )
}
