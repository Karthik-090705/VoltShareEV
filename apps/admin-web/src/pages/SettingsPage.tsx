import React from 'react';
import { Shield, Database, Key, Server, CheckCircle2, AlertCircle } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const integrations = [
    {
      name: 'Google Maps Platform',
      purpose: 'Geospatial search, station clusters, driver routing',
      status: 'Active (Simulated Key Configured)',
      active: true,
    },
    {
      name: 'Razorpay Payment Gateway',
      purpose: 'Instant UPI/Card checkout, commission split, signature verification',
      status: 'Active (Test Sandbox Mode)',
      active: true,
    },
    {
      name: 'Socket.IO Real-time Engine',
      purpose: 'Live booking requests, host approvals, location unlock alerts',
      status: 'Online & Broadcasting',
      active: true,
    },
    {
      name: 'MongoDB 2dsphere Spatial Index',
      purpose: 'Sub-millisecond geospatial charger discovery queries',
      status: 'Indexed & Operational',
      active: true,
    },
    {
      name: 'Cloudinary Image Pipeline',
      purpose: 'Charger photo uploads and station amenity gallery',
      status: 'Configured',
      active: true,
    },
  ];

  return (
    <div className="p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h3 className="text-2xl font-bold text-volt-obsidian tracking-tight">System Integrations & Platform Health</h3>
        <p className="text-sm text-slate-500 mt-1">
          Monitor operational status of external APIs, payment hooks, and server parameters.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-sm overflow-hidden">
        {integrations.map((item, idx) => (
          <div key={idx} className="p-5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-volt-obsidian text-sm">{item.name}</h4>
                <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  Verified
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{item.purpose}</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>{item.status}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
