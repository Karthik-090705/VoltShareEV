import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  TextInput,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { mobileApi } from '../../services/api';
import { COLORS } from '../../constants/theme';

export default function HomeHubScreen() {
  const router = useRouter();
  const { user, switchRole } = useAuth();

  const [chargers, setChargers] = useState<any[]>([]);
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const loadNearby = async () => {
    try {
      setLoading(true);
      const res = await mobileApi.getNearbyChargers({
        search,
        minPowerKw: selectedFilter === 'FAST' ? 20 : undefined,
      });
      if (res.success) {
        setChargers(res.chargers);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadNearby();
  }, [selectedFilter]);

  const onRefresh = () => {
    setRefreshing(true);
    loadNearby();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        {/* Top Header Bar matching Stitch Home Hub */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              Hello, {user?.name ? user.name.split(' ')[0] : 'Driver'} 👋
            </Text>
            <Text style={styles.subGreeting}>Austin, TX • Green Energy Active</Text>
          </View>

          {/* Role Toggle Pill matching Stitch */}
          <TouchableOpacity style={styles.roleTogglePill} onPress={switchRole}>
            <Text style={styles.roleToggleText}>
              {user?.role === 'CHARGER_GIVER' ? 'Host Mode' : 'Borrower'}
            </Text>
            <MaterialIcons name="swap-horiz" size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={20} color={COLORS.textSecondary} />
          <TextInput
            placeholder="Search address, neighborhood or power..."
            placeholderTextColor="#94a3b8"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={loadNearby}
            style={styles.searchInput}
          />
          {search ? (
            <TouchableOpacity onPress={() => { setSearch(''); loadNearby(); }}>
              <MaterialIcons name="close" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => router.push('/(tabs)/map')}>
              <MaterialIcons name="tune" size={18} color={COLORS.primary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Action Tiles */}
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: COLORS.primary }]}
            onPress={() => router.push('/(tabs)/map')}
          >
            <View style={styles.actionIconCircle}>
              <MaterialIcons name="map" size={22} color={COLORS.primary} />
            </View>
            <Text style={styles.actionTitle}>Find a Charger</Text>
            <Text style={styles.actionSub}>Near your location</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: COLORS.obsidian }]}
            onPress={() => router.push('/(tabs)/host')}
          >
            <View style={[styles.actionIconCircle, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
              <MaterialIcons name="payments" size={22} color="#ffffff" />
            </View>
            <Text style={styles.actionTitle}>Share & Earn</Text>
            <Text style={styles.actionSub}>List your EV plug</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {[
            { id: 'ALL', label: 'All Stations' },
            { id: 'AVAILABLE', label: 'Available Now' },
            { id: 'FAST', label: 'DC Fast (20kW+)' },
            { id: 'SOLAR', label: 'Solar Powered' },
          ].map((f) => (
            <TouchableOpacity
              key={f.id}
              style={[
                styles.chip,
                selectedFilter === f.id && styles.chipActive,
              ]}
              onPress={() => setSelectedFilter(f.id)}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedFilter === f.id && styles.chipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Available Nearby List */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Available Nearby</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/chargers')}>
            <Text style={styles.seeAll}>See All ({chargers.length})</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 24 }} />
        ) : chargers.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No charging stations found.</Text>
          </View>
        ) : (
          <View style={styles.chargerList}>
            {chargers.map((item) => (
              <TouchableOpacity
                key={item.id || item._id}
                style={styles.chargerCard}
                onPress={() => router.push(`/station/${item.id || item._id}`)}
              >
                <Image
                  source={{
                    uri:
                      item.photos?.[0] ||
                      'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=600&q=80',
                  }}
                  style={styles.cardImage}
                />

                <View style={styles.cardBody}>
                  <View style={styles.cardTopRow}>
                    <View style={styles.badgeRow}>
                      <View style={styles.availBeacon}>
                        <View style={styles.availDot} />
                        <Text style={styles.availText}>Available</Text>
                      </View>
                      <Text style={styles.speedBadge}>{item.powerKw} kW</Text>
                    </View>
                    <Text style={styles.priceTag}>${item.pricePerKwh}/kWh</Text>
                  </View>

                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.name}
                  </Text>

                  <Text style={styles.cardSub} numberOfLines={1}>
                    {item.address?.neighborhood || item.address?.city} • {item.distanceMiles || '0.8'} mi away
                  </Text>

                  <View style={styles.cardFooter}>
                    <View style={styles.connectors}>
                      {item.connectorTypes?.slice(0, 2).map((c: string) => (
                        <Text key={c} style={styles.connectorTag}>{c}</Text>
                      ))}
                    </View>
                    <View style={styles.ratingBox}>
                      <MaterialIcons name="star" size={14} color="#f59e0b" />
                      <Text style={styles.ratingText}>{item.rating || 4.9}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  subGreeting: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  roleTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0, 105, 72, 0.08)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 105, 72, 0.2)',
  },
  roleToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  actionCard: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  actionIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  actionSub: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    marginTop: 2,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 4,
    marginBottom: 20,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: '#ffffff',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  seeAll: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  chargerList: {
    gap: 14,
  },
  chargerCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardImage: {
    width: '100%',
    height: 140,
    backgroundColor: '#e2e8f0',
  },
  cardBody: {
    padding: 14,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  availBeacon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0, 105, 72, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  availDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  availText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
  },
  speedBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 12,
  },
  priceTag: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  cardSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  connectors: {
    flexDirection: 'row',
    gap: 4,
  },
  connectorTag: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textMuted,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  emptyState: {
    padding: 30,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
});
