'use client';

import { useState } from 'react';
import Script from 'next/script';
import { createClient } from '@/lib/supabase/client';

type RightType = 'access' | 'correction' | 'erasure' | 'nomination';
type Step = 'select' | 'form' | 'otp' | 'done';

interface RightRequest {
  type: RightType;
  label: string;
  description: string;
  icon: string;
}

const RIGHTS: RightRequest[] = [
  {
    type: 'access',
    label: 'Right to Access',
    description: 'Request a copy of all personal data held about you.',
    icon: '📋',
  },
  {
    type: 'correction',
    label: 'Right to Correction',
    description: 'Request correction of inaccurate or incomplete personal data.',
    icon: '✏️',
  },
  {
    type: 'erasure',
    label: 'Right to Erasure',
    description: 'Request permanent deletion of your personal data.',
    icon: '🗑️',
  },
  {
    type: 'nomination',
    label: 'Right of Nomination',
    description: 'Nominate another individual to exercise rights on your behalf.',
    icon: '👤',
  },
];

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

declare global {
  interface Window {
    turnstile?: {
      render: (container: string | HTMLElement, options: Record<string, unknown>) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

export default function DataPrincipalRightsPage({ params }: { params: { tenantSlug: string } }) {
  const [step, setStep] = useState<Step>('select');
  const [selectedRight, setSelectedRight] = useState<RightType | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', details: '' });
  const [nomineeData, setNomineeData] = useState({ name: '', phone: '', relationship: '' });
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileWidgetKey, setTurnstileWidgetKey] = useState(0);
  const [rightsRequestId, setRightsRequestId] = useState<string | null>(null);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const supabase = createClient();
  const right = RIGHTS.find((r) => r.type === selectedRight);

  const renderTurnstile = () => {
    if (!TURNSTILE_SITE_KEY || !window.turnstile) return;
    window.turnstile.render('#turnstile-widget', {
      sitekey: TURNSTILE_SITE_KEY,
      callback: (token: string) => setTurnstileToken(token),
      'error-callback': () => setTurnstileToken(''),
      'expired-callback': () => setTurnstileToken(''),
    });
  };

  const selectRight = (type: RightType) => {
    setSelectedRight(type);
    setError('');
    setStep('form');
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRight) return;

    if (!formData.phone.trim()) {
      setError('A phone number is required so we can send a verification code.');
      return;
    }
    if (!turnstileToken) {
      setError('Please complete the verification challenge above.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const details =
        selectedRight === 'nomination'
          ? { name: formData.name, email: formData.email, nominee: nomineeData }
          : { name: formData.name, email: formData.email, notes: formData.details };

      const { data, error: invokeError } = await supabase.functions.invoke('submit-rights-request', {
        body: {
          tenant_gstin: params.tenantSlug,
          data_principal_phone: formData.phone,
          right_type: selectedRight,
          details,
          captcha_token: turnstileToken,
        },
      });

      if (invokeError || data?.error) {
        throw new Error(data?.error || invokeError?.message || 'Something went wrong. Please try again.');
      }

      setRightsRequestId(data.rights_request_id);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
      // Turnstile tokens are single-use -- force a fresh widget for the retry.
      setTurnstileToken('');
      setTurnstileWidgetKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rightsRequestId || !/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit code sent to your phone.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { data, error: invokeError } = await supabase.functions.invoke('verify-rights-request', {
        body: { rights_request_id: rightsRequestId, otp },
      });

      if (invokeError || !data?.success) {
        throw new Error(data?.error || invokeError?.message || 'That code is incorrect or has expired.');
      }

      // Nomination is the one right_type that legitimately auto-completes
      // (see the human-approval gate migration's own comment) -- register
      // the nominee now that OTP has confirmed the requester's identity.
      // Every other right_type (access/correction/erasure) never
      // auto-executes: the request now sits in the tenant's
      // /dashboard/rights review queue awaiting a real staff decision.
      if (selectedRight === 'nomination') {
        const { error: nomError } = await supabase.functions.invoke('process-nomination', {
          body: { rights_request_id: rightsRequestId, nomineeDetails: nomineeData },
        });
        if (nomError) throw new Error('Verified, but registering the nominee failed. Please contact the organization directly.');
      }

      setStep('done');
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep('select');
    setSelectedRight(null);
    setFormData({ name: '', email: '', phone: '', details: '' });
    setNomineeData({ name: '', phone: '', relationship: '' });
    setTurnstileToken('');
    setRightsRequestId(null);
    setOtp('');
    setError('');
  };

  if (step === 'done') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-lg">
          <div className="bg-white py-10 px-6 shadow-lg sm:rounded-2xl text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-teal-100 mb-6">
              <svg className="h-8 w-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              {selectedRight === 'nomination' ? 'Nominee Registered' : 'Verified &amp; Queued for Review'}
            </h2>
            <p className="text-gray-600 mb-6">
              {selectedRight === 'nomination' ? (
                'Your nominee has been registered successfully.'
              ) : (
                <>
                  Your identity is confirmed. Your <strong>{right?.label.toLowerCase()}</strong> request now
                  awaits review by the organization&apos;s compliance team &mdash; nothing is {selectedRight === 'erasure' ? 'deleted' : 'accessed or changed'} until
                  they approve it. Under the <strong>Digital Personal Data Protection Act, 2023</strong>, the Data
                  Fiduciary is required to respond within <strong>7 days</strong>.
                </>
              )}
            </p>
            <button onClick={reset} className="text-teal-600 font-medium hover:underline">
              Submit another request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      {TURNSTILE_SITE_KEY && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
          onLoad={renderTurnstile}
        />
      )}
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-600 mb-4">
            <span className="text-2xl">🛡️</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900">Your Data Rights</h1>
          <p className="mt-2 text-gray-600 max-w-lg mx-auto">
            As a Data Principal under the <strong>DPDP Act, 2023</strong>, you have the following rights over your personal data.
          </p>
        </div>

        {step === 'select' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {RIGHTS.map((r) => (
              <button
                key={r.type}
                onClick={() => selectRight(r.type)}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-left hover:border-teal-400 hover:shadow-md transition-all duration-200 group"
              >
                <span className="text-3xl mb-3 block">{r.icon}</span>
                <h3 className="font-bold text-gray-900 group-hover:text-teal-700 mb-1">{r.label}</h3>
                <p className="text-sm text-gray-500">{r.description}</p>
                <span className="mt-4 inline-flex items-center text-sm font-medium text-teal-600">
                  Submit Request →
                </span>
              </button>
            ))}
          </div>
        )}

        {step === 'form' && right && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-teal-600 px-6 py-4 flex items-center gap-3">
              <span className="text-2xl">{right.icon}</span>
              <div>
                <h2 className="text-white font-bold">{right.label}</h2>
                <p className="text-teal-100 text-sm">{right.description}</p>
              </div>
              <button onClick={reset} className="ml-auto text-teal-200 hover:text-white transition-colors">
                ✕
              </button>
            </div>

            <form className="p-6 space-y-5" onSubmit={handleSubmitRequest}>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  id="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Your legal name"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="+91 XXXXX XXXXX"
                />
                <p className="text-xs text-gray-400 mt-1">We&apos;ll text a verification code to this number.</p>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address <span className="text-gray-400">(Optional)</span></label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="you@example.com"
                />
              </div>

              {selectedRight === 'nomination' ? (
                <div className="space-y-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <p className="text-sm font-medium text-gray-700">Nominee Details</p>
                  <div>
                    <label htmlFor="nomineeName" className="block text-xs font-medium text-gray-600 mb-1">Nominee&apos;s Full Name</label>
                    <input
                      id="nomineeName"
                      type="text"
                      required
                      value={nomineeData.name}
                      onChange={(e) => setNomineeData({ ...nomineeData, name: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label htmlFor="nomineePhone" className="block text-xs font-medium text-gray-600 mb-1">Nominee&apos;s Phone Number</label>
                    <input
                      id="nomineePhone"
                      type="tel"
                      required
                      value={nomineeData.phone}
                      onChange={(e) => setNomineeData({ ...nomineeData, phone: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label htmlFor="nomineeRelationship" className="block text-xs font-medium text-gray-600 mb-1">Relationship</label>
                    <input
                      id="nomineeRelationship"
                      type="text"
                      required
                      value={nomineeData.relationship}
                      onChange={(e) => setNomineeData({ ...nomineeData, relationship: e.target.value })}
                      placeholder="e.g. Spouse, Child, Legal Guardian"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label htmlFor="details" className="block text-sm font-medium text-gray-700 mb-1">
                    Additional Details <span className="text-gray-400">(Optional)</span>
                  </label>
                  <textarea
                    id="details"
                    rows={3}
                    value={formData.details}
                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
                    placeholder="Any specific data categories or additional context..."
                  />
                </div>
              )}

              {TURNSTILE_SITE_KEY ? (
                <div id="turnstile-widget" key={turnstileWidgetKey} />
              ) : (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-700">
                  Verification challenge is not configured for this environment yet.
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-slate-900 font-semibold rounded-xl transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Submitting...' : 'Send Verification Code'}
              </button>
            </form>
          </div>
        )}

        {step === 'otp' && right && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-teal-600 px-6 py-4">
              <h2 className="text-white font-bold">Verify Your Identity</h2>
              <p className="text-teal-100 text-sm">Enter the 6-digit code we sent to {formData.phone}.</p>
            </div>
            <form className="p-6 space-y-5" onSubmit={handleVerifyOtp}>
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">Verification Code</label>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-center tracking-[0.5em] font-mono focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="000000"
                />
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-slate-900 font-semibold rounded-xl transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Verifying...' : 'Verify &amp; Confirm'}
              </button>

              <p className="text-center text-xs text-gray-400">
                Nothing will be {selectedRight === 'erasure' ? 'deleted' : 'accessed or changed'} until this is verified and reviewed by the organization.
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
