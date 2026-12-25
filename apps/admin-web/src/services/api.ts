const API_BASE = '/api';

export const getAuthToken = () => localStorage.getItem('voltshare_admin_token') || '';
export const setAuthToken = (token: string) => localStorage.setItem('voltshare_admin_token', token);
export const removeAuthToken = () => localStorage.removeItem('voltshare_admin_token');

const authHeaders = () => {
  const token = getAuthToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Auth
  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    if (data.token) setAuthToken(data.token);
    return data;
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  // Admin Overview & Analytics
  async getOverview() {
    const res = await fetch(`${API_BASE}/admin/overview`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  async getAnalytics() {
    const res = await fetch(`${API_BASE}/admin/analytics`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  // User Management
  async getUsers(params: { role?: string; search?: string; status?: string } = {}) {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`${API_BASE}/admin/users?${query}`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  async toggleUserStatus(id: string) {
    const res = await fetch(`${API_BASE}/admin/users/${id}/toggle-status`, {
      method: 'PATCH',
      headers: authHeaders(),
    });
    return res.json();
  },

  // Charger Management
  async getChargers(params: { approvalStatus?: string; search?: string } = {}) {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`${API_BASE}/admin/chargers?${query}`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  async updateChargerApproval(id: string, data: { isApproved?: boolean; isActive?: boolean }) {
    const res = await fetch(`${API_BASE}/admin/chargers/${id}/approval`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Bookings
  async getBookings(params: { status?: string; search?: string } = {}) {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`${API_BASE}/admin/bookings?${query}`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  // Transactions
  async getTransactions() {
    const res = await fetch(`${API_BASE}/admin/transactions`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  // Commission Settings
  async getCommissionSettings() {
    const res = await fetch(`${API_BASE}/admin/commission`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  async updateCommissionSettings(settings: {
    platformCommissionRate: number;
    minimumPayoutAmount: number;
    allowInstantBooking: boolean;
    autoApproveChargers: boolean;
  }) {
    const res = await fetch(`${API_BASE}/admin/commission`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(settings),
    });
    return res.json();
  },

  // Export CSV
  async downloadReport(type: 'revenue' | 'bookings' | 'users') {
    const token = getAuthToken();
    const res = await fetch(`${API_BASE}/admin/reports/export?type=${type}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voltshare_${type}_report.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  },
};
