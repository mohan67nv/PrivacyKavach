'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { AlertCircle, CheckCircle, XCircle, Search, FileImage } from 'lucide-react';

export default function ScannerReviewPage() {
  const supabase = createClient();
  const [findings, setFindings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending_review');

  useEffect(() => {
    fetchFindings();
  }, [filter]);

  const fetchFindings = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: userData } = await supabase.from('users').select('tenant_id').eq('id', user.id).single();
      if (userData?.tenant_id) {
        const { data } = await supabase
          .from('scanner_findings')
          .select('*')
          .eq('tenant_id', userData.tenant_id)
          .eq('status', filter)
          .order('created_at', { ascending: false });
        if (data) setFindings(data);
      }
    }
    setLoading(false);
  };

  const handleReview = async (id: string, newStatus: string) => {
    try {
      const { error } = await supabase.from('scanner_findings').update({ status: newStatus }).eq('id', id);
      if (error) throw error;
      fetchFindings();
    } catch (err) {
      console.error(err);
      alert('Failed to update finding status.');
    }
  };

  if (loading && findings.length === 0) return <div className="p-8">Loading Findings...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Search className="w-8 h-8 text-blue-600" />
            Scanner Review Queue
          </h1>
          <p className="text-gray-600 mt-2">Manual review of uncertain AI detections (Confidence &lt; 0.85).</p>
        </div>
        <div className="flex gap-4">
          <select 
            value={filter} 
            onChange={e => setFilter(e.target.value)}
            className="border rounded-lg px-4 py-2 font-medium flex items-center gap-2 bg-white"
          >
            <option value="pending_review">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected (False Positives)</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b text-xs font-bold text-gray-500 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Source</th>
              <th className="px-6 py-4">Detected Class</th>
              <th className="px-6 py-4">AI Confidence</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {findings.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No {filter} findings in the queue.
                </td>
              </tr>
            ) : findings.map(f => (
              <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-900">
                  <div className="flex items-center gap-2">
                    <FileImage className="w-4 h-4 text-gray-400" />
                    <span className="font-medium uppercase text-xs bg-gray-100 px-2 py-0.5 rounded mr-2">{f.source_type}</span>
                    <span className="font-mono text-xs max-w-[200px] truncate block" title={f.source_uri}>{f.source_uri}</span>
                  </div>
                </td>
                <td className="px-6 py-4 font-bold text-gray-900 uppercase">
                  {f.detected_class}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span className={`font-bold ${f.confidence_score > 0.7 ? 'text-green-600' : 'text-yellow-600'}`}>
                      {Math.round(f.confidence_score * 100)}%
                    </span>
                    {f.confidence_score < 0.7 && <AlertCircle className="w-4 h-4 text-yellow-500" />}
                  </div>
                </td>
                <td className="px-6 py-4">
                  {f.status === 'pending_review' && <span className="px-2 py-1 text-xs font-bold rounded bg-yellow-100 text-yellow-800 uppercase">Pending</span>}
                  {f.status === 'approved' && <span className="px-2 py-1 text-xs font-bold rounded bg-green-100 text-green-800 uppercase">Vaulted</span>}
                  {f.status === 'rejected' && <span className="px-2 py-1 text-xs font-bold rounded bg-gray-100 text-gray-800 uppercase">Discarded</span>}
                </td>
                <td className="px-6 py-4">
                  {f.status === 'pending_review' && (
                    <div className="flex gap-2">
                      <button onClick={() => handleReview(f.id, 'approved')} className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded font-bold hover:bg-green-100 border border-green-200 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" /> Approve
                      </button>
                      <button onClick={() => handleReview(f.id, 'rejected')} className="text-xs bg-red-50 text-red-700 px-3 py-1.5 rounded font-bold hover:bg-red-100 border border-red-200 flex items-center gap-1">
                        <XCircle className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
