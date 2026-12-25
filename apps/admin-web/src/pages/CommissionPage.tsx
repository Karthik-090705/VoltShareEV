import React, { useEffect, useState } from 'react';
import { Percent, DollarSign, CheckCircle2, Save, ShieldAlert, Sparkles } from 'lucide-react';
import { api } from '../services/api';

export const CommissionPage: React.FC = () => {
  const [rate, setRate] = useState<number>(15);
  const [minPayout, setMinPayout] = useState<number>(50);
  const [autoApprove, setAutoApprove] = useState<boolean>(true);
  const [instantBooking, setInstantBooking] = useState<boolean>(false);
  const [savedMessage, setSavedMessage] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.getCommissionSettings();
        if (res.success && res.settings) {
          setRate(res.settings.platformCommissionRate);
          setMinPayout(res.settings.minimumPayoutAmount);
          setAutoApprove(res.settings.autoApproveChargers);
          setInstantBooking(res.settings.allowInstantBooking);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.updateCommissionSettings({
        platformCommissionRate: rate,
        minimumPayoutAmount: minPayout,
        autoApproveChargers: autoApprove,
        allowInstantBooking: instantBooking,
      });
      if (res.success) {
        setSavedMessage('Platform commission & payout rules updated successfully!');
        setTimeout(() => setSavedMessage(''), 4000);
      }
    } catch (err) {
      alert('Error updating commission settings');
    }
  };

  // Live calculator helper
  const sampleGross = 20.0;
  const calculatedPlatformCut = Math.round(((sampleGross * rate) / 100) * 100) / 100;
  const calculatedHostCut = Math.round((sampleGross - calculatedPlatformCut) * 100) / 100;

  return (
    <div className="p-8 space-y-8 max-w-4xl mx-auto">
      <div>
        <h3 className="text-2xl font-bold text-volt-obsidian tracking-tight">Commission & Monetization Rules</h3>
        <p className="text-sm text-slate-500 mt-1">
          Configure platform take rate, automated revenue disbursement splits, and moderation triggers.
        </p>
      </div>

      {savedMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          {savedMessage}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        {/* Commission Rate */}
        <div>
          <label className="block text-sm font-bold text-volt-obsidian mb-1">
            Platform Commission Rate ({rate}%)
          </label>
          <p className="text-xs text-slate-500 mb-3">
            Percentage deducted automatically from every borrower booking prior to host earnings allocation.
          </p>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="5"
              max="30"
              step="1"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="flex-1 accent-volt-primary h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <span className="font-mono font-bold text-lg text-volt-primary w-16 text-right">
              {rate}%
            </span>
          </div>
        </div>

        {/* Live Calculation Preview Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Live Split Calculation Preview (Example $20.00 Session)
          </span>
          <div className="grid grid-cols-3 gap-4 mt-3 text-center">
            <div className="bg-white p-3 rounded-lg border border-slate-200">
              <span className="text-xs text-slate-400">Driver Pays</span>
              <p className="font-bold text-base text-volt-obsidian mt-0.5">${sampleGross.toFixed(2)}</p>
            </div>
            <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-200">
              <span className="text-xs text-emerald-700">Platform Take ({rate}%)</span>
              <p className="font-bold text-base text-volt-primary mt-0.5">${calculatedPlatformCut.toFixed(2)}</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
              <span className="text-xs text-blue-700">Host Net Earnings</span>
              <p className="font-bold text-base text-blue-900 mt-0.5">${calculatedHostCut.toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Minimum Payout Threshold */}
        <div className="pt-2 border-t border-slate-100">
          <label className="block text-sm font-bold text-volt-obsidian mb-1">
            Minimum Payout Threshold ($)
          </label>
          <p className="text-xs text-slate-500 mb-2">
            Minimum accrued balance required before a charger host can request withdrawal.
          </p>
          <input
            type="number"
            min="10"
            max="500"
            value={minPayout}
            onChange={(e) => setMinPayout(Number(e.target.value))}
            className="w-48 px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-volt-primary font-mono"
          />
        </div>

        {/* Auto Moderation Rules */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <h4 className="text-sm font-bold text-volt-obsidian">Automated Policy Triggers</h4>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <p className="text-sm font-semibold text-volt-obsidian">Auto-Approve New Stations</p>
              <p className="text-xs text-slate-500">
                Immediately publish registered stations without manual verification queue.
              </p>
            </div>
            <input
              type="checkbox"
              checked={autoApprove}
              onChange={(e) => setAutoApprove(e.target.checked)}
              className="w-5 h-5 accent-volt-primary rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <p className="text-sm font-semibold text-volt-obsidian">Allow Instant Booking Mode</p>
              <p className="text-xs text-slate-500">
                Allow drivers to book without waiting for host manual approval for designated public stations.
              </p>
            </div>
            <input
              type="checkbox"
              checked={instantBooking}
              onChange={(e) => setInstantBooking(e.target.checked)}
              className="w-5 h-5 accent-volt-primary rounded cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-volt-primary hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-emerald-900/20 transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> Save Commission Rules
          </button>
        </div>
      </form>
    </div>
  );
};
