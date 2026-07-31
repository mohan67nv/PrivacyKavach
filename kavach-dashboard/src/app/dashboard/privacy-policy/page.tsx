'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

/**
 * Privacy Policy Generator (V1 Launch Readiness Phase 4 Story 4.1).
 * Template-based, not free-form AI generation -- assembles a real
 * DPDP Act 2023 privacy policy from the tenant's actual
 * processing_activities and vendors rows (generate-privacy-policy
 * edge function), the same "resolve tenant_id from JWT, assemble a
 * plain object from real data, offer HTML/JSON output" pattern
 * generate-ropa already established.
 */
export default function PrivacyPolicyGeneratorPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [activityCount, setActivityCount] = useState(0);
  const [vendorCount, setVendorCount] = useState(0);
  const [officerName, setOfficerName] = useState('');
  const [officerEmail, setOfficerEmail] = useState('');
  const [officerPhone, setOfficerPhone] = useState('');
  const [savingOfficer, setSavingOfficer] = useState(false);
  const [officerSaved, setOfficerSaved] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (!user) {
      setLoading(false);
      return;
    }
    const { data: profile } = await supabase.from('profiles').select('tenant_id').eq('id', user.id).single();
    const tid = profile?.tenant_id ?? null;
    setTenantId(tid);

    if (tid) {
      const [{ count: acts }, { count: vends }, { data: settings }] = await Promise.all([
        supabase.from('processing_activities').select('id', { count: 'exact', head: true }).eq('tenant_id', tid),
        supabase.from('vendors').select('id', { count: 'exact', head: true }).eq('tenant_id', tid),
        supabase.from('tenant_settings').select('grievance_officer_name, grievance_officer_email, grievance_officer_phone').eq('tenant_id', tid).maybeSingle(),
      ]);
      setActivityCount(acts || 0);
      setVendorCount(vends || 0);
      if (settings) {
        setOfficerName(settings.grievance_officer_name || '');
        setOfficerEmail(settings.grievance_officer_email || '');
        setOfficerPhone(settings.grievance_officer_phone || '');
      }
    }
    setLoading(false);
  };

  const saveOfficer = async () => {
    if (!tenantId) return;
    setSavingOfficer(true);
    setOfficerSaved(false);
    const { error } = await supabase.from('tenant_settings').upsert(
      {
        tenant_id: tenantId,
        grievance_officer_name: officerName || null,
        grievance_officer_email: officerEmail || null,
        grievance_officer_phone: officerPhone || null,
      },
      { onConflict: 'tenant_id' }
    );
    setSavingOfficer(false);
    if (!error) setOfficerSaved(true);
  };

  const generatePolicy = async (format: 'html' | 'json') => {
    setGenerating(true);
    setGenError(null);
    try {
      if (format === 'json') {
        const { data, error } = await supabase.functions.invoke('generate-privacy-policy', { body: { format: 'json' } });
        if (error || data?.error) throw new Error(data?.error || error?.message);
        const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Privacy_Policy_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        window.URL.revokeObjectURL(url);
      } else {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData?.session?.access_token;
        const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/generate-privacy-policy`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ format: 'html' }),
        });
        if (!res.ok) throw new Error(`Failed to generate policy (${res.status})`);
        const html = await res.text();
        const blob = new Blob([html], { type: 'text/html' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Privacy_Policy_${new Date().toISOString().split('T')[0]}.html`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      setGenError((err as Error).message);
    }
    setGenerating(false);
  };

  if (loading) return <div className="p-8">Loading...</div>;

  const hasOfficer = officerName && (officerEmail || officerPhone);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Privacy Policy Generator</h1>
        <p className="text-gray-600">
          Assembles a DPDP Act 2023-compliant privacy policy from your real configured data -- not a generic
          template with placeholder text.
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-md border p-6">
        <h2 className="text-lg font-bold mb-3">Your data going into this policy</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-2xl font-bold">{activityCount}</p>
            <p className="text-gray-500">Processing activities defined</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{vendorCount}</p>
            <p className="text-gray-500">Vendors defined</p>
          </div>
        </div>
        {activityCount === 0 && (
          <div className="mt-4 bg-amber-50 border-l-4 border-amber-500 p-3 text-sm text-amber-700">
            No processing activities configured yet -- the generated policy&apos;s data section will say so
            explicitly rather than showing fabricated entries. Add activities under Processing Activities
            management first for a complete policy.
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md border p-6">
        <h2 className="text-lg font-bold mb-1">Grievance Officer</h2>
        <p className="text-sm text-gray-500 mb-4">
          DPDP Act 2023 requires naming a Grievance Officer with contact details in your privacy notice.
        </p>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Full name"
            value={officerName}
            onChange={(e) => setOfficerName(e.target.value)}
            className="w-full rounded border px-3 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="email"
              placeholder="Email"
              value={officerEmail}
              onChange={(e) => setOfficerEmail(e.target.value)}
              className="rounded border px-3 py-2 text-sm"
            />
            <input
              type="tel"
              placeholder="Phone"
              value={officerPhone}
              onChange={(e) => setOfficerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              className="rounded border px-3 py-2 text-sm"
            />
          </div>
          <button
            onClick={saveOfficer}
            disabled={savingOfficer}
            className="rounded bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {savingOfficer ? 'Saving...' : 'Save'}
          </button>
          {officerSaved && <span className="ml-3 text-sm text-green-600">Saved.</span>}
        </div>
        {!hasOfficer && (
          <p className="mt-3 text-sm text-amber-700">
            Not set yet -- the generated policy will clearly flag this section as incomplete rather than
            inventing a name or contact.
          </p>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-md border p-6">
        <h2 className="text-lg font-bold mb-3">Generate</h2>
        {genError && <p className="text-sm text-red-600 mb-3">{genError}</p>}
        <div className="flex gap-3">
          <button
            onClick={() => generatePolicy('html')}
            disabled={generating}
            className="rounded bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {generating ? 'Generating...' : 'Download as HTML'}
          </button>
          <button
            onClick={() => generatePolicy('json')}
            disabled={generating}
            className="rounded border px-5 py-2.5 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
          >
            Download raw data (JSON)
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-3">
          The HTML file can be embedded on your website or printed to PDF from your browser.
        </p>
      </div>
    </div>
  );
}
