import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import GradientBackground from '../../components/GradientBackground';
import GlassCard from '../../components/GlassCard';
import InputField from '../../components/InputField';
import LiquidButton from '../../components/LiquidButton';
import DocumentItem from '../../components/DocumentItem';
import SectionHeader from '../../components/SectionHeader';
import { C } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { fetchFromAres } from '../../utils/ares';
import { Client } from '../../types';

export default function ClientDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { clients, updateClient, deleteClient, invoices } = useApp();

  const client = clients.find((c) => c.id === id);
  const [form, setForm] = useState<Partial<Client>>(client ?? {});
  const [editing, setEditing] = useState(false);
  const [aresLoading, setAresLoading] = useState(false);

  useEffect(() => {
    if (client) setForm(client);
  }, [client]);

  if (!client) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.safe}>
          <View style={styles.center}>
            <Text style={{ color: C.textSec }}>Klient nenalezen</Text>
            <LiquidButton label="Zpět" onPress={() => router.back()} />
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  const cli = client; // narrowed: Client (not undefined)
  const clientInvoices = invoices.filter((i) => i.clientId === cli.id);

  function set(key: keyof Client, val: any) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function lookupAres() {
    if (!form.ico || form.ico.length < 6) return;
    setAresLoading(true);
    const result = await fetchFromAres(form.ico);
    setAresLoading(false);
    if (!result) {
      Alert.alert('ARES', 'Nenalezeno.');
      return;
    }
    setForm((f) => ({
      ...f,
      name: result.name,
      address: result.address,
      city: result.city,
      zip: result.zip,
      dic: result.dic ?? f.dic,
    }));
  }

  function handleSave() {
    if (!form.name?.trim()) {
      Alert.alert('Chyba', 'Vyplňte název klienta.');
      return;
    }
    updateClient(cli.id, form);
    setEditing(false);
  }

  function confirmDelete() {
    Alert.alert('Smazat klienta', `Smazat "${cli.name}"?`, [
      { text: 'Zrušit', style: 'cancel' },
      {
        text: 'Smazat',
        style: 'destructive',
        onPress: () => {
          deleteClient(cli.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={C.text} />
          </TouchableOpacity>
          <Text style={styles.title} numberOfLines={1}>{cli.name}</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={() => setEditing(!editing)} style={styles.headerBtn}>
              <Ionicons name={editing ? 'close' : 'pencil-outline'} size={20} color={C.primary[0]} />
            </TouchableOpacity>
            <TouchableOpacity onPress={confirmDelete} style={styles.headerBtn}>
              <Ionicons name="trash-outline" size={20} color={C.danger[0]} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {editing ? (
            <>
              <GlassCard>
                <InputField label="Název *" value={form.name ?? ''} onChangeText={(v) => set('name', v)} />
                <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}>
                  <InputField
                    label="IČO"
                    value={form.ico ?? ''}
                    onChangeText={(v) => set('ico', v)}
                    keyboardType="numeric"
                    maxLength={8}
                    containerStyle={{ flex: 1 }}
                  />
                  <TouchableOpacity style={styles.aresBtn} onPress={lookupAres} disabled={aresLoading}>
                    <View style={[styles.aresBtnInner, { backgroundColor: C.info[0] }]}>
                      <Text style={styles.aresBtnText}>{aresLoading ? '...' : 'ARES'}</Text>
                    </View>
                  </TouchableOpacity>
                </View>
                <InputField label="DIČ" value={form.dic ?? ''} onChangeText={(v) => set('dic', v)} />
                <InputField label="Ulice" value={form.address ?? ''} onChangeText={(v) => set('address', v)} />
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <InputField label="PSČ" value={form.zip ?? ''} onChangeText={(v) => set('zip', v)} keyboardType="numeric" maxLength={6} containerStyle={{ flex: 1 }} />
                  <InputField label="Město" value={form.city ?? ''} onChangeText={(v) => set('city', v)} containerStyle={{ flex: 2 }} />
                </View>
                <InputField label="Email" value={form.email ?? ''} onChangeText={(v) => set('email', v)} keyboardType="email-address" autoCapitalize="none" />
                <InputField label="Telefon" value={form.phone ?? ''} onChangeText={(v) => set('phone', v)} keyboardType="phone-pad" />
              </GlassCard>
              <LiquidButton label="Uložit" onPress={handleSave} colors={C.primary} size="lg" style={{ marginBottom: 16 }} />
            </>
          ) : (
            <GlassCard style={{ marginBottom: 16 }}>
              <View style={styles.infoGrid}>
                {cli.ico ? <InfoRow label="IČO" value={cli.ico} /> : null}
                {cli.dic ? <InfoRow label="DIČ" value={cli.dic} /> : null}
                {cli.address ? <InfoRow label="Adresa" value={`${cli.address}, ${cli.zip} ${cli.city}`} /> : null}
                {cli.email ? <InfoRow label="Email" value={cli.email} /> : null}
                {cli.phone ? <InfoRow label="Telefon" value={cli.phone} /> : null}
                {cli.notes ? <InfoRow label="Poznámka" value={cli.notes} /> : null}
              </View>
            </GlassCard>
          )}

          <LiquidButton
            label="Nová faktura pro tohoto klienta"
            onPress={() =>
              router.push({
                pathname: '/document/new',
                params: { type: 'invoice', clientId: cli.id },
              })
            }
            colors={C.primary}
            variant="outline"
            style={{ marginBottom: 20 }}
          />

          {clientInvoices.length > 0 && (
            <>
              <SectionHeader title="Doklady" />
              {clientInvoices.map((inv) => (
                <DocumentItem
                  key={inv.id}
                  invoice={inv}
                  onPress={() => router.push(`/document/${inv.id}`)}
                />
              ))}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  label: { color: 'rgba(255,255,255,0.5)', fontSize: 13 },
  value: { color: '#fff', fontSize: 13, fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, color: 'rgba(255,255,255,1)', fontSize: 18, fontWeight: '800' },
  headerActions: { flexDirection: 'row', gap: 4 },
  headerBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: 20, paddingBottom: 60 },
  infoGrid: { gap: 0 },
  aresBtn: { marginBottom: 14 },
  aresBtnInner: { paddingHorizontal: 16, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  aresBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
