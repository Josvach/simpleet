import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import GradientBackground from '../../components/GradientBackground';
import GlassCard from '../../components/GlassCard';
import InputField from '../../components/InputField';
import LiquidButton from '../../components/LiquidButton';
import SectionHeader from '../../components/SectionHeader';
import { C } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { fetchFromAres } from '../../utils/ares';

export default function NewClientScreen() {
  const router = useRouter();
  const { addClient } = useApp();
  const [name, setName] = useState('');
  const [ico, setIco] = useState('');
  const [dic, setDic] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [aresLoading, setAresLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function lookupAres() {
    if (!ico || ico.length < 6) {
      Alert.alert('ARES', 'Zadejte platné IČO (6–8 číslic).');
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
    if (result.dic) setDic(result.dic);
  }

  function handleSave() {
    if (!name.trim()) {
      Alert.alert('Chyba', 'Vyplňte název klienta.');
      return;
    }
    setSaving(true);
    addClient({
      name: name.trim(),
      ico: ico.trim() || undefined,
      dic: dic.trim() || undefined,
      address: address.trim(),
      city: city.trim(),
      zip: zip.trim(),
      country: 'CZ',
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      notes: notes.trim() || undefined,
    });
    router.back();
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={C.textSec} />
          </TouchableOpacity>
          <Text style={styles.title}>Nový klient</Text>
          <View style={{ width: 36 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <SectionHeader title="Firma / Osoba" />
          <GlassCard>
            <InputField
              label="Název / jméno *"
              value={name}
              onChangeText={setName}
              placeholder="Firma nebo jméno zákazníka"
            />
            <View style={styles.icoRow}>
              <InputField
                label="IČO"
                value={ico}
                onChangeText={setIco}
                placeholder="12345678"
                keyboardType="numeric"
                maxLength={8}
                containerStyle={{ flex: 1 }}
              />
              <TouchableOpacity
                style={styles.aresBtn}
                onPress={lookupAres}
                disabled={aresLoading}
              >
                <View style={[styles.aresBtnInner, { backgroundColor: C.info[0] }]}>
                  <Text style={styles.aresBtnText}>{aresLoading ? '...' : 'ARES'}</Text>
                </View>
              </TouchableOpacity>
            </View>
            <InputField
              label="DIČ"
              value={dic}
              onChangeText={setDic}
              placeholder="CZ12345678"
            />
          </GlassCard>

          <SectionHeader title="Adresa" />
          <GlassCard>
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
          </GlassCard>

          <SectionHeader title="Kontakty" />
          <GlassCard>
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
            <InputField
              label="Poznámka"
              value={notes}
              onChangeText={setNotes}
              placeholder="Interní poznámka..."
              multiline
              numberOfLines={2}
            />
          </GlassCard>

          <LiquidButton
            label="Uložit klienta"
            onPress={handleSave}
            colors={C.primary}
            size="lg"
            loading={saving}
            style={{ marginTop: 8, marginBottom: 40 }}
          />
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { color: C.text, fontSize: 17, fontWeight: '700' },
  scroll: { paddingHorizontal: 20, paddingBottom: 60 },
  icoRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  aresBtn: { marginBottom: 14 },
  aresBtnInner: { paddingHorizontal: 16, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: C.radiusSm },
  aresBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  row2: { flexDirection: 'row', gap: 10 },
});
