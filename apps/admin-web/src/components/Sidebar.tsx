import React from 'react';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  ShieldCheck,
  Zap,
  CalendarCheck,
  ArrowRightLeft,
  DollarSign,
  Percent,
  FileSpreadsheet,
  Star,
  Settings,
  LogOut,
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab, onLogout }) => {
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'owners', label: 'Charger Owners', icon: ShieldCheck },
    { id: 'chargers', label: 'Charging Stations', icon: Zap },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
    { id: 'transactions', label: 'Transactions', icon: ArrowRightLeft },
    { id: 'revenue', label: 'Revenue & Sales', icon: DollarSign },
    { id: 'commission', label: 'Commission', icon: Percent },
    { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-volt-obsidian text-slate-300 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-800 z-30 select-none">
      {/* Brand Header */}
      <div className="p-5 flex items-center gap-3 border-b border-slate-800/80">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-volt-primary to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-emerald-900/30">
          <Zap className="w-6 h-6 fill-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg text-white tracking-tight flex items-center gap-1.5">
            VoltShare
            <span className="text-[10px] uppercase font-bold tracking-widest bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/30">
              Admin
            </span>
          </h1>
          <p className="text-xs text-slate-400">EV Ecosystem Control</p>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-volt-primary text-white shadow-md shadow-emerald-950/40'
                  : 'hover:bg-slate-800/70 text-slate-300 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-200' : 'text-slate-400'}`} />
              <span>{item.label}</span>
              {item.id === 'chargers' && (
                <span className="ml-auto text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded-full">
                  Live
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-slate-800/80">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
