import React, { useState } from 'react';
import { FileSpreadsheet, Download, FileText, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

export const ReportsPage: React.FC = () => {
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleExport = async (type: 'revenue' | 'bookings' | 'users') => {
    try {
      setDownloading(type);
      await api.downloadReport(type);
    } catch (err) {
      alert('Error exporting report');
    } finally {
      setDownloading(null);
    }
  };

  const reports = [
    {
      type: 'revenue' as const,
      title: 'Financial Revenue & Sales Ledger',
      description: 'Full breakdown of transaction ID, gross volume, platform fee, host payout, and gateway confirmation.',
      records: 'All recorded payments',
      badge: 'CSV Format',
    },
    {
      type: 'bookings' as const,
      title: 'Booking & Charging Session Logs',
      description: 'Audit trail of all borrower bookings, station IDs, scheduled hours, duration, and status transitions.',
      records: 'All bookings',
      badge: 'CSV Format',
    },
    {
      type: 'users' as const,
      title: 'User & Charger Owner Registry',
      description: 'Export registered borrowers, active charger hosts, verification state, contact phone, and join dates.',
      records: 'All users',
      badge: 'CSV Format',
    },
  ];

  return (
    <div className="p-8 space-y-6 max-w-5xl mx-auto">
      <div>
        <h3 className="text-2xl font-bold text-volt-obsidian tracking-tight">Compliance & Financial Reports</h3>
        <p className="text-sm text-slate-500 mt-1">
          Export verified platform operational ledgers, tax compliance sheets, and session logs in standard CSV formats.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map((r) => (
          <div
            key={r.type}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 border border-emerald-100">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded">
                {r.badge}
              </span>
              <h4 className="font-bold text-volt-obsidian text-base mt-2">{r.title}</h4>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">{r.description}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <button
                onClick={() => handleExport(r.type)}
                disabled={downloading === r.type}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-volt-obsidian hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                {downloading === r.type ? 'Exporting...' : 'Export to CSV'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
