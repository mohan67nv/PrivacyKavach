'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type GrievanceStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

interface GrievanceTicket {
  id: string;
  principal_email: string;
  principal_phone: string | null;
  subject: string;
  description: string;
  status: GrievanceStatus;
  resolution: string | null;
  created_at: string;
  resolved_at: string | null;
}

const STATUS_CONFIG: Record<GrievanceStatus, { label: string; bg: string; text: string; dot: string }> = {
  OPEN: { label: 'Open', bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
  IN_PROGRESS: { label: 'In Progress', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  RESOLVED: { label: 'Resolved', bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500' },
  CLOSED: { label: 'Closed', bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400' },
};

export default function GrievanceDashboardPage() {
  const [tickets, setTickets] = useState<GrievanceTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<GrievanceTicket | null>(null);
  const [resolution, setResolution] = useState('');
  const [updating, setUpdating] = useState(false);
  const [filterStatus, setFilterStatus] = useState<GrievanceStatus | 'ALL'>('ALL');

  const supabase = createClient();

  const fetchTickets = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('grievance_tickets')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) setTickets(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleUpdateStatus = async (ticketId: string, newStatus: GrievanceStatus) => {
    setUpdating(true);
    const updatePayload: Partial<GrievanceTicket> = { status: newStatus };
    if (newStatus === 'RESOLVED') {
      updatePayload.resolution = resolution;
      updatePayload.resolved_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('grievance_tickets')
      .update(updatePayload)
      .eq('id', ticketId);

    if (!error) {
      await fetchTickets();
      setSelectedTicket(null);
      setResolution('');
    }
    setUpdating(false);
  };

  const filteredTickets = filterStatus === 'ALL' 
    ? tickets 
    : tickets.filter(t => t.status === filterStatus);

  const stats = {
    total: tickets.length,
    open: tickets.filter(t => t.status === 'OPEN').length,
    inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
    resolved: tickets.filter(t => t.status === 'RESOLVED').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Grievance Redressal</h1>
          <p className="text-gray-500 text-sm mt-1">Manage data principal grievance tickets under DPDP Act, 2023</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, color: 'text-gray-900' },
            { label: 'Open', value: stats.open, color: 'text-red-600' },
            { label: 'In Progress', value: stats.inProgress, color: 'text-amber-600' },
            { label: 'Resolved', value: stats.resolved, color: 'text-green-600' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className={`text-3xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filterStatus === status
                  ? 'bg-teal-600 text-slate-900'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-teal-400'
              }`}
            >
              {status === 'ALL' ? 'All' : STATUS_CONFIG[status].label}
            </button>
          ))}
        </div>

        {/* Ticket List + Detail Panel */}
        <div className="flex gap-6">
          {/* Ticket List */}
          <div className="flex-1 space-y-3">
            {loading ? (
              <div className="text-center py-20 text-gray-400">Loading tickets...</div>
            ) : filteredTickets.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <p className="text-4xl mb-3">✅</p>
                <p className="font-medium text-gray-600">No tickets in this category</p>
              </div>
            ) : (
              filteredTickets.map((ticket) => {
                const statusCfg = STATUS_CONFIG[ticket.status];
                const isSelected = selectedTicket?.id === ticket.id;
                return (
                  <button
                    key={ticket.id}
                    onClick={() => { setSelectedTicket(ticket); setResolution(ticket.resolution || ''); }}
                    className={`w-full text-left bg-white rounded-2xl p-5 shadow-sm border transition-all duration-200 ${
                      isSelected ? 'border-teal-500 ring-2 ring-teal-100' : 'border-gray-100 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{ticket.subject}</p>
                        <p className="text-sm text-gray-500 mt-0.5">{ticket.principal_email}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${statusCfg.bg} ${statusCfg.text}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`}></span>
                          {statusCfg.label}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-400 mt-2">
                      {new Date(ticket.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail Panel */}
          {selectedTicket && (
            <div className="w-96 shrink-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-fit sticky top-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-gray-900">Ticket Details</h2>
                <button onClick={() => setSelectedTicket(null)} className="text-gray-400 hover:text-gray-600 transition-colors">✕</button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Subject</p>
                  <p className="text-sm font-semibold text-gray-900">{selectedTicket.subject}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">From</p>
                  <p className="text-sm text-gray-700">{selectedTicket.principal_email}</p>
                  {selectedTicket.principal_phone && <p className="text-sm text-gray-500">{selectedTicket.principal_phone}</p>}
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Description</p>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedTicket.description}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Submitted</p>
                  <p className="text-sm text-gray-500">{new Date(selectedTicket.created_at).toLocaleString('en-IN')}</p>
                </div>
              </div>

              {selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED' && (
                <div className="mt-6 pt-6 border-t border-gray-100 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Resolution Note</label>
                    <textarea
                      rows={3}
                      value={resolution}
                      onChange={(e) => setResolution(e.target.value)}
                      placeholder="Describe the resolution or action taken..."
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    {selectedTicket.status === 'OPEN' && (
                      <button
                        onClick={() => handleUpdateStatus(selectedTicket.id, 'IN_PROGRESS')}
                        disabled={updating}
                        className="flex-1 py-2 text-sm font-medium text-amber-700 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors disabled:opacity-50"
                      >
                        Mark In Progress
                      </button>
                    )}
                    <button
                      onClick={() => handleUpdateStatus(selectedTicket.id, 'RESOLVED')}
                      disabled={updating || !resolution.trim()}
                      className="flex-1 py-2 text-sm font-semibold text-slate-900 bg-teal-600 rounded-xl hover:bg-teal-700 transition-colors disabled:opacity-50"
                    >
                      {updating ? 'Saving...' : 'Mark Resolved'}
                    </button>
                  </div>
                </div>
              )}

              {selectedTicket.resolution && (
                <div className="mt-6 pt-6 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Resolution</p>
                  <p className="text-sm text-gray-700">{selectedTicket.resolution}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
