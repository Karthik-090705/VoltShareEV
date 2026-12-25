import React, { useEffect, useState } from 'react';
import { Search, Zap, CheckCircle2, XCircle, AlertTriangle, MapPin, Eye } from 'lucide-react';
import { api } from '../services/api';

export const ChargersPage: React.FC = () => {
  const [chargers, setChargers] = useState<any[]>([]);
  const [approvalFilter, setApprovalFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selectedCharger, setSelectedCharger] = useState<any | null>(null);

  const fetchChargers = async () => {
    try {
      setLoading(true);
      const res = await api.getChargers({
        approvalStatus: approvalFilter !== 'ALL' ? approvalFilter : undefined,
        search,
      });
      if (res.success) setChargers(res.chargers);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChargers();
  }, [approvalFilter]);

  const handleApprovalUpdate = async (id: string, isApproved: boolean) => {
    try {
      const res = await api.updateChargerApproval(id, { isApproved });
      if (res.success) {
        setChargers(chargers.map((c) => (c._id === id ? { ...c, isApproved } : c)));
        if (selectedCharger && selectedCharger._id === id) {
          setSelectedCharger({ ...selectedCharger, isApproved });
        }
      }
    } catch (err) {
      alert('Error updating approval status');
    }
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    try {
      const res = await api.updateChargerApproval(id, { isActive: !currentActive });
      if (res.success) {
        setChargers(chargers.map((c) => (c._id === id ? { ...c, isActive: !currentActive } : c)));
      }
    } catch (err) {
      alert('Error updating active state');
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold text-volt-obsidian tracking-tight">Charging Station Registry</h3>
          <p className="text-sm text-slate-500 mt-1">
            Audit hardware specifications, verify host documentation, and moderate active stations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={approvalFilter}
            onChange={(e) => setApprovalFilter(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-volt-primary"
          >
            <option value="ALL">All Stations</option>
            <option value="approved">Approved & Verified</option>
            <option value="pending">Pending Moderation</option>
          </select>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search station or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchChargers()}
              className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-volt-primary w-60"
            />
          </div>
        </div>
      </div>

      {/* Grid of Stations */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">Loading charging stations...</div>
      ) : chargers.length === 0 ? (
        <div className="p-12 text-center text-slate-400">No charging stations found.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {chargers.map((c) => (
            <div
              key={c._id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
            >
              {/* Image banner */}
              <div className="h-44 relative bg-slate-100 overflow-hidden">
                <img
                  src={c.photos?.[0] || 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=600&q=80'}
                  alt={c.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm text-white ${
                    c.isPrivate ? 'bg-slate-900/80 backdrop-blur-sm' : 'bg-blue-600/90'
                  }`}>
                    {c.isPrivate ? 'Private Host' : 'Public Hub'}
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-sm">
                    {c.powerKw} kW
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-sm ${
                      c.isApproved
                        ? 'bg-emerald-500 text-white'
                        : 'bg-amber-500 text-white animate-pulse'
                    }`}
                  >
                    {c.isApproved ? 'Approved' : 'Pending Review'}
                  </span>
                </div>
              </div>

              {/* Station Content */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-volt-obsidian text-base leading-snug">{c.name}</h4>
                    <span className="text-sm font-extrabold text-volt-primary whitespace-nowrap">
                      ${c.pricePerKwh}/kWh
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {c.address?.street}, {c.address?.city}, {c.address?.state}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {c.connectorTypes?.map((conn: string) => (
                      <span
                        key={conn}
                        className="text-[10px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded"
                      >
                        {conn}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Host: <strong>{c.hostId?.name || 'Community Host'}</strong></span>
                    <span className="font-semibold text-amber-600">★ {c.rating || 5.0} ({c.reviewCount || 0})</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => setSelectedCharger(c)}
                    className="text-xs font-semibold px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> Inspect
                  </button>

                  <div className="flex items-center gap-2">
                    {c.isApproved ? (
                      <button
                        onClick={() => handleApprovalUpdate(c._id, false)}
                        className="text-xs font-semibold px-2.5 py-1.5 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 transition"
                      >
                        Suspend
                      </button>
                    ) : (
                      <button
                        onClick={() => handleApprovalUpdate(c._id, true)}
                        className="text-xs font-semibold px-3 py-1.5 rounded bg-emerald-600 text-white hover:bg-emerald-700 transition"
                      >
                        Approve
                      </button>
                    )}

                    <button
                      onClick={() => handleToggleActive(c._id, c.isActive)}
                      className={`text-xs font-semibold px-2.5 py-1.5 rounded transition ${
                        c.isActive
                          ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {c.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inspect Modal */}
      {selectedCharger && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-lg text-volt-obsidian">{selectedCharger.name}</h4>
              <button
                onClick={() => setSelectedCharger(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <img
              src={selectedCharger.photos?.[0]}
              alt={selectedCharger.name}
              className="w-full h-48 object-cover rounded-xl"
            />

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-400">Power Rating</span>
                <p className="font-bold text-sm text-volt-primary">{selectedCharger.powerKw} kW</p>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-400">Unit Price</span>
                <p className="font-bold text-sm text-volt-obsidian">${selectedCharger.pricePerKwh} / kWh</p>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-400">Station Type</span>
                <p className="font-bold text-sm text-volt-obsidian">{selectedCharger.isPrivate ? 'Private Shared' : 'Public Fast Hub'}</p>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg">
                <span className="text-slate-400">Parking Type</span>
                <p className="font-bold text-sm text-volt-obsidian">{selectedCharger.parkingType || 'Driveway'}</p>
              </div>
            </div>

            <div className="text-xs space-y-1 text-slate-600">
              <p><strong>Exact Address:</strong> {selectedCharger.address?.street}, {selectedCharger.address?.city}, {selectedCharger.address?.state} {selectedCharger.address?.postalCode}</p>
              <p><strong>Coordinates:</strong> [{selectedCharger.location?.coordinates?.join(', ')}]</p>
              <p><strong>Operating Hours:</strong> {selectedCharger.availabilitySchedule?.startTime} - {selectedCharger.availabilitySchedule?.endTime} ({selectedCharger.availabilitySchedule?.days?.join(', ')})</p>
              <p><strong>Host Instructions:</strong> {selectedCharger.operatingInstructions}</p>
            </div>

            <div className="pt-3 border-t flex justify-end gap-2">
              <button
                onClick={() => handleApprovalUpdate(selectedCharger._id, !selectedCharger.isApproved)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold text-white ${
                  selectedCharger.isApproved ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {selectedCharger.isApproved ? 'Suspend Station' : 'Approve & Verify'}
              </button>
              <button
                onClick={() => setSelectedCharger(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-200"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
