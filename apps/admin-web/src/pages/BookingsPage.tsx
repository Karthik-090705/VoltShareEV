import React, { useEffect, useState } from 'react';
import { Search, Calendar, Clock, DollarSign, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export const BookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.getBookings({ status: statusFilter, search });
      if (res.success) setBookings(res.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold text-volt-obsidian tracking-tight">Charging Bookings & Sessions</h3>
          <p className="text-sm text-slate-500 mt-1">
            Real-time session monitoring across borrower requests, completed charges, and payment verification.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-volt-primary"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Host Approval</option>
            <option value="ACCEPTED">Accepted (Awaiting Payment)</option>
            <option value="CONFIRMED">Confirmed & Scheduled</option>
            <option value="COMPLETED">Completed Sessions</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search booking code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchBookings()}
              className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-volt-primary w-56"
            />
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-slate-400">No bookings match the filter criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
                <tr>
                  <th className="py-3 px-5">Booking Code</th>
                  <th className="py-3 px-5">Borrower</th>
                  <th className="py-3 px-5">Station & Host</th>
                  <th className="py-3 px-5">Scheduled Slot</th>
                  <th className="py-3 px-5">Estimated Energy</th>
                  <th className="py-3 px-5">Gross Amount</th>
                  <th className="py-3 px-5">Platform Take</th>
                  <th className="py-3 px-5">Host Payout</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-bold text-volt-obsidian">
                      {b.bookingCode}
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-volt-obsidian">{b.borrowerId?.name || 'Elena'}</p>
                      <p className="text-xs text-slate-400">{b.borrowerId?.email}</p>
                    </td>
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-volt-obsidian">{b.chargerId?.name || 'Charging Station'}</p>
                      <p className="text-xs text-slate-400">Host: {b.hostId?.name || 'Sarah'}</p>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-600">
                      <p className="font-medium">{b.bookingDate}</p>
                      <p className="text-slate-400">{b.startTime} - {b.endTime} ({b.durationHours}h)</p>
                    </td>
                    <td className="py-3.5 px-5 text-xs font-semibold text-slate-700">
                      {b.estimatedKwh} kWh
                    </td>
                    <td className="py-3.5 px-5 font-bold text-volt-obsidian">
                      ${b.grossAmount}
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-teal-600">
                      ${b.platformCommission}
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-emerald-600">
                      ${b.hostEarnings}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          b.status === 'COMPLETED'
                            ? 'bg-blue-50 text-blue-700'
                            : b.status === 'CONFIRMED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : b.status === 'ACCEPTED'
                            ? 'bg-purple-50 text-purple-700'
                            : b.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-700 animate-pulse'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
