import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Switch,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import GradientBackground from '../../components/GradientBackground';
import GlassCard from '../../components/GlassCard';
import InputField from '../../components/InputField';
import LiquidButton from '../../components/LiquidButton';
import SectionHeader from '../../components/SectionHeader';
import { C } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { CompanySettings, DEFAULT_SETTINGS } from '../../types';

export default function SettingsScreen() {
  const { settings, saveSettings } = useApp();
  const [form, setForm] = useState<CompanySettings>(settings);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  function set(key: keyof CompanySettings, val: any) {
    setForm((f) => ({ ...f, [key]: val }));
    setDirty(true);
  }

  async function pickLogo() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      set('logoUri', result.assets[0].uri);
    }
  }

  function handleSave() {
    if (!form.name.trim()) {
      Alert.alert('Chyba', 'Vyplňte název firmy.');
      return;
    }
    saveSettings(form);
    setDirty(false);
    Alert.alert('Uloženo', 'Nastavení bylo uloženo.');
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Nastavení</Text>

          {/* Logo */}
          <GlassCard style={styles.logoCard}>
            <TouchableOpacity style={styles.logoRow} onPress={pickLogo} activeOpacity={0.8}>
              {form.logoUri ? (
                <Image source={{ uri: form.logoUri }} style={styles.logo} />
              ) : (
                <View style={styles.logoPlaceholder}>
                  <Ionicons name="image-outline" size={32} color={C.textMuted} />
                </View>
              )}
              <View style={styles.logoInfo}>
                <Text style={styles.logoTitle}>Logo firmy</Text>
                <Text style={styles.logoHint}>Klepnutím vyberte obrázek</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
            </TouchableOpacity>
          </GlassCard>

          {/* Základní info */}
          <SectionHeader title="Informace o firmě" />
          <GlassCard>
            <InputField
              label="Název firmy *"
              value={form.name}
              onChangeText={(v) => set('name', v)}
              placeholder="Moje firma s.r.o."
            />
            <InputField
              label="IČO"
              value={form.ico}
              onChangeText={(v) => set('ico', v)}
              placeholder="12345678"
              keyboardType="numeric"
              maxLength={8}
            />
            <InputField
              label="DIČ"
              value={form.dic}
              onChangeText={(v) => set('dic', v)}
              placeholder="CZ12345678"
            />
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Plátce DPH</Text>
              <Switch
                value={form.vatPayer}
                onValueChange={(v) => set('vatPayer', v)}
                trackColor={{ true: C.primary[0], false: C.border }}
                thumbColor="#fff"
              />
            </View>
          </GlassCard>

          {/* Adresa */}
          <SectionHeader title="Adresa" />
          <GlassCard>
            <InputField
              label="Ulice a číslo"
              value={form.address}
              onChangeText={(v) => set('address', v)}
              placeholder="Příkladová 1"
            />
            <View style={styles.row2}>
              <InputField
                label="PSČ"
                value={form.zip}
                onChangeText={(v) => set('zip', v)}
                placeholder="110 00"
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
                maxLength={6}
              />
              <InputField
                label="Město"
                value={form.city}
                onChangeText={(v) => set('city', v)}
                placeholder="Praha"
                containerStyle={{ flex: 2 }}
              />
            </View>
          </GlassCard>

          {/* Kontakty */}
          <SectionHeader title="Kontakty" />
          <GlassCard>
            <InputField
              label="Email"
              value={form.email}
              onChangeText={(v) => set('email', v)}
              placeholder="info@firma.cz"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <InputField
              label="Telefon"
              value={form.phone}
              onChangeText={(v) => set('phone', v)}
              placeholder="+420 600 000 000"
              keyboardType="phone-pad"
            />
            <InputField
              label="Web"
              value={form.web ?? ''}
              onChangeText={(v) => set('web', v)}
              placeholder="www.firma.cz"
              autoCapitalize="none"
            />
          </GlassCard>

          {/* Banka */}
          <SectionHeader title="Bankovní spojení" />
          <GlassCard>
            <View style={styles.row2}>
              <InputField
                label="Číslo účtu"
                value={form.bankAccount}
                onChangeText={(v) => set('bankAccount', v)}
                placeholder="1234567890"
                keyboardType="numeric"
                containerStyle={{ flex: 3 }}
              />
              <InputField
                label="Kód banky"
                value={form.bankCode}
                onChangeText={(v) => set('bankCode', v)}
                placeholder="0800"
                keyboardType="numeric"
                maxLength={4}
                containerStyle={{ flex: 1 }}
              />
            </View>
            <InputField
              label="IBAN"
              value={form.iban ?? ''}
              onChangeText={(v) => set('iban', v)}
              placeholder="CZ65 0800 0000 0012 3456 7890"
              autoCapitalize="characters"
            />
            <InputField
              label="BIC / SWIFT"
              value={form.bic ?? ''}
              onChangeText={(v) => set('bic', v)}
              placeholder="GIBACZPX"
              autoCapitalize="characters"
            />
          </GlassCard>

          {/* Číslování */}
          <SectionHeader title="Číslování dokladů" />
          <GlassCard>
            <View style={styles.row2}>
              <InputField
                label="Prefix faktur"
                value={form.invoicePrefix}
                onChangeText={(v) => set('invoicePrefix', v)}
                placeholder="FAK"
                containerStyle={{ flex: 1 }}
                maxLength={6}
              />
              <InputField
                label="Číslo od"
                value={String(form.nextInvoiceNumber)}
                onChangeText={(v) => set('nextInvoiceNumber', parseInt(v) || 1)}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
            </View>
            <View style={styles.row2}>
              <InputField
                label="Prefix paragonů"
                value={form.receiptPrefix}
                onChangeText={(v) => set('receiptPrefix', v)}
                placeholder="PAR"
                containerStyle={{ flex: 1 }}
                maxLength={6}
              />
              <InputField
                label="Číslo od"
                value={String(form.nextReceiptNumber)}
                onChangeText={(v) => set('nextReceiptNumber', parseInt(v) || 1)}
                keyboardType="numeric"
                containerStyle={{ flex: 1 }}
              />
            </View>
            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Rok v čísle (FAK-2024-001)</Text>
              <Switch
                value={form.numberYear}
                onValueChange={(v) => set('numberYear', v)}
                trackColor={{ true: C.primary[0], false: C.border }}
                thumbColor="#fff"
              />
            </View>
          </GlassCard>

          {/* Výchozí hodnoty */}
          <SectionHeader title="Výchozí nastavení" />
          <GlassCard>
            <InputField
              label="Splatnost (dní)"
              value={String(form.defaultDueDays)}
              onChangeText={(v) => set('defaultDueDays', parseInt(v) || 14)}
              keyboardType="numeric"
            />
            <InputField
              label="Zápatí faktury"
              value={form.invoiceFooter}
              onChangeText={(v) => set('invoiceFooter', v)}
              placeholder="Děkujeme za Vaši objednávku."
              multiline
              numberOfLines={2}
            />
          </GlassCard>

          {/* EET */}
          <SectionHeader title="EET" />
          <GlassCard>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>EET připraven</Text>
                <Text style={styles.switchHint}>Napojení bude dostupné v příští verzi</Text>
              </View>
              <Switch
                value={form.eetEnabled}
                onValueChange={(v) => set('eetEnabled', v)}
                trackColor={{ true: C.primary[0], false: C.border }}
                thumbColor="#fff"
              />
            </View>
          </GlassCard>

          {/* Save */}
          <LiquidButton
            label="Uložit nastavení"
            onPress={handleSave}
            colors={dirty ? C.primary : ['#444', '#666']}
            style={styles.saveBtn}
            size="lg"
          />
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 60 },
  title: { color: C.text, fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginBottom: 20 },
  logoCard: { marginBottom: 20 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  logo: { width: 64, height: 64, borderRadius: 14 },
  logoPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: C.inputBg,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoInfo: { flex: 1 },
  logoTitle: { color: C.text, fontSize: 15, fontWeight: '600' },
  logoHint: { color: C.textMuted, fontSize: 12, marginTop: 2 },
  row2: { flexDirection: 'row', gap: 10 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: C.border,
    marginTop: 4,
  },
  switchLabel: { color: C.text, fontSize: 14, fontWeight: '500' },
  switchHint: { color: C.textMuted, fontSize: 11, marginTop: 2 },
  saveBtn: { marginTop: 24, marginBottom: 20 },
});
