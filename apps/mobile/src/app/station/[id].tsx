import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { mobileApi } from '../../services/api';
import { COLORS } from '../../constants/theme';

export default function StationDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [charger, setCharger] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exactLocationRevealed, setExactLocationRevealed] = useState(false);

  useEffect(() => {
    if (id) {
      loadStationDetails();
    }
  }, [id]);

  const loadStationDetails = async () => {
    try {
      setLoading(true);
      const [cRes, rRes] = await Promise.all([
        mobileApi.getChargerById(id as string),
        mobileApi.getStationReviews(id as string),
      ]);
      if (cRes.success) {
        setCharger(cRes.charger);
        setExactLocationRevealed(cRes.exactLocationRevealed);
      }
      if (rRes.success) {
        setReviews(rRes.reviews);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!charger) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={{ color: COLORS.textSecondary }}>Charging station not found.</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
            <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Photo Banner with Top Floating Buttons */}
        <View style={styles.heroBanner}>
          <Image
            source={{
              uri:
                charger.photos?.[0] ||
                'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80',
            }}
            style={styles.bannerImg}
          />
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={20} color={COLORS.obsidian} />
          </TouchableOpacity>
        </View>

        {/* Content Body (Matching Stitch station_details.html) */}
        <View style={styles.body}>
          {/* Header Title & Price */}
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.tag}>
                <Text style={styles.tagText}>{charger.isPrivate ? 'PRIVATE DRIVEWAY' : 'PUBLIC FAST HUB'}</Text>
              </View>
              <Text style={styles.title}>{charger.name}</Text>
              <Text style={styles.locationSub}>
                {charger.address?.neighborhood || charger.address?.city}, {charger.address?.state}
              </Text>
            </View>
            <View style={styles.priceWrap}>
              <Text style={styles.priceVal}>${charger.pricePerKwh}</Text>
              <Text style={styles.priceUnit}>per kWh</Text>
            </View>
          </View>

          {/* Host Card matching Stitch */}
          <View style={styles.hostCard}>
            <Image
              source={{
                uri:
                  charger.hostId?.avatarUrl ||
                  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
              }}
              style={styles.hostAvatar}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.hostLabel}>Hosted by</Text>
              <Text style={styles.hostName}>{charger.hostId?.name || 'Sarah Jenkins'}</Text>
              <Text style={styles.hostMeta}>Responds in ~5 mins • 4.9 ★ Community Host</Text>
            </View>
            <TouchableOpacity
              style={styles.messageBtn}
              onPress={() => Alert.alert('Host Contact', `Direct chat with host available once booking is accepted.`)}
            >
              <MaterialIcons name="chat" size={16} color={COLORS.primary} />
              <Text style={styles.messageText}>Message</Text>
            </TouchableOpacity>
          </View>

          {/* Station Specs Grid (Matching Stitch) */}
          <View style={styles.specsGrid}>
            <View style={styles.specBox}>
              <MaterialIcons name="bolt" size={20} color={COLORS.primary} />
              <Text style={styles.specBoxLabel}>Max Power</Text>
              <Text style={styles.specBoxVal}>{charger.powerKw} kW</Text>
            </View>
            <View style={styles.specBox}>
              <MaterialIcons name="power" size={20} color={COLORS.cyan} />
              <Text style={styles.specBoxLabel}>Connector</Text>
              <Text style={styles.specBoxVal}>{charger.connectorTypes?.join(', ')}</Text>
            </View>
            <View style={styles.specBox}>
              <MaterialIcons name="local-parking" size={20} color="#8b5cf6" />
              <Text style={styles.specBoxLabel}>Parking</Text>
              <Text style={styles.specBoxVal}>{charger.parkingType || 'Driveway'}</Text>
            </View>
          </View>

          {/* Driveway Amenities */}
          <View style={styles.amenitiesSec}>
            <Text style={styles.secTitle}>Driveway Amenities</Text>
            <View style={styles.amenitiesWrap}>
              {charger.amenities?.map((am: string) => (
                <View key={am} style={styles.amChip}>
                  <MaterialIcons name="check" size={14} color={COLORS.primary} />
                  <Text style={styles.amText}>{am}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Location Privacy Guarantee Card (Prompt requirement & Stitch design) */}
          <View style={styles.privacyCard}>
            <View style={styles.privacyHeader}>
              <MaterialIcons
                name={exactLocationRevealed ? 'lock-open' : 'verified-user'}
                size={20}
                color={COLORS.primary}
              />
              <Text style={styles.privacyTitle}>
                {exactLocationRevealed ? 'Confirmed Street Address' : 'Location Privacy Protected'}
              </Text>
            </View>
            <Text style={styles.privacyDesc}>
              {exactLocationRevealed
                ? `Exact Location: ${charger.address?.street}, ${charger.address?.city}, ${charger.address?.state} ${charger.address?.postalCode}`
                : 'For host security, the exact street address is hidden. Once the host accepts your charging request, the confirmed street number and navigation coordinates are immediately revealed.'}
            </Text>
          </View>

          {/* Host Instructions */}
          <View style={styles.instructionsSec}>
            <Text style={styles.secTitle}>Host Instructions</Text>
            <Text style={styles.instructionsText}>
              {charger.operatingInstructions || 'Please pull into the left driveway stall. Cable is mounted on wall.'}
            </Text>
          </View>

          {/* Community Reviews */}
          <View style={styles.reviewsSec}>
            <View style={styles.reviewHeader}>
              <Text style={styles.secTitle}>Driver Reviews</Text>
              <View style={styles.reviewScore}>
                <MaterialIcons name="star" size={16} color="#f59e0b" />
                <Text style={styles.scoreText}>{charger.rating || 4.9} ({charger.reviewCount || 38})</Text>
              </View>
            </View>

            {reviews.length === 0 ? (
              <Text style={styles.noReviews}>"Super clean setup and fast charging! Host was very welcoming." — Austin EV Club</Text>
            ) : (
              reviews.map((r) => (
                <View key={r._id} style={styles.reviewItem}>
                  <View style={styles.reviewTop}>
                    <Text style={styles.reviewerName}>{r.reviewerId?.name || 'Verified Driver'}</Text>
                    <Text style={styles.reviewStars}>★ {r.rating}</Text>
                  </View>
                  <Text style={styles.reviewComment}>{r.comment}</Text>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Booking Bar (Matching Stitch design) */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.barPrice}>
            ${charger.pricePerKwh}
            <Text style={styles.barUnit}> / kWh</Text>
          </Text>
          <Text style={styles.barEst}>Est. ~$9.60 for 2 hrs</Text>
        </View>

        <TouchableOpacity
          style={styles.bookBtn}
          onPress={() => router.push(`/booking/${charger._id || charger.id}`)}
        >
          <Text style={styles.bookBtnText}>Request Booking</Text>
          <MaterialIcons name="arrow-forward" size={18} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backLink: {
    marginTop: 12,
  },
  scroll: {
    paddingBottom: 90,
  },
  heroBanner: {
    height: 240,
    backgroundColor: '#cbd5e1',
    position: 'relative',
  },
  bannerImg: {
    width: '100%',
    height: '100%',
  },
  backBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  body: {
    padding: 20,
    gap: 18,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  tag: {
    backgroundColor: 'rgba(0, 105, 72, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.obsidian,
  },
  locationSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  priceWrap: {
    alignItems: 'flex-end',
  },
  priceVal: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
  },
  priceUnit: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  hostCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f8f9ff',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  hostAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#cbd5e1',
  },
  hostLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  hostName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  hostMeta: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  messageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  messageText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  specsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  specBox: {
    flex: 1,
    backgroundColor: '#f8f9ff',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  specBoxLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  specBoxVal: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.obsidian,
    marginTop: 2,
    textAlign: 'center',
  },
  secTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.obsidian,
    marginBottom: 8,
  },
  amenitiesSec: {},
  amenitiesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  amText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.obsidian,
  },
  privacyCard: {
    backgroundColor: 'rgba(0, 105, 72, 0.05)',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 105, 72, 0.2)',
  },
  privacyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  privacyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  privacyDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 17,
  },
  instructionsSec: {},
  instructionsText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  reviewsSec: {},
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewScore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  scoreText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  noReviews: {
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  reviewItem: {
    backgroundColor: '#f8f9ff',
    padding: 10,
    borderRadius: 12,
    marginTop: 8,
  },
  reviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  reviewerName: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.obsidian,
  },
  reviewStars: {
    fontSize: 11,
    color: '#f59e0b',
    fontWeight: '700',
  },
  reviewComment: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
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
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  barPrice: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
  },
  barUnit: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  barEst: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
  },
  bookBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});
