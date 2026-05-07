import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../components/theme';
import InputField from '../../components/InputField';
import LiquidButton from '../../components/LiquidButton';
import { useApp } from '../../context/AppContext';

function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <View style={pb.wrap}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[pb.segment, i < step ? pb.active : pb.inactive]} />
      ))}
    </View>
  );
}
const pb = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: 6, marginBottom: 28 },
  segment: { flex: 1, height: 4, borderRadius: 2 },
  active: { backgroundColor: C.primary },
  inactive: { backgroundColor: C.border },
});

export default function OnboardingBank() {
  const router = useRouter();
  const { settings, saveSettings } = useApp();

  const [account, setAccount] = useState(settings.bankAccount);
  const [code, setCode] = useState(settings.bankCode);
  const [iban, setIban] = useState(settings.iban ?? '');
  const [invoicePrefix, setInvoicePrefix] = useState(settings.invoicePrefix);
  const [receiptPrefix, setReceiptPrefix] = useState(settings.receiptPrefix);
  const [dueDays, setDueDays] = useState(String(settings.defaultDueDays));

  function handleNext() {
    saveSettings({
      ...settings,
      bankAccount: account.trim(),
      bankCode: code.trim(),
      iban: iban.trim() || undefined,
      invoicePrefix: invoicePrefix.trim() || 'FAK',
      receiptPrefix: receiptPrefix.trim() || 'PAR',
      defaultDueDays: parseInt(dueDays) || 14,
    });
    router.push('/onboarding/done');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Ionicons name="chevron-back" size={26} color={C.text} />
          </TouchableOpacity>
          <ProgressBar step={2} total={3} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.stepLabel}>Krok 2 ze 3</Text>
          <Text style={styles.title}>Platební údaje</Text>
          <Text style={styles.subtitle}>
            Bankovní spojení se zobrazí na fakturách k úhradě převodem.
          </Text>

          <View style={styles.section}>
            <View style={styles.row2}>
              <InputField
                label="Číslo účtu"
                value={account}
                onChangeText={setAccount}
                placeholder="1234567890"
                keyboardType="numeric"
                containerStyle={{ flex: 3 }}
              />
              <InputField
                label="Kód banky"
                value={code}
                onChangeText={setCode}
                placeholder="0800"
                keyboardType="numeric"
                maxLength={4}
                containerStyle={{ flex: 1 }}
              />
            </View>
            <InputField
              label="IBAN (volitelný)"
              value={iban}
              onChangeText={setIban}
              placeholder="CZ65 0800 0000 0012 3456 7890"
              autoCapitalize="characters"
              hint="Potřebný pro QR platbu a zahraniční platby"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Číslování dokladů</Text>
            <View style={styles.row2}>
              <InputField
                label="Prefix faktur"
                value={invoicePrefix}
                onChangeText={setInvoicePrefix}
                placeholder="FAK"
                maxLength={6}
                containerStyle={{ flex: 1 }}
                hint='Výsledek: FAK-2024-001'
              />
              <InputField
                label="Prefix paragonů"
                value={receiptPrefix}
                onChangeText={setReceiptPrefix}
                placeholder="PAR"
                maxLength={6}
                containerStyle={{ flex: 1 }}
              />
            </View>
            <InputField
              label="Výchozí splatnost (dní)"
              value={dueDays}
              onChangeText={setDueDays}
              keyboardType="numeric"
              suffix="dní"
              hint="Kolik dní po vystavení je faktura splatná"
            />
          </View>

          <View style={styles.skipSection}>
            <Text style={styles.skipHint}>
              Bankovní údaje můžeš přeskočit a vyplnit kdykoliv v Nastavení.
            </Text>
          </View>

          <LiquidButton
            label="Pokračovat"
            onPress={handleNext}
            size="lg"
            style={{ marginTop: 8, marginBottom: 16 }}
            icon={<Ionicons name="arrow-forward" size={18} color="#fff" />}
          />
          <LiquidButton
            label="Přeskočit"
            onPress={() => router.push('/onboarding/done')}
            variant="ghost"
            size="md"
            style={{ marginBottom: 40 }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  scroll: { paddingHorizontal: 20, paddingTop: 4 },
  stepLabel: { color: C.primary, fontSize: 13, fontWeight: '700', marginBottom: 6 },
  title: { fontSize: 26, fontWeight: '800', color: C.text, letterSpacing: -0.5, marginBottom: 8 },
  subtitle: { fontSize: 15, color: C.textSec, lineHeight: 22, marginBottom: 28 },
  section: {
    backgroundColor: C.bgCard,
    borderRadius: C.radius,
    padding: 16,
    marginBottom: 16,
    ...C.shadow,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: C.textSec,
    marginBottom: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row2: { flexDirection: 'row', gap: 10 },
  skipSection: {
    backgroundColor: C.primaryLight,
    borderRadius: C.radius,
    padding: 14,
    marginBottom: 20,
  },
  skipHint: { color: C.primary, fontSize: 13, lineHeight: 20, textAlign: 'center' },
});
