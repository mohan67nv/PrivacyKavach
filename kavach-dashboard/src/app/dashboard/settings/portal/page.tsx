'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function PortalSettingsPage() {
    const [settings, setSettings] = useState({ display_name: '', logo_url: '', contact_email: '' });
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
                const { data } = await supabase.from('tenant_settings').select('display_name, logo_url, contact_email').eq('tenant_id', profile.tenant_id).single();
                if (data) {
                    setSettings({ 
                        display_name: data.display_name || '', 
                        logo_url: data.logo_url || '', 
                        contact_email: data.contact_email || '' 
                    });
                }
            }
            setLoading(false);
        }
        fetchSettings();
    }, [supabase]);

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
                    display_name: settings.display_name,
                    logo_url: settings.logo_url,
                    contact_email: settings.contact_email
                }, { onConflict: 'tenant_id' });
                if (error) throw error;
                setMessage('Settings saved successfully!');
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
            <h1 className="text-2xl font-bold mb-2">Portal Branding Settings</h1>
            <p className="text-gray-600 mb-6 text-sm">Customize the appearance of your public DPDP Rights & Grievance portals.</p>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <form onSubmit={handleSave} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Data Fiduciary Name</label>
                        <input 
                            type="text" 
                            value={settings.display_name} 
                            onChange={e => setSettings({...settings, display_name: e.target.value})} 
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" 
                            placeholder="e.g. Acme Healthcare Ltd" 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Company Logo URL</label>
                        <input 
                            type="url" 
                            value={settings.logo_url} 
                            onChange={e => setSettings({...settings, logo_url: e.target.value})} 
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" 
                            placeholder="https://example.com/logo.png" 
                        />
                        {settings.logo_url && (
                            <div className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-100 inline-block">
                                <img src={settings.logo_url} alt="Logo Preview" className="h-12 w-auto object-contain" />
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">DPO / Privacy Contact Email</label>
                        <input 
                            type="email" 
                            value={settings.contact_email} 
                            onChange={e => setSettings({...settings, contact_email: e.target.value})} 
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500" 
                            placeholder="privacy@example.com" 
                        />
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
                        {saving ? 'Saving...' : 'Save Branding Configuration'}
                    </button>
                </form>
            </div>
        </div>
    );
}
