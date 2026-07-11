'use client';
import { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { SendConsentRequestModal } from '@/components/SendConsentRequestModal';

export default function ConsentTimelinePage() {
  const supabase = createClient();
  const [timeline, setTimeline] = useState<any[]>([]);
  const [expiredConsents, setExpiredConsents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [showSendModal, setShowSendModal] = useState(false);

  useEffect(() => {
    fetchConsentData();
  }, []);

  const fetchConsentData = async () => {
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;
    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('tenant_id')
        .eq('id', user.id)
        .single();
      setTenantId(profile?.tenant_id ?? null);
    }

    // Fetch timeline (consent_logs)
    const { data: logsData } = await supabase
      .from('consent_logs')
      .select('*, pii_inventory_id, data_principal_phone_hash, action, actor_role, consent_method, created_at')
      .order('created_at', { ascending: false })
      .limit(50);

    if (logsData) setTimeline(logsData);

    // Fetch expired consents (Compliance Gaps)
    const { data: gapsData } = await supabase
      .from('consent_artifacts')
      .select('id, data_principal_id, purpose_id, valid_until, status')
      .eq('status', 'expired')
      .order('valid_until', { ascending: false })
      .limit(10);

    if (gapsData) setExpiredConsents(gapsData);
    setLoading(false);
  };

  if (loading) return <div className="p-8">Loading consent timeline...</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Consent Ledger & Timeline</h1>
        {tenantId && (
          <button
            onClick={() => setShowSendModal(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Send className="h-4 w-4" />
            Send Consent Requests
          </button>
        )}
      </div>
      {tenantId && (
        <SendConsentRequestModal
          isOpen={showSendModal}
          onClose={() => setShowSendModal(false)}
          tenantId={tenantId}
          onSent={fetchConsentData}
        />
      )}

      {expiredConsents.length > 0 && (
        <div className="mb-10 bg-red-50 border-l-4 border-red-500 p-6 rounded shadow-sm">
          <h2 className="text-xl font-bold text-red-700 mb-4 flex items-center">
            <span className="mr-2">⚠️</span> Compliance Gaps (Expired Consents)
          </h2>
          <p className="text-red-600 mb-4">
            These consents have expired. Data should be erased unless a new consent is captured or a statutory retention period applies. 
            Renewal notifications have been queued for tenants with notifications enabled.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-red-800">
              <thead className="bg-red-100 uppercase font-semibold">
                <tr>
                  <th className="px-4 py-2">Consent ID</th>
                  <th className="px-4 py-2">Purpose ID</th>
                  <th className="px-4 py-2">Expired At</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {expiredConsents.map((gap) => (
                  <tr key={gap.id} className="border-b border-red-200">
                    <td className="px-4 py-2 font-mono text-xs">{gap.id}</td>
                    <td className="px-4 py-2">{gap.purpose_id}</td>
                    <td className="px-4 py-2">{new Date(gap.valid_until).toLocaleString()}</td>
                    <td className="px-4 py-2 font-bold">EXPIRED</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md border p-6">
        <h2 className="text-xl font-bold mb-4 border-b pb-2">Immutable Event Stream</h2>
        <div className="space-y-6">
          {timeline.map((event) => (
            <div key={event.id} className="flex flex-col border-l-2 border-blue-500 pl-4 py-2">
              <div className="flex justify-between items-start">
                <div>
                  <span className={`inline-block px-2 py-1 text-xs font-bold rounded-full ${
                    event.action === 'granted' ? 'bg-green-100 text-green-800' :
                    event.action === 'withdrawn' ? 'bg-orange-100 text-orange-800' :
                    event.action === 'expired' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {event.action.toUpperCase()}
                  </span>
                  <span className="ml-3 text-sm text-gray-600 font-mono">
                    Principal Hash: {event.data_principal_phone_hash?.substring(0, 8)}...
                  </span>
                </div>
                <div className="text-xs text-gray-400">
                  {new Date(event.created_at).toLocaleString()}
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-700">
                <p>Actor: <span className="font-semibold">{event.actor_role}</span></p>
                <p>Method: {event.consent_method}</p>
                {event.pii_inventory_id && (
                  <p>Inventory Ref: <span className="font-mono text-xs">{event.pii_inventory_id}</span></p>
                )}
              </div>
            </div>
          ))}
          {timeline.length === 0 && (
            <p className="text-gray-500 italic">No consent events logged yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
