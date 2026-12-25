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
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { mobileApi } from '../../services/api';
import { COLORS } from '../../constants/theme';

export default function ChargerListScreen() {
  const router = useRouter();
  const [chargers, setChargers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadList = async () => {
    try {
      setLoading(true);
      const res = await mobileApi.getNearbyChargers({ search });
      if (res.success && res.chargers) {
        setChargers(res.chargers);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Search Header */}
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={20} color={COLORS.textSecondary} />
          <TextInput
            placeholder="Search stations, power or location..."
            placeholderTextColor="#94a3b8"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={loadList}
            style={styles.input}
          />
        </View>
        <TouchableOpacity style={styles.mapSwitchBtn} onPress={() => router.push('/(tabs)/map')}>
          <MaterialIcons name="map" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.subBar}>
        <Text style={styles.countText}>{chargers.length} Verified Charging Stations</Text>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollList}>
          {chargers.map((item) => (
            <TouchableOpacity
              key={item._id || item.id}
              style={styles.card}
              onPress={() => router.push(`/station/${item._id || item.id}`)}
            >
              <Image
                source={{
                  uri:
                    item.photos?.[0] ||
                    'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=600&q=80',
                }}
                style={styles.cardImg}
              />

              <View style={styles.body}>
                <View style={styles.tagRow}>
                  <View style={styles.hostBadge}>
                    <Text style={styles.hostBadgeText}>
                      {item.isPrivate ? 'COMMUNITY HOST' : 'PUBLIC HUB'}
                    </Text>
                  </View>
                  <View style={styles.rating}>
                    <MaterialIcons name="star" size={13} color="#f59e0b" />
                    <Text style={styles.ratingVal}>{item.rating || 4.9}</Text>
                    <Text style={styles.ratingCount}>({item.reviewCount || 12})</Text>
                  </View>
                </View>

                <Text style={styles.title} numberOfLines={1}>
                  {item.name}
                </Text>

                <Text style={styles.areaText} numberOfLines={1}>
                  {item.address?.neighborhood || item.address?.city} • {item.distanceMiles || '1.2'} mi
                </Text>

                <View style={styles.specsRow}>
                  <View style={styles.specPill}>
                    <MaterialIcons name="bolt" size={12} color={COLORS.primary} />
                    <Text style={styles.specText}>{item.powerKw} kW</Text>
                  </View>
                  {item.connectorTypes?.slice(0, 2).map((conn: string) => (
                    <View key={conn} style={styles.specPill}>
                      <Text style={styles.specText}>{conn}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.footerRow}>
                  <View>
                    <Text style={styles.priceHead}>Price per kWh</Text>
                    <Text style={styles.priceNum}>${item.pricePerKwh}</Text>
                  </View>

                  <View style={styles.requestBtn}>
                    <Text style={styles.requestBtnText}>Request to Charge</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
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
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
  },
  mapSwitchBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subBar: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  loadingBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollList: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardImg: {
    width: '100%',
    height: 150,
    backgroundColor: '#cbd5e1',
  },
  body: {
    padding: 16,
  },
  tagRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  hostBadge: {
    backgroundColor: 'rgba(0, 105, 72, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  hostBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingVal: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  ratingCount: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  areaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  specsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
  },
  specPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  specText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  priceHead: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  priceNum: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
  },
  requestBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
  },
  requestBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});
