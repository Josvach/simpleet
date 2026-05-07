import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import GradientBackground from '../../components/GradientBackground';
import GlassCard from '../../components/GlassCard';
import LiquidButton from '../../components/LiquidButton';
import { C, STATUS_COLORS, STATUS_LABELS, PAYMENT_LABELS } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { DocumentStatus } from '../../types';
import { formatCurrency, formatDate } from '../../utils/numberFormat';
import { generateInvoiceHtml } from '../../utils/pdfTemplate';
import { lineItemTotal } from '../../utils/calculations';

const STATUS_FLOW: DocumentStatus[] = ['draft', 'sent', 'paid'];

export default function DocumentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { invoices, updateInvoice, deleteInvoice, settings } = useApp();
  const [pdfLoading, setPdfLoading] = useState(false);

  const invoice = invoices.find((i) => i.id === id);

  if (!invoice) {
    return (
      <GradientBackground>
        <SafeAreaView style={styles.safe}>
          <View style={styles.center}>
            <Text style={styles.notFound}>Doklad nenalezen</Text>
            <LiquidButton label="Zpět" onPress={() => router.back()} />
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  const inv = invoice; // narrowed type: Invoice (not undefined)
  const sc = STATUS_COLORS[inv.status] ?? STATUS_COLORS['draft'];
  const isReceipt = inv.type === 'receipt';
  const gradColor = isReceipt ? C.receipt : C.primary;

  async function exportPdf() {
    setPdfLoading(true);
    try {
      const html = generateInvoiceHtml(inv, settings);
      const { uri } = await Print.printToFileAsync({ html, base64: false });
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Sdílet ${inv.number}`,
        });
      } else {
        Alert.alert('PDF vytvořeno', `Soubor uložen: ${uri}`);
      }
    } catch (e) {
      Alert.alert('Chyba', 'Nepodařilo se vygenerovat PDF.');
    } finally {
      setPdfLoading(false);
    }
  }

  async function printDoc() {
    try {
      const html = generateInvoiceHtml(inv, settings);
      await Print.printAsync({ html });
    } catch {
      Alert.alert('Chyba', 'Tisk se nezdařil.');
    }
  }

  function setStatus(status: DocumentStatus) {
    updateInvoice(inv.id, { status });
  }

  function confirmDelete() {
    Alert.alert('Smazat doklad', `Smazat ${inv.number}?`, [
      { text: 'Zrušit', style: 'cancel' },
      {
        text: 'Smazat',
        style: 'destructive',
        onPress: () => {
          deleteInvoice(inv.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color={C.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.docNumber}>{inv.number}</Text>
            <View style={[styles.statusBadge, { backgroundColor: sc.bg, borderColor: sc.border, borderWidth: 1 }]}>
              <Text style={[styles.statusText, { color: sc.text }]}>{STATUS_LABELS[inv.status]}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={confirmDelete} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={20} color={C.danger} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Actions */}
          <View style={styles.actions}>
            <LiquidButton
              label="PDF"
              onPress={exportPdf}
              color={gradColor}
              loading={pdfLoading}
              style={{ flex: 1 }}
            />
            <LiquidButton
              label="Tisk"
              onPress={printDoc}
              color={C.info}
              style={{ flex: 1 }}
            />
          </View>

          {/* Status flow */}
          <GlassCard style={styles.statusCard}>
            <Text style={styles.sectionLabel}>Změna stavu</Text>
            <View style={styles.statusFlow}>
              {STATUS_FLOW.map((s) => {
                const active = inv.status === s;
                const flowColor = active ? STATUS_COLORS[s].bg : C.bgMuted;
                const flowTextColor = active ? STATUS_COLORS[s].text : C.textMuted;
                return (
                  <TouchableOpacity
                    key={s}
                    onPress={() => setStatus(s)}
                    style={styles.statusFlowBtn}
                  >
                    <View style={[styles.statusFlowGrad, { backgroundColor: flowColor, borderWidth: 1, borderColor: active ? STATUS_COLORS[s].border : C.border }]}>
                      <Ionicons
                        name={
                          s === 'draft' ? 'create-outline' : s === 'sent' ? 'send-outline' : 'checkmark-circle-outline'
                        }
                        size={16}
                        color={flowTextColor}
                      />
                      <Text style={[styles.statusFlowText, { color: flowTextColor }]}>{STATUS_LABELS[s]}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
              <TouchableOpacity
                onPress={() => setStatus('overdue')}
                style={styles.statusFlowBtn}
              >
                {(() => {
                  const active = inv.status === 'overdue';
                  const flowColor = active ? STATUS_COLORS['overdue'].bg : C.bgMuted;
                  const flowTextColor = active ? STATUS_COLORS['overdue'].text : C.textMuted;
                  return (
                    <View style={[styles.statusFlowGrad, { backgroundColor: flowColor, borderWidth: 1, borderColor: active ? STATUS_COLORS['overdue'].border : C.border }]}>
                      <Ionicons name="alert-circle-outline" size={16} color={flowTextColor} />
                      <Text style={[styles.statusFlowText, { color: flowTextColor }]}>Po spl.</Text>
                    </View>
                  );
                })()}
              </TouchableOpacity>
            </View>
          </GlassCard>

          {/* Parties */}
          <View style={styles.row2}>
            <GlassCard style={{ flex: 1 }}>
              <Text style={styles.partyLabel}>Dodavatel</Text>
              <Text style={styles.partyName}>{settings.name}</Text>
              {settings.ico ? <Text style={styles.partySub}>IČO: {settings.ico}</Text> : null}
              {settings.address ? <Text style={styles.partySub}>{settings.address}</Text> : null}
              {settings.city ? <Text style={styles.partySub}>{settings.zip} {settings.city}</Text> : null}
            </GlassCard>
            <GlassCard style={{ flex: 1 }}>
              <Text style={styles.partyLabel}>Odběratel</Text>
              <Text style={styles.partyName}>{inv.clientName}</Text>
              {inv.clientIco ? <Text style={styles.partySub}>IČO: {inv.clientIco}</Text> : null}
              {inv.clientAddress ? <Text style={styles.partySub}>{inv.clientAddress}</Text> : null}
              {inv.clientCity ? <Text style={styles.partySub}>{inv.clientZip} {inv.clientCity}</Text> : null}
            </GlassCard>
          </View>

          {/* Meta */}
          <GlassCard>
            <View style={styles.metaGrid}>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Vystaveno</Text>
                <Text style={styles.metaValue}>{formatDate(inv.issueDate)}</Text>
              </View>
              {!isReceipt && (
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>Splatnost</Text>
                  <Text style={[styles.metaValue, inv.status === 'overdue' && { color: C.danger }]}>
                    {formatDate(inv.dueDate)}
                  </Text>
                </View>
              )}
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Platba</Text>
                <Text style={styles.metaValue}>{PAYMENT_LABELS[inv.paymentMethod]}</Text>
              </View>
            </View>
          </GlassCard>

          {/* Items */}
          <Text style={styles.sectionTitle}>Položky</Text>
          <GlassCard noPadding>
            {inv.items.map((item, i) => {
              const { base, total } = lineItemTotal(item);
              return (
                <View
                  key={item.id}
                  style={[styles.itemRow, i < inv.items.length - 1 && styles.itemBorder]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemSub}>
                      {item.quantity} {item.unit} × {formatCurrency(item.unitPrice)}
                      {item.discount > 0 ? ` (sleva ${item.discount}%)` : ''}
                      {settings.vatPayer ? ` · DPH ${item.vatRate}%` : ''}
                    </Text>
                  </View>
                  <Text style={styles.itemTotal}>{formatCurrency(settings.vatPayer ? total : base)}</Text>
                </View>
              );
            })}
          </GlassCard>

          {/* Totals */}
          <GlassCard style={styles.totalsCard}>
            {settings.vatPayer && inv.vatBreakdowns.map((b) => (
              <View key={b.rate}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Základ DPH {b.rate}%</Text>
                  <Text style={styles.totalValue}>{formatCurrency(b.base)}</Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>DPH {b.rate}%</Text>
                  <Text style={styles.totalValue}>{formatCurrency(b.vat)}</Text>
                </View>
              </View>
            ))}
            {settings.vatPayer && (
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>DPH celkem</Text>
                <Text style={styles.totalValue}>{formatCurrency(inv.vatTotal)}</Text>
              </View>
            )}
            <View style={[styles.totalRow, styles.grandTotal]}>
              <Text style={styles.grandLabel}>Celkem k úhradě</Text>
              <View style={[styles.grandBadge, { backgroundColor: gradColor }]}>
                <Text style={styles.grandValue}>{formatCurrency(inv.total)}</Text>
              </View>
            </View>
          </GlassCard>

          {/* Notes */}
          {inv.notes ? (
            <GlassCard>
              <Text style={styles.sectionLabel}>Poznámka</Text>
              <Text style={styles.notesText}>{inv.notes}</Text>
            </GlassCard>
          ) : null}

          {/* EET */}
          {inv.eetEnabled && (
            <GlassCard>
              <Text style={styles.sectionLabel}>EET</Text>
              {inv.fik ? (
                <Text style={styles.eetCode}>FIK: {inv.fik}</Text>
              ) : (
                <Text style={styles.eetPending}>EET připraveno – čeká na spuštění</Text>
              )}
            </GlassCard>
          )}
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  notFound: { color: C.textSec, fontSize: 18 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 12,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, alignItems: 'center', gap: 4 },
  docNumber: { color: C.text, fontSize: 18, fontWeight: '800' },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  statusText: { fontSize: 11, fontWeight: '700' },
  deleteBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 16, paddingBottom: 60 },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statusCard: { marginBottom: 16 },
  sectionLabel: { color: C.textMuted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
  statusFlow: { flexDirection: 'row', gap: 8 },
  statusFlowBtn: { flex: 1 },
  statusFlowGrad: { borderRadius: C.radiusSm, padding: 8, alignItems: 'center', gap: 4 },
  statusFlowText: { fontSize: 10, fontWeight: '700' },
  row2: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  partyLabel: { color: C.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
  partyName: { color: C.text, fontSize: 13, fontWeight: '700', marginBottom: 3 },
  partySub: { color: C.textSec, fontSize: 11, marginTop: 1 },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  metaItem: { flex: 1, minWidth: 80 },
  metaLabel: { color: C.textMuted, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  metaValue: { color: C.text, fontSize: 13, fontWeight: '600', marginTop: 4 },
  sectionTitle: { color: C.text, fontSize: 16, fontWeight: '700', marginBottom: 10, marginTop: 6 },
  itemRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  itemBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  itemName: { color: C.text, fontSize: 14, fontWeight: '600' },
  itemSub: { color: C.textSec, fontSize: 11, marginTop: 2 },
  itemTotal: { color: C.text, fontSize: 14, fontWeight: '700' },
  totalsCard: { marginTop: 10, marginBottom: 10 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  totalLabel: { color: C.textSec, fontSize: 13 },
  totalValue: { color: C.text, fontSize: 13, fontWeight: '600' },
  grandTotal: { borderTopWidth: 1, borderTopColor: C.border, marginTop: 8, paddingTop: 12, alignItems: 'center' },
  grandLabel: { color: C.text, fontSize: 16, fontWeight: '700' },
  grandBadge: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 6 },
  grandValue: { color: '#fff', fontSize: 18, fontWeight: '800' },
  notesText: { color: C.textSec, fontSize: 13, lineHeight: 20 },
  eetCode: { color: C.text, fontSize: 12, fontFamily: 'monospace' },
  eetPending: { color: C.textMuted, fontSize: 12, fontStyle: 'italic' },
});
