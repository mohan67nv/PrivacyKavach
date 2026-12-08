'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function RightsRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      // Security Note: RLS will automatically filter this to the current tenant
      const { data, error } = await supabase
        .from('rights_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (err) {
      console.error('Error fetching rights requests:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fulfillment (erasure/access) only ever happens server-side, inside
  // approve-rights-request, which requires a real authenticated staff
  // session and is the only thing allowed to move a request from
  // 'verified' to 'completed' (enforced by a DB trigger, not just this
  // UI -- see migration 20260810000000_sprint_12_agent_human_approval_gate.sql).
  // This page can no longer set status directly.
  const decide = async (id: string, decision: 'approve' | 'reject') => {
    setActioningId(id);
    try {
      const notes = decision === 'reject' ? window.prompt('Reason for rejecting (optional):') ?? '' : undefined;
      const { error } = await supabase.functions.invoke('approve-rights-request', {
        body: { rights_request_id: id, decision, notes },
      });
      if (error) throw error;
      await fetchRequests();
    } catch (err) {
      console.error(`Error ${decision === 'approve' ? 'approving' : 'rejecting'} request:`, err);
      window.alert(`Failed to ${decision} this request. Please try again.`);
    } finally {
      setActioningId(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-gray-500">Loading rights requests...</div>;
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">DPDP Rights Requests</h1>
        <p className="text-gray-500 mt-1">Review and approve requests from Data Principals (Statutory SLA: 72 hours). Erasure/access only happens after you approve -- nothing executes automatically.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Right Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Review</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {requests.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  No rights requests found.
                </td>
              </tr>
            ) : (
              requests.map((req) => (
                <tr key={req.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(req.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                    {req.data_principal_phone}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                      {req.right_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <div className="capitalize">{(req.source_channel || 'web').replace(/_/g, ' ')}</div>
                    {req.source_channel === 'whatsapp_consent_reply' && (
                      <div className="text-xs text-amber-600 mt-0.5">Not OTP-verified -- verify identity before approving</div>
                    )}
                    {typeof req.intent_confidence === 'number' && (
                      <div className="text-xs text-gray-400">confidence: {(req.intent_confidence * 100).toFixed(0)}%</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      req.status === 'verified' ? 'bg-yellow-100 text-yellow-800' :
                      req.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                      req.status === 'completed' ? 'bg-green-100 text-green-800' :
                      req.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    } capitalize`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {req.status === 'verified' ? (
                      <div className="flex gap-2">
                        <button
                          disabled={actioningId === req.id}
                          onClick={() => decide(req.id, 'approve')}
                          className="px-3 py-1 rounded-md text-xs font-medium bg-teal-600 text-slate-900 hover:bg-teal-700 disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          disabled={actioningId === req.id}
                          onClick={() => decide(req.id, 'reject')}
                          className="px-3 py-1 rounded-md text-xs font-medium bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">
                        {req.reviewed_at ? `Reviewed ${new Date(req.reviewed_at).toLocaleDateString()}` : '--'}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
