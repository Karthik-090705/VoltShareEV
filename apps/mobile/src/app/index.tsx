import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/theme';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/(tabs)');
    }
  }, [user, loading]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Graphic Elements */}
      <View style={styles.heroBackground}>
        <View style={styles.blurCircle1} />
        <View style={styles.blurCircle2} />
      </View>

      <View style={styles.content}>
        {/* Logo and Icon */}
        <View style={styles.logoSection}>
          <View style={styles.logoBadge}>
            <MaterialIcons name="bolt" size={44} color="#ffffff" />
          </View>
          <Text style={styles.brandTitle}>VoltShare</Text>
          <Text style={styles.brandSubtitle}>
            Community EV Charging Ecosystem
          </Text>
        </View>

        {/* Feature Highlights */}
        <View style={styles.featurePills}>
          <View style={styles.pill}>
            <MaterialIcons name="ev-station" size={16} color={COLORS.primary} />
            <Text style={styles.pillText}>Shared Home Chargers</Text>
          </View>
          <View style={styles.pill}>
            <MaterialIcons name="security" size={16} color={COLORS.primary} />
            <Text style={styles.pillText}>Privacy Protected</Text>
          </View>
          <View style={styles.pill}>
            <MaterialIcons name="payments" size={16} color={COLORS.primary} />
            <Text style={styles.pillText}>Fair Automated Pricing</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
            <MaterialIcons name="arrow-forward" size={20} color="#ffffff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.secondaryButtonText}>
              Already have an account? <Text style={styles.linkText}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroBackground: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  blurCircle1: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(0, 105, 72, 0.12)',
  },
  blurCircle2: {
    position: 'absolute',
    bottom: 120,
    left: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(6, 182, 212, 0.08)',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  logoSection: {
    alignItems: 'center',
    marginTop: 60,
  },
  logoBadge: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  brandTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.obsidian,
    marginTop: 20,
    letterSpacing: -0.5,
  },
  brandSubtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: 'center',
  },
  featurePills: {
    alignItems: 'center',
    gap: 10,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.obsidian,
  },
  actionSection: {
    gap: 14,
    marginBottom: 20,
  },
  primaryButton: {
    height: 54,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  secondaryButtonText: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  linkText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});
