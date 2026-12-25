import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../constants/theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, switchRole } = useAuth();

  const handleLogout = () => {
    logout();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.headerTitle}>Account & Profile</Text>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <Image
            source={{
              uri:
                user?.avatarUrl ||
                'https://api.dicebear.com/7.x/avataaars/svg?seed=voltshare',
            }}
            style={styles.avatar}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{user?.name || 'Driver'}</Text>
            <Text style={styles.userEmail}>{user?.email}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>
                {user?.role === 'CHARGER_GIVER' ? 'Charger Owner (Host)' : 'EV Driver (Borrower)'}
              </Text>
            </View>
          </View>
        </View>

        {/* Switch Role Option */}
        <TouchableOpacity style={styles.switchCard} onPress={switchRole}>
          <View style={styles.switchIcon}>
            <MaterialIcons name="swap-horiz" size={24} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchTitle}>
              Switch to {user?.role === 'CHARGER_GIVER' ? 'Driver / Borrower' : 'Host / Charger Giver'}
            </Text>
            <Text style={styles.switchSub}>
              Instantly toggle between finding chargers and sharing your own.
            </Text>
          </View>
          <MaterialIcons name="chevron-right" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>

        {/* Account Details & Vehicle */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Registered EV Vehicles</Text>
          <View style={styles.vehicleItem}>
            <MaterialIcons name="directions-car" size={24} color={COLORS.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.vehicleName}>Tesla Model 3 Long Range</Text>
              <Text style={styles.vehicleSpec}>75 kWh Battery • Tesla NACS / CCS2 • TX-ELN-33</Text>
            </View>
          </View>
        </View>

        {/* Settings Links */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <TouchableOpacity style={styles.menuRow}>
            <MaterialIcons name="notifications" size={20} color={COLORS.textSecondary} />
            <Text style={styles.menuText}>Push Notifications</Text>
            <MaterialIcons name="chevron-right" size={20} color="#cbd5e1" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuRow}>
            <MaterialIcons name="security" size={20} color={COLORS.textSecondary} />
            <Text style={styles.menuText}>Location Privacy Settings</Text>
            <MaterialIcons name="chevron-right" size={20} color="#cbd5e1" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuRow}>
            <MaterialIcons name="payment" size={20} color={COLORS.textSecondary} />
            <Text style={styles.menuText}>Payment Methods & Razorpay</Text>
            <MaterialIcons name="chevron-right" size={20} color="#cbd5e1" />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <MaterialIcons name="logout" size={18} color="#ef4444" />
          <Text style={styles.logoutText}>Sign Out of VoltShare</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  userEmail: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  roleBadge: {
    backgroundColor: 'rgba(0, 105, 72, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(0, 105, 72, 0.05)',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 105, 72, 0.15)',
  },
  switchIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  switchSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.obsidian,
    marginBottom: 4,
  },
  vehicleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f8f9ff',
    padding: 12,
    borderRadius: 14,
  },
  vehicleName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  vehicleSpec: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  menuText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.obsidian,
    fontWeight: '500',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fee2e2',
    paddingVertical: 12,
    borderRadius: 16,
    marginTop: 8,
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '700',
  },
});
