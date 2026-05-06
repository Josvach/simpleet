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
import { C, VAT_RATES, UNITS } from '../../components/theme';
import { useApp } from '../../context/AppContext';
import { VatRate } from '../../types';

export default function NewProductScreen() {
  const router = useRouter();
  const { addProduct, settings } = useApp();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('ks');
  const [vatRate, setVatRate] = useState<VatRate>(settings.defaultVatRate);
  const [isFavorite, setIsFavorite] = useState(false);
  const [saving, setSaving] = useState(false);

  function handleSave() {
    if (!name.trim()) {
      Alert.alert('Chyba', 'Vyplňte název položky.');
      return;
    }
    setSaving(true);
    addProduct({
      name: name.trim(),
      description: description.trim() || undefined,
      price: parseFloat(price) || 0,
      unit,
      vatRate,
      isFavorite,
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
          <Text style={styles.title}>Nová položka katalogu</Text>
          <TouchableOpacity onPress={() => setIsFavorite(!isFavorite)}>
            <Ionicons
              name={isFavorite ? 'star' : 'star-outline'}
              size={22}
              color={isFavorite ? '#ffd200' : C.textMuted}
            />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <GlassCard>
            <InputField
              label="Název *"
              value={name}
              onChangeText={setName}
              placeholder="Název produktu nebo služby"
            />
            <InputField
              label="Popis"
              value={description}
              onChangeText={setDescription}
              placeholder="Volitelný popis..."
              multiline
              numberOfLines={2}
            />
            <View style={styles.row2}>
              <InputField
                label="Cena"
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
                containerStyle={{ flex: 2 }}
                suffix="Kč"
              />
              <InputField
                label="MJ"
                value={unit}
                onChangeText={setUnit}
                placeholder="ks"
                containerStyle={{ flex: 1 }}
              />
            </View>
            {/* Unit shortcuts */}
            <View style={styles.unitRow}>
              {UNITS.slice(0, 6).map((u) => (
                <TouchableOpacity
                  key={u}
                  style={[styles.unitBtn, unit === u && styles.unitBtnActive]}
                  onPress={() => setUnit(u)}
                >
                  <Text style={[styles.unitText, unit === u && styles.unitTextActive]}>{u}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          {settings.vatPayer && (
            <GlassCard style={{ marginTop: 12 }}>
              <Text style={styles.vatLabel}>Sazba DPH</Text>
              <View style={styles.vatRow}>
                {VAT_RATES.map((rate) => (
                  <TouchableOpacity
                    key={rate}
                    style={[styles.vatBtn, vatRate === rate && styles.vatBtnActive]}
                    onPress={() => setVatRate(rate as VatRate)}
                  >
                    <Text style={[styles.vatBtnText, vatRate === rate && styles.vatBtnTextActive]}>
                      {rate}%
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </GlassCard>
          )}

          <LiquidButton
            label="Uložit do katalogu"
            onPress={handleSave}
            colors={C.success}
            size="lg"
            loading={saving}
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
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  closeBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { color: C.text, fontSize: 17, fontWeight: '700' },
  scroll: { paddingHorizontal: 20, paddingBottom: 60 },
  row2: { flexDirection: 'row', gap: 10 },
  unitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  unitBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.inputBg,
  },
  unitBtnActive: { borderColor: C.success[0], backgroundColor: 'rgba(67,233,123,0.1)' },
  unitText: { color: C.textMuted, fontSize: 12, fontWeight: '600' },
  unitTextActive: { color: C.success[0] },
  vatLabel: { color: C.textSec, fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  vatRow: { flexDirection: 'row', gap: 8 },
  vatBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: C.radiusSm,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
  },
  vatBtnActive: { borderColor: C.primary[0], backgroundColor: 'rgba(102,126,234,0.15)' },
  vatBtnText: { color: C.textMuted, fontSize: 14, fontWeight: '600' },
  vatBtnTextActive: { color: C.primary[0] },
});
