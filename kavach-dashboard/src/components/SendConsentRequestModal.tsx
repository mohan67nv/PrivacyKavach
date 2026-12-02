'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { X, Send, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Recipient {
    id: string
    document_type: string
    data_principal_name: string | null
    data_principal_phone: string | null
}

interface BatchStatus {
    id: string
    status: string
    sent_count: number
    failed_count: number
    total_recipients: number
}

interface SendConsentRequestModalProps {
    isOpen: boolean
    onClose: () => void
    tenantId: string
    onSent: () => void
}

/**
 * Neither the pre-existing single-recipient path (trigger-consent-bot,
 * already called from dashboard/vault/page.tsx's per-row "notify"
 * button) nor bulk-consent-send (built Sprint 8, real and correct, zero
 * UI callers before this) had a dashboard trigger. Recipients come from
 * pii_inventory (bulk-consent-send enforces tenant ownership server-side
 * by id, not by trusting a free-text/CSV phone list) -- a CSV/freeform
 * input would just be rejected or silently dropped by that check, so
 * this is a multi-select over real pending records instead.
 *
 * bulk-consent-send has no guardian_phone override, so is_minor=true
 * records are shown separately with their own single-send action
 * (trigger-consent-bot, which does support guardian_phone) rather than
 * being selectable for bulk send at all.
 */
export function SendConsentRequestModal({ isOpen, onClose, tenantId, onSent }: SendConsentRequestModalProps) {
    const [loadingRecipients, setLoadingRecipients] = useState(true)
    const [recipients, setRecipients] = useState<Recipient[]>([])
    const [minorRecipients, setMinorRecipients] = useState<Recipient[]>([])
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
    const [sending, setSending] = useState(false)
    const [sendError, setSendError] = useState<string | null>(null)
    const [batch, setBatch] = useState<BatchStatus | null>(null)
    const [guardianPhones, setGuardianPhones] = useState<Record<string, string>>({})
    const [sendingMinorId, setSendingMinorId] = useState<string | null>(null)
    const [minorError, setMinorError] = useState<string | null>(null)
    const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

    const loadRecipients = useCallback(async () => {
        setLoadingRecipients(true)
        const supabase = createClient()
        const { data } = await supabase
            .from('pii_inventory')
            .select('id, document_type, data_principal_name, data_principal_phone, is_minor')
            .eq('tenant_id', tenantId)
            .is('deleted_at', null)
            .eq('consent_status', 'pending')
            .order('created_at', { ascending: false })
            .limit(500)

        const rows = (data || []) as (Recipient & { is_minor: boolean })[]
        setRecipients(rows.filter((r) => !r.is_minor))
        setMinorRecipients(rows.filter((r) => r.is_minor))
        setLoadingRecipients(false)
    }, [tenantId])

    useEffect(() => {
        if (isOpen) {
            setSelectedIds(new Set())
            setBatch(null)
            setSendError(null)
            setMinorError(null)
            loadRecipients()
        }
        return () => {
            if (pollRef.current) clearInterval(pollRef.current)
        }
    }, [isOpen, loadRecipients])

    const toggleSelect = (id: string) => {
        setSelectedIds((prev) => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    const toggleSelectAll = () => {
        setSelectedIds((prev) => (prev.size === recipients.length ? new Set() : new Set(recipients.map((r) => r.id))))
    }

    const pollBatch = (batchId: string) => {
        const supabase = createClient()
        pollRef.current = setInterval(async () => {
            const { data } = await supabase
                .from('consent_send_batches')
                .select('id, status, sent_count, failed_count, total_recipients')
                .eq('id', batchId)
                .single()
            if (data) {
                setBatch(data as BatchStatus)
                if (['completed', 'completed_with_errors', 'failed'].includes(data.status)) {
                    if (pollRef.current) clearInterval(pollRef.current)
                    onSent()
                }
            }
        }, 2000)
    }

    const handleSend = async () => {
        if (selectedIds.size === 0) return
        setSending(true)
        setSendError(null)
        const supabase = createClient()
        const { data, error } = await supabase.functions.invoke('bulk-consent-send', {
            body: { pii_inventory_ids: Array.from(selectedIds), language: 'en' },
        })
        setSending(false)
        if (error || data?.error) {
            setSendError(data?.error || error?.message || 'Failed to queue consent requests')
            return
        }
        setBatch({ id: data.batch_id, status: 'queued', sent_count: 0, failed_count: 0, total_recipients: data.queued })
        pollBatch(data.batch_id)
    }

    const handleSendMinor = async (recipientId: string) => {
        const guardianPhone = (guardianPhones[recipientId] || '').replace(/\D/g, '')
        if (guardianPhone.length !== 10) {
            setMinorError('Enter a valid 10-digit guardian phone number.')
            return
        }
        setSendingMinorId(recipientId)
        setMinorError(null)
        const supabase = createClient()
        const { data, error } = await supabase.functions.invoke('trigger-consent-bot', {
            body: { pii_inventory_id: recipientId, guardian_phone: guardianPhone, language: 'en' },
        })
        setSendingMinorId(null)
        if (error || data?.error) {
            setMinorError(data?.error || error?.message || 'Failed to send guardian consent request')
            return
        }
        setMinorRecipients((prev) => prev.filter((r) => r.id !== recipientId))
        onSent()
    }

    if (!isOpen) return null

    const batchDone = batch && ['completed', 'completed_with_errors', 'failed'].includes(batch.status)

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-lg bg-white shadow-xl">
                <div className="flex items-center justify-between border-b p-5">
                    <h2 className="text-lg font-bold">Send Consent Requests</h2>
                    <button onClick={onClose} className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="p-5 space-y-6">
                    {batch ? (
                        <div className="rounded border p-4">
                            <div className="flex items-center gap-2 mb-2">
                                {batchDone ? (
                                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                                ) : (
                                    <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                                )}
                                <span className="font-semibold">
                                    {batchDone ? 'Batch finished' : 'Sending...'} ({batch.status})
                                </span>
                            </div>
                            <p className="text-sm text-gray-600">
                                {batch.sent_count} sent, {batch.failed_count} failed, of {batch.total_recipients} total.
                            </p>
                            {batchDone && (
                                <button
                                    onClick={onClose}
                                    className="mt-3 rounded bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
                                >
                                    Close
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-sm font-semibold text-gray-700">
                                        Pending recipients ({recipients.length})
                                    </h3>
                                    {recipients.length > 0 && (
                                        <button onClick={toggleSelectAll} className="text-xs text-blue-600 hover:underline">
                                            {selectedIds.size === recipients.length ? 'Deselect all' : 'Select all'}
                                        </button>
                                    )}
                                </div>
                                {loadingRecipients ? (
                                    <p className="text-sm text-gray-500">Loading...</p>
                                ) : recipients.length === 0 ? (
                                    <p className="text-sm text-gray-500 italic">No records with pending consent right now.</p>
                                ) : (
                                    <div className="max-h-64 overflow-y-auto border rounded divide-y">
                                        {recipients.map((r) => (
                                            <label key={r.id} className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-gray-50 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedIds.has(r.id)}
                                                    onChange={() => toggleSelect(r.id)}
                                                    disabled={!r.data_principal_phone}
                                                />
                                                <span className="flex-1">
                                                    {r.data_principal_name || 'Unnamed'}
                                                    <span className="text-gray-400"> · {r.document_type}</span>
                                                </span>
                                                <span className="text-gray-500 font-mono text-xs">
                                                    {r.data_principal_phone || 'no phone'}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                )}
                                {sendError && <p className="text-sm text-red-600 mt-2">{sendError}</p>}
                                <button
                                    onClick={handleSend}
                                    disabled={selectedIds.size === 0 || sending}
                                    className="mt-3 flex items-center gap-2 rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                    Send to {selectedIds.size} selected
                                </button>
                            </div>

                            {minorRecipients.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                                        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                                        Minors -- guardian consent required (DPDP §17)
                                    </h3>
                                    <p className="text-xs text-gray-500 mb-2">
                                        These records belong to a minor and need a guardian&apos;s phone number -- sent one at a time, not part of bulk send.
                                    </p>
                                    {minorError && <p className="text-sm text-red-600 mb-2">{minorError}</p>}
                                    <div className="space-y-2">
                                        {minorRecipients.map((r) => (
                                            <div key={r.id} className="flex items-center gap-2 border rounded px-3 py-2">
                                                <span className="flex-1 text-sm">
                                                    {r.data_principal_name || 'Unnamed'}
                                                    <span className="text-gray-400"> · {r.document_type}</span>
                                                </span>
                                                <input
                                                    type="tel"
                                                    placeholder="Guardian phone"
                                                    value={guardianPhones[r.id] || ''}
                                                    onChange={(e) =>
                                                        setGuardianPhones((prev) => ({ ...prev, [r.id]: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                                                    }
                                                    className="w-36 rounded border px-2 py-1 text-sm"
                                                />
                                                <button
                                                    onClick={() => handleSendMinor(r.id)}
                                                    disabled={sendingMinorId === r.id}
                                                    className="rounded bg-amber-500 px-3 py-1 text-xs font-medium text-slate-900 hover:bg-amber-600 disabled:opacity-40"
                                                >
                                                    {sendingMinorId === r.id ? '...' : 'Send'}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}
