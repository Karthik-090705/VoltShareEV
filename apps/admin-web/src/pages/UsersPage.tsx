import React, { useEffect, useState } from 'react';
import { Search, Filter, CheckCircle2, XCircle, Shield, User as UserIcon } from 'lucide-react';
import { api } from '../services/api';

export const UsersPage: React.FC<{ filterRole?: string }> = ({ filterRole }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [role, setRole] = useState<string>(filterRole || 'ALL');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.getUsers({ role, search });
      if (res.success) setUsers(res.users);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [role]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleToggleStatus = async (user: any) => {
    try {
      const res = await api.toggleUserStatus(user._id);
      if (res.success) {
        setUsers(users.map((u) => (u._id === user._id ? { ...u, isActive: res.isActive } : u)));
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl font-bold text-volt-obsidian tracking-tight">
            {filterRole === 'CHARGER_GIVER' ? 'Charger Owners & Hosts' : 'User Account Management'}
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Browse registered borrowers, verified charger owners, and manage permissions.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          {!filterRole && (
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-volt-primary"
            >
              <option value="ALL">All Roles</option>
              <option value="BORROWER">Borrowers (EV Drivers)</option>
              <option value="CHARGER_GIVER">Charger Givers (Hosts)</option>
              <option value="SUPER_ADMIN">Super Admins</option>
            </select>
          )}

          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-volt-primary w-64"
            />
          </form>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-slate-400">No users found matching your criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase font-semibold">
                <tr>
                  <th className="py-3 px-5">User</th>
                  <th className="py-3 px-5">Role</th>
                  <th className="py-3 px-5">Contact Phone</th>
                  <th className="py-3 px-5">Joined Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={u.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=user'}
                          alt={u.name}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 bg-slate-100"
                        />
                        <div>
                          <p className="font-semibold text-volt-obsidian">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                          u.role === 'SUPER_ADMIN'
                            ? 'bg-purple-100 text-purple-800'
                            : u.role === 'CHARGER_GIVER'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {u.role === 'CHARGER_GIVER' ? 'Charger Owner' : u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 font-mono text-xs">
                      {u.phoneNumber || 'Not provided'}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 text-xs">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            u.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right space-x-2">
                      <button
                        onClick={() => setSelectedUser(u)}
                        className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                      >
                        Inspect
                      </button>
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded transition ${
                          u.isActive
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600'
                        }`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-lg text-volt-obsidian">User Profile Details</h4>
              <button
                onClick={() => setSelectedUser(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>
            <div className="flex items-center gap-4">
              <img
                src={selectedUser.avatarUrl}
                alt={selectedUser.name}
                className="w-16 h-16 rounded-full border border-slate-200 object-cover"
              />
              <div>
                <h5 className="font-bold text-volt-obsidian text-base">{selectedUser.name}</h5>
                <p className="text-xs text-slate-500">{selectedUser.email}</p>
                <span className="inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  {selectedUser.role}
                </span>
              </div>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg text-xs space-y-1.5 text-slate-600">
              <p>
                <strong>User ID:</strong> {selectedUser._id}
              </p>
              <p>
                <strong>Phone:</strong> {selectedUser.phoneNumber || 'N/A'}
              </p>
              <p>
                <strong>Account Created:</strong> {new Date(selectedUser.createdAt).toLocaleString()}
              </p>
              <p>
                <strong>Status:</strong> {selectedUser.isActive ? 'Active' : 'Suspended'}
              </p>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 bg-volt-primary text-white rounded-lg text-xs font-semibold hover:bg-emerald-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
