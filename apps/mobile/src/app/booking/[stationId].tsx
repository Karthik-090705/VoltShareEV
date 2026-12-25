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
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { mobileApi } from '../../services/api';
import { COLORS } from '../../constants/theme';

export default function ChargingRequestScreen() {
  const { stationId } = useLocalSearchParams();
  const router = useRouter();

  const [charger, setCharger] = useState<any>(null);
  const [selectedDay, setSelectedDay] = useState(0); // 0 = Today, 1 = Tomorrow, etc.
  const [startTime, setStartTime] = useState('14:00');
  const [durationHours, setDurationHours] = useState(2);
  const [selectedVehicle, setSelectedVehicle] = useState('Tesla Model 3');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Generate next 5 days
  const days = Array.from({ length: 5 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      index: i,
      dayName: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateNum: d.getDate(),
      monthName: d.toLocaleDateString('en-US', { month: 'short' }),
      dateString: d.toISOString().split('T')[0],
    };
  });

  useEffect(() => {
    if (stationId) {
      mobileApi.getChargerById(stationId as string).then((res) => {
        if (res.success) setCharger(res.charger);
        setLoading(false);
      });
    }
  }, [stationId]);

  if (loading || !charger) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="small" color={COLORS.primary} />
      </View>
    );
  }

  // Calculations matching prompt
  const powerKw = charger.powerKw || 11.5;
  const pricePerKwh = charger.pricePerKwh || 0.32;
  const estimatedKwh = Math.round(durationHours * powerKw * 0.85 * 10) / 10;
  const subtotal = Math.round(estimatedKwh * pricePerKwh * 100) / 100;
  const platformFee = Math.round(subtotal * 0.15 * 100) / 100;
  const totalAmount = subtotal;

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const bookingDate = days[selectedDay].dateString;

      const res = await mobileApi.createBooking({
        chargerId: charger._id || charger.id,
        bookingDate,
        startTime,
        durationHours,
        vehicleDetails: {
          make: selectedVehicle.split(' ')[0] || 'Tesla',
          model: selectedVehicle.split(' ').slice(1).join(' ') || 'Model 3',
          licensePlate: 'TX-EV-789',
        },
      });

      if (res.success) {
        Alert.alert(
          'Request Submitted! ⚡',
          `Your charging request has been delivered to ${charger.hostId?.name || 'the host'}. You will receive a notification as soon as they accept.`,
          [
            {
              text: 'View My Bookings',
              onPress: () => router.replace('/(tabs)/bookings'),
            },
          ]
        );
      }
    } catch (err: any) {
      Alert.alert('Booking Error', err.message || 'Could not submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={20} color={COLORS.obsidian} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Schedule Charging Slot</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Station Summary Snippet */}
        <View style={styles.stationCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.stationName}>{charger.name}</Text>
            <Text style={styles.stationSub}>
              {charger.powerKw} kW Level 2 • ${charger.pricePerKwh}/kWh • {charger.address?.neighborhood || charger.address?.city}
            </Text>
          </View>
        </View>

        {/* 1. Date Selector Cards (Matching Stitch charging_request.html) */}
        <View style={styles.section}>
          <Text style={styles.secTitle}>1. Select Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayScroll}>
            {days.map((d) => {
              const isSelected = selectedDay === d.index;
              return (
                <TouchableOpacity
                  key={d.index}
                  style={[styles.dayCard, isSelected && styles.dayCardActive]}
                  onPress={() => setSelectedDay(d.index)}
                >
                  <Text style={[styles.dayName, isSelected && styles.dayNameActive]}>{d.dayName}</Text>
                  <Text style={[styles.dateNum, isSelected && styles.dateNumActive]}>{d.dateNum}</Text>
                  <Text style={[styles.monthName, isSelected && styles.monthNameActive]}>{d.monthName}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 2. Start Time Selector */}
        <View style={styles.section}>
          <Text style={styles.secTitle}>2. Choose Arrival Time</Text>
          <View style={styles.chipGrid}>
            {['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'].map((time) => {
              const isSelected = startTime === time;
              return (
                <TouchableOpacity
                  key={time}
                  style={[styles.timeChip, isSelected && styles.timeChipActive]}
                  onPress={() => setStartTime(time)}
                >
                  <Text style={[styles.timeChipText, isSelected && styles.timeChipTextActive]}>
                    {time}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 3. Duration Selector */}
        <View style={styles.section}>
          <Text style={styles.secTitle}>3. Estimated Duration</Text>
          <View style={styles.chipGrid}>
            {[
              { hours: 1, label: '1 Hour' },
              { hours: 2, label: '2 Hours' },
              { hours: 3, label: '3 Hours' },
              { hours: 4, label: '4 Hours' },
            ].map((dur) => {
              const isSelected = durationHours === dur.hours;
              return (
                <TouchableOpacity
                  key={dur.hours}
                  style={[styles.durChip, isSelected && styles.durChipActive]}
                  onPress={() => setDurationHours(dur.hours)}
                >
                  <Text style={[styles.durChipText, isSelected && styles.durChipTextActive]}>
                    {dur.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 4. Vehicle Selection */}
        <View style={styles.section}>
          <Text style={styles.secTitle}>4. Select EV Vehicle</Text>
          <View style={styles.vehicleChoice}>
            <MaterialIcons name="directions-car" size={20} color={COLORS.primary} />
            <Text style={styles.vehText}>Tesla Model 3 Long Range (TX-EV-789)</Text>
          </View>
        </View>

        {/* 5. Cost Breakdown (Matching Stitch) */}
        <View style={styles.costBreakdownCard}>
          <Text style={styles.costTitle}>Estimated Cost Breakdown</Text>
          <View style={styles.costRow}>
            <Text style={styles.cLabel}>Energy Estimation ({durationHours}h @ {powerKw}kW)</Text>
            <Text style={styles.cVal}>~{estimatedKwh} kWh</Text>
          </View>
          <View style={styles.costRow}>
            <Text style={styles.cLabel}>Energy Rate (${pricePerKwh}/kWh)</Text>
            <Text style={styles.cVal}>${(estimatedKwh * pricePerKwh).toFixed(2)}</Text>
          </View>
          <View style={styles.costRow}>
            <Text style={styles.cLabel}>Platform & Payment Processing</Text>
            <Text style={styles.cVal}>${platformFee.toFixed(2)}</Text>
          </View>
          <View style={[styles.costRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Estimated Total</Text>
            <Text style={styles.totalVal}>${totalAmount.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom CTA Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.submitBtn}
          disabled={submitting}
          onPress={handleSubmit}
        >
          {submitting ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <>
              <Text style={styles.submitBtnText}>Submit Charging Request (${totalAmount.toFixed(2)})</Text>
              <MaterialIcons name="arrow-forward" size={18} color="#ffffff" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: '#ffffff',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  scroll: {
    padding: 20,
    paddingBottom: 90,
    gap: 16,
  },
  stationCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stationName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  stationSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  section: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  secTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.obsidian,
    textTransform: 'uppercase',
  },
  dayScroll: {
    gap: 10,
    paddingVertical: 4,
  },
  dayCard: {
    width: 68,
    height: 82,
    borderRadius: 14,
    backgroundColor: '#f8f9ff',
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2,
  },
  dayCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  dayNameActive: {
    color: 'rgba(255,255,255,0.85)',
  },
  dateNum: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  dateNumActive: {
    color: '#ffffff',
  },
  monthName: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  monthNameActive: {
    color: '#ffffff',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#f8f9ff',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  timeChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  timeChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  timeChipTextActive: {
    color: '#ffffff',
  },
  durChip: {
    flex: 1,
    minWidth: 70,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f8f9ff',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  durChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  durChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  durChipTextActive: {
    color: '#ffffff',
  },
  vehicleChoice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#f8f9ff',
    padding: 12,
    borderRadius: 12,
  },
  vehText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.obsidian,
  },
  costBreakdownCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  costTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.obsidian,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  cVal: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.obsidian,
  },
  totalRow: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  submitBtn: {
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});
