import React from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  TouchableOpacity, Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../components/theme';
import LiquidButton from '../../components/LiquidButton';

const { width } = Dimensions.get('window');

const FEATURES = [
  { icon: 'document-text', color: C.primary, bg: C.primaryLight, text: 'Faktury a paragony za pár sekund' },
  { icon: 'people', color: C.success, bg: C.successLight, text: 'Adresář klientů s doplněním z ARES' },
  { icon: 'document', color: C.receipt, bg: C.receiptLight, text: 'PDF export a sdílení jedním tapem' },
  { icon: 'stats-chart', color: C.warning, bg: C.warningLight, text: 'Přehled příjmů a DPH podklady' },
];

export default function OnboardingWelcome() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Logo / hero */}
        <View style={styles.hero}>
          <View style={styles.logoWrap}>
            <Ionicons name="receipt" size={36} color={C.primary} />
          </View>
          <Text style={styles.appName}>SimpleEET</Text>
          <Text style={styles.tagline}>
            Fakturace z mobilu{'\n'}rychle a jednoduše
          </Text>
        </View>

        {/* Features */}
        <View style={styles.features}>
          {FEATURES.map((f, i) => (
            <View key={i} style={styles.featureRow}>
              <View style={[styles.featureIcon, { backgroundColor: f.bg }]}>
                <Ionicons name={f.icon as any} size={20} color={f.color} />
              </View>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        {/* CTA */}
        <View style={styles.bottom}>
          <LiquidButton
            label="Začít nastavení"
            onPress={() => router.push('/onboarding/company')}
            size="lg"
            style={styles.cta}
            icon={<Ionicons name="arrow-forward" size={18} color="#fff" />}
          />
          <Text style={styles.note}>
            Nastavení zabere přibližně 2 minuty
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1, paddingHorizontal: 28, paddingTop: 20 },
  hero: { alignItems: 'center', paddingVertical: 32 },
  logoWrap: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: C.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: C.text,
    letterSpacing: -1,
    marginBottom: 10,
  },
  tagline: {
    fontSize: 17,
    color: C.textSec,
    textAlign: 'center',
    lineHeight: 26,
  },
  features: { gap: 14, marginBottom: 'auto' },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: C.bgCard,
    borderRadius: C.radius,
    padding: 14,
    ...C.shadow,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
    fontSize: 15,
    color: C.text,
    fontWeight: '500',
    lineHeight: 22,
  },
  bottom: { paddingBottom: 32, paddingTop: 24 },
  cta: { width: '100%', marginBottom: 12 },
  note: {
    textAlign: 'center',
    color: C.textMuted,
    fontSize: 13,
  },
});
