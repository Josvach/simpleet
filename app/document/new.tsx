import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import GradientBackground from '../../components/GradientBackground';
import GlassCard from '../../components/GlassCard';
import InputField from '../../components/InputField';
import LiquidButton from '../../components/LiquidButton';
import SectionHeader from '../../components/SectionHeader';
import { C, VAT_RATES, UNITS, PAYMENT_LABELS } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { LineItem, DocumentType, PaymentMethod, VatRate } from '../../types';
import { calculateTotals } from '../../utils/calculations';
import { formatCurrency, todayISO, addDays } from '../../utils/numberFormat';
import { fetchFromAres } from '../../utils/ares';

function newItem(): LineItem {
  return {
    id: Math.random().toString(36).slice(2),
    name: '',
    unit: 'ks',
    quantity: 1,
    unitPrice: 0,
    vatRate: 21,
    discount: 0,
  };
}

export default function NewDocumentScreen() {
  const router = useRouter();
  const { type: typeParam, clientId: clientIdParam } = useLocalSearchParams<{ type?: string; clientId?: string }>();
  const { addInvoice, clients, products, settings } = useApp();

  const preselected = clientIdParam ? clients.find((c) => c.id === clientIdParam) : undefined;

  const [docType, setDocType] = useState<DocumentType>(
    typeParam === 'receipt' ? 'receipt' : 'invoice',
  );
  const [clientName, setClientName] = useState(preselected?.name ?? '');
  const [clientIco, setClientIco] = useState(preselected?.ico ?? '');
  const [clientDic, setClientDic] = useState(preselected?.dic ?? '');
  const [clientAddress, setClientAddress] = useState(preselected?.address ?? '');
  const [clientCity, setClientCity] = useState(preselected?.city ?? '');
  const [clientZip, setClientZip] = useState(preselected?.zip ?? '');
  const [clientEmail, setClientEmail] = useState(preselected?.email ?? '');
  const [selectedClientId, setSelectedClientId] = useState<string | undefined>(preselected?.id);

  const [issueDate, setIssueDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState(addDays(todayISO(), settings.defaultDueDays));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(settings.defaultPaymentMethod);
  const [notes, setNotes] = useState('');

  const [items, setItems] = useState<LineItem[]>([newItem()]);
  const [aresLoading, setAresLoading] = useState(false);
  const [showClientPicker, setShowClientPicker] = useState(false);
  const [showProductPicker, setShowProductPicker] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const totals = calculateTotals(items);

  const lookupAres = useCallback(async () => {
    if (!clientIco || clientIco.length < 6) {
      Alert.alert('ARES', 'Zadejte platné IČO (6–8 číslic).');
      return;
    }
    setAresLoading(true);
    const result = await fetchFromAres(clientIco);
    setAresLoading(false);
    if (!result) {
      Alert.alert('ARES', 'Subjekt nenalezen nebo chyba sítě.');
      return;
    }
    setClientName(result.name);
    setClientAddress(result.address);
    setClientCity(result.city);
    setClientZip(result.zip);
    if (result.dic) setClientDic(result.dic);
  }, [clientIco]);

  function selectClient(clientId: string) {
    const c = clients.find((cl) => cl.id === clientId);
    if (!c) return;
    setSelectedClientId(c.id);
    setClientName(c.name);
    setClientIco(c.ico ?? '');
    setClientDic(c.dic ?? '');
    setClientAddress(c.address);
    setClientCity(c.city);
    setClientZip(c.zip);
    setClientEmail(c.email ?? '');
    setShowClientPicker(false);
  }

  function updateItem(index: number, patch: Partial<LineItem>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addItemFromProduct(productId: string, itemIndex: number) {
    const p = products.find((pr) => pr.id === productId);
    if (!p) return;
    updateItem(itemIndex, {
      productId: p.id,
      name: p.name,
      unit: p.unit,
      unitPrice: p.price,
      vatRate: p.vatRate,
    });
    setShowProductPicker(null);
  }

  function addNewItem() {
    setItems((prev) => [...prev, newItem()]);
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSave() {
    if (!clientName.trim() && docType === 'invoice') {
      Alert.alert('Chyba', 'Vyplňte jméno klienta.');
      return;
    }
    if (items.some((item) => !item.name.trim())) {
      Alert.alert('Chyba', 'Vyplňte název u všech položek.');
      return;
    }
    setSaving(true);
    try {
      addInvoice({
        type: docType,
        clientId: selectedClientId,
        clientName: clientName.trim() || 'Zákazník',
        clientIco: clientIco.trim() || undefined,
        clientDic: clientDic.trim() || undefined,
        clientAddress: clientAddress.trim(),
        clientCity: clientCity.trim(),
        clientZip: clientZip.trim(),
        clientEmail: clientEmail.trim() || undefined,
        issueDate,
        dueDate: docType === 'receipt' ? issueDate : dueDate,
        taxableDate: issueDate,
        paymentMethod,
        variableSymbol: '',
        items,
        notes: notes.trim() || undefined,
        status: 'draft',
        eetEnabled: settings.eetEnabled,
      });
      router.back();
    } catch (e) {
      Alert.alert('Chyba', 'Nepodařilo se uložit doklad.');
    } finally {
      setSaving(false);
    }
  }

  const isReceipt = docType === 'receipt';
  const gradColors = isReceipt ? C.accent : C.primary;

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={C.textSec} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isReceipt ? 'Nový paragon' : 'Nová faktura'}
          </Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Type toggle */}
        <View style={styles.typeRow}>
          {(['invoice', 'receipt'] as DocumentType[]).map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.typeBtn, docType === t && styles.typeBtnActive]}
              onPress={() => setDocType(t)}
            >
              {docType === t ? (
                <LinearGradient colors={gradColors} style={styles.typeBtnGrad}>
                  <Text style={styles.typeBtnTextActive}>
                    {t === 'invoice' ? '📄 Faktura' : '🧾 Paragon'}
                  </Text>
                </LinearGradient>
              ) : (
                <Text style={styles.typeBtnText}>
                  {t === 'invoice' ? '📄 Faktura' : '🧾 Paragon'}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Klient */}
          <SectionHeader
            title="Odběratel"
            action="Z adresáře"
            onAction={() => setShowClientPicker(true)}
          />
          <GlassCard>
            <InputField
              label="Název / jméno *"
              value={clientName}
              onChangeText={setClientName}
              placeholder="Firma nebo jméno zákazníka"
            />
            <View style={styles.icoRow}>
              <InputField
                label="IČO"
                value={clientIco}
                onChangeText={setClientIco}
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
                <LinearGradient colors={C.info} style={styles.aresBtnGrad}>
                  {aresLoading ? (
                    <Text style={styles.aresBtnText}>...</Text>
                  ) : (
                    <Text style={styles.aresBtnText}>ARES</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
            <InputField
              label="DIČ"
              value={clientDic}
              onChangeText={setClientDic}
              placeholder="CZ12345678"
            />
            <InputField
              label="Ulice"
              value={clientAddress}
              onChangeText={setClientAddress}
              placeholder="Příkladová 1"
            />
            <View style={styles.row2}>
              <InputField
                label="PSČ"
                value={clientZip}
                onChangeText={setClientZip}
                placeholder="110 00"
                keyboardType="numeric"
                maxLength={6}
                containerStyle={{ flex: 1 }}
              />
              <InputField
                label="Město"
                value={clientCity}
                onChangeText={setClientCity}
                placeholder="Praha"
                containerStyle={{ flex: 2 }}
              />
            </View>
            <InputField
              label="Email"
              value={clientEmail}
              onChangeText={setClientEmail}
              placeholder="info@firma.cz"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </GlassCard>

          {/* Datum */}
          {!isReceipt && (
            <>
              <SectionHeader title="Data a platba" />
              <GlassCard>
                <InputField
                  label="Datum vystavení"
                  value={issueDate}
                  onChangeText={setIssueDate}
                  placeholder="YYYY-MM-DD"
                />
                <InputField
                  label="Datum splatnosti"
                  value={dueDate}
                  onChangeText={setDueDate}
                  placeholder="YYYY-MM-DD"
                />
              </GlassCard>
            </>
          )}

          {/* Způsob platby */}
          <SectionHeader title="Způsob platby" />
          <View style={styles.paymentRow}>
            {(['cash', 'card', 'bank', 'qr'] as PaymentMethod[]).map((pm) => (
              <TouchableOpacity
                key={pm}
                style={[styles.pmBtn, paymentMethod === pm && styles.pmBtnActive]}
                onPress={() => setPaymentMethod(pm)}
              >
                <Ionicons
                  name={
                    pm === 'cash'
                      ? 'cash-outline'
                      : pm === 'card'
                      ? 'card-outline'
                      : pm === 'bank'
                      ? 'business-outline'
                      : 'qr-code-outline'
                  }
                  size={18}
                  color={paymentMethod === pm ? C.primary[0] : C.textMuted}
                />
                <Text style={[styles.pmText, paymentMethod === pm && styles.pmTextActive]}>
                  {PAYMENT_LABELS[pm]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Položky */}
          <SectionHeader
            title="Položky"
            action="+ Přidat"
            onAction={addNewItem}
          />
          {items.map((item, index) => (
            <GlassCard key={item.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemNum}>#{index + 1}</Text>
                <View style={styles.itemActions}>
                  <TouchableOpacity
                    onPress={() => setShowProductPicker(index)}
                    style={styles.itemActionBtn}
                  >
                    <Ionicons name="grid-outline" size={16} color={C.primary[0]} />
                    <Text style={styles.itemActionText}>Katalog</Text>
                  </TouchableOpacity>
                  {items.length > 1 && (
                    <TouchableOpacity
                      onPress={() => removeItem(index)}
                      style={styles.itemActionBtn}
                    >
                      <Ionicons name="trash-outline" size={16} color={C.danger[0]} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
              <InputField
                label="Název položky *"
                value={item.name}
                onChangeText={(v) => updateItem(index, { name: v })}
                placeholder="Název produktu nebo služby"
              />
              <View style={styles.row3}>
                <InputField
                  label="Množství"
                  value={String(item.quantity)}
                  onChangeText={(v) => updateItem(index, { quantity: parseFloat(v) || 0 })}
                  keyboardType="decimal-pad"
                  containerStyle={{ flex: 1 }}
                />
                <InputField
                  label="MJ"
                  value={item.unit}
                  onChangeText={(v) => updateItem(index, { unit: v })}
                  placeholder="ks"
                  containerStyle={{ flex: 1 }}
                />
                <InputField
                  label="Cena / MJ"
                  value={item.unitPrice === 0 ? '' : String(item.unitPrice)}
                  onChangeText={(v) => updateItem(index, { unitPrice: parseFloat(v) || 0 })}
                  keyboardType="decimal-pad"
                  containerStyle={{ flex: 2 }}
                  suffix="Kč"
                />
              </View>

              {settings.vatPayer && (
                <>
                  <Text style={styles.vatLabel}>Sazba DPH</Text>
                  <View style={styles.vatRow}>
                    {VAT_RATES.map((rate) => (
                      <TouchableOpacity
                        key={rate}
                        style={[styles.vatBtn, item.vatRate === rate && styles.vatBtnActive]}
                        onPress={() => updateItem(index, { vatRate: rate as VatRate })}
                      >
                        <Text
                          style={[styles.vatBtnText, item.vatRate === rate && styles.vatBtnTextActive]}
                        >
                          {rate}%
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <InputField
                    label="Sleva (%)"
                    value={item.discount === 0 ? '' : String(item.discount)}
                    onChangeText={(v) => updateItem(index, { discount: parseFloat(v) || 0 })}
                    keyboardType="decimal-pad"
                    suffix="%"
                  />
                </>
              )}

              <View style={styles.itemTotal}>
                <Text style={styles.itemTotalLabel}>Celkem</Text>
                <Text style={styles.itemTotalValue}>
                  {formatCurrency(
                    calculateTotals([item]).total,
                  )}
                </Text>
              </View>
            </GlassCard>
          ))}

          <TouchableOpacity onPress={addNewItem} style={styles.addItemBtn}>
            <Ionicons name="add-circle-outline" size={20} color={C.primary[0]} />
            <Text style={styles.addItemText}>Přidat položku</Text>
          </TouchableOpacity>

          {/* Poznámka */}
          <SectionHeader title="Poznámka" />
          <GlassCard>
            <InputField
              value={notes}
              onChangeText={setNotes}
              placeholder="Volitelná poznámka pro klienta..."
              multiline
              numberOfLines={3}
            />
          </GlassCard>

          {/* Souhrn */}
          <GlassCard style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Souhrn</Text>
            {settings.vatPayer && totals.vatBreakdowns.map((b) => (
              <View key={b.rate} style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Základ DPH {b.rate}%</Text>
                <Text style={styles.summaryValue}>{formatCurrency(b.base)}</Text>
              </View>
            ))}
            {settings.vatPayer && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>DPH celkem</Text>
                <Text style={styles.summaryValue}>{formatCurrency(totals.vatTotal)}</Text>
              </View>
            )}
            <View style={[styles.summaryRow, styles.summaryTotal]}>
              <Text style={styles.summaryTotalLabel}>Celkem k úhradě</Text>
              <Text style={styles.summaryTotalValue}>{formatCurrency(totals.total)}</Text>
            </View>
          </GlassCard>

          {/* Save */}
          <LiquidButton
            label={`Vytvořit ${isReceipt ? 'paragon' : 'fakturu'}`}
            onPress={handleSave}
            colors={gradColors}
            size="lg"
            loading={saving}
            style={{ marginTop: 8, marginBottom: 16 }}
          />
        </ScrollView>

        {/* Client picker modal */}
        <Modal visible={showClientPicker} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <GradientBackground style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Vybrat klienta</Text>
                <TouchableOpacity onPress={() => setShowClientPicker(false)}>
                  <Ionicons name="close" size={22} color={C.textSec} />
                </TouchableOpacity>
              </View>
              <FlatList
                data={clients}
                keyExtractor={(c) => c.id}
                renderItem={({ item: c }) => (
                  <TouchableOpacity
                    style={styles.pickerItem}
                    onPress={() => selectClient(c.id)}
                  >
                    <Text style={styles.pickerName}>{c.name}</Text>
                    {c.ico ? <Text style={styles.pickerSub}>IČO: {c.ico}</Text> : null}
                    {c.city ? <Text style={styles.pickerSub}>{c.city}</Text> : null}
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={styles.pickerEmpty}>
                    <Text style={styles.pickerEmptyText}>Žádní klienti</Text>
                  </View>
                }
              />
            </GradientBackground>
          </View>
        </Modal>

        {/* Product picker modal */}
        <Modal visible={showProductPicker !== null} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <GradientBackground style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Vybrat z katalogu</Text>
                <TouchableOpacity onPress={() => setShowProductPicker(null)}>
                  <Ionicons name="close" size={22} color={C.textSec} />
                </TouchableOpacity>
              </View>
              <FlatList
                data={products}
                keyExtractor={(p) => p.id}
                renderItem={({ item: p }) => (
                  <TouchableOpacity
                    style={styles.pickerItem}
                    onPress={() => addItemFromProduct(p.id, showProductPicker!)}
                  >
                    <Text style={styles.pickerName}>{p.name}</Text>
                    <Text style={styles.pickerSub}>
                      {formatCurrency(p.price)} / {p.unit} · DPH {p.vatRate}%
                    </Text>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={styles.pickerEmpty}>
                    <Text style={styles.pickerEmptyText}>Katalog je prázdný</Text>
                  </View>
                }
              />
            </GradientBackground>
          </View>
        </Modal>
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
  headerTitle: { color: C.text, fontSize: 17, fontWeight: '700' },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  typeBtn: {
    flex: 1,
    borderRadius: C.radius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
  },
  typeBtnActive: { borderColor: 'transparent' },
  typeBtnGrad: { alignItems: 'center', paddingVertical: 10 },
  typeBtnText: { color: C.textSec, textAlign: 'center', paddingVertical: 10, fontWeight: '600' },
  typeBtnTextActive: { color: '#fff', fontWeight: '700' },
  scroll: { paddingHorizontal: 20, paddingBottom: 60 },
  icoRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  aresBtn: { marginBottom: 14, borderRadius: C.radiusSm, overflow: 'hidden' },
  aresBtnGrad: { paddingHorizontal: 16, height: 48, alignItems: 'center', justifyContent: 'center' },
  aresBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  row2: { flexDirection: 'row', gap: 10 },
  row3: { flexDirection: 'row', gap: 8 },
  paymentRow: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  pmBtn: {
    flex: 1,
    minWidth: 70,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: C.radiusSm,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.card,
    gap: 4,
  },
  pmBtnActive: { borderColor: C.primary[0], backgroundColor: 'rgba(102,126,234,0.1)' },
  pmText: { color: C.textMuted, fontSize: 11, fontWeight: '600', textAlign: 'center' },
  pmTextActive: { color: C.primary[0] },
  itemCard: { marginBottom: 12 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  itemNum: { color: C.textMuted, fontSize: 12, fontWeight: '700' },
  itemActions: { flexDirection: 'row', gap: 8 },
  itemActionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4 },
  itemActionText: { color: C.primary[0], fontSize: 12, fontWeight: '600' },
  vatLabel: { color: C.textSec, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  vatRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  vatBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: C.radiusSm,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
  },
  vatBtnActive: { borderColor: C.primary[0], backgroundColor: 'rgba(102,126,234,0.15)' },
  vatBtnText: { color: C.textMuted, fontSize: 13, fontWeight: '600' },
  vatBtnTextActive: { color: C.primary[0] },
  itemTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  itemTotalLabel: { color: C.textSec, fontSize: 13 },
  itemTotalValue: { color: C.text, fontSize: 16, fontWeight: '800' },
  addItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: C.primary[0],
    borderStyle: 'dashed',
    borderRadius: C.radius,
    marginBottom: 16,
  },
  addItemText: { color: C.primary[0], fontSize: 15, fontWeight: '600' },
  summaryCard: { marginBottom: 16 },
  summaryTitle: { color: C.text, fontSize: 16, fontWeight: '700', marginBottom: 12 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  summaryLabel: { color: C.textSec, fontSize: 13 },
  summaryValue: { color: C.text, fontSize: 13, fontWeight: '600' },
  summaryTotal: {
    borderTopWidth: 1,
    borderTopColor: C.border,
    marginTop: 8,
    paddingTop: 12,
  },
  summaryTotalLabel: { color: C.text, fontSize: 16, fontWeight: '700' },
  summaryTotalValue: { color: C.primary[0], fontSize: 20, fontWeight: '800' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modalSheet: { maxHeight: '70%', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  modalTitle: { color: C.text, fontSize: 17, fontWeight: '700' },
  pickerItem: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  pickerName: { color: C.text, fontSize: 15, fontWeight: '600' },
  pickerSub: { color: C.textSec, fontSize: 12, marginTop: 2 },
  pickerEmpty: { alignItems: 'center', padding: 40 },
  pickerEmptyText: { color: C.textMuted, fontSize: 15 },
});
