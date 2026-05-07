import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, Animated, TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { C } from '../../components/theme';
import LiquidButton from '../../components/LiquidButton';
import { useApp } from '../../context/AppContext';

export default function OnboardingDone() {
  const router = useRouter();
  const { completeOnboarding, settings } = useApp();
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.sequence([
      Animated.spring(scale, { toValue: 1, tension: 50, friction: 6, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  function handleStart() {
    completeOnboarding();
  }

  const QUICK_STARTS = [
    { icon: 'document-text', color: C.primary, bg: C.primaryLight, label: 'Vytvořit fakturu', route: '/document/new?type=invoice' },
    { icon: 'receipt', color: C.receipt, bg: C.receiptLight, label: 'Vytvořit paragon', route: '/document/new?type=receipt' },
    { icon: 'settings', color: C.success, bg: C.successLight, label: 'Upravit nastavení', route: '/(tabs)/settings' },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.center}>
          <Animated.View style={[styles.checkWrap, { transform: [{ scale }] }]}>
            <Ionicons name="checkmark" size={48} color={C.success} />
          </Animated.View>

          <Animated.View style={{ opacity }}>
            <Text style={styles.title}>Vše připraveno!</Text>
            <Text style={styles.subtitle}>
              {settings.name
                ? `Účet pro „${settings.name}" je nastaven a připraven k fakturování.`
                : 'Aplikace je připravena. Údaje o firmě doplníš v Nastavení.'}
            </Text>
          </Animated.View>
        </View>

        <Animated.View style={[styles.quickStarts, { opacity }]}>
          <Text style={styles.qsTitle}>Kde chceš začít?</Text>
          {QUICK_STARTS.map((qs) => (
            <TouchableOpacity
              key={qs.route}
              style={styles.qsItem}
              onPress={() => { completeOnboarding(); router.replace(qs.route as any); }}
              activeOpacity={0.75}
            >
              <View style={[styles.qsIcon, { backgroundColor: qs.bg }]}>
                <Ionicons name={qs.icon as any} size={22} color={qs.color} />
              </View>
              <Text style={styles.qsLabel}>{qs.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
            </TouchableOpacity>
          ))}
        </Animated.View>

        <Animated.View style={{ opacity, paddingHorizontal: 24, paddingBottom: 32 }}>
          <LiquidButton
            label="Přejít do aplikace"
            onPress={handleStart}
            size="lg"
            style={{ width: '100%' }}
          />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1 },
  center: { alignItems: 'center', paddingHorizontal: 28, paddingTop: 60, paddingBottom: 32 },
  checkWrap: {
    width: 96,
    height: 96,
    borderRadius: 32,
    backgroundColor: C.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 28, fontWeight: '800', color: C.text, textAlign: 'center', letterSpacing: -0.5, marginBottom: 12 },
  subtitle: { fontSize: 15, color: C.textSec, textAlign: 'center', lineHeight: 24 },
  quickStarts: { paddingHorizontal: 20, gap: 10, flex: 1 },
  qsTitle: { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 4 },
  qsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: C.bgCard,
    borderRadius: C.radius,
    padding: 16,
    ...C.shadow,
  },
  qsIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  qsLabel: { flex: 1, fontSize: 15, fontWeight: '600', color: C.text },
});
