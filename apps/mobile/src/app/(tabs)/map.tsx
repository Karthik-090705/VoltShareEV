import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Image,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { mobileApi } from '../../services/api';
import { COLORS } from '../../constants/theme';

export default function FindMapScreen() {
  const router = useRouter();
  const [chargers, setChargers] = useState<any[]>([]);
  const [selectedCharger, setSelectedCharger] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedConnector, setSelectedConnector] = useState('ALL');

  const loadMapChargers = async () => {
    try {
      setLoading(true);
      const res = await mobileApi.getNearbyChargers({
        search,
        connectorType: selectedConnector !== 'ALL' ? selectedConnector : undefined,
      });
      if (res.success && res.chargers) {
        setChargers(res.chargers);
        if (res.chargers.length > 0) {
          setSelectedCharger(res.chargers[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMapChargers();
  }, [selectedConnector]);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Floating Controls */}
      <View style={styles.topBar}>
        <View style={styles.searchBox}>
          <MaterialIcons name="search" size={20} color={COLORS.textSecondary} />
          <TextInput
            placeholder="Search address or area..."
            placeholderTextColor="#94a3b8"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={loadMapChargers}
            style={styles.input}
          />
        </View>

        {/* Toggle Map / List button matching Stitch */}
        <TouchableOpacity
          style={styles.toggleListBtn}
          onPress={() => router.push('/(tabs)/chargers')}
        >
          <MaterialIcons name="format-list-bulleted" size={20} color={COLORS.obsidian} />
        </TouchableOpacity>
      </View>

      {/* Filter Chips Bar */}
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {['ALL', 'J1772', 'CCS2', 'TESLA_NACS'].map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.filterChip, selectedConnector === c && styles.filterChipActive]}
              onPress={() => setSelectedConnector(c)}
            >
              <Text style={[styles.filterChipText, selectedConnector === c && styles.filterChipTextActive]}>
                {c === 'ALL' ? 'All Connectors' : c}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Map View Area (Visual interactive map canvas with custom pins) */}
      <View style={styles.mapCanvas}>
        {/* Map Grid Pattern Background */}
        <View style={styles.mapGrid}>
          {/* Simulated Austin road lines */}
          <View style={styles.road1} />
          <View style={styles.road2} />
          <View style={styles.river} />

          {/* User Location Pulse */}
          <View style={styles.userMarker}>
            <View style={styles.userPulse} />
            <View style={styles.userCore} />
          </View>

          {/* Station Pins */}
          {chargers.map((c, idx) => {
            const isSelected = selectedCharger?._id === c._id || selectedCharger?.id === c.id;
            // Spread pins across map coordinates
            const offsets = [
              { top: '30%', left: '45%' },
              { top: '22%', left: '70%' },
              { top: '48%', left: '30%' },
              { top: '65%', left: '55%' },
              { top: '40%', left: '80%' },
            ];
            const pos = offsets[idx % offsets.length];

            return (
              <TouchableOpacity
                key={c._id || c.id}
                style={[
                  styles.mapPin,
                  pos as any,
                  isSelected && styles.mapPinActive,
                ]}
                onPress={() => setSelectedCharger(c)}
              >
                <MaterialIcons
                  name="bolt"
                  size={14}
                  color={isSelected ? '#ffffff' : COLORS.primary}
                />
                <Text style={[styles.pinText, isSelected && styles.pinTextActive]}>
                  ${c.pricePerKwh}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Map Floating Tools (Re-center, layers) */}
        <View style={styles.mapTools}>
          <TouchableOpacity style={styles.mapToolBtn}>
            <MaterialIcons name="my-location" size={20} color={COLORS.obsidian} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.mapToolBtn}>
            <MaterialIcons name="layers" size={20} color={COLORS.obsidian} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Selected Station Bottom Slide-up Peek Sheet (Matching Stitch design) */}
      {selectedCharger && (
        <View style={styles.bottomSheet}>
          <TouchableOpacity
            style={styles.sheetContent}
            onPress={() => router.push(`/station/${selectedCharger._id || selectedCharger.id}`)}
          >
            <Image
              source={{
                uri:
                  selectedCharger.photos?.[0] ||
                  'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=600&q=80',
              }}
              style={styles.sheetImage}
            />
            <View style={styles.sheetInfo}>
              <View style={styles.sheetTop}>
                <Text style={styles.sheetTag}>
                  {selectedCharger.isPrivate ? 'Community Driveway' : 'Fast Hub'}
                </Text>
                <View style={styles.sheetRating}>
                  <MaterialIcons name="star" size={12} color="#f59e0b" />
                  <Text style={styles.ratingNum}>{selectedCharger.rating || 4.9}</Text>
                </View>
              </View>

              <Text style={styles.sheetTitle} numberOfLines={1}>
                {selectedCharger.name}
              </Text>
              <Text style={styles.sheetDist}>
                {selectedCharger.powerKw} kW • {selectedCharger.distanceMiles || '0.8'} mi away
              </Text>

              <View style={styles.sheetBottom}>
                <Text style={styles.sheetPrice}>
                  ${selectedCharger.pricePerKwh}
                  <Text style={styles.kwhSpan}> / kWh</Text>
                </Text>

                <View style={styles.viewDetailsBtn}>
                  <Text style={styles.viewDetailsText}>View & Book</Text>
                  <MaterialIcons name="arrow-forward" size={14} color="#ffffff" />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  topBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
    zIndex: 20,
    backgroundColor: '#ffffff',
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
  },
  toggleListBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBar: {
    backgroundColor: '#ffffff',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    zIndex: 20,
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#f8f9ff',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  mapCanvas: {
    flex: 1,
    backgroundColor: '#eaf1ff',
    overflow: 'hidden',
    position: 'relative',
  },
  mapGrid: {
    ...StyleSheet.absoluteFillObject,
  },
  road1: {
    position: 'absolute',
    top: '40%',
    left: -20,
    right: -20,
    height: 18,
    backgroundColor: '#ffffff',
    transform: [{ rotate: '-12deg' }],
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#cbd5e1',
  },
  road2: {
    position: 'absolute',
    top: -20,
    bottom: -20,
    left: '50%',
    width: 16,
    backgroundColor: '#ffffff',
    transform: [{ rotate: '18deg' }],
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#cbd5e1',
  },
  river: {
    position: 'absolute',
    bottom: '25%',
    left: -40,
    right: -40,
    height: 28,
    backgroundColor: '#93c5fd',
    opacity: 0.6,
    transform: [{ rotate: '6deg' }],
  },
  userMarker: {
    position: 'absolute',
    top: '45%',
    left: '48%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPulse: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(59, 130, 246, 0.25)',
    position: 'absolute',
  },
  userCore: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#2563eb',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  mapPin: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#ffffff',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  mapPinActive: {
    backgroundColor: COLORS.primary,
    borderColor: '#ffffff',
    transform: [{ scale: 1.15 }],
  },
  pinText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  pinTextActive: {
    color: '#ffffff',
  },
  mapTools: {
    position: 'absolute',
    right: 16,
    top: 16,
    gap: 8,
  },
  mapToolBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: '#ffffff',
    borderRadius: 22,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sheetContent: {
    flexDirection: 'row',
    gap: 12,
  },
  sheetImage: {
    width: 90,
    height: 90,
    borderRadius: 16,
    backgroundColor: '#cbd5e1',
  },
  sheetInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  sheetTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetTag: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
  },
  sheetRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingNum: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  sheetTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  sheetDist: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  sheetBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sheetPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
  kwhSpan: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  viewDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  viewDetailsText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#ffffff',
  },
});
