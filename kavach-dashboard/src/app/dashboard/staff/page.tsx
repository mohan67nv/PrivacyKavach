'use client'

import { useState } from 'react'
import {
    FileText,
    Upload,
    Clock,
    Eye,
    CheckCircle,
    AlertCircle,
    Shield,
    Camera,
    Smartphone
} from 'lucide-react'

/**
 * Staff Dashboard Page
 * 
 * Limited view for staff members:
 * - Can only see own uploaded documents
 * - Limited based on RBAC role and client categories
 */
export default function StaffDashboardPage() {
    // Mock data
    const staffData = {
        name: 'Rahul Singh',
        role: 'editor',
        clientCategories: ['jewelry', 'retail'],
        documentsScanned: 127,
        documentsToday: 8,
        pendingReview: 3,
        lastUpload: '10 minutes ago',
    }

    const recentDocuments = [
        {
            id: '1',
            name: 'Sharma_Jewellers_GST.pdf',
            client: 'Sharma Jewellers',
            uploadedAt: '10 min ago',
            status: 'processed',
            type: 'PDF',
        },
        {
            id: '2',
            name: 'Patel_Market_Invoice.jpg',
            client: 'Patel Market',
            uploadedAt: '25 min ago',
            status: 'processing',
            type: 'Image',
        },
        {
            id: '3',
            name: 'Retail_Records_Jan.xlsx',
            client: 'ABC Retail',
            uploadedAt: '1 hour ago',
            status: 'pending_consent',
            type: 'Excel',
        },
        {
            id: '4',
            name: 'Customer_Aadhaar.jpg',
            client: 'Sharma Jewellers',
            uploadedAt: '2 hours ago',
            status: 'processed',
            type: 'Image',
        },
    ]

    return (
        <div className="p-6">
            {/* Header */}
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">
                        Welcome, {staffData.name}
                    </h1>
                    <p className="text-gray-400">
                        Staff Dashboard • {staffData.role.charAt(0).toUpperCase() + staffData.role.slice(1)} Access
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="rounded-full bg-primary-500/10 px-3 py-1 text-sm text-primary-400">
                        {staffData.clientCategories.join(', ')}
                    </span>
                </div>
            </div>

            {/* Permission Notice */}
            <div className="mb-8 rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
                <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 flex-shrink-0 text-blue-400" />
                    <div>
                        <h3 className="font-medium text-blue-400">Limited Access Mode</h3>
                        <p className="text-sm text-blue-200/80">
                            You can only view documents you've uploaded. For full access, contact your CA administrator.
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="mb-8 grid gap-4 sm:grid-cols-4">
                <StatCard
                    icon={<FileText className="h-6 w-6" />}
                    value={staffData.documentsScanned.toString()}
                    label="Total Scanned"
                    color="blue"
                />
                <StatCard
                    icon={<Upload className="h-6 w-6" />}
                    value={staffData.documentsToday.toString()}
                    label="Today"
                    color="green"
                />
                <StatCard
                    icon={<Clock className="h-6 w-6" />}
                    value={staffData.pendingReview.toString()}
                    label="Pending Review"
                    color="amber"
                />
                <StatCard
                    icon={<CheckCircle className="h-6 w-6" />}
                    value="98%"
                    label="Success Rate"
                    color="purple"
                />
            </div>

            {/* Quick Actions */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2">
                <button className="flex items-center gap-4 rounded-xl border border-border bg-surface-light p-6 transition-colors hover:bg-surface-dark">
                    <div className="rounded-lg bg-primary-500/10 p-3">
                        <Camera className="h-6 w-6 text-primary-500" />
                    </div>
                    <div className="text-left">
                        <div className="font-semibold text-white">Scan Document</div>
                        <div className="text-sm text-gray-400">Take photo or upload file</div>
                    </div>
                </button>
                <button className="flex items-center gap-4 rounded-xl border border-border bg-surface-light p-6 transition-colors hover:bg-surface-dark">
                    <div className="rounded-lg bg-green-500/10 p-3">
                        <Smartphone className="h-6 w-6 text-green-500" />
                    </div>
                    <div className="text-left">
                        <div className="font-semibold text-white">Open Mobile App</div>
                        <div className="text-sm text-gray-400">Continue on Kavach app</div>
                    </div>
                </button>
            </div>

            {/* Recent Documents */}
            <div className="rounded-xl border border-border bg-surface-light p-6">
                <h2 className="mb-4 text-lg font-semibold text-white">My Recent Uploads</h2>

                <div className="space-y-3">
                    {recentDocuments.map((doc) => (
                        <div
                            key={doc.id}
                            className="flex items-center justify-between rounded-lg bg-surface-dark p-4"
                        >
                            <div className="flex items-center gap-4">
                                <div className="rounded-lg bg-surface-light p-2">
                                    <FileText className="h-5 w-5 text-gray-400" />
                                </div>
                                <div>
                                    <div className="font-medium text-white">{doc.name}</div>
                                    <div className="text-sm text-gray-400">
                                        {doc.client} • {doc.type}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <StatusBadge status={doc.status} />
                                <span className="text-sm text-gray-500">{doc.uploadedAt}</span>
                                <button className="rounded p-2 hover:bg-surface-light">
                                    <Eye className="h-4 w-4 text-gray-400" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <button className="mt-4 w-full rounded-lg bg-surface-dark py-2 text-sm text-gray-400 hover:text-white">
                    View All My Documents
                </button>
            </div>
        </div>
    )
}

function StatCard({
    icon,
    value,
    label,
    color
}: {
    icon: React.ReactNode
    value: string
    label: string
    color: 'blue' | 'green' | 'amber' | 'purple'
}) {
    const colors = {
        blue: 'bg-blue-500/10 text-blue-500',
        green: 'bg-green-500/10 text-green-500',
        amber: 'bg-amber-500/10 text-amber-500',
        purple: 'bg-purple-500/10 text-purple-500',
    }

    return (
        <div className="rounded-xl border border-border bg-surface-light p-4">
            <div className={`mb-2 inline-flex rounded-lg p-2 ${colors[color]}`}>
                {icon}
            </div>
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-sm text-gray-400">{label}</div>
        </div>
    )
}

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        processed: 'bg-green-500/10 text-green-400',
        processing: 'bg-blue-500/10 text-blue-400',
        pending_consent: 'bg-amber-500/10 text-amber-400',
        error: 'bg-red-500/10 text-red-400',
    }

    const labels: Record<string, string> = {
        processed: 'Processed',
        processing: 'Processing',
        pending_consent: 'Pending Consent',
        error: 'Error',
    }

    return (
        <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[status] || styles.processing}`}>
            {labels[status] || status}
        </span>
    )
}
