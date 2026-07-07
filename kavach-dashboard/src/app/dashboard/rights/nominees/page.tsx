'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Users, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function NomineesPage() {
  const supabase = createClient();
  const [nominees, setNominees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNominees();
  }, []);

  const fetchNominees = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: userData } = await supabase.from('users').select('tenant_id').eq('id', user.id).single();
      if (userData?.tenant_id) {
        const { data } = await supabase
          .from('dpdp_nominees')
          .select('*')
          .eq('tenant_id', userData.tenant_id)
          .order('created_at', { ascending: false });
        if (data) setNominees(data);
      }
    }
    setLoading(false);
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase.from('dpdp_nominees').update({ status }).eq('id', id);
      if (error) throw error;
      fetchNominees();
    } catch (err) {
      console.error(err);
      alert('Failed to update nominee status.');
    }
  };

  if (loading) return <div className="p-8">Loading Nominees...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-600" />
            Nomination Registry
          </h1>
          <p className="text-gray-600 mt-2">Manage Data Principal proxies designated under DPDP Section 14.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b text-xs font-bold text-gray-500 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Data Principal ID</th>
              <th className="px-6 py-4">Nominee Details</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Registered At</th>
              <th className="px-6 py-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {nominees.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No nominees registered yet.
                </td>
              </tr>
            ) : nominees.map(n => (
              <tr key={n.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-mono text-sm text-gray-900">{n.data_principal_id}</td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  <div><strong>Name:</strong> {n.nominee_details?.name || 'N/A'}</div>
                  <div><strong>Contact:</strong> {n.nominee_details?.contact || 'N/A'}</div>
                  <div><strong>Relation:</strong> {n.nominee_details?.relation || 'N/A'}</div>
                </td>
                <td className="px-6 py-4">
                  {n.status === 'pending' && <span className="px-2 py-1 text-xs font-bold rounded bg-yellow-100 text-yellow-800 uppercase flex items-center gap-1 w-max"><Clock className="w-3 h-3"/> Pending</span>}
                  {n.status === 'active' && <span className="px-2 py-1 text-xs font-bold rounded bg-green-100 text-green-800 uppercase flex items-center gap-1 w-max"><CheckCircle className="w-3 h-3"/> Active</span>}
                  {n.status === 'revoked' && <span className="px-2 py-1 text-xs font-bold rounded bg-red-100 text-red-800 uppercase flex items-center gap-1 w-max"><XCircle className="w-3 h-3"/> Revoked</span>}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(n.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4">
                  {n.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateStatus(n.id, 'active')} className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded font-bold hover:bg-green-100 border border-green-200">
                        Approve
                      </button>
                      <button onClick={() => updateStatus(n.id, 'revoked')} className="text-xs bg-red-50 text-red-700 px-3 py-1.5 rounded font-bold hover:bg-red-100 border border-red-200">
                        Reject
                      </button>
                    </div>
                  )}
                  {n.status === 'active' && (
                    <button onClick={() => updateStatus(n.id, 'revoked')} className="text-xs bg-gray-50 text-gray-700 px-3 py-1.5 rounded font-bold hover:bg-gray-100 border border-gray-200">
                      Revoke
                    </button>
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
