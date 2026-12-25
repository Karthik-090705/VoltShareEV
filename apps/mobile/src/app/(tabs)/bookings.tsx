import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { mobileApi } from '../../services/api';
import { COLORS } from '../../constants/theme';

export default function BookingsScreen() {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);

  const loadBookings = async () => {
    try {
      const res = await mobileApi.getMyBookings();
      if (res.success && res.bookings) {
        setBookings(res.bookings);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadBookings();
  };

  const handlePay = async (booking: any) => {
    try {
      setPayingId(booking._id);
      // Simulate Razorpay payment confirmation
      const res = await mobileApi.verifyPayment({
        bookingId: booking._id,
        isSimulated: true,
        paymentMethod: 'Razorpay UPI / NetBanking',
      });

      if (res.success) {
        Alert.alert(
          'Payment Successful! 🎉',
          `Your booking #${booking.bookingCode} is now CONFIRMED. Your host has been notified.`
        );
        loadBookings();
      }
    } catch (err: any) {
      Alert.alert('Payment Error', err.message || 'Payment could not be processed.');
    } finally {
      setPayingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Charging Bookings</Text>
        <Text style={styles.headerSub}>Manage scheduled slots and unlocked station locations</Text>
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      ) : bookings.length === 0 ? (
        <View style={styles.centerBox}>
          <MaterialIcons name="event-busy" size={48} color="#cbd5e1" />
          <Text style={styles.emptyTitle}>No Bookings Yet</Text>
          <Text style={styles.emptySub}>
            Find a nearby charging station and send a request to a community host.
          </Text>
          <TouchableOpacity
            style={styles.exploreBtn}
            onPress={() => router.push('/(tabs)/map')}
          >
            <Text style={styles.exploreBtnText}>Find Stations on Map</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
        >
          {bookings.map((b) => {
            const isAccepted = b.status === 'ACCEPTED';
            const isConfirmed = b.status === 'CONFIRMED';
            const isPending = b.status === 'PENDING';
            const isCompleted = b.status === 'COMPLETED';

            return (
              <View key={b._id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View>
                    <Text style={styles.codeText}>{b.bookingCode}</Text>
                    <Text style={styles.stationName}>{b.chargerId?.name || 'Charging Station'}</Text>
                  </View>

                  <View
                    style={[
                      styles.statusPill,
                      isConfirmed && styles.statusConfirmed,
                      isAccepted && styles.statusAccepted,
                      isPending && styles.statusPending,
                      isCompleted && styles.statusCompleted,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        isConfirmed && styles.statusTextConfirmed,
                        isAccepted && styles.statusTextAccepted,
                        isPending && styles.statusTextPending,
                        isCompleted && styles.statusTextCompleted,
                      ]}
                    >
                      {b.status}
                    </Text>
                  </View>
                </View>

                {/* Date & Time Slot */}
                <View style={styles.timeRow}>
                  <MaterialIcons name="calendar-today" size={14} color={COLORS.textSecondary} />
                  <Text style={styles.timeText}>
                    {b.bookingDate} • {b.startTime} - {b.endTime} ({b.durationHours} hrs)
                  </Text>
                </View>

                {/* Location Privacy & Address Section */}
                <View style={styles.locationContainer}>
                  <MaterialIcons
                    name={isAccepted || isConfirmed || isCompleted ? 'lock-open' : 'lock'}
                    size={16}
                    color={isAccepted || isConfirmed || isCompleted ? COLORS.primary : '#94a3b8'}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locHead}>
                      {isAccepted || isConfirmed || isCompleted
                        ? 'Confirmed Station Location (Unlocked)'
                        : 'Station Location (Protected)'}
                    </Text>
                    <Text style={styles.locBody}>
                      {b.chargerAddress?.street || 'Exact address will unlock upon host acceptance.'},{' '}
                      {b.chargerAddress?.city || 'Austin'}, {b.chargerAddress?.state || 'TX'}
                    </Text>
                  </View>
                </View>

                {/* Financial Summary */}
                <View style={styles.costRow}>
                  <Text style={styles.costLabel}>Gross Total ({b.estimatedKwh} kWh est.)</Text>
                  <Text style={styles.costVal}>${b.grossAmount?.toFixed(2)}</Text>
                </View>

                {/* Action Buttons based on status */}
                {isAccepted && (
                  <View style={styles.actionWrap}>
                    <View style={styles.acceptedBanner}>
                      <MaterialIcons name="check-circle" size={16} color={COLORS.primary} />
                      <Text style={styles.acceptedBannerText}>
                        Host accepted! Pay now to lock in your charging spot.
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.payBtn}
                      disabled={payingId === b._id}
                      onPress={() => handlePay(b)}
                    >
                      {payingId === b._id ? (
                        <ActivityIndicator color="#ffffff" size="small" />
                      ) : (
                        <>
                          <MaterialIcons name="payment" size={18} color="#ffffff" />
                          <Text style={styles.payBtnText}>Pay & Confirm (${b.grossAmount?.toFixed(2)})</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                )}

                {isConfirmed && (
                  <View style={styles.confirmedWrap}>
                    <TouchableOpacity
                      style={styles.navBtn}
                      onPress={() => {
                        Alert.alert(
                          'Google Maps Navigation',
                          `Navigating to: ${b.chargerAddress?.street}, ${b.chargerAddress?.city}`
                        );
                      }}
                    >
                      <MaterialIcons name="directions" size={16} color={COLORS.primary} />
                      <Text style={styles.navBtnText}>Open Navigation in Google Maps</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.obsidian,
    marginTop: 12,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 260,
  },
  exploreBtn: {
    marginTop: 20,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
  },
  exploreBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  codeText: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  stationName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.obsidian,
    marginTop: 1,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  statusConfirmed: {
    backgroundColor: 'rgba(0, 105, 72, 0.1)',
  },
  statusAccepted: {
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
  },
  statusPending: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
  },
  statusCompleted: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.textSecondary,
  },
  statusTextConfirmed: {
    color: COLORS.primary,
  },
  statusTextAccepted: {
    color: '#9333ea',
  },
  statusTextPending: {
    color: '#d97706',
  },
  statusTextCompleted: {
    color: '#2563eb',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  locationContainer: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#f8f9ff',
    padding: 12,
    borderRadius: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  locHead: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  locBody: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  costLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  costVal: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  actionWrap: {
    marginTop: 12,
    gap: 8,
  },
  acceptedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 105, 72, 0.08)',
    padding: 10,
    borderRadius: 12,
  },
  acceptedBannerText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
    flex: 1,
  },
  payBtn: {
    height: 46,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  payBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  confirmedWrap: {
    marginTop: 12,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 105, 72, 0.08)',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 105, 72, 0.2)',
  },
  navBtnText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
});
