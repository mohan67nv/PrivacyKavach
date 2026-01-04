'use client'

import { useState } from 'react'
import {
    Eye,
    Download,
    FileText,
    Filter,
    Search,
    ChevronLeft,
    Shield,
    Clock
} from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function CAAccessLogsPage() {
    const router = useRouter()
    const [searchQuery, setSearchQuery] = useState('')
    const [filterAction, setFilterAction] = useState<'all' | 'view' | 'download' | 'report'>('all')

    // Sample CA access logs - would come from Supabase ca_access_logs table
    const accessLogs = [
        { id: '1', caName: 'Anil Sharma, CA', staffName: null, action: 'Viewed', document: 'PAN_card.pdf', documentType: 'pan', ipAddress: '203.0.113.45', timestamp: '2026-01-16 11:30 AM', hashVerified: true },
        { id: '2', caName: 'Anil Sharma, CA', staffName: null, action: 'Downloaded', document: 'GST_returns_Q3.pdf', documentType: 'gst', ipAddress: '203.0.113.45', timestamp: '2026-01-15 03:15 PM', hashVerified: true },
        { id: '3', caName: 'Anil Sharma, CA', staffName: 'Priya Verma', action: 'Viewed', document: 'Aadhaar_verification.jpg', documentType: 'aadhaar', ipAddress: '198.51.100.22', timestamp: '2026-01-14 10:45 AM', hashVerified: true },
        { id: '4', caName: 'Anil Sharma, CA', staffName: null, action: 'Generated Report', document: 'ROPA_Report_2026.pdf', documentType: 'report', ipAddress: '203.0.113.45', timestamp: '2026-01-13 02:00 PM', hashVerified: true },
        { id: '5', caName: 'Anil Sharma, CA', staffName: 'Priya Verma', action: 'Viewed', document: 'Bank_statement_Oct.pdf', documentType: 'bank', ipAddress: '198.51.100.22', timestamp: '2026-01-12 09:30 AM', hashVerified: true },
        { id: '6', caName: 'Anil Sharma, CA', staffName: null, action: 'Downloaded', document: 'ITR_2025-26.pdf', documentType: 'itr', ipAddress: '203.0.113.45', timestamp: '2026-01-11 04:45 PM', hashVerified: true },
        { id: '7', caName: 'Anil Sharma, CA', staffName: null, action: 'Viewed', document: 'Employee_aadhaar_list.xlsx', documentType: 'bulk', ipAddress: '203.0.113.45', timestamp: '2026-01-10 11:00 AM', hashVerified: true },
        { id: '8', caName: 'Anil Sharma, CA', staffName: 'Ravi Kumar', action: 'Viewed', document: 'Vendor_contracts.pdf', documentType: 'contract', ipAddress: '192.0.2.101', timestamp: '2026-01-09 02:30 PM', hashVerified: true },
    ]

    const getActionColor = (action: string) => {
        switch (action) {
            case 'Downloaded': return 'bg-amber-100 text-amber-700'
            case 'Generated Report': return 'bg-blue-100 text-blue-700'
            default: return 'bg-gray-100 text-gray-700'
        }
    }

    const getDocumentIcon = (type: string) => {
        switch (type) {
            case 'pan': return '💳'
            case 'aadhaar': return '🆔'
            case 'bank': return '🏦'
            case 'gst': return '📊'
            case 'itr': return '📋'
            case 'report': return '📑'
            case 'bulk': return '📁'
            default: return '📄'
        }
    }

    const filteredLogs = accessLogs.filter(log => {
        const matchesSearch = log.document.toLowerCase().includes(searchQuery.toLowerCase()) ||
            log.caName.toLowerCase().includes(searchQuery.toLowerCase())
        let matchesFilter = true
        if (filterAction === 'view') matchesFilter = log.action === 'Viewed'
        else if (filterAction === 'download') matchesFilter = log.action === 'Downloaded'
        else if (filterAction === 'report') matchesFilter = log.action === 'Generated Report'
        return matchesSearch && matchesFilter
    })

    const stats = {
        totalAccess: accessLogs.length,
        viewCount: accessLogs.filter(l => l.action === 'Viewed').length,
        downloadCount: accessLogs.filter(l => l.action === 'Downloaded').length,
        reportCount: accessLogs.filter(l => l.action === 'Generated Report').length,
    }

    return (
        <div className="space-y-6">
            {/* Back button & Header */}
            <div>
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-4"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Back to Dashboard
                </button>
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">CA Access Logs</h1>
                        <p className="mt-1 text-gray-500">
                            Complete audit trail of when your CA partner accessed your data
                        </p>
                    </div>
                    <button className="flex items-center gap-2 rounded-xl bg-gray-100 px-4 py-2 font-medium text-gray-700 transition hover:bg-gray-200">
                        <Download className="h-5 w-5" />
                        Export Logs
                    </button>
                </div>
            </div>

            {/* Trust Banner */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-emerald-600 mt-0.5" />
                    <div>
                        <h4 className="font-medium text-emerald-900">Tamper-Proof Audit Trail</h4>
                        <p className="mt-1 text-sm text-emerald-700">
                            All access logs are cryptographically hashed and linked together. Any tampering would break the hash chain and be immediately detectable.
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-violet-100 p-2">
                            <Clock className="h-5 w-5 text-violet-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.totalAccess}</p>
                            <p className="text-sm text-gray-500">Total Access Events</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-gray-100 p-2">
                            <Eye className="h-5 w-5 text-gray-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.viewCount}</p>
                            <p className="text-sm text-gray-500">Document Views</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-amber-100 p-2">
                            <Download className="h-5 w-5 text-amber-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.downloadCount}</p>
                            <p className="text-sm text-gray-500">Downloads</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-100 p-2">
                            <FileText className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-gray-900">{stats.reportCount}</p>
                            <p className="text-sm text-gray-500">Reports Generated</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by document or CA name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-gray-900 placeholder-gray-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 focus:outline-none"
                    />
                </div>
                <div className="flex gap-2">
                    {(['all', 'view', 'download', 'report'] as const).map((filter) => (
                        <button
                            key={filter}
                            onClick={() => setFilterAction(filter)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${filterAction === filter
                                    ? 'bg-violet-500 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                        >
                            {filter === 'all' ? 'All Actions' : filter === 'view' ? 'Views' : filter === 'download' ? 'Downloads' : 'Reports'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Access Logs Table */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Document</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Accessed By</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">IP Address</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Timestamp</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Verified</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredLogs.map((log) => (
                            <tr key={log.id} className="hover:bg-gray-50 transition">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl">{getDocumentIcon(log.documentType)}</span>
                                        <span className="font-medium text-gray-900">{log.document}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div>
                                        <p className="font-medium text-gray-900">{log.caName}</p>
                                        {log.staffName && (
                                            <p className="text-sm text-gray-500">via {log.staffName}</p>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${getActionColor(log.action)}`}>
                                        {log.action}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-gray-500 font-mono text-sm">
                                    {log.ipAddress}
                                </td>
                                <td className="px-6 py-4 text-gray-500 text-sm">
                                    {log.timestamp}
                                </td>
                                <td className="px-6 py-4">
                                    {log.hashVerified ? (
                                        <span className="inline-flex items-center gap-1 text-emerald-600">
                                            <Shield className="h-4 w-4" />
                                            Verified
                                        </span>
                                    ) : (
                                        <span className="text-red-600">⚠️ Unverified</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Info */}
            <div className="text-center text-sm text-gray-500">
                Showing {filteredLogs.length} of {accessLogs.length} access events • Logs retained for 5 years per DPDP 2026 requirements
            </div>
        </div>
    )
}
