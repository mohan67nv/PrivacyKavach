'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';

type ViewState = 'loading' | 'otp_required' | 'otp_sent' | 'viewing' | 'expired' | 'error';

export default function SecureLinkViewerPage({ params }: { params: { linkId: string } }) {
  const [state, setState] = useState<ViewState>('loading');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [documentType, setDocumentType] = useState('');
  const [watermarkPhone, setWatermarkPhone] = useState('');
  const [viewsRemaining, setViewsRemaining] = useState(0);
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const supabase = createClient();

  // Countdown timer
  useEffect(() => {
    if (!expiresAt) return;
    timerRef.current = setInterval(() => {
      const diff = expiresAt.getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('Expired');
        clearInterval(timerRef.current!);
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${h > 0 ? `${h}h ` : ''}${m}m ${s}s`);
    }, 1000);
    return () => clearInterval(timerRef.current!);
  }, [expiresAt]);

  // Initial load — check link and trigger OTP
  useEffect(() => {
    initiateView();
  }, []);

  const invokeViewLink = async (body: object) => {
    return await supabase.functions.invoke('view-secure-link', {
      body: { link_token: params.linkId, ...body },
    });
  };

  const initiateView = async () => {
    setState('loading');
    const { data, error } = await invokeViewLink({});
    if (error) {
      setErrorMessage(error.message || 'Link not found or has expired.');
      setState('error');
      return;
    }
    if (data?.requires_otp) {
      setPhone(data.phone ?? '');
      setState('otp_sent');
    } else if (data?.signed_url) {
      handleViewSuccess(data);
    }
  };

  const handleSendOtp = async () => {
    setOtpLoading(true);
    const { data, error } = await invokeViewLink({});
    if (error) { setErrorMessage(error.message); setState('error'); return; }
    if (data?.requires_otp) { setState('otp_sent'); }
    setOtpLoading(false);
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 4) return;
    setOtpLoading(true);
    const { data, error } = await invokeViewLink({ otp_code: otp });
    if (error) {
      setErrorMessage(error.message || 'Invalid OTP');
      setState('error');
      setOtpLoading(false);
      return;
    }
    if (data?.signed_url) {
      handleViewSuccess(data);
    }
    setOtpLoading(false);
  };

  const handleViewSuccess = (data: any) => {
    setSignedUrl(data.signed_url);
    setDocumentType(data.document_type ?? 'Document');
    setWatermarkPhone(data.watermark_phone ?? '');
    setViewsRemaining(data.views_remaining ?? 0);
    if (data.expires_at) setExpiresAt(new Date(data.expires_at));
    setState('viewing');
  };

  // ── UI States ──────────────────────────────────────────────
  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-950 to-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-teal-300 text-sm">Verifying secure link...</p>
        </div>
      </div>
    );
  }

  if (state === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-950 to-gray-950 flex items-center justify-center px-4">
        <div className="bg-gray-900 rounded-2xl p-8 max-w-md w-full text-center border border-gray-800">
          <div className="text-5xl mb-4">🔒</div>
          <h1 className="text-xl font-bold text-white mb-2">Link Unavailable</h1>
          <p className="text-gray-400 text-sm">{errorMessage || 'This link has expired or been deactivated.'}</p>
          <div className="mt-6 text-xs text-gray-600">Shared via Kavach · Audited secure-sharing workflow</div>
        </div>
      </div>
    );
  }

  if (state === 'otp_sent') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-950 to-gray-950 flex items-center justify-center px-4">
        <div className="bg-gray-900 rounded-2xl p-8 max-w-sm w-full border border-gray-800">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-teal-900 mb-4">
              <span className="text-3xl">📱</span>
            </div>
            <h1 className="text-xl font-bold text-white">Verify Your Phone</h1>
            <p className="text-gray-400 text-sm mt-2">
              An OTP was sent to{' '}
              <span className="text-teal-400 font-semibold">{phone || 'your phone'}</span>
            </p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter OTP"
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white text-center text-xl tracking-widest placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />

            <button
              onClick={handleVerifyOtp}
              disabled={otp.length < 4 || otpLoading}
              className="w-full py-3 bg-teal-600 hover:bg-teal-500 text-slate-900 font-bold rounded-xl transition-colors disabled:opacity-40"
            >
              {otpLoading ? 'Verifying...' : 'Verify & View Document'}
            </button>

            <button
              onClick={handleSendOtp}
              disabled={otpLoading}
              className="w-full text-sm text-gray-500 hover:text-teal-400 transition-colors"
            >
              Resend OTP
            </button>
          </div>

          <div className="mt-6 text-center text-xs text-gray-600">🔒 Secured by Kavach · Access is logged</div>
        </div>
      </div>
    );
  }

  if (state === 'viewing' && signedUrl) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-950 to-gray-950 flex flex-col">
        {/* Header */}
        <div className="bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🛡️</span>
            <div>
              <p className="text-white font-semibold text-sm">{documentType.toUpperCase()}</p>
              <p className="text-gray-500 text-xs">Kavach Secure View</p>
            </div>
          </div>
          <div className="text-right">
            {timeLeft && (
              <p className="text-teal-400 text-xs font-mono">⏰ {timeLeft}</p>
            )}
            <p className="text-gray-500 text-xs">{viewsRemaining} view{viewsRemaining !== 1 ? 's' : ''} remaining</p>
          </div>
        </div>

        {/* Document viewer with watermark */}
        <div className="flex-1 relative overflow-hidden">
          <iframe
            src={signedUrl}
            className="w-full h-full"
            title="Secure Document"
          />

          {/* Watermark overlay */}
          {watermarkPhone && (
            <div
              className="absolute inset-0 pointer-events-none select-none"
              style={{ zIndex: 10 }}
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute text-teal-500 opacity-10 text-sm font-bold whitespace-nowrap"
                  style={{
                    top: `${10 + i * 12}%`,
                    left: '-10%',
                    transform: 'rotate(-30deg)',
                    letterSpacing: '0.1em',
                  }}
                >
                  {watermarkPhone} · Kavach Secure · Audited Access · {watermarkPhone} · Kavach ·
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-900 border-t border-gray-800 px-4 py-3 text-center">
          <p className="text-gray-600 text-xs">
            ✅ This document was shared via <strong className="text-teal-500">Kavach</strong> — DPDP Act Compliant Secure Share
          </p>
        </div>
      </div>
    );
  }

  return null;
}
