import React, { useMemo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import GradientBackground from '../../components/GradientBackground';
import StatCard from '../../components/StatCard';
import DocumentItem from '../../components/DocumentItem';
import SectionHeader from '../../components/SectionHeader';
import { C } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { formatCurrency, todayISO } from '../../utils/numberFormat';

export default function DashboardScreen() {
  const router = useRouter();
  const { invoices, settings } = useApp();

  const today = todayISO();
  const thisMonth = today.slice(0, 7);
  const thisYear = today.slice(0, 4);

  const stats = useMemo(() => {
    const active = invoices.filter((i) => i.status !== 'cancelled');
    const todayTotal = active.filter((i) => i.issueDate === today).reduce((s, i) => s + i.total, 0);
    const monthTotal = active.filter((i) => i.issueDate.startsWith(thisMonth)).reduce((s, i) => s + i.total, 0);
    const yearTotal = active.filter((i) => i.issueDate.startsWith(thisYear)).reduce((s, i) => s + i.total, 0);
    const unpaid = invoices.filter((i) => i.status === 'sent' || i.status === 'overdue');
    const unpaidTotal = unpaid.reduce((s, i) => s + i.total, 0);
    return { todayTotal, monthTotal, yearTotal, unpaidCount: unpaid.length, unpaidTotal };
  }, [invoices, today, thisMonth, thisYear]);

  const recent = invoices.slice(0, 5);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 11) return 'Dobré ráno';
    if (h < 17) return 'Dobrý den';
    return 'Dobrý večer';
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{greeting()}</Text>
              <Text style={styles.companyName} numberOfLines={1}>
                {settings.name || 'SimpleEET'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.settingsBtn}
              onPress={() => router.push('/(tabs)/settings')}
            >
              <Ionicons name="settings-outline" size={22} color={C.textSec} />
            </TouchableOpacity>
          </View>

          {/* Quick actions */}
          <View style={styles.quickRow}>
            <TouchableOpacity
              style={[styles.quickBtn, { backgroundColor: C.primary }]}
              onPress={() => router.push({ pathname: '/document/new', params: { type: 'invoice' } })}
              activeOpacity={0.85}
            >
              <Ionicons name="document-text" size={22} color="#fff" />
              <Text style={styles.quickBtnText}>Nová faktura</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickBtn, { backgroundColor: C.receipt }]}
              onPress={() => router.push({ pathname: '/document/new', params: { type: 'receipt' } })}
              activeOpacity={0.85}
            >
              <Ionicons name="receipt" size={22} color="#fff" />
              <Text style={styles.quickBtnText}>Nový paragon</Text>
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <SectionHeader title="Přehled" />
          <View style={styles.statsRow}>
            <StatCard label="Dnes" value={formatCurrency(stats.todayTotal)} accent={C.info} />
            <StatCard label="Tento měsíc" value={formatCurrency(stats.monthTotal)} accent={C.primary} />
          </View>
          <View style={[styles.statsRow, { marginTop: 10 }]}>
            <StatCard label="Tento rok" value={formatCurrency(stats.yearTotal)} accent={C.success} />
            <StatCard
              label="Nezaplaceno"
              value={formatCurrency(stats.unpaidTotal)}
              sub={stats.unpaidCount > 0 ? `${stats.unpaidCount} faktur` : 'vše zaplaceno'}
              accent={stats.unpaidCount > 0 ? C.warning : C.textMuted}
            />
          </View>

          {/* Overdue alert */}
          {invoices.some(i => i.status === 'overdue') && (
            <TouchableOpacity
              style={styles.overdueAlert}
              onPress={() => router.push('/(tabs)/documents')}
            >
              <Ionicons name="alert-circle" size={18} color={C.danger} />
              <Text style={styles.overdueText}>
                {invoices.filter(i => i.status === 'overdue').length} faktur po splatnosti
              </Text>
              <Ionicons name="chevron-forward" size={16} color={C.danger} />
            </TouchableOpacity>
          )}

          {/* Recent */}
          {recent.length > 0 ? (
            <>
              <SectionHeader
                title="Poslední doklady"
                action="Zobrazit vše"
                onAction={() => router.push('/(tabs)/documents')}
              />
              {recent.map((inv) => (
                <DocumentItem
                  key={inv.id}
                  invoice={inv}
                  onPress={() => router.push(`/document/${inv.id}`)}
                />
              ))}
            </>
          ) : (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons name="document-text-outline" size={36} color={C.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>Zatím žádné doklady</Text>
              <Text style={styles.emptyHint}>
                Začněte tapnutím na „Nová faktura" nebo „Nový paragon" výše.
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 4,
  },
  greeting: { color: C.textMuted, fontSize: 14 },
  companyName: { color: C.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.5, maxWidth: 260 },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.bgCard,
    alignItems: 'center',
    justifyContent: 'center',
    ...C.shadowSm,
  },
  quickRow: { flexDirection: 'row', gap: 12, marginBottom: 4 },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: C.radius,
    paddingVertical: 18,
  },
  quickBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 10 },
  overdueAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.dangerLight,
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: C.radiusSm,
    padding: 14,
    marginTop: 12,
  },
  overdueText: { flex: 1, color: C.danger, fontSize: 14, fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: 48, gap: 12 },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: C.bgMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { color: C.text, fontSize: 18, fontWeight: '700' },
  emptyHint: { color: C.textSec, fontSize: 14, textAlign: 'center', maxWidth: 280, lineHeight: 22 },
});
