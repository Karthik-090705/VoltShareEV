import React, { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, PieChart, ArrowUpRight, ShieldCheck, Wallet } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { api } from '../services/api';

export const RevenuePage: React.FC = () => {
  const [overview, setOverview] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRev = async () => {
      try {
        const [oRes, aRes] = await Promise.all([api.getOverview(), api.getAnalytics()]);
        if (oRes.success) setOverview(oRes.overview);
        if (aRes.success) setAnalytics(aRes.analytics);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchRev();
  }, []);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <h3 className="text-2xl font-bold text-volt-obsidian tracking-tight">Revenue & Sales Management</h3>
        <p className="text-sm text-slate-500 mt-1">
          Detailed accounting of Gross Transaction Value, Platform Commission Revenue, and Host Earnings.
        </p>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Gross Processed</span>
          <h4 className="text-3xl font-extrabold text-volt-obsidian mt-2">
            ${(overview?.grossTransactionValue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h4>
          <p className="text-xs text-slate-500 mt-1">100% of driver payments across the ecosystem</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-emerald-200 bg-emerald-50/20 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Platform Net Revenue</span>
          <h4 className="text-3xl font-extrabold text-volt-primary mt-2">
            ${(overview?.platformEarnings || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h4>
          <p className="text-xs text-emerald-800 mt-1">Retained platform commission (15% rate)</p>
        </div>

        <div className="bg-white p-6 rounded-xl border border-blue-200 bg-blue-50/20 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">Host Net Earnings</span>
          <h4 className="text-3xl font-extrabold text-blue-900 mt-2">
            ${(overview?.ownerEarnings || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h4>
          <p className="text-xs text-blue-800 mt-1">Disbursed directly to charger hosts</p>
        </div>
      </div>

      {/* Revenue Stream Visualizer */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h4 className="font-bold text-volt-obsidian text-base mb-1">Monthly Gross Revenue Acceleration</h4>
        <p className="text-xs text-slate-500 mb-6">Historical multi-month gross transaction value</p>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics?.monthlyRevenue || []}>
              <defs>
                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#006948" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#006948" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(val: any) => [`$${val}`, 'Gross Volume']}
                contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="gross" stroke="#006948" strokeWidth={3} fill="url(#colorRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
