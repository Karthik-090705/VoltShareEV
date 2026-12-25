import React from 'react';
import { Bell, Search, Sparkles, UserCheck } from 'lucide-react';

interface HeaderProps {
  title: string;
  adminName?: string;
  onRefresh?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, adminName = 'Super Admin' }) => {
  return (
    <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h2 className="text-xl font-bold text-volt-obsidian">{title}</h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Environment Badge */}
        <div className="hidden md:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>VoltNet Online (Austin Central)</span>
        </div>

        {/* Profile */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-volt-primary to-teal-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
            SA
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-volt-obsidian leading-tight">{adminName}</p>
            <p className="text-[11px] text-slate-500">Super Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
};
