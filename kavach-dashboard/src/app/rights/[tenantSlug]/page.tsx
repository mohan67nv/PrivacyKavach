'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type RightType = 'access' | 'correction' | 'erasure' | 'nomination';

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

export default function DataPrincipalRightsPage({ params }: { params: { tenantSlug: string } }) {
  const [selectedRight, setSelectedRight] = useState<RightType | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    details: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const supabase = createClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRight) return;

    setLoading(true);
    setError('');

    try {
      const response = await supabase.functions.invoke('submit-grievance', {
        body: {
          tenant_gstin: params.tenantSlug,
          principal_email: formData.email,
          principal_phone: formData.phone,
          subject: `[DATA RIGHTS] ${RIGHTS.find(r => r.type === selectedRight)?.label} Request`,
          description: `Name: ${formData.name}\n\nRight requested: ${selectedRight}\n\nDetails: ${formData.details}`,
        },
      });

      if (response.error) throw response.error;

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 to-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-lg">
          <div className="bg-white py-10 px-6 shadow-lg sm:rounded-2xl text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-teal-100 mb-6">
              <svg className="h-8 w-8 text-teal-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Request Submitted</h2>
            <p className="text-gray-600 mb-6">
              Your data rights request has been successfully submitted. Under the <strong>Digital Personal Data Protection Act, 2023</strong>, the Data Fiduciary is required to respond within <strong>7 days</strong>.
            </p>
            <button
              onClick={() => { setSuccess(false); setSelectedRight(null); setFormData({ name: '', email: '', phone: '', details: '' }); }}
              className="text-teal-600 font-medium hover:underline"
            >
              Submit another request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-gray-50 py-12 px-4 sm:px-6 lg:px-8">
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

        {/* Rights selection */}
        {!selectedRight ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {RIGHTS.map((right) => (
              <button
                key={right.type}
                onClick={() => setSelectedRight(right.type)}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-left hover:border-teal-400 hover:shadow-md transition-all duration-200 group"
              >
                <span className="text-3xl mb-3 block">{right.icon}</span>
                <h3 className="font-bold text-gray-900 group-hover:text-teal-700 mb-1">{right.label}</h3>
                <p className="text-sm text-gray-500">{right.description}</p>
                <span className="mt-4 inline-flex items-center text-sm font-medium text-teal-600">
                  Submit Request →
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Selected right header */}
            <div className="bg-teal-600 px-6 py-4 flex items-center gap-3">
              <span className="text-2xl">{RIGHTS.find(r => r.type === selectedRight)?.icon}</span>
              <div>
                <h2 className="text-white font-bold">{RIGHTS.find(r => r.type === selectedRight)?.label}</h2>
                <p className="text-teal-100 text-sm">{RIGHTS.find(r => r.type === selectedRight)?.description}</p>
              </div>
              <button
                onClick={() => setSelectedRight(null)}
                className="ml-auto text-teal-200 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <form className="p-6 space-y-5" onSubmit={handleSubmit}>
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
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Phone Number <span className="text-gray-400">(Optional)</span></label>
                <input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>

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

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>

              <p className="text-center text-xs text-gray-400">
                Response guaranteed within 7 days under DPDP Act, 2023
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
