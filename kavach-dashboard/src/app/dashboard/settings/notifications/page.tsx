'use client';
import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function NotificationsSettingsPage() {
  const supabase = createClient();
  const [queues, setQueues] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQueues();
  }, []);

  const fetchQueues = async () => {
    setLoading(true);
    // Fetch failed and dead_letter jobs
    const { data } = await supabase
      .from('delivery_queues')
      .select('*')
      .in('status', ['failed', 'dead_letter'])
      .order('updated_at', { ascending: false })
      .limit(20);
      
    if (data) setQueues(data);
    setLoading(false);
  };

  const retryJob = async (id: string) => {
    await supabase
      .from('delivery_queues')
      .update({ status: 'pending', next_retry_at: new Date().toISOString(), attempts: 0 })
      .eq('id', id);
    fetchQueues();
  };

  if (loading) return <div className="p-8">Loading notification settings...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Delivery Queues & Dead Letters</h1>
      
      <p className="text-gray-600 mb-8">
        Manage automated notifications (consent renewals) and webhooks. Jobs that fail repeatedly are moved to the Dead Letter Queue (DLQ).
      </p>

      <div className="bg-white rounded-lg shadow-md border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3">Queue Type</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Attempts</th>
              <th className="px-6 py-3">Last Error</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {queues.map((job) => (
              <tr key={job.id} className="border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-semibold text-gray-800">{job.queue_name}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-bold rounded ${job.status === 'dead_letter' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'}`}>
                    {job.status.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-4">{job.attempts} / 5</td>
                <td className="px-6 py-4 text-xs text-red-600 font-mono truncate max-w-[200px]" title={job.last_error}>
                  {job.last_error || 'Unknown error'}
                </td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => retryJob(job.id)}
                    className="text-blue-600 hover:text-blue-800 font-medium text-xs border border-blue-600 px-3 py-1 rounded"
                  >
                    Force Retry
                  </button>
                </td>
              </tr>
            ))}
            {queues.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  No failed or dead-letter jobs. System is healthy.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
