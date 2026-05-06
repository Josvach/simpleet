import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import GradientBackground from '../../components/GradientBackground';
import GlassCard from '../../components/GlassCard';
import { C } from '../../components/theme';
import { useApp } from '../../context/AppContext';

export default function ClientsScreen() {
  const router = useRouter();
  const { clients, deleteClient, invoices } = useApp();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search) return clients;
    const q = search.toLowerCase();
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.ico && c.ico.includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q)),
    );
  }, [clients, search]);

  const invoiceCount = (clientId: string) =>
    invoices.filter((i) => i.clientId === clientId).length;

  function confirmDelete(id: string, name: string) {
    Alert.alert('Smazat klienta', `Opravdu smazat "${name}"?`, [
      { text: 'Zrušit', style: 'cancel' },
      { text: 'Smazat', style: 'destructive', onPress: () => deleteClient(id) },
    ]);
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.topBar}>
          <Text style={styles.title}>Klienti</Text>
          <TouchableOpacity onPress={() => router.push('/client/new')} style={styles.addBtn}>
            <LinearGradient colors={C.primary} style={styles.addGradient}>
              <Ionicons name="add" size={24} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={16} color={C.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Hledat klienta nebo IČO..."
            placeholderTextColor={C.textMuted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={40} color={C.textMuted} />
              <Text style={styles.emptyText}>Žádní klienti</Text>
              <Text style={styles.emptyHint}>Přidejte prvního klienta tlačítkem +</Text>
            </View>
          ) : (
            filtered.map((client) => (
              <TouchableOpacity
                key={client.id}
                onPress={() => router.push(`/client/${client.id}`)}
                activeOpacity={0.75}
              >
                <GlassCard style={styles.card}>
                  <View style={styles.cardRow}>
                    <LinearGradient colors={C.info} style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {client.name.charAt(0).toUpperCase()}
                      </Text>
                    </LinearGradient>
                    <View style={styles.cardInfo}>
                      <Text style={styles.clientName}>{client.name}</Text>
                      {client.ico ? (
                        <Text style={styles.clientSub}>IČO: {client.ico}</Text>
                      ) : null}
                      {client.city ? (
                        <Text style={styles.clientSub}>{client.city}</Text>
                      ) : null}
                    </View>
                    <View style={styles.cardRight}>
                      <Text style={styles.invoiceCount}>
                        {invoiceCount(client.id)} dok.
                      </Text>
                      <TouchableOpacity
                        onPress={() => confirmDelete(client.id, client.name)}
                        style={styles.deleteBtn}
                      >
                        <Ionicons name="trash-outline" size={16} color={C.danger[0]} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: { color: C.text, fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  addBtn: {},
  addGradient: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.inputBg,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: C.radiusSm,
    marginHorizontal: 20,
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 44,
  },
  searchInput: { flex: 1, color: C.text, fontSize: 14 },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  card: { marginBottom: 10 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  cardInfo: { flex: 1, gap: 2 },
  clientName: { color: C.text, fontSize: 15, fontWeight: '700' },
  clientSub: { color: C.textSec, fontSize: 12 },
  cardRight: { alignItems: 'flex-end', gap: 8 },
  invoiceCount: { color: C.textMuted, fontSize: 12, fontWeight: '600' },
  deleteBtn: { padding: 4 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 10 },
  emptyText: { color: C.textSec, fontSize: 18, fontWeight: '700' },
  emptyHint: { color: C.textMuted, fontSize: 14 },
});
