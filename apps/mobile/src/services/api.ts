import Constants from 'expo-constants';
import { Platform } from 'react-native';

// API Client for VoltShare Mobile
const getApiBase = () => {
  // Automatically detect host computer LAN IP when running on physical device with Expo Go
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return `http://${ip}:5000/api`;
  }
  // Android Emulator loopback alias
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }
  // iOS Simulator & Web local
  return 'http://localhost:5000/api';
};

const API_BASE = getApiBase();

let cachedToken = '';

export const getStoredToken = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage.getItem('voltshare_mobile_token') || cachedToken;
  }
  return cachedToken;
};

export const setStoredToken = (token: string) => {
  cachedToken = token;
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.setItem('voltshare_mobile_token', token);
  }
};

export const clearStoredToken = () => {
  cachedToken = '';
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem('voltshare_mobile_token');
  }
};

const authHeaders = () => {
  const token = getStoredToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const mobileApi = {
  // Auth
  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    if (data.token) setStoredToken(data.token);
    return data;
  },

  async register(name: string, email: string, password: string, role: string, phoneNumber?: string) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role, phoneNumber }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Registration failed');
    if (data.token) setStoredToken(data.token);
    return data;
  },

  async getMe() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  async switchRole() {
    const res = await fetch(`${API_BASE}/auth/switch-role`, {
      method: 'POST',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (data.token) setStoredToken(data.token);
    return data;
  },

  // Chargers
  async getNearbyChargers(params: {
    latitude?: number;
    longitude?: number;
    radiusMiles?: number;
    connectorType?: string;
    minPowerKw?: number;
    maxPricePerKwh?: number;
    isPrivate?: boolean;
    search?: string;
  } = {}) {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`${API_BASE}/chargers/nearby?${query}`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  async getChargerById(id: string) {
    const res = await fetch(`${API_BASE}/chargers/${id}`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  // Bookings
  async createBooking(data: {
    chargerId: string;
    vehicleDetails?: any;
    bookingDate: string;
    startTime: string;
    durationHours: number;
  }) {
    const res = await fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async getMyBookings() {
    const res = await fetch(`${API_BASE}/bookings/my-bookings`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  // Host Mode
  async getHostDashboard() {
    const res = await fetch(`${API_BASE}/host/dashboard`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  async getHostChargers() {
    const res = await fetch(`${API_BASE}/host/chargers`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  async createCharger(data: any) {
    const res = await fetch(`${API_BASE}/chargers`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  async toggleChargerActive(id: string) {
    const res = await fetch(`${API_BASE}/chargers/${id}/toggle-active`, {
      method: 'PATCH',
      headers: authHeaders(),
    });
    return res.json();
  },

  async deleteCharger(id: string) {
    const res = await fetch(`${API_BASE}/chargers/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    return res.json();
  },

  async requestPayout(amount: number, bankDetails?: any) {
    const res = await fetch(`${API_BASE}/host/payouts`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ amount, bankDetails }),
    });
    return res.json();
  },

  async getPayouts() {
    const res = await fetch(`${API_BASE}/host/payouts`, {
      headers: authHeaders(),
    });
    return res.json();
  },

  async getHostRequests(status?: string) {
    const url = status && status !== 'ALL' ? `${API_BASE}/bookings/host-requests?status=${status}` : `${API_BASE}/bookings/host-requests`;
    const res = await fetch(url, {
      headers: authHeaders(),
    });
    return res.json();
  },

  async acceptRequest(id: string) {
    const res = await fetch(`${API_BASE}/bookings/${id}/accept`, {
      method: 'PATCH',
      headers: authHeaders(),
    });
    return res.json();
  },

  async rejectRequest(id: string, reason?: string) {
    const res = await fetch(`${API_BASE}/bookings/${id}/reject`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ reason }),
    });
    return res.json();
  },

  // Payments
  async createPaymentOrder(bookingId: string) {
    const res = await fetch(`${API_BASE}/payments/create-order`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ bookingId }),
    });
    return res.json();
  },

  async verifyPayment(data: {
    bookingId: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
    isSimulated?: boolean;
    paymentMethod?: string;
  }) {
    const res = await fetch(`${API_BASE}/payments/verify`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Reviews
  async submitReview(bookingId: string, rating: number, comment: string) {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ bookingId, rating, comment }),
    });
    return res.json();
  },

  async getStationReviews(chargerId: string) {
    const res = await fetch(`${API_BASE}/reviews/charger/${chargerId}`, {
      headers: authHeaders(),
    });
    return res.json();
  },
};
