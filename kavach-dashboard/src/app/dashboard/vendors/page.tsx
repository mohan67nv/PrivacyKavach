'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Building2, Plus, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function VendorsPage() {
  const supabase = createClient();
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [tenantId, setTenantId] = useState<string | null>(null);

  // Form state
  const [newVendor, setNewVendor] = useState({
    name: '',
    category: '',
    website: '',
    dpa_status: 'missing',
    risk_tier: 'medium',
  });

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: userData } = await supabase.from('users').select('tenant_id').eq('id', user.id).single();
      if (userData?.tenant_id) {
        setTenantId(userData.tenant_id);
        const { data: vendorsData } = await supabase
          .from('vendors')
          .select('*')
          .eq('tenant_id', userData.tenant_id)
          .order('name');
        if (vendorsData) setVendors(vendorsData);
      }
    }
    setLoading(false);
  };

  const handleAddVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId) return;

    try {
      const { error } = await supabase.from('vendors').insert({
        tenant_id: tenantId,
        name: newVendor.name,
        category: newVendor.category,
        website: newVendor.website,
        dpa_status: newVendor.dpa_status,
        risk_tier: newVendor.risk_tier,
        last_reviewed_at: new Date().toISOString()
      });

      if (error) throw error;
      
      setNewVendor({ name: '', category: '', website: '', dpa_status: 'missing', risk_tier: 'medium' });
      setShowAddForm(false);
      fetchVendors();
    } catch (err) {
      console.error(err);
      alert('Failed to add vendor');
    }
  };

  const getDpaBadge = (status: string) => {
    switch(status) {
      case 'signed': return <span className="px-2 py-1 text-xs font-bold rounded bg-green-100 text-green-800 uppercase">Signed</span>;
      case 'missing': return <span className="px-2 py-1 text-xs font-bold rounded bg-red-100 text-red-800 uppercase flex items-center gap-1"><AlertTriangle className="w-3 h-3"/> Missing</span>;
      default: return <span className="px-2 py-1 text-xs font-bold rounded bg-yellow-100 text-yellow-800 uppercase">{status}</span>;
    }
  };

  const getRiskBadge = (tier: string) => {
    switch(tier) {
      case 'critical': return <span className="px-2 py-1 text-xs font-bold rounded bg-purple-100 text-purple-800 uppercase">Critical</span>;
      case 'high': return <span className="px-2 py-1 text-xs font-bold rounded bg-red-100 text-red-800 uppercase">High</span>;
      case 'medium': return <span className="px-2 py-1 text-xs font-bold rounded bg-yellow-100 text-yellow-800 uppercase">Medium</span>;
      case 'low': return <span className="px-2 py-1 text-xs font-bold rounded bg-gray-100 text-gray-800 uppercase">Low</span>;
      default: return null;
    }
  };

  if (loading) return <div className="p-8">Loading Vendor Registry...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Building2 className="w-8 h-8 text-blue-600" />
            Vendor Registry
          </h1>
          <p className="text-gray-600 mt-2">Manage third-party data processors and track DPA compliance.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow font-medium hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Vendor
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddVendor} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Register New Vendor</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vendor Name</label>
              <input required type="text" className="w-full border rounded-lg p-2" value={newVendor.name} onChange={e => setNewVendor({...newVendor, name: e.target.value})} placeholder="e.g. AWS, Stripe" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <input type="text" className="w-full border rounded-lg p-2" value={newVendor.category} onChange={e => setNewVendor({...newVendor, category: e.target.value})} placeholder="e.g. Cloud Hosting, Payment" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">DPA Status</label>
              <select className="w-full border rounded-lg p-2" value={newVendor.dpa_status} onChange={e => setNewVendor({...newVendor, dpa_status: e.target.value})}>
                <option value="missing">Missing</option>
                <option value="pending">Pending Review</option>
                <option value="signed">Signed</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Risk Tier</label>
              <select className="w-full border rounded-lg p-2" value={newVendor.risk_tier} onChange={e => setNewVendor({...newVendor, risk_tier: e.target.value})}>
                <option value="low">Low Risk</option>
                <option value="medium">Medium Risk</option>
                <option value="high">High Risk</option>
                <option value="critical">Critical Risk</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Save Vendor</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b text-xs font-bold text-gray-500 uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4">Vendor Name</th>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Risk Tier</th>
              <th className="px-6 py-4">DPA Status</th>
              <th className="px-6 py-4">Next Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {vendors.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No vendors registered yet.
                </td>
              </tr>
            ) : vendors.map(v => (
              <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium text-gray-900">{v.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{v.category || '-'}</td>
                <td className="px-6 py-4">{getRiskBadge(v.risk_tier)}</td>
                <td className="px-6 py-4">{getDpaBadge(v.dpa_status)}</td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {v.next_review_at ? new Date(v.next_review_at).toLocaleDateString() : '-'}
                  {v.next_review_at && new Date(v.next_review_at) < new Date() && (
                    <span className="ml-2 text-xs text-red-600 font-bold bg-red-50 px-1 py-0.5 rounded">OVERDUE</span>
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
