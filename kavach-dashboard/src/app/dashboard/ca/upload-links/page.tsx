'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { DOCUMENT_TYPES } from '@/lib/documentTypes';

type PortalType = 'upload' | 'onboard';

export default function UploadLinksPage() {
  const [links, setLinks] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [portalType, setPortalType] = useState<PortalType>('upload');
  const [requiresSignature, setRequiresSignature] = useState(true);
  const [requiredDocs, setRequiredDocs] = useState<string[]>([]);
  const supabase = createClient();

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    const { data } = await supabase.from('upload_links').select('*').order('created_at', { ascending: false });
    if (data) setLinks(data);
  };

  const toggleRequiredDoc = (docType: string) => {
    setRequiredDocs((prev) =>
      prev.includes(docType) ? prev.filter((d) => d !== docType) : [...prev, docType]
    );
  };

  const createLink = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const fd = new FormData(e.currentTarget);

    // Delegates to the real generate-upload-link edge function -- it
    // authenticates the caller, checks the ca/staff role, generates the
    // link code and canonical /u/{code} or /onboard/{code} URL
    // server-side, and logs to the audit ledger. This page previously
    // inserted into upload_links directly from the browser with a weak
    // Math.random() code and a hardcoded /surety/upload/ URL pointing at
    // a broken, since-removed page.
    const { data, error: invokeError } = await supabase.functions.invoke('generate-upload-link', {
      body: {
        clientName: fd.get('client_name'),
        clientPhone: fd.get('client_phone'),
        purposeCode: fd.get('purpose_code'),
        portalType,
        ...(portalType === 'onboard' ? { requiresSignature, requiredDocs } : {}),
      },
    });

    if (invokeError || data?.error) {
      setError(data?.error || invokeError.message || 'Failed to generate link');
      return;
    }

    e.currentTarget.reset();
    setPortalType('upload');
    setRequiresSignature(true);
    setRequiredDocs([]);
    fetchLinks();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto text-gray-900 bg-white min-h-screen">
      <h1 className="text-3xl font-bold mb-8">Secure Upload Links</h1>

      <div className="bg-gray-50 p-6 rounded-lg shadow-sm mb-10 border">
        <h2 className="text-xl font-semibold mb-4">Generate New Link</h2>
        {error && (
          <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-red-700 text-sm max-w-md">
            {error}
          </div>
        )}
        <form onSubmit={createLink} className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium mb-1">Client Name</label>
            <input required name="client_name" className="w-full border rounded p-2 bg-white" placeholder="Rahul Sharma" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Client Phone (E.164)</label>
            <input required name="client_phone" className="w-full border rounded p-2 bg-white" placeholder="+919876543210" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Purpose Code</label>
            <input required name="purpose_code" className="w-full border rounded p-2 bg-white" placeholder="GST_FILING" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Link Type</label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 border rounded p-2 flex-1 cursor-pointer bg-white">
                <input
                  type="radio"
                  name="portal_type_choice"
                  checked={portalType === 'upload'}
                  onChange={() => setPortalType('upload')}
                />
                <span className="text-sm">Document Upload</span>
              </label>
              <label className="flex items-center gap-2 border rounded p-2 flex-1 cursor-pointer bg-white">
                <input
                  type="radio"
                  name="portal_type_choice"
                  checked={portalType === 'onboard'}
                  onChange={() => setPortalType('onboard')}
                />
                <span className="text-sm">Client Onboarding + Signature</span>
              </label>
            </div>
          </div>

          {portalType === 'onboard' && (
            <div className="space-y-3 border rounded p-3 bg-white">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={requiresSignature}
                  onChange={(e) => setRequiresSignature(e.target.checked)}
                />
                <span className="text-sm">Requires signature</span>
              </label>
              <div>
                <label className="block text-sm font-medium mb-1">Required Documents</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {DOCUMENT_TYPES.map((docType) => (
                    <label key={docType.id} className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={requiredDocs.includes(docType.id)}
                        onChange={() => toggleRequiredDoc(docType.id)}
                      />
                      {docType.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700">
            Generate Secure Link
          </button>
        </form>
      </div>

      <h2 className="text-xl font-semibold mb-4">Active Links</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b bg-gray-100">
              <th className="p-3">Client</th>
              <th className="p-3">Type</th>
              <th className="p-3">Purpose</th>
              <th className="p-3">URL</th>
              <th className="p-3">Expires</th>
            </tr>
          </thead>
          <tbody>
            {links.map(link => (
              <tr key={link.id} className="border-b hover:bg-gray-50">
                <td className="p-3">
                  <div>{link.client_name}</div>
                  <div className="text-xs text-gray-500">{link.client_phone}</div>
                </td>
                <td className="p-3">
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      link.portal_type === 'onboard'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {link.portal_type === 'onboard' ? 'Onboarding' : 'Upload'}
                  </span>
                </td>
                <td className="p-3">{link.purpose_code}</td>
                <td className="p-3">
                  <a href={link.full_url} target="_blank" className="text-blue-600 hover:underline">
                    {link.link_code}
                  </a>
                </td>
                <td className="p-3">{new Date(link.expires_at).toLocaleDateString()}</td>
              </tr>
            ))}
            {links.length === 0 && (
              <tr>
                <td colSpan={5} className="p-4 text-center text-gray-500">No active links generated.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
