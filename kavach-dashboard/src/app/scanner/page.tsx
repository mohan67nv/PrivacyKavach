'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Shield, ArrowRight, Loader2 } from 'lucide-react';

export default function ScannerLandingPage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('website-scanner', {
        body: { url }
      });

      if (error) throw error;
      
      // Navigate to results page with the lead ID
      router.push(`/scanner/results?id=${data.lead_id}`);
    } catch (err) {
      console.error("Scan failed", err);
      setLoading(false);
      alert("Failed to scan the website. Please check the URL and try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl w-full text-center space-y-8">
        <div className="flex justify-center mb-8">
          <div className="h-16 w-16 bg-primary-100 rounded-full flex items-center justify-center">
            <Shield className="h-8 w-8 text-primary-600" />
          </div>
        </div>
        
        <h1 className="text-5xl font-extrabold tracking-tight text-slate-900">
          What public DPDP readiness signals does your website show?
        </h1>
        
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          Enter your website URL to instantly check for required privacy policies, consent banners, and data rights mechanisms.
        </p>

        <form onSubmit={handleScan} className="max-w-xl mx-auto mt-10 relative">
          <div className="flex shadow-lg rounded-full overflow-hidden border border-slate-200 bg-white p-1">
            <input
              type="text"
              placeholder="https://yourwebsite.com"
              className="flex-1 border-0 focus:outline-none focus:ring-0 text-lg h-14 pl-6 bg-transparent"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
            <button
              type="submit"
              className="rounded-full h-14 px-8 text-lg font-medium bg-primary-600 text-slate-900 hover:bg-primary-700 transition-colors disabled:opacity-60 flex items-center justify-center"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Scanning...
                </>
              ) : (
                <>
                  Scan Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </button>
          </div>
        </form>

        <p className="text-sm text-slate-500 mt-6">
          100% free. No credit card required. Results in seconds.
        </p>
      </div>
    </div>
  );
}
