'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { RefreshCw } from 'lucide-react';

export default function WebhookSettingsPage() {
    const [settings, setSettings] = useState({ webhook_url: '', webhook_secret: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const supabase = createClient();

    useEffect(() => {
        async function fetchSettings() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            const { data: profile } = await supabase.from('profiles').select('tenant_id').eq('id', user.id).single();
            if (profile?.tenant_id) {
                const { data } = await supabase.from('tenant_settings').select('webhook_url, webhook_secret').eq('tenant_id', profile.tenant_id).single();
                if (data) {
                    setSettings({ 
                        webhook_url: data.webhook_url || '', 
                        webhook_secret: data.webhook_secret || '' 
                    });
                }
            }
            setLoading(false);
        }
        fetchSettings();
    }, [supabase]);

    const generateSecret = () => {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        const secret = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
        setSettings({ ...settings, webhook_secret: secret });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');
        try {
            const { data: { user } } = await supabase.auth.getUser();
            const { data: profile } = await supabase.from('profiles').select('tenant_id').eq('id', user?.id).single();
            
            if (profile?.tenant_id) {
                const { error } = await supabase.from('tenant_settings').upsert({
                    tenant_id: profile.tenant_id,
                    webhook_url: settings.webhook_url,
                    webhook_secret: settings.webhook_secret
                }, { onConflict: 'tenant_id' });
                if (error) throw error;
                setMessage('Webhook configuration saved successfully!');
            }
        } catch (error: any) {
            setMessage(`Error: ${error.message}`);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8 text-gray-500">Loading settings...</div>;

    return (
        <div className="max-w-3xl">
            <h1 className="text-2xl font-bold mb-2">B2B Webhooks Integration</h1>
            <p className="text-gray-600 mb-6 text-sm">Configure webhooks to receive real-time JSON payloads when Rights Requests or Grievances change status.</p>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <form onSubmit={handleSave} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Webhook Endpoint URL</label>
                        <input 
                            type="url" 
                            required
                            value={settings.webhook_url} 
                            onChange={e => setSettings({...settings, webhook_url: e.target.value})} 
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" 
                            placeholder="https://api.yourcompany.com/v1/kavach-webhooks" 
                        />
                        <p className="text-xs text-gray-500 mt-1">Must be an HTTPS endpoint.</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Webhook Signing Secret</label>
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                readOnly
                                value={settings.webhook_secret} 
                                className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono text-gray-600" 
                                placeholder="Generate a secret..." 
                            />
                            <button 
                                type="button"
                                onClick={generateSecret}
                                className="px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 flex items-center gap-2 text-sm font-medium text-gray-700"
                            >
                                <RefreshCw className="h-4 w-4" /> Generate
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            Use this secret to verify the <code className="bg-gray-100 px-1 rounded">X-Kavach-Signature</code> (HMAC-SHA256) header on incoming payloads.
                        </p>
                    </div>
                    
                    {message && (
                        <div className={`text-sm px-4 py-3 rounded-lg ${message.includes('Error') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                            {message}
                        </div>
                    )}
                    
                    <button 
                        type="submit" 
                        disabled={saving} 
                        className="bg-teal-600 text-slate-900 px-6 py-2.5 rounded-lg hover:bg-teal-700 disabled:opacity-50 transition-colors font-medium"
                    >
                        {saving ? 'Saving...' : 'Save Webhook Configuration'}
                    </button>
                </form>
            </div>
        </div>
    );
}
