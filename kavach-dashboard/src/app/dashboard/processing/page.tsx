'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Activity, Plus, Database, Globe, Download, FileText } from 'lucide-react';

export default function ProcessingActivitiesPage() {
  const supabase = createClient();
  const [activities, setActivities] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [tenantId, setTenantId] = useState<string | null>(null);

  // Form state
  const [newActivity, setNewActivity] = useState({
    name: '',
    purpose: '',
    vendor_id: '',
    data_categories: '',
    legal_basis: 'consent',
    is_cross_border: false,
    retention_period_days: 365,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: userData } = await supabase.from('users').select('tenant_id').eq('id', user.id).single();
      if (userData?.tenant_id) {
        setTenantId(userData.tenant_id);
        
        // Fetch vendors for dropdown
        const { data: vendorsData } = await supabase
          .from('vendors')
          .select('id, name')
          .eq('tenant_id', userData.tenant_id);
        if (vendorsData) setVendors(vendorsData);

        // Fetch processing activities
        const { data: activitiesData } = await supabase
          .from('processing_activities')
          .select('*, vendors(name)')
          .eq('tenant_id', userData.tenant_id)
          .order('created_at', { ascending: false });
        if (activitiesData) setActivities(activitiesData);
      }
    }
    setLoading(false);
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId) return;

    try {
      const { error } = await supabase.from('processing_activities').insert({
        tenant_id: tenantId,
        name: newActivity.name,
        purpose: newActivity.purpose,
        vendor_id: newActivity.vendor_id || null,
        data_categories: newActivity.data_categories.split(',').map(s => s.trim()).filter(Boolean),
        legal_basis: newActivity.legal_basis,
        is_cross_border: newActivity.is_cross_border,
        retention_period_days: newActivity.retention_period_days,
      });

      if (error) throw error;
      
      setNewActivity({ 
        name: '', purpose: '', vendor_id: '', data_categories: '', 
        legal_basis: 'consent', is_cross_border: false, retention_period_days: 365 
      });
      setShowAddForm(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to add processing activity');
    }
  };

  const handleDownloadRopa = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/generate-ropa`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ format: 'html' })
      });
      if (!res.ok) throw new Error('Failed to generate ROPA');
      
      const htmlContent = await res.text();
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ROPA_Report_${new Date().toISOString().split('T')[0]}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Failed to download ROPA');
    }
  };

  if (loading) return <div className="p-8">Loading Processing Activities...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Activity className="w-8 h-8 text-blue-600" />
            Processing Activities (ROPA)
          </h1>
          <p className="text-gray-600 mt-2">Record of Processing Activities detailing how personal data is handled.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleDownloadRopa}
            className="bg-gray-900 text-white px-4 py-2 rounded-lg shadow font-medium hover:bg-gray-800 flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Download ROPA
          </button>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow font-medium hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Add Activity
          </button>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddActivity} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-gray-900">Register New Processing Activity</h2>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Activity Name</label>
              <input required type="text" className="w-full border rounded-lg p-2" value={newActivity.name} onChange={e => setNewActivity({...newActivity, name: e.target.value})} placeholder="e.g. Employee Payroll Processing" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Purpose of Processing</label>
              <textarea required className="w-full border rounded-lg p-2" value={newActivity.purpose} onChange={e => setNewActivity({...newActivity, purpose: e.target.value})} placeholder="Describe why this data is collected and how it is used..." />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vendor / Sub-processor</label>
              <select className="w-full border rounded-lg p-2" value={newActivity.vendor_id} onChange={e => setNewActivity({...newActivity, vendor_id: e.target.value})}>
                <option value="">Internal (No Vendor)</option>
                {vendors.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Legal Basis</label>
              <select className="w-full border rounded-lg p-2" value={newActivity.legal_basis} onChange={e => setNewActivity({...newActivity, legal_basis: e.target.value})}>
                <option value="consent">Consent</option>
                <option value="contract">Legitimate Contract</option>
                <option value="legal_obligation">Legal Obligation</option>
                <option value="legitimate_interest">Legitimate Interest</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Data Categories (Comma separated)</label>
              <input required type="text" className="w-full border rounded-lg p-2" value={newActivity.data_categories} onChange={e => setNewActivity({...newActivity, data_categories: e.target.value})} placeholder="e.g. Name, Email, Financial" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Retention Period (Days)</label>
              <input required type="number" className="w-full border rounded-lg p-2" value={newActivity.retention_period_days} onChange={e => setNewActivity({...newActivity, retention_period_days: parseInt(e.target.value)})} />
            </div>
            
            <div className="col-span-2 flex items-center gap-2 mt-2">
              <input type="checkbox" id="cross_border" checked={newActivity.is_cross_border} onChange={e => setNewActivity({...newActivity, is_cross_border: e.target.checked})} className="w-4 h-4 text-blue-600" />
              <label htmlFor="cross_border" className="text-sm font-medium text-gray-700">Involves cross-border data transfer outside India</label>
            </div>
          </div>
          
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Save Activity</button>
          </div>
        </form>
      )}

      <div className="grid gap-4">
        {activities.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-gray-500 shadow-sm">
            No processing activities recorded yet.
          </div>
        ) : activities.map(act => (
          <div key={act.id} className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{act.name}</h3>
                <p className="text-sm text-gray-600 mt-1">{act.purpose}</p>
              </div>
              <div className="flex gap-2">
                {act.is_cross_border && (
                  <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-bold rounded flex items-center gap-1">
                    <Globe className="w-3 h-3" /> Cross-Border
                  </span>
                )}
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-bold rounded uppercase">
                  {act.legal_basis.replace('_', ' ')}
                </span>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4 border-t pt-4 mt-4">
              <div>
                <span className="block text-xs font-bold text-gray-500 uppercase">Vendor</span>
                <span className="text-sm font-medium text-gray-900">{act.vendors?.name || 'Internal'}</span>
              </div>
              <div>
                <span className="block text-xs font-bold text-gray-500 uppercase">Retention</span>
                <span className="text-sm font-medium text-gray-900">{act.retention_period_days} Days</span>
              </div>
              <div>
                <span className="block text-xs font-bold text-gray-500 uppercase flex items-center gap-1"><Database className="w-3 h-3"/> Data Categories</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {act.data_categories?.map((cat: string, i: number) => (
                    <span key={i} className="px-1.5 py-0.5 bg-gray-100 text-gray-700 text-[10px] rounded border">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
