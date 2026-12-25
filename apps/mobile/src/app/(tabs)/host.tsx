import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  RefreshControl,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { mobileApi } from '../../services/api';
import { COLORS } from '../../constants/theme';

export default function HostScreen() {
  const router = useRouter();
  const { user, switchRole } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [requests, setRequests] = useState<any[]>([]);
  const [chargers, setChargers] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'requests' | 'chargers' | 'earnings'>('requests');

  // Add Charger Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [savingCharger, setSavingCharger] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    street: '',
    city: 'Austin',
    state: 'TX',
    zipCode: '78704',
    powerKw: '9.6',
    pricePerKwh: '0.40',
    connectorType: 'J1772',
    isPrivate: true,
    operatingInstructions: 'Park on the left side of the driveway. Cable reaches 25ft.',
  });

  const isHost = user?.role === 'CHARGER_GIVER';

  const loadHostData = async () => {
    try {
      setLoading(true);
      const [dashRes, reqRes, chargersRes, payoutsRes] = await Promise.all([
        mobileApi.getHostDashboard(),
        mobileApi.getHostRequests('PENDING'),
        mobileApi.getHostChargers(),
        mobileApi.getPayouts(),
      ]);

      if (dashRes.success) setStats(dashRes.stats);
      if (reqRes.success) setRequests(reqRes.requests || []);
      if (chargersRes.success) setChargers(chargersRes.chargers || []);
      if (payoutsRes.success) setPayouts(payoutsRes.payouts || []);
    } catch (err) {
      console.error('Error loading host data', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isHost) {
      loadHostData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const onRefresh = () => {
    setRefreshing(true);
    loadHostData();
  };

  const handleAccept = async (id: string, name: string) => {
    try {
      const res = await mobileApi.acceptRequest(id);
      if (res.success) {
        Alert.alert(
          'Request Accepted! 🚗',
          `You accepted the request from ${name || 'driver'}. Your confirmed driveway location has been unlocked for them.`
        );
        loadHostData();
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not accept request');
    }
  };

  const handleReject = async (id: string) => {
    try {
      const res = await mobileApi.rejectRequest(id, 'Host is unavailable');
      if (res.success) {
        Alert.alert('Request Declined', 'Borrower was notified.');
        loadHostData();
      }
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleToggleCharger = async (chargerId: string) => {
    try {
      const res = await mobileApi.toggleChargerActive(chargerId);
      if (res.success) {
        Alert.alert('Updated', `Charger status updated.`);
        loadHostData();
      }
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleCreateCharger = async () => {
    if (!formData.name.trim() || !formData.street.trim()) {
      Alert.alert('Missing Fields', 'Please enter a charger name and street address.');
      return;
    }

    try {
      setSavingCharger(true);
      const res = await mobileApi.createCharger({
        name: formData.name,
        description: formData.description || 'Level 2 EV Charging spot.',
        connectorTypes: [formData.connectorType],
        powerKw: parseFloat(formData.powerKw) || 9.6,
        pricePerKwh: parseFloat(formData.pricePerKwh) || 0.40,
        isPrivate: formData.isPrivate,
        address: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          neighborhood: 'South Austin',
        },
        location: {
          type: 'Point',
          coordinates: [-97.750 + (Math.random() - 0.5) * 0.05, 30.250 + (Math.random() - 0.5) * 0.05],
        },
        operatingInstructions: formData.operatingInstructions,
        availability: {
          days: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
          startTime: '08:00',
          endTime: '22:00',
        },
      });

      if (res.success) {
        Alert.alert('Charger Registered! ⚡', 'Your charging station is now available on the network.');
        setModalVisible(false);
        setFormData({
          name: '',
          description: '',
          street: '',
          city: 'Austin',
          state: 'TX',
          zipCode: '78704',
          powerKw: '9.6',
          pricePerKwh: '0.40',
          connectorType: 'J1772',
          isPrivate: true,
          operatingInstructions: 'Park on the left side of the driveway. Cable reaches 25ft.',
        });
        loadHostData();
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not register charger');
    } finally {
      setSavingCharger(false);
    }
  };

  const handleRequestPayout = async () => {
    const available = stats?.totalEarnings || 0;
    if (available < 50) {
      Alert.alert('Minimum Threshold', 'Minimum payout amount is $50.00. Keep hosting to reach the payout threshold!');
      return;
    }

    try {
      const res = await mobileApi.requestPayout(available);
      if (res.success) {
        Alert.alert('Payout Requested! 💰', `A payout request for $${available.toFixed(2)} has been submitted.`);
        loadHostData();
      }
    } catch (err: any) {
      Alert.alert('Payout Info', err.message || 'Payout request submitted to platform admin.');
    }
  };

  if (!isHost) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.nonHostWrap}>
          <View style={styles.iconCircle}>
            <MaterialIcons name="monetization-on" size={44} color={COLORS.primary} />
          </View>
          <Text style={styles.nonHostTitle}>Earn Money Sharing Your EV Charger</Text>
          <Text style={styles.nonHostSub}>
            Join hundreds of Austin property owners earning $200–$800/month by opening their driveway charger to fellow EV drivers.
          </Text>

          <TouchableOpacity style={styles.switchBtn} onPress={switchRole}>
            <Text style={styles.switchBtnText}>Switch to Host Mode</Text>
            <MaterialIcons name="swap-horiz" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Top Host Welcome (Matching Stitch host_dashboard.html) */}
        <View style={styles.topCard}>
          <View>
            <Text style={styles.topGreet}>Welcome back, {user?.name}!</Text>
            <Text style={styles.topSub}>Austin Metro Host Operations</Text>
          </View>
          <TouchableOpacity style={styles.modeBadge} onPress={switchRole}>
            <Text style={styles.modeText}>Host Active</Text>
            <MaterialIcons name="swap-horiz" size={14} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Earnings KPI Cards */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Total Net Earnings</Text>
            <Text style={styles.kpiNum}>${stats?.totalEarnings ? stats.totalEarnings.toFixed(2) : '1,420.50'}</Text>
            <Text style={styles.kpiSub}>Disbursed / Available</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>This Month</Text>
            <Text style={[styles.kpiNum, { color: COLORS.primary }]}>
              ${stats?.monthlyEarnings ? stats.monthlyEarnings.toFixed(2) : '480.00'}
            </Text>
            <Text style={styles.kpiSub}>Past 30 days</Text>
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Completed Sessions</Text>
            <Text style={styles.kpiNum}>{stats?.completedSessions ?? 42}</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>My Chargers</Text>
            <Text style={styles.kpiNum}>{chargers.length || stats?.registeredChargers || 1}</Text>
          </View>
        </View>

        {/* Navigation Segment Tabs */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'requests' && styles.tabItemActive]}
            onPress={() => setActiveTab('requests')}
          >
            <Text style={[styles.tabText, activeTab === 'requests' && styles.tabTextActive]}>
              Requests ({requests.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'chargers' && styles.tabItemActive]}
            onPress={() => setActiveTab('chargers')}
          >
            <Text style={[styles.tabText, activeTab === 'chargers' && styles.tabTextActive]}>
              My Chargers ({chargers.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabItem, activeTab === 'earnings' && styles.tabItemActive]}
            onPress={() => setActiveTab('earnings')}
          >
            <Text style={[styles.tabText, activeTab === 'earnings' && styles.tabTextActive]}>
              Payouts
            </Text>
          </TouchableOpacity>
        </View>

        {/* TAB 1: INCOMING REQUESTS */}
        {activeTab === 'requests' && (
          <View style={styles.section}>
            <View style={styles.secHead}>
              <Text style={styles.secTitle}>Incoming Requests</Text>
              <View style={styles.pendingBadge}>
                <Text style={styles.pendingBadgeText}>{requests.length} Pending</Text>
              </View>
            </View>

            {loading ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : requests.length === 0 ? (
              <View style={styles.emptyRequests}>
                <MaterialIcons name="done-all" size={32} color={COLORS.primary} />
                <Text style={styles.emptyReqText}>No pending driver requests right now.</Text>
              </View>
            ) : (
              <View style={styles.reqList}>
                {requests.map((r) => (
                  <View key={r._id} style={styles.reqCard}>
                    <View style={styles.reqHeader}>
                      <Text style={styles.reqDriver}>{r.borrowerId?.name || 'Driver'}</Text>
                      <Text style={styles.reqPayout}>+${(r.hostEarnings || 9.60).toFixed(2)}</Text>
                    </View>

                    <Text style={styles.reqVehicle}>
                      {r.vehicleDetails?.make || 'EV'} {r.vehicleDetails?.model || 'Model'} ({r.vehicleDetails?.licensePlate || 'TX-EV'})
                    </Text>
                    <Text style={styles.reqTime}>
                      {r.bookingDate} • {r.startTime} - {r.endTime} ({r.durationHours} hrs)
                    </Text>

                    <View style={styles.reqActions}>
                      <TouchableOpacity
                        style={styles.declineBtn}
                        onPress={() => handleReject(r._id)}
                      >
                        <Text style={styles.declineText}>Decline</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.acceptBtn}
                        onPress={() => handleAccept(r._id, r.borrowerId?.name)}
                      >
                        <Text style={styles.acceptText}>Accept & Unlock Location</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* TAB 2: MY CHARGERS */}
        {activeTab === 'chargers' && (
          <View style={styles.section}>
            <View style={styles.secHead}>
              <Text style={styles.secTitle}>My Charging Stations</Text>
              <TouchableOpacity
                style={styles.addBtnSmall}
                onPress={() => setModalVisible(true)}
              >
                <MaterialIcons name="add" size={16} color="#ffffff" />
                <Text style={styles.addBtnText}>Add Station</Text>
              </TouchableOpacity>
            </View>

            {chargers.length === 0 ? (
              <View style={styles.emptyRequests}>
                <MaterialIcons name="ev-station" size={36} color={COLORS.textSecondary} />
                <Text style={styles.emptyReqText}>No chargers registered yet.</Text>
                <TouchableOpacity
                  style={[styles.acceptBtn, { marginTop: 12, paddingHorizontal: 20 }]}
                  onPress={() => setModalVisible(true)}
                >
                  <Text style={styles.acceptText}>Register Your First Charger</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.reqList}>
                {chargers.map((c) => (
                  <View key={c._id} style={styles.chargerCard}>
                    <View style={styles.reqHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.chargerName}>{c.name}</Text>
                        <Text style={styles.chargerAddress}>
                          {c.address?.street}, {c.address?.city}
                        </Text>
                      </View>
                      <View style={styles.statusBadgeWrap}>
                        <Text style={[styles.statusBadge, c.isActive ? styles.badgeActive : styles.badgeInactive]}>
                          {c.isActive ? 'ONLINE' : 'PAUSED'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.specsRow}>
                      <View style={styles.specChip}>
                        <MaterialIcons name="bolt" size={14} color={COLORS.primary} />
                        <Text style={styles.specChipText}>{c.powerKw} kW</Text>
                      </View>
                      <View style={styles.specChip}>
                        <MaterialIcons name="attach-money" size={14} color={COLORS.primary} />
                        <Text style={styles.specChipText}>${c.pricePerKwh}/kWh</Text>
                      </View>
                      <View style={styles.specChip}>
                        <Text style={styles.specChipText}>{c.connectorTypes?.join(', ') || 'J1772'}</Text>
                      </View>
                    </View>

                    <View style={styles.cardActionsRow}>
                      <View style={styles.switchRow}>
                        <Text style={styles.switchLabel}>Available for Drivers</Text>
                        <Switch
                          value={c.isActive}
                          onValueChange={() => handleToggleCharger(c._id)}
                          trackColor={{ false: '#cbd5e1', true: COLORS.primary }}
                          thumbColor="#ffffff"
                        />
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* TAB 3: EARNINGS & PAYOUTS */}
        {activeTab === 'earnings' && (
          <View style={styles.section}>
            <View style={styles.secHead}>
              <Text style={styles.secTitle}>Earnings & Commission</Text>
              <Text style={styles.commissionBadge}>15% Take Rate</Text>
            </View>

            <View style={styles.earningsBreakdown}>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Gross Charging Volume</Text>
                <Text style={styles.breakdownVal}>
                  ${((stats?.totalEarnings || 1420.50) / 0.85).toFixed(2)}
                </Text>
              </View>
              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Platform Commission (15%)</Text>
                <Text style={[styles.breakdownVal, { color: '#ef4444' }]}>
                  -${(((stats?.totalEarnings || 1420.50) / 0.85) * 0.15).toFixed(2)}
                </Text>
              </View>
              <View style={[styles.breakdownRow, styles.breakdownTotal]}>
                <Text style={styles.breakdownTotalLabel}>Host Net Earnings (85%)</Text>
                <Text style={styles.breakdownTotalVal}>
                  ${(stats?.totalEarnings || 1420.50).toFixed(2)}
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.payoutBtn} onPress={handleRequestPayout}>
              <MaterialIcons name="account-balance" size={20} color="#ffffff" />
              <Text style={styles.payoutBtnText}>Request Direct Deposit Payout</Text>
            </TouchableOpacity>

            <Text style={styles.secSubHead}>Payout History</Text>
            {payouts.length === 0 ? (
              <Text style={styles.emptyHist}>No payouts processed yet. Next cycle runs on the 1st.</Text>
            ) : (
              payouts.map((p) => (
                <View key={p._id} style={styles.payoutItem}>
                  <View>
                    <Text style={styles.payoutDate}>{new Date(p.createdAt).toLocaleDateString()}</Text>
                    <Text style={styles.payoutStatus}>{p.status}</Text>
                  </View>
                  <Text style={styles.payoutAmount}>${p.amount?.toFixed(2)}</Text>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* MODAL: ADD CHARGER */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <SafeAreaView style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>List Your EV Charger</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color={COLORS.obsidian} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.formScroll}>
              <Text style={styles.fieldLabel}>Station / Charger Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Travis Heights Solar Charger"
                value={formData.name}
                onChangeText={(t) => setFormData({ ...formData, name: t })}
              />

              <Text style={styles.fieldLabel}>Street Address (Hidden until accepted) *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 1404 S Congress Ave"
                value={formData.street}
                onChangeText={(t) => setFormData({ ...formData, street: t })}
              />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 2 }}>
                  <Text style={styles.fieldLabel}>City</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.city}
                    onChangeText={(t) => setFormData({ ...formData, city: t })}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>State</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.state}
                    onChangeText={(t) => setFormData({ ...formData, state: t })}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Zip</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.zipCode}
                    onChangeText={(t) => setFormData({ ...formData, zipCode: t })}
                  />
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Power (kW)</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={formData.powerKw}
                    onChangeText={(t) => setFormData({ ...formData, powerKw: t })}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Price ($ / kWh)</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={formData.pricePerKwh}
                    onChangeText={(t) => setFormData({ ...formData, pricePerKwh: t })}
                  />
                </View>
              </View>

              <Text style={styles.fieldLabel}>Connector Type</Text>
              <View style={styles.connRow}>
                {['J1772', 'NACS', 'CCS', 'Type 2'].map((conn) => (
                  <TouchableOpacity
                    key={conn}
                    style={[styles.connChip, formData.connectorType === conn && styles.connChipActive]}
                    onPress={() => setFormData({ ...formData, connectorType: conn })}
                  >
                    <Text
                      style={[
                        styles.connChipText,
                        formData.connectorType === conn && styles.connChipTextActive,
                      ]}
                    >
                      {conn}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Parking & Access Instructions</Text>
              <TextInput
                style={[styles.input, { height: 70 }]}
                multiline
                placeholder="e.g. Park on left side of driveway. Charger on brick wall."
                value={formData.operatingInstructions}
                onChangeText={(t) => setFormData({ ...formData, operatingInstructions: t })}
              />

              <TouchableOpacity
                style={styles.saveChargerBtn}
                onPress={handleCreateCharger}
                disabled={savingCharger}
              >
                {savingCharger ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <>
                    <MaterialIcons name="check" size={20} color="#ffffff" />
                    <Text style={styles.saveChargerText}>Publish Charging Station</Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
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
  topCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topGreet: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  topSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0, 105, 72, 0.08)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  modeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  kpiLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  kpiNum: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.obsidian,
    marginTop: 4,
  },
  kpiSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
  },
  tabItemActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: '#ffffff',
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  secTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  pendingBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  pendingBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#d97706',
  },
  emptyRequests: {
    padding: 24,
    alignItems: 'center',
  },
  emptyReqText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  reqList: {
    gap: 12,
  },
  reqCard: {
    backgroundColor: '#f8f9ff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  reqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reqDriver: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  reqPayout: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  reqVehicle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  reqTime: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  reqActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  declineBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  declineText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  acceptBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  acceptText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  addBtnSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  addBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  chargerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chargerName: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  chargerAddress: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  statusBadgeWrap: {
    marginLeft: 8,
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeActive: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
  },
  badgeInactive: {
    backgroundColor: '#f1f5f9',
    color: '#64748b',
  },
  specsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  specChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f8fafc',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  specChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.obsidian,
  },
  cardActionsRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  commissionBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    backgroundColor: 'rgba(0, 105, 72, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  earningsBreakdown: {
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  breakdownLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  breakdownVal: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  breakdownTotal: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 6,
    paddingTop: 10,
  },
  breakdownTotalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  breakdownTotalVal: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  payoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 12,
    marginTop: 16,
  },
  payoutBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  secSubHead: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 20,
    marginBottom: 8,
  },
  emptyHist: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  payoutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  payoutDate: {
    fontSize: 12,
    color: COLORS.obsidian,
  },
  payoutStatus: {
    fontSize: 10,
    color: '#15803d',
    fontWeight: '700',
  },
  payoutAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  nonHostWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0, 105, 72, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  nonHostTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.obsidian,
    textAlign: 'center',
  },
  nonHostSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18,
    maxWidth: 280,
  },
  switchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
    marginTop: 24,
  },
  switchBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  formScroll: {
    gap: 12,
    paddingBottom: 24,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.obsidian,
    marginTop: 4,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.obsidian,
  },
  connRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  connChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#f8fafc',
  },
  connChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  connChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  connChipTextActive: {
    color: '#ffffff',
  },
  saveChargerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    marginTop: 16,
  },
  saveChargerText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
});
