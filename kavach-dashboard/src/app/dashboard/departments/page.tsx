'use client'

import { useState } from 'react'
import {
    Building2,
    Users,
    QrCode,
    Plus,
    Edit,
    Trash2,
    Copy,
    Download,
    RefreshCw,
    CheckCircle,
    Clock,
    AlertTriangle,
    Settings,
    Shield,
    Eye,
    ChevronRight,
    Printer
} from 'lucide-react'

interface Department {
    id: string
    name: string
    code: string
    description?: string
    managerName?: string
    wipePolicyHours: number
    staffCount: number
    compliance: number
    documentsVaulted: number
    isActive: boolean
    inviteCodes: InviteCode[]
}

interface InviteCode {
    id: string
    code: string
    expiresAt: string
    maxUses: number
    usesCount: number
    isActive: boolean
}

export default function DepartmentsPage() {
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [showQRModal, setShowQRModal] = useState<Department | null>(null)
    const [generatingQR, setGeneratingQR] = useState(false)
    const [copiedCode, setCopiedCode] = useState<string | null>(null)

    // Sample departments data
    const [departments, setDepartments] = useState<Department[]>([
        {
            id: '1',
            name: 'Radiology',
            code: 'RADI-001',
            description: 'X-Ray, CT, MRI scanning department',
            managerName: 'Dr. Suresh Kumar',
            wipePolicyHours: 2,
            staffCount: 12,
            compliance: 95,
            documentsVaulted: 2456,
            isActive: true,
            inviteCodes: [
                { id: '1', code: 'RADI-001-ABC123', expiresAt: '2026-01-20', maxUses: 100, usesCount: 12, isActive: true },
            ],
        },
        {
            id: '2',
            name: 'Billing',
            code: 'BILL-001',
            description: 'Patient billing and insurance',
            managerName: 'Priya Sharma',
            wipePolicyHours: 24,
            staffCount: 8,
            compliance: 88,
            documentsVaulted: 1234,
            isActive: true,
            inviteCodes: [
                { id: '2', code: 'BILL-001-DEF456', expiresAt: '2026-01-18', maxUses: 50, usesCount: 8, isActive: true },
            ],
        },
        {
            id: '3',
            name: 'Reception',
            code: 'RECP-001',
            description: 'Front desk and patient registration',
            managerName: 'Amit Verma',
            wipePolicyHours: 4,
            staffCount: 5,
            compliance: 92,
            documentsVaulted: 890,
            isActive: true,
            inviteCodes: [],
        },
        {
            id: '4',
            name: 'Pharmacy',
            code: 'PHAR-001',
            description: 'Medicine dispensing',
            wipePolicyHours: 12,
            staffCount: 3,
            compliance: 72,
            documentsVaulted: 345,
            isActive: true,
            inviteCodes: [
                { id: '3', code: 'PHAR-001-GHI789', expiresAt: '2026-01-10', maxUses: 30, usesCount: 30, isActive: false },
            ],
        },
    ])

    const getComplianceColor = (score: number) => {
        if (score >= 90) return 'text-emerald-400 bg-emerald-500/10'
        if (score >= 70) return 'text-amber-400 bg-amber-500/10'
        return 'text-red-400 bg-red-500/10'
    }

    const handleCopyCode = (code: string) => {
        navigator.clipboard.writeText(code)
        setCopiedCode(code)
        setTimeout(() => setCopiedCode(null), 2000)
    }

    const handleGenerateQR = async (dept: Department) => {
        setGeneratingQR(true)
        await new Promise((r) => setTimeout(r, 1500))
        // In reality, this would call the generate_department_invite_code function
        setGeneratingQR(false)
        setShowQRModal(dept)
    }

    const totalStaff = departments.reduce((sum, d) => sum + d.staffCount, 0)
    const avgCompliance = Math.round(departments.reduce((sum, d) => sum + d.compliance, 0) / departments.length)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Department Management</h1>
                    <p className="mt-1 text-gray-400">
                        Manage departments, onboarding codes, and compliance by team
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 font-medium text-slate-900 transition hover:bg-primary-600"
                >
                    <Plus className="h-5 w-5" />
                    Add Department
                </button>
            </div>

            {/* Stats Overview */}
            <div className="grid gap-4 md:grid-cols-4">
                <div className="bento-card">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-primary-500/10 p-3 text-primary-400">
                            <Building2 className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Departments</p>
                            <p className="text-2xl font-bold">{departments.length}</p>
                        </div>
                    </div>
                </div>
                <div className="bento-card">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-emerald-500/10 p-3 text-emerald-400">
                            <Users className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Total Staff</p>
                            <p className="text-2xl font-bold">{totalStaff}</p>
                        </div>
                    </div>
                </div>
                <div className="bento-card">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-amber-500/10 p-3 text-amber-400">
                            <Shield className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Avg Compliance</p>
                            <p className="text-2xl font-bold">{avgCompliance}%</p>
                        </div>
                    </div>
                </div>
                <div className="bento-card">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
                            <QrCode className="h-6 w-6" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-400">Active QR Codes</p>
                            <p className="text-2xl font-bold">
                                {departments.reduce((sum, d) => sum + d.inviteCodes.filter((c) => c.isActive).length, 0)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Department Cards */}
            <div className="grid gap-4 md:grid-cols-2">
                {departments.map((dept) => (
                    <div
                        key={dept.id}
                        className="rounded-xl border border-border bg-surface-light p-5 transition hover:border-primary-500/50"
                    >
                        {/* Header */}
                        <div className="mb-4 flex items-start justify-between">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-500/10 text-lg font-bold text-primary-400">
                                    {dept.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="font-semibold">{dept.name}</h3>
                                    <p className="text-sm text-gray-400">{dept.code}</p>
                                </div>
                            </div>
                            <span className={`rounded-full px-3 py-1 text-sm font-medium ${getComplianceColor(dept.compliance)}`}>
                                {dept.compliance}%
                            </span>
                        </div>

                        {/* Description */}
                        {dept.description && (
                            <p className="mb-4 text-sm text-gray-400">{dept.description}</p>
                        )}

                        {/* Stats */}
                        <div className="mb-4 grid grid-cols-3 gap-3">
                            <div className="rounded-lg bg-surface-lighter p-3 text-center">
                                <p className="text-lg font-bold">{dept.staffCount}</p>
                                <p className="text-xs text-gray-500">Staff</p>
                            </div>
                            <div className="rounded-lg bg-surface-lighter p-3 text-center">
                                <p className="text-lg font-bold">{dept.documentsVaulted.toLocaleString()}</p>
                                <p className="text-xs text-gray-500">Vaulted</p>
                            </div>
                            <div className="rounded-lg bg-surface-lighter p-3 text-center">
                                <p className="text-lg font-bold">{dept.wipePolicyHours}h</p>
                                <p className="text-xs text-gray-500">Wipe Policy</p>
                            </div>
                        </div>

                        {/* Manager */}
                        {dept.managerName && (
                            <div className="mb-4 flex items-center gap-2 text-sm text-gray-400">
                                <Users className="h-4 w-4" />
                                Manager: <span className="text-white">{dept.managerName}</span>
                            </div>
                        )}

                        {/* Invite Codes */}
                        <div className="mb-4 space-y-2">
                            <p className="text-xs font-medium uppercase text-gray-500">Active Invite Codes</p>
                            {dept.inviteCodes.filter((c) => c.isActive).length > 0 ? (
                                dept.inviteCodes
                                    .filter((c) => c.isActive)
                                    .map((code) => (
                                        <div
                                            key={code.id}
                                            className="flex items-center justify-between rounded-lg bg-surface-lighter p-2"
                                        >
                                            <code className="text-sm text-primary-400">{code.code}</code>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-500">
                                                    {code.usesCount}/{code.maxUses} used
                                                </span>
                                                <button
                                                    onClick={() => handleCopyCode(code.code)}
                                                    className="rounded p-1 text-gray-400 hover:bg-surface-dark hover:text-white"
                                                >
                                                    {copiedCode === code.code ? (
                                                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                                                    ) : (
                                                        <Copy className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    ))
                            ) : (
                                <p className="text-sm text-gray-500">No active codes</p>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleGenerateQR(dept)}
                                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-500 py-2 text-sm font-medium text-slate-900 transition hover:bg-primary-600"
                            >
                                <QrCode className="h-4 w-4" />
                                Generate QR
                            </button>
                            <button className="flex items-center justify-center gap-2 rounded-lg bg-surface-lighter px-4 py-2 text-sm text-gray-400 transition hover:text-white">
                                <Eye className="h-4 w-4" />
                                View
                            </button>
                            <button className="rounded-lg bg-surface-lighter p-2 text-gray-400 transition hover:text-white">
                                <Edit className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Create Department Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-surface-light p-6">
                        <h2 className="mb-4 text-xl font-bold">Create Department</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">Department Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g., Radiology"
                                    className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">Description</label>
                                <input
                                    type="text"
                                    placeholder="e.g., X-Ray, CT, MRI scanning"
                                    className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">Manager</label>
                                <select className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none">
                                    <option value="">Select Manager (Optional)</option>
                                    <option value="1">Dr. Suresh Kumar</option>
                                    <option value="2">Priya Sharma</option>
                                </select>
                            </div>
                            <div>
                                <label className="mb-1 block text-sm text-gray-400">Wipe Policy (Hours)</label>
                                <select className="w-full rounded-lg border border-border bg-surface-dark px-4 py-2 focus:border-primary-500 focus:outline-none">
                                    <option value="2">2 hours (High-Risk)</option>
                                    <option value="4">4 hours</option>
                                    <option value="12">12 hours</option>
                                    <option value="24" selected>24 hours (Default)</option>
                                </select>
                                <p className="mt-1 text-xs text-gray-500">
                                    How often staff devices should be auto-wiped
                                </p>
                            </div>
                        </div>
                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="flex-1 rounded-lg bg-surface-lighter py-2 font-medium text-gray-400 transition hover:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="flex-1 rounded-lg bg-primary-500 py-2 font-medium text-slate-900 transition hover:bg-primary-600"
                            >
                                Create Department
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* QR Code Modal */}
            {showQRModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-surface-light p-6 text-center">
                        <h2 className="mb-2 text-xl font-bold">Staff Onboarding QR</h2>
                        <p className="mb-6 text-sm text-gray-400">
                            Print this QR code and display in the {showQRModal.name} department
                        </p>

                        {/* QR Code Placeholder */}
                        <div className="mx-auto mb-6 flex h-64 w-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary-500/50 bg-white p-4">
                            <QrCode className="h-32 w-32 text-gray-900" />
                            <p className="mt-2 text-sm font-bold text-gray-900">{showQRModal.code}</p>
                            <p className="text-xs text-gray-500">Scan to join Surety</p>
                        </div>

                        {/* Code Display */}
                        <div className="mb-6 rounded-lg bg-surface-lighter p-4">
                            <p className="text-xs text-gray-500">Manual Code</p>
                            <code className="text-lg font-bold text-primary-400">
                                {showQRModal.code}-{Math.random().toString(36).substring(2, 8).toUpperCase()}
                            </code>
                        </div>

                        {/* Instructions */}
                        <div className="mb-6 text-left">
                            <p className="mb-2 text-sm font-medium">Instructions for Staff:</p>
                            <ol className="space-y-1 text-sm text-gray-400">
                                <li>1. Download the Surety app</li>
                                <li>2. Scan this QR code to activate</li>
                                <li>3. Your professional data is now protected</li>
                            </ol>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowQRModal(null)}
                                className="flex-1 rounded-lg bg-surface-lighter py-2 font-medium text-gray-400 transition hover:text-white"
                            >
                                Close
                            </button>
                            <button className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-500 py-2 font-medium text-slate-900 transition hover:bg-primary-600">
                                <Printer className="h-4 w-4" />
                                Print PDF
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
