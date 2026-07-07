'use client';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { AlertCircle, RefreshCw, Trash2, CheckCircle } from 'lucide-react';

export default function DeadLetterQueue() {
  const supabase = createClient();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeadLetters();
  }, []);

  const fetchDeadLetters = async () => {
    setLoading(true);
    // Fetch failed or dead_letter messages
    const { data } = await supabase
      .from('delivery_queues')
      .select('*')
      .in('status', ['failed', 'dead_letter'])
      .order('updated_at', { ascending: false });
      
    if (data) setMessages(data);
    setLoading(false);
  };

  const replayMessage = async (id: string) => {
    // Reset status to pending and attempts to 0 to replay it
    await supabase
      .from('delivery_queues')
      .update({ status: 'pending', attempts: 0, next_retry_at: new Date().toISOString() })
      .eq('id', id);
    
    // Optimistic update
    setMessages(prev => prev.filter(m => m.id !== id));
  };

  if (loading) {
    return <div className="p-8 flex justify-center"><AlertCircle className="w-8 h-8 animate-pulse text-red-500" /></div>;
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <AlertCircle className="w-8 h-8 text-red-600" />
          Dead-Letter Queue
        </h1>
        <p className="text-gray-500 mt-2">Visibility into failed consent deliveries and webhooks.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase">Queue</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase">Status</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase">Attempts</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase">Error Details</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {messages.map(msg => (
                <tr key={msg.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-medium text-gray-900">{msg.queue_name}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-xs font-medium border ${msg.status === 'dead_letter' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-orange-50 text-orange-700 border-orange-100'}`}>
                      {msg.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {msg.attempts}
                  </td>
                  <td className="px-6 py-4 max-w-xs truncate text-xs font-mono text-red-600">
                    {msg.last_error || 'Unknown Error'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => replayMessage(msg.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-gray-100 text-gray-700 text-xs font-medium rounded-md hover:bg-gray-200 transition-colors"
                    >
                      <RefreshCw className="w-3 h-3" /> Replay
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {messages.length === 0 && (
            <div className="p-12 text-center text-gray-500 flex flex-col items-center">
              <CheckCircle className="w-12 h-12 mb-4 text-green-500" />
              <p>No failed messages in the queue.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
