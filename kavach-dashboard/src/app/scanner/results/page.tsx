'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Shield, CheckCircle2, XCircle, Lock } from 'lucide-react';

function ScannerResultsContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const supabase = createClient();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    async function fetchLead() {
      if (!id) return;
      const { data, error } = await supabase
        .from('scanner_leads')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) {
        setData(data);
        if (data.email) setUnlocked(true);
      }
      setLoading(false);
    }
    fetchLead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !id) return;

    const { error } = await supabase
      .from('scanner_leads')
      .update({ email })
      .eq('id', id);

    if (!error) {
      setUnlocked(true);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading results...</div>;
  if (!data) return <div className="min-h-screen flex items-center justify-center">Result not found.</div>;

  const scoreColor = data.score >= 80 ? 'text-green-500' : data.score >= 50 ? 'text-amber-500' : 'text-red-500';

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="text-center space-y-4">
          <Shield className="h-12 w-12 text-primary-600 mx-auto" />
          <h1 className="text-3xl font-bold tracking-tight">DPDP Readiness Report</h1>
          <p className="text-slate-600">Scan results for <span className="font-semibold">{data.website_url}</span></p>
        </div>

        {/* The Bait: High-level Score */}
        <div className="bg-white rounded-xl shadow-sm border-2 border-primary-200">
          <div className="flex flex-col items-center justify-center p-10 space-y-4">
            <div className="text-sm font-semibold uppercase tracking-wider text-slate-500">Overall Score</div>
            <div className={`text-7xl font-extrabold ${scoreColor}`}>
              {data.score}<span className="text-3xl text-slate-400">/100</span>
            </div>
            <p className="text-lg text-slate-600">
              {data.score >= 80 ? 'Excellent! Minimal risks detected.' : data.score >= 50 ? 'Fair. Some critical gaps found.' : 'Poor. High risk of DPDP non-compliance.'}
            </p>
          </div>
        </div>

        {/* The Hook: Blurred Details */}
        <div className="relative">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">Detailed Findings</h2>
              <p className="text-sm text-slate-500 mt-1">Observable privacy signals checked by our automated scanner.</p>
            </div>
            <div className={`p-6 pt-0 space-y-6 ${!unlocked ? 'blur-sm select-none pointer-events-none opacity-50' : ''}`}>
              {Object.entries(data.findings).map(([key, finding]: [string, any]) => (
                <div key={key} className="flex items-start gap-4 p-4 rounded-lg bg-slate-50">
                  {finding.found ? (
                    <CheckCircle2 className="h-6 w-6 text-green-500 mt-0.5 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-6 w-6 text-red-500 mt-0.5 flex-shrink-0" />
                  )}
                  <div>
                    <h3 className="font-semibold text-slate-900 capitalize">{key.replace('_', ' ')}</h3>
                    <p className="text-slate-600 mt-1">{finding.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* The Capture: Email Form */}
          {!unlocked && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/40 backdrop-blur-[2px] rounded-xl z-10 p-6">
              <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-primary-200">
                <div className="text-center pb-4 p-6">
                  <div className="mx-auto bg-primary-100 w-12 h-12 rounded-full flex items-center justify-center mb-2">
                    <Lock className="h-6 w-6 text-primary-600" />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Unlock Your Full Report</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Enter your email to see exactly what you are missing and get a step-by-step remediation plan.
                  </p>
                </div>
                <div className="p-6 pt-0">
                  <form onSubmit={handleUnlock} className="flex flex-col gap-3">
                    <input
                      type="email"
                      placeholder="work@company.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <button type="submit" className="w-full bg-primary-600 text-slate-900 rounded-lg py-2.5 font-medium hover:bg-primary-700 transition-colors">
                      Unlock Report Now
                    </button>
                  </form>
                  <p className="text-xs text-center text-slate-400 mt-4">
                    By unlocking, you agree to our Terms of Service and Privacy Policy.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {unlocked && (
          <div className="text-center pt-8">
            <h2 className="text-2xl font-bold mb-4">Ready to fix these issues?</h2>
            <button className="rounded-full px-8 py-4 text-lg font-medium bg-primary-600 text-slate-900 hover:bg-primary-700 transition-colors">
              Start Free Trial of PrivacyKavach
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default function ScannerResultsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ScannerResultsContent />
    </Suspense>
  );
}
