import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../components/theme';
import InputField from '../../components/InputField';
import LiquidButton from '../../components/LiquidButton';
import { useApp } from '../../context/AppContext';
import { fetchFromAres } from '../../utils/ares';

function ProgressBar({ step, total }: { step: number; total: number }) {
  return (
    <View style={pb.wrap}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={[pb.segment, i < step ? pb.active : pb.inactive]}
        />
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

export default function OnboardingCompany() {
  const router = useRouter();
  const { settings, saveSettings } = useApp();

  const [name, setName] = useState(settings.name);
  const [ico, setIco] = useState(settings.ico);
  const [dic, setDic] = useState(settings.dic);
  const [vatPayer, setVatPayer] = useState(settings.vatPayer);
  const [address, setAddress] = useState(settings.address);
  const [city, setCity] = useState(settings.city);
  const [zip, setZip] = useState(settings.zip);
  const [email, setEmail] = useState(settings.email);
  const [phone, setPhone] = useState(settings.phone);
  const [aresLoading, setAresLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function lookupAres() {
    if (!ico || ico.length < 6) {
      Alert.alert('ARES', 'Zadejte platné IČO (min. 6 číslic).');
      return;
    }
    setAresLoading(true);
    const result = await fetchFromAres(ico);
    setAresLoading(false);
    if (!result) {
      Alert.alert('ARES', 'Subjekt nenalezen nebo chyba sítě.');
      return;
    }
    setName(result.name);
    setAddress(result.address);
    setCity(result.city);
    setZip(result.zip);
    if (result.dic) { setDic(result.dic); setVatPayer(true); }
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Název firmy je povinný';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleNext() {
    if (!validate()) return;
    saveSettings({
      ...settings,
      name: name.trim(),
      ico: ico.trim(),
      dic: dic.trim(),
      vatPayer,
      address: address.trim(),
      city: city.trim(),
      zip: zip.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });
    router.push('/onboarding/bank');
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
          <ProgressBar step={1} total={3} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.stepLabel}>Krok 1 ze 3</Text>
          <Text style={styles.title}>Informace o firmě</Text>
          <Text style={styles.subtitle}>
            Tyto údaje se zobrazí na každé faktuře jako dodavatel.
          </Text>

          <View style={styles.section}>
            <InputField
              label="Název firmy nebo jméno *"
              value={name}
              onChangeText={setName}
              placeholder="Např. Jan Novák – Zednictví"
              autoCapitalize="words"
              error={errors.name}
              returnKeyType="next"
            />

            <View style={styles.row2}>
              <InputField
                label="IČO"
                value={ico}
                onChangeText={setIco}
                placeholder="12345678"
                keyboardType="numeric"
                maxLength={8}
                containerStyle={{ flex: 1 }}
                returnKeyType="done"
                rightAction={{
                  label: aresLoading ? '...' : 'Načíst',
                  onPress: lookupAres,
                  loading: aresLoading,
                }}
              />
            </View>

            <View style={styles.row2}>
              <InputField
                label="DIČ"
                value={dic}
                onChangeText={setDic}
                placeholder="CZ12345678"
                containerStyle={{ flex: 1 }}
              />
            </View>

            {/* Plátce DPH toggle */}
            <TouchableOpacity
              style={[styles.toggle, vatPayer && styles.toggleActive]}
              onPress={() => setVatPayer(!vatPayer)}
              activeOpacity={0.8}
            >
              <View style={styles.toggleLeft}>
                <View style={[styles.toggleIcon, { backgroundColor: vatPayer ? C.primaryLight : C.bgMuted }]}>
                  <Ionicons
                    name={vatPayer ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={vatPayer ? C.primary : C.textMuted}
                  />
                </View>
                <View>
                  <Text style={styles.toggleLabel}>Plátce DPH</Text>
                  <Text style={styles.toggleHint}>
                    {vatPayer ? 'Na fakturách se zobrazí DPH' : 'Vydávám faktury bez DPH'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Adresa (volitelná)</Text>
            <InputField
              label="Ulice a číslo"
              value={address}
              onChangeText={setAddress}
              placeholder="Příkladová 1"
            />
            <View style={styles.row2}>
              <InputField
                label="PSČ"
                value={zip}
                onChangeText={setZip}
                placeholder="110 00"
                keyboardType="numeric"
                maxLength={6}
                containerStyle={{ flex: 1 }}
              />
              <InputField
                label="Město"
                value={city}
                onChangeText={setCity}
                placeholder="Praha"
                containerStyle={{ flex: 2 }}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Kontakty (volitelné)</Text>
            <InputField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="info@firma.cz"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <InputField
              label="Telefon"
              value={phone}
              onChangeText={setPhone}
              placeholder="+420 600 000 000"
              keyboardType="phone-pad"
            />
          </View>

          <LiquidButton
            label="Pokračovat"
            onPress={handleNext}
            size="lg"
            style={{ marginTop: 8, marginBottom: 40 }}
            icon={<Ionicons name="arrow-forward" size={18} color="#fff" />}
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
  scroll: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 20 },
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
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: C.radius,
    padding: 14,
    backgroundColor: C.bgInput,
  },
  toggleActive: {
    borderColor: C.primary,
    backgroundColor: C.primaryLight,
  },
  toggleLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toggleIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  toggleLabel: { fontSize: 15, fontWeight: '600', color: C.text },
  toggleHint: { fontSize: 12, color: C.textSec, marginTop: 2 },
});
