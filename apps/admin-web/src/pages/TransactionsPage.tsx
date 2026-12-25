import React, { useEffect, useState } from 'react';
import { ArrowRightLeft, DollarSign, CheckCircle2, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export const TransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTxns = async () => {
      try {
        const res = await api.getTransactions();
        if (res.success) setTransactions(res.transactions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTxns();
  }, []);

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div>
        <h3 className="text-2xl font-bold text-volt-obsidian tracking-tight">Financial Transaction Ledger</h3>
        <p className="text-sm text-slate-500 mt-1">
          Complete ledger of gross processed volume, automated platform commissions, and charger host disbursements.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading transaction ledger...</div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center text-slate-400">No transactions recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
                <tr>
                  <th className="py-3 px-5">Transaction ID</th>
                  <th className="py-3 px-5">Booking Ref</th>
                  <th className="py-3 px-5">Payer (Borrower)</th>
                  <th className="py-3 px-5">Payee (Host)</th>
                  <th className="py-3 px-5">Gross Amount</th>
                  <th className="py-3 px-5">Platform Cut (15%)</th>
                  <th className="py-3 px-5">Host Net</th>
                  <th className="py-3 px-5">Payment Method</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs font-bold text-volt-obsidian">
                      {t.transactionId}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs text-slate-500">
                      {t.bookingId?.bookingCode || 'N/A'}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-slate-700">
                      {t.payerId?.name || 'Driver'}
                    </td>
                    <td className="py-3.5 px-5 font-medium text-slate-700">
                      {t.payeeId?.name || 'Host'}
                    </td>
                    <td className="py-3.5 px-5 font-bold text-volt-obsidian">
                      ${t.grossAmount}
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-teal-600">
                      ${t.platformCommission}
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-emerald-600">
                      ${t.hostEarnings}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-600">
                      {t.paymentMethod}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        {t.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(t.createdAt).toLocaleString()}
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
