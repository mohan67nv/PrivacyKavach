'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { FileCheck, Shield, Lock, Trash2, CheckCircle, Info, RefreshCw } from 'lucide-react';

const PAGE_SIZE = 20;

export default function ComplianceTimeline() {
  const supabase = createClient();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [filterType, setFilterType] = useState('ALL');

  useEffect(() => {
    fetchEvents(true);
  }, [filterType]);

  const fetchEvents = async (initial: boolean = false) => {
    if (initial) setLoading(true);
    else setLoadingMore(true);

    let query = supabase
      .from('compliance_events')
      .select('*')
      .order('occurred_at', { ascending: false })
      .limit(PAGE_SIZE);

    if (filterType !== 'ALL') {
      query = query.eq('event_type', filterType);
    }

    if (!initial && events.length > 0) {
      // cursor pagination using occurred_at of last event
      const lastEvent = events[events.length - 1];
      query = query.lt('occurred_at', lastEvent.occurred_at);
    }

    const { data } = await query;
    
    if (data) {
      if (initial) {
        setEvents(data);
      } else {
        setEvents(prev => [...prev, ...data]);
      }
      setHasMore(data.length === PAGE_SIZE);
    }

    setLoading(false);
    setLoadingMore(false);
  };

  const getEventIcon = (type: string) => {
    if (type.includes('CONSENT')) return <FileCheck className="w-5 h-5 text-green-500" />;
    if (type.includes('VAULT')) return <Lock className="w-5 h-5 text-blue-500" />;
    if (type.includes('ERASURE')) return <Trash2 className="w-5 h-5 text-red-500" />;
    if (type.includes('RIGHTS')) return <Shield className="w-5 h-5 text-purple-500" />;
    if (type.includes('EVIDENCE')) return <CheckCircle className="w-5 h-5 text-indigo-500" />;
    return <Info className="w-5 h-5 text-gray-500" />;
  };

  // Group events by Date
  const groupedEvents = events.reduce((acc, ev) => {
    const date = new Date(ev.occurred_at).toLocaleDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(ev);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Compliance Timeline</h1>
          <p className="text-gray-500 mt-1">Immutable ledger of all compliance-relevant activities.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            className="border-gray-300 rounded-md shadow-sm text-sm"
          >
            <option value="ALL">All Events</option>
            <option value="CONSENT_GRANTED">Consent Granted</option>
            <option value="CONSENT_WITHDRAWN">Consent Withdrawn</option>
            <option value="DOCUMENT_VAULTED">Document Vaulted</option>
            <option value="ERASURE_COMPLETED">Erasure Completed</option>
            <option value="RIGHTS_REQUEST_FULFILLED">Rights Fulfilled</option>
            <option value="EVIDENCE_MISSING">Evidence Missing</option>
          </select>
          <button onClick={() => fetchEvents(true)} className="p-2 bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-gray-500">Loading timeline...</div>
      ) : events.length === 0 ? (
        <div className="py-20 text-center text-gray-500 border-2 border-dashed rounded-lg">No events found for this filter.</div>
      ) : (
        <div className="relative border-l-2 border-gray-200 ml-4 space-y-8 pb-10">
          {Object.keys(groupedEvents).map(date => (
            <div key={date} className="relative">
              <div className="absolute -left-12 top-0 bg-white border border-gray-200 px-3 py-1 rounded-full text-xs font-bold text-gray-500">
                {date}
              </div>
              <div className="mt-8 space-y-6">
                {groupedEvents[date].map((ev: any) => (
                  <div key={ev.id} className="relative pl-8">
                    <div className="absolute -left-[21px] top-1 bg-white p-1 rounded-full border border-gray-200 shadow-sm">
                      {getEventIcon(ev.event_type)}
                    </div>
                    <div className="bg-white border border-gray-100 shadow-sm rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="text-xs font-bold text-gray-500 mb-1 block">
                            {ev.event_type}
                          </span>
                          <p className="text-sm font-medium text-gray-900">
                            {ev.subject_type}: <span className="font-mono text-xs">{ev.subject_id}</span>
                          </p>
                        </div>
                        <span className="text-xs text-gray-400">
                          {new Date(ev.occurred_at).toLocaleTimeString()}
                        </span>
                      </div>
                      
                      {ev.payload && Object.keys(ev.payload).length > 0 && (
                        <div className="mt-3 bg-gray-50 p-3 rounded text-xs font-mono text-gray-600 overflow-x-auto">
                           {JSON.stringify(ev.payload, null, 2)}
                        </div>
                      )}

                      <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                        <span>Actor: {ev.actor_role || 'SYSTEM'}</span>
                        <span className="font-mono">{ev.tenant_id.split('-')[0]}...</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {hasMore && (
            <div className="pt-8 pl-8">
              <button 
                onClick={() => fetchEvents(false)}
                disabled={loadingMore}
                className="w-full py-3 border-2 border-dashed border-gray-300 text-gray-500 rounded-lg hover:bg-gray-50 hover:text-gray-700 disabled:opacity-50 transition-colors"
              >
                {loadingMore ? 'Loading older events...' : 'Load More Events'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
