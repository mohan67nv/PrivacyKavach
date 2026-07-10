'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function EvidencePage() {
  const supabase = createClient();
  const [obligations, setObligations] = useState<any[]>([]);
  const [evidenceItems, setEvidenceItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch obligations and nested controls
    const { data: obsData } = await supabase
      .from('dpdp_obligations')
      .select('*, compliance_controls(*)');
    if (obsData) setObligations(obsData);

    // Fetch evidence items for the current tenant
    const { data: evData } = await supabase
      .from('evidence_items')
      .select('*')
      .order('valid_from', { ascending: false });
    if (evData) setEvidenceItems(evData);

    setLoading(false);
  };

  const generateBundle = async () => {
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('generate-evidence-bundle');
      if (error) throw error;
      
      // Trigger download
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Audit_Bundle_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to generate bundle: ' + (err as Error).message);
    }
    setGenerating(false);
  };

  if (loading) return <div className="p-8">Loading evidence backbone...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">DPDP Evidence Backbone</h1>
          <p className="text-gray-600 mt-2">Continuous compliance mapped directly to the DPDP Act 2023.</p>
        </div>
        <div className="flex gap-4">
          <a href="/dashboard/timeline?filter=EVIDENCE" className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg shadow-sm font-medium hover:bg-gray-200 flex items-center">
            🕒 Evidence History
          </a>
          <button 
            onClick={generateBundle}
            disabled={generating}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow font-medium hover:bg-blue-700 disabled:opacity-50 flex items-center"
          >
            {generating ? 'Generating...' : '📥 Download Audit Bundle'}
          </button>
        </div>
      </div>

      {/* Coverage Widget */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-1">Evidence Coverage</h2>
          <p className="text-sm text-gray-500">Percentage of DPDP controls with current evidence</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-3xl font-bold text-gray-900">
              {obligations.reduce((acc, obl) => acc + obl.compliance_controls.length, 0) > 0 ? 
                Math.round((evidenceItems.filter(e => e.status === 'current').length / obligations.reduce((acc, obl) => acc + obl.compliance_controls.length, 0)) * 100) : 0}%
            </span>
            <p className="text-xs text-gray-500 mt-1">{evidenceItems.filter(e => e.status === 'current').length} of {obligations.reduce((acc, obl) => acc + obl.compliance_controls.length, 0)} controls</p>
          </div>
          <div className="w-48 h-3 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-green-500 rounded-full"
              style={{ width: `${obligations.reduce((acc, obl) => acc + obl.compliance_controls.length, 0) > 0 ? 
                Math.round((evidenceItems.filter(e => e.status === 'current').length / obligations.reduce((acc, obl) => acc + obl.compliance_controls.length, 0)) * 100) : 0}%` }}
            />
          </div>
        </div>
      </div>

      {/* Missing Evidence List */}
      {(() => {
        const missingControls = obligations.flatMap(obl => 
          obl.compliance_controls
            .filter((c: any) => !evidenceItems.find(e => e.control_id === c.id && e.status === 'current'))
            .map((c: any) => ({ ...c, obligation: obl }))
        );

        if (missingControls.length === 0) return null;

        return (
          <div className="bg-red-50 p-6 rounded-xl border border-red-100 shadow-sm">
            <h2 className="text-lg font-bold text-red-900 mb-4">Action Required: Missing Evidence</h2>
            <div className="space-y-3">
              {missingControls.map((ctrl: any) => (
                <div key={ctrl.id} className="bg-white p-4 rounded-lg border border-red-200 flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-red-800 bg-red-100 px-2 py-0.5 rounded uppercase">{ctrl.obligation.code}</span>
                      <span className="font-mono text-xs text-gray-500">{ctrl.code}</span>
                      <span className="font-bold text-gray-900 text-sm">{ctrl.title}</span>
                    </div>
                    <p className="text-sm text-gray-600"><strong>Hint:</strong> {ctrl.description}</p>
                  </div>
                  <a href="/dashboard/remediation" className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded hover:bg-red-200 font-medium whitespace-nowrap ml-4 inline-block">
                    Fix via Remediation
                  </a>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Per-Obligation Breakdown */}
      <div>
        <h2 className="text-xl font-bold mb-4">Per-Obligation Breakdown</h2>
        <div className="grid gap-6">
          {obligations.map((obl) => (
            <div key={obl.id} className="bg-white border rounded-lg shadow-sm overflow-hidden">
              <div className="bg-gray-50 border-b px-6 py-4 flex justify-between items-center">
                <div>
                  <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">{obl.code}</span>
                  <h2 className="text-lg font-bold text-gray-900">{obl.title}</h2>
                </div>
                <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                  obl.severity === 'critical' ? 'bg-red-100 text-red-800' :
                  obl.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {obl.severity}
                </span>
              </div>
              
              <div className="p-6">
                <p className="text-gray-700 mb-6">{obl.description}</p>
                
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Required Controls</h3>
                <div className="space-y-4">
                  {obl.compliance_controls?.map((ctrl: any) => {
                    const ev = evidenceItems.find(e => e.control_id === ctrl.id);
                    const status = ev?.status || 'missing';
                    
                    return (
                      <div key={ctrl.id} className="flex items-start border-l-4 pl-4 py-2" style={{
                        borderColor: status === 'current' ? '#22c55e' : status === 'stale' ? '#f59e0b' : '#ef4444'
                      }}>
                        <div className="flex-grow">
                          <div className="flex items-center">
                            <span className="font-mono text-xs text-gray-500 mr-2">{ctrl.code}</span>
                            <span className="font-semibold text-gray-900">{ctrl.title}</span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{ctrl.description}</p>
                          {ev && (
                            <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded inline-block">
                              <span className="font-medium text-gray-700">Latest Evidence: </span>
                              {ev.description} ({new Date(ev.valid_from).toLocaleDateString()})
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <span className={`px-2 py-1 text-xs font-bold rounded ${
                            status === 'current' ? 'bg-green-100 text-green-800' :
                            status === 'stale' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {status.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
