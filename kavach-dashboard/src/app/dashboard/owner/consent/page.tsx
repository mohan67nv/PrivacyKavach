'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { FileCheck, Shield, Clock, XCircle, Search, Activity } from 'lucide-react';

export default function ConsentDashboard() {
  const supabase = createClient();
  const [consents, setConsents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchConsents();
  }, []);

  const fetchConsents = async () => {
    setLoading(true);
    // Fetch latest consent states for each principal
    // We group by principal_id in a real app or use a view, here we fetch recent logs
    const { data } = await supabase
      .from('consent_logs')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(50);
      
    if (data) setConsents(data);
    setLoading(false);
  };

  const revokeConsent = async (principalId: string, consentPurpose: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      // We will record a new consent log with action = 'withdrawn'
      await supabase.from('consent_logs').insert({
        principal_id: principalId,
        action: 'withdrawn',
        consent_purpose: consentPurpose,
        ip_address: '127.0.0.1', // Dashboard IP proxy
        user_agent: 'Kavach Dashboard Operator',
        metadata: { revoked_by: user?.email, reason: 'Operator initiated' }
      });

      // Update UI optimistically by injecting the revoked log at the top
      fetchConsents();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = consents.filter(c => 
    c.principal_id?.includes(searchQuery) || 
    c.consent_purpose?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <FileCheck className="w-8 h-8 text-blue-600" />
            Consent Lifecycle Manager
          </h1>
          <p className="text-gray-500 mt-2">Track user consent across the platform, and manage revocations.</p>
        </div>
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search principal ID or purpose..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-72 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase">Timestamp</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase">Principal ID (User)</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase">Purpose</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase">Action</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase">Hash Chain</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <Activity className="w-8 h-8 mx-auto animate-spin mb-2" />
                    Loading consent ledger...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No consent logs found.
                  </td>
                </tr>
              ) : filtered.map(log => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">
                    {log.principal_id}
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {log.consent_purpose}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${log.action === 'granted' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 max-w-[150px] truncate text-xs font-mono text-gray-400" title={log.previous_hash || 'ROOT'}>
                    {log.previous_hash || 'ROOT'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {log.action === 'granted' && (
                      <button 
                        onClick={() => revokeConsent(log.principal_id, log.consent_purpose)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 text-xs font-medium rounded-md hover:bg-red-100 transition-colors"
                      >
                        <XCircle className="w-3 h-3" /> Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
