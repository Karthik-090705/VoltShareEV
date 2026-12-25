import React, { useEffect, useState } from 'react';
import {
  DollarSign,
  TrendingUp,
  Users,
  Zap,
  CalendarCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  ShieldAlert,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { api } from '../services/api';


export const OverviewPage: React.FC = () => {
  const [overview, setOverview] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewRes, analyticsRes] = await Promise.all([
          api.getOverview(),
          api.getAnalytics(),
        ]);
        if (overviewRes.success) setOverview(overviewRes.overview);
        if (analyticsRes.success) setAnalytics(analyticsRes.analytics);
      } catch (err) {
        console.error('Failed to load overview data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-volt-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading ecosystem overview...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Gross Transaction Value',
      value: `$${(overview?.grossTransactionValue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      subtitle: 'Total volume processed',
      icon: DollarSign,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      label: 'Platform Net Earnings',
      value: `$${(overview?.platformEarnings || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      subtitle: 'Configured platform take rate',
      icon: TrendingUp,
      color: 'bg-teal-50 text-teal-700 border-teal-200',
    },
    {
      label: 'Charger Owner Payouts',
      value: `$${(overview?.ownerEarnings || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      subtitle: 'Net dispersed to host community',
      icon: CheckCircle2,
      color: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      label: 'Total Registered Users',
      value: overview?.totalUsers || 0,
      subtitle: `${overview?.totalBorrowers || 0} Borrowers • ${overview?.totalHosts || 0} Hosts`,
      icon: Users,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    {
      label: 'Charging Stations',
      value: overview?.totalChargers || 0,
      subtitle: `${overview?.activeChargers || 0} active & online`,
      icon: Zap,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      label: 'Total Bookings',
      value: overview?.totalBookings || 0,
      subtitle: `${overview?.completedSessions || 0} completed • ${overview?.pendingBookings || 0} pending`,
      icon: CalendarCheck,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
    },
  ];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-volt-obsidian via-slate-900 to-emerald-950 p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-bold tracking-widest text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded-full border border-emerald-500/30">
            Real-Time Telemetry
          </span>
          <h2 className="text-2xl font-bold mt-2 tracking-tight">VoltShare Platform Health & Overview</h2>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            Live overview of peer-to-peer EV charging stations, booking volume, real-time revenue disbursement, and host availability.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs text-slate-400">Commission Rate</p>
            <p className="text-xl font-bold text-emerald-400">15.0%</p>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">{card.label}</span>
                <div className={`p-2 rounded-lg border ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3">
                <h3 className="text-2xl font-bold text-volt-obsidian tracking-tight">{card.value}</h3>
                <p className="text-xs text-slate-500 mt-1 font-medium">{card.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-bold text-volt-obsidian text-base">Monthly Revenue Breakdown</h4>
              <p className="text-xs text-slate-500">Gross transaction value vs platform take</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics?.monthlyRevenue || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorGross" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#006948" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#006948" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorPlatform" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: any) => [`$${val}`, '']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="gross" stroke="#006948" strokeWidth={2} fillOpacity={1} fill="url(#colorGross)" name="Gross Volume" />
                <Area type="monotone" dataKey="platform" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#colorPlatform)" name="Platform Net" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Sales Chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-bold text-volt-obsidian text-base">Weekly Activity & Daily Volume</h4>
              <p className="text-xs text-slate-500">Charging session revenue by day of week</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.weeklySales || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  formatter={(val: any) => [`$${val}`, 'Sales']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="sales" fill="#00855d" radius={[4, 4, 0, 0]} name="Day Sales ($)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Stations Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h4 className="font-bold text-volt-obsidian text-base">Top Performing Charging Stations</h4>
            <p className="text-xs text-slate-500">Ranked by session volume and driver rating</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
              <tr>
                <th className="py-3 px-5">Station Name</th>
                <th className="py-3 px-5">Host</th>
                <th className="py-3 px-5">Total Sessions</th>
                <th className="py-3 px-5">Gross Revenue</th>
                <th className="py-3 px-5">Driver Rating</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {analytics?.topPerformingStations?.map((st: any) => (
                <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-5 font-semibold text-volt-obsidian flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    {st.name}
                  </td>
                  <td className="py-3.5 px-5">{st.hostName}</td>
                  <td className="py-3.5 px-5 font-medium">{st.bookingsCount} sessions</td>
                  <td className="py-3.5 px-5 font-bold text-volt-primary">${st.revenue}</td>
                  <td className="py-3.5 px-5">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                      ★ {st.rating}
                    </span>
                  </td>
                  <td className="py-3.5 px-5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      Active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
