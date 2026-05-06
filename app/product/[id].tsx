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
import { C, VAT_RATES, UNITS } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { Product, VatRate } from '../../types';
import { formatCurrency } from '../../utils/numberFormat';

export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { products, updateProduct, deleteProduct } = useApp();
  const product = products.find((p) => p.id === id);
  const [form, setForm] = useState<Partial<Product>>(product ?? {});

  useEffect(() => {
    if (product) setForm(product);
  }, [product]);

  if (!product) {
    return (
      <GradientBackground>
        <SafeAreaView>
          <View style={{ padding: 20 }}>
            <Text style={{ color: C.textSec }}>Položka nenalezena</Text>
            <LiquidButton label="Zpět" onPress={() => router.back()} />
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  const prod = product; // narrowed: Product (not undefined)

  function set(key: keyof Product, val: any) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  function handleSave() {
    if (!form.name?.trim()) {
      Alert.alert('Chyba', 'Vyplňte název.');
      return;
    }
    updateProduct(prod.id, form);
    router.back();
  }

  function confirmDelete() {
    Alert.alert('Smazat', `Smazat "${prod.name}"?`, [
      { text: 'Zrušit', style: 'cancel' },
      {
        text: 'Smazat',
        style: 'destructive',
        onPress: () => {
          deleteProduct(prod.id);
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
          <Text style={styles.title} numberOfLines={1}>{prod.name}</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={() => updateProduct(prod.id, { isFavorite: !prod.isFavorite })}>
              <Ionicons
                name={prod.isFavorite ? 'star' : 'star-outline'}
                size={22}
                color={prod.isFavorite ? '#ffd200' : C.textMuted}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={confirmDelete}>
              <Ionicons name="trash-outline" size={20} color={C.danger[0]} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <GlassCard>
            <InputField label="Název *" value={form.name ?? ''} onChangeText={(v) => set('name', v)} />
            <InputField
              label="Popis"
              value={form.description ?? ''}
              onChangeText={(v) => set('description', v)}
              multiline
              numberOfLines={2}
            />
            <View style={styles.row2}>
              <InputField
                label="Cena"
                value={form.price !== undefined ? String(form.price) : ''}
                onChangeText={(v) => set('price', parseFloat(v) || 0)}
                keyboardType="decimal-pad"
                containerStyle={{ flex: 2 }}
                suffix="Kč"
              />
              <InputField
                label="MJ"
                value={form.unit ?? 'ks'}
                onChangeText={(v) => set('unit', v)}
                containerStyle={{ flex: 1 }}
              />
            </View>
            <View style={styles.unitRow}>
              {UNITS.slice(0, 6).map((u) => (
                <TouchableOpacity
                  key={u}
                  style={[styles.unitBtn, form.unit === u && styles.unitBtnActive]}
                  onPress={() => set('unit', u)}
                >
                  <Text style={[styles.unitText, form.unit === u && styles.unitTextActive]}>{u}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          <GlassCard style={{ marginTop: 12 }}>
            <Text style={styles.vatLabel}>Sazba DPH</Text>
            <View style={styles.vatRow}>
              {VAT_RATES.map((rate) => (
                <TouchableOpacity
                  key={rate}
                  style={[styles.vatBtn, form.vatRate === rate && styles.vatBtnActive]}
                  onPress={() => set('vatRate', rate as VatRate)}
                >
                  <Text style={[styles.vatBtnText, form.vatRate === rate && styles.vatBtnTextActive]}>
                    {rate}%
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          <LiquidButton
            label="Uložit změny"
            onPress={handleSave}
            colors={C.success}
            size="lg"
            style={{ marginTop: 20, marginBottom: 40 }}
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
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, color: C.text, fontSize: 18, fontWeight: '800' },
  headerActions: { flexDirection: 'row', gap: 12 },
  scroll: { paddingHorizontal: 20, paddingBottom: 60 },
  row2: { flexDirection: 'row', gap: 10 },
  unitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  unitBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: C.border },
  unitBtnActive: { borderColor: C.success[0], backgroundColor: 'rgba(67,233,123,0.1)' },
  unitText: { color: C.textMuted, fontSize: 12, fontWeight: '600' },
  unitTextActive: { color: C.success[0] },
  vatLabel: { color: C.textSec, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  vatRow: { flexDirection: 'row', gap: 8 },
  vatBtn: { flex: 1, paddingVertical: 10, borderRadius: C.radiusSm, borderWidth: 1, borderColor: C.border, alignItems: 'center' },
  vatBtnActive: { borderColor: C.primary[0], backgroundColor: 'rgba(102,126,234,0.15)' },
  vatBtnText: { color: C.textMuted, fontSize: 14, fontWeight: '600' },
  vatBtnTextActive: { color: C.primary[0] },
});
