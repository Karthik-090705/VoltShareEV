import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { OverviewPage } from './pages/OverviewPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { UsersPage } from './pages/UsersPage';
import { ChargersPage } from './pages/ChargersPage';
import { BookingsPage } from './pages/BookingsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { RevenuePage } from './pages/RevenuePage';
import { CommissionPage } from './pages/CommissionPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { LoginPage } from './pages/LoginPage';
import { getAuthToken, removeAuthToken, api } from './services/api';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState('overview');
  const [user, setUser] = useState<any | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      api
        .getMe()
        .then((res) => {
          if (res.success && res.user && res.user.role === 'SUPER_ADMIN') {
            setUser(res.user);
          } else {
            removeAuthToken();
          }
        })
        .catch(() => removeAuthToken())
        .finally(() => setCheckingAuth(false));
    } else {
      setCheckingAuth(false);
    }
  }, []);

  const handleLogout = () => {
    removeAuthToken();
    setUser(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginPage onSuccess={(u) => setUser(u)} />;
  }

  const tabTitles: Record<string, string> = {
    overview: 'Ecosystem Overview & Telemetry',
    analytics: 'Analytics & Network Growth',
    users: 'Registered Users',
    owners: 'Charger Givers & Station Owners',
    chargers: 'Charging Stations & Hardware',
    bookings: 'Charging Bookings & Sessions',
    transactions: 'Financial Ledger & Payments',
    revenue: 'Platform Revenue & Sales',
    commission: 'Monetization & Commission Rules',
    reports: 'Compliance & Export Reports',
    reviews: 'Community Reviews & Ratings',
    settings: 'Integrations & System Settings',
  };

  return (
    <div className="min-h-screen bg-volt-surface flex">
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={(tab) => setCurrentTab(tab)}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <Header title={tabTitles[currentTab] || 'VoltShare Admin'} adminName={user.name} />

        <main className="flex-1 pb-16">
          {currentTab === 'overview' && <OverviewPage />}
          {currentTab === 'analytics' && <AnalyticsPage />}
          {currentTab === 'users' && <UsersPage />}
          {currentTab === 'owners' && <UsersPage filterRole="CHARGER_GIVER" />}
          {currentTab === 'chargers' && <ChargersPage />}
          {currentTab === 'bookings' && <BookingsPage />}
          {currentTab === 'transactions' && <TransactionsPage />}
          {currentTab === 'revenue' && <RevenuePage />}
          {currentTab === 'commission' && <CommissionPage />}
          {currentTab === 'reports' && <ReportsPage />}
          {currentTab === 'reviews' && <OverviewPage />}
          {currentTab === 'settings' && <SettingsPage />}
        </main>
      </div>
    </div>
  );
};

export default App;
