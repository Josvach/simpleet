import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import GradientBackground from '../../components/GradientBackground';
import DocumentItem from '../../components/DocumentItem';
import { C, STATUS_LABELS } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { DocumentStatus } from '../../types';

const FILTERS: { key: 'all' | DocumentStatus; label: string }[] = [
  { key: 'all', label: 'Vše' },
  { key: 'draft', label: 'Koncepty' },
  { key: 'sent', label: 'Odesláno' },
  { key: 'paid', label: 'Zaplaceno' },
  { key: 'overdue', label: 'Po splatnosti' },
];

export default function DocumentsScreen() {
  const router = useRouter();
  const { invoices } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | DocumentStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'invoice' | 'receipt'>('all');

  const filtered = useMemo(() => {
    return invoices.filter((inv) => {
      if (filter !== 'all' && inv.status !== filter) return false;
      if (typeFilter !== 'all' && inv.type !== typeFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          inv.number.toLowerCase().includes(q) ||
          inv.clientName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [invoices, filter, typeFilter, search]);

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.topBar}>
          <Text style={styles.title}>Doklady</Text>
          <TouchableOpacity
            onPress={() => router.push('/document/new')}
            style={styles.addBtn}
          >
            <LinearGradient colors={C.primary} style={styles.addGradient}>
              <Ionicons name="add" size={24} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={16} color={C.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Hledat doklad nebo klienta..."
            placeholderTextColor={C.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={16} color={C.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Type filter */}
        <View style={styles.typeRow}>
          {(['all', 'invoice', 'receipt'] as const).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => setTypeFilter(t)}
              style={[styles.typeBtn, typeFilter === t && styles.typeBtnActive]}
            >
              <Text style={[styles.typeBtnText, typeFilter === t && styles.typeBtnTextActive]}>
                {t === 'all' ? 'Vše' : t === 'invoice' ? 'Faktury' : 'Paragony'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Status filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          <View style={styles.filterRow}>
            {FILTERS.map((f) => (
              <TouchableOpacity
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
              >
                <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="document-outline" size={40} color={C.textMuted} />
              <Text style={styles.emptyText}>Žádné doklady</Text>
            </View>
          ) : (
            filtered.map((inv) => (
              <DocumentItem
                key={inv.id}
                invoice={inv}
                onPress={() => router.push(`/document/${inv.id}`)}
              />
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
  addBtn: { borderRadius: 14 },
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
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, color: C.text, fontSize: 14 },
  typeRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 8, marginBottom: 10 },
  typeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
  },
  typeBtnActive: { backgroundColor: C.primary[0], borderColor: C.primary[0] },
  typeBtnText: { color: C.textSec, fontSize: 13, fontWeight: '600' },
  typeBtnTextActive: { color: '#fff' },
  filterScroll: { paddingLeft: 20, marginBottom: 8 },
  filterRow: { flexDirection: 'row', gap: 8, paddingRight: 20 },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
  },
  filterBtnActive: { borderColor: C.primary[0] },
  filterText: { color: C.textMuted, fontSize: 12, fontWeight: '600' },
  filterTextActive: { color: C.primary[0] },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyText: { color: C.textMuted, fontSize: 16 },
});
