import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import GradientBackground from '../../components/GradientBackground';
import StatCard from '../../components/StatCard';
import DocumentItem from '../../components/DocumentItem';
import SectionHeader from '../../components/SectionHeader';
import { C } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDate, todayISO } from '../../utils/numberFormat';

export default function DashboardScreen() {
  const router = useRouter();
  const { invoices, settings } = useApp();

  const today = todayISO();
  const thisMonth = today.slice(0, 7);
  const thisYear = today.slice(0, 4);

  const stats = useMemo(() => {
    const todayInvoices = invoices.filter((i) => i.issueDate === today && i.status !== 'cancelled');
    const todayTotal = todayInvoices.reduce((s, i) => s + i.total, 0);

    const monthInvoices = invoices.filter(
      (i) => i.issueDate.startsWith(thisMonth) && i.status !== 'cancelled',
    );
    const monthTotal = monthInvoices.reduce((s, i) => s + i.total, 0);

    const unpaid = invoices.filter((i) => i.status === 'sent' || i.status === 'overdue');
    const unpaidTotal = unpaid.reduce((s, i) => s + i.total, 0);

    const yearTotal = invoices
      .filter((i) => i.issueDate.startsWith(thisYear) && i.status !== 'cancelled')
      .reduce((s, i) => s + i.total, 0);

    return { todayTotal, monthTotal, unpaidCount: unpaid.length, unpaidTotal, yearTotal };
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
              <Text style={styles.greeting}>{greeting()} 👋</Text>
              <Text style={styles.companyName}>
                {settings.name || 'SimpleEET'}
              </Text>
            </View>
          </View>

          {/* Quick actions */}
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.qa}
              onPress={() => router.push({ pathname: '/document/new', params: { type: 'invoice' } })}
              activeOpacity={0.8}
            >
              <LinearGradient colors={C.primary} style={styles.qaGradient}>
                <Ionicons name="document-text" size={26} color="#fff" />
                <Text style={styles.qaText}>Nová faktura</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.qa}
              onPress={() => router.push({ pathname: '/document/new', params: { type: 'receipt' } })}
              activeOpacity={0.8}
            >
              <LinearGradient colors={C.accent} style={styles.qaGradient}>
                <Ionicons name="receipt" size={26} color="#fff" />
                <Text style={styles.qaText}>Nový paragon</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <SectionHeader title="Přehled" />
          <View style={styles.statsRow}>
            <StatCard
              label="Dnes"
              value={formatCurrency(stats.todayTotal)}
              colors={C.info}
            />
            <StatCard
              label="Tento měsíc"
              value={formatCurrency(stats.monthTotal)}
              colors={C.primary}
            />
          </View>
          <View style={[styles.statsRow, { marginTop: 10 }]}>
            <StatCard
              label="Tento rok"
              value={formatCurrency(stats.yearTotal)}
              colors={C.success}
            />
            <StatCard
              label="Nezaplaceno"
              value={formatCurrency(stats.unpaidTotal)}
              sub={`${stats.unpaidCount} faktur`}
              colors={stats.unpaidCount > 0 ? C.warning : ['#555', '#777']}
            />
          </View>

          {/* Recent docs */}
          {recent.length > 0 && (
            <>
              <SectionHeader
                title="Poslední doklady"
                action="Vše"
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
          )}

          {recent.length === 0 && (
            <View style={styles.emptyWrap}>
              <Ionicons name="document-outline" size={48} color={C.textMuted} />
              <Text style={styles.emptyTitle}>Žádné doklady</Text>
              <Text style={styles.emptyHint}>
                Vytvořte první fakturu nebo paragon kliknutím výše.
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
    marginTop: 8,
  },
  greeting: { color: C.textSec, fontSize: 14 },
  companyName: { color: C.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  quickActions: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  qa: { flex: 1 },
  qaGradient: {
    borderRadius: C.radiusLg,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  qaText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 10 },
  emptyWrap: { alignItems: 'center', paddingVertical: 48, gap: 10 },
  emptyTitle: { color: C.textSec, fontSize: 18, fontWeight: '700' },
  emptyHint: { color: C.textMuted, fontSize: 14, textAlign: 'center', maxWidth: 260 },
});
