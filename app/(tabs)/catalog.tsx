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
import { formatCurrency } from '../../utils/numberFormat';

export default function CatalogScreen() {
  const router = useRouter();
  const { products, deleteProduct, updateProduct } = useApp();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search) return products;
    const q = search.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(q));
  }, [products, search]);

  const favorites = filtered.filter((p) => p.isFavorite);
  const rest = filtered.filter((p) => !p.isFavorite);

  function confirmDelete(id: string, name: string) {
    Alert.alert('Smazat položku', `Opravdu smazat "${name}"?`, [
      { text: 'Zrušit', style: 'cancel' },
      { text: 'Smazat', style: 'destructive', onPress: () => deleteProduct(id) },
    ]);
  }

  function ProductCard({ product }: { product: typeof products[0] }) {
    return (
      <TouchableOpacity
        onPress={() => router.push(`/product/${product.id}`)}
        activeOpacity={0.75}
      >
        <GlassCard style={styles.card}>
          <View style={styles.cardRow}>
            <LinearGradient colors={C.success} style={styles.iconBox}>
              <Ionicons name="cube-outline" size={20} color="#fff" />
            </LinearGradient>
            <View style={styles.cardInfo}>
              <Text style={styles.productName}>{product.name}</Text>
              <Text style={styles.productSub}>
                {formatCurrency(product.price)} / {product.unit}
                {product.vatRate > 0 ? ` · DPH ${product.vatRate}%` : ' · bez DPH'}
              </Text>
            </View>
            <View style={styles.cardRight}>
              <TouchableOpacity
                onPress={() => updateProduct(product.id, { isFavorite: !product.isFavorite })}
              >
                <Ionicons
                  name={product.isFavorite ? 'star' : 'star-outline'}
                  size={18}
                  color={product.isFavorite ? '#ffd200' : C.textMuted}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => confirmDelete(product.id, product.name)}>
                <Ionicons name="trash-outline" size={16} color={C.danger[0]} />
              </TouchableOpacity>
            </View>
          </View>
        </GlassCard>
      </TouchableOpacity>
    );
  }

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safe}>
        <View style={styles.topBar}>
          <Text style={styles.title}>Katalog</Text>
          <TouchableOpacity onPress={() => router.push('/product/new')} style={styles.addBtn}>
            <LinearGradient colors={C.success} style={styles.addGradient}>
              <Ionicons name="add" size={24} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={16} color={C.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Hledat produkt nebo službu..."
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
          {filtered.length === 0 && (
            <View style={styles.empty}>
              <Ionicons name="grid-outline" size={40} color={C.textMuted} />
              <Text style={styles.emptyText}>Katalog je prázdný</Text>
              <Text style={styles.emptyHint}>Přidejte položky pro rychlé fakturování</Text>
            </View>
          )}

          {favorites.length > 0 && (
            <>
              <Text style={styles.groupLabel}>⭐ Oblíbené</Text>
              {favorites.map((p) => <ProductCard key={p.id} product={p} />)}
            </>
          )}

          {rest.length > 0 && (
            <>
              {favorites.length > 0 && <Text style={styles.groupLabel}>Ostatní</Text>}
              {rest.map((p) => <ProductCard key={p.id} product={p} />)}
            </>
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
  groupLabel: { color: C.textSec, fontSize: 13, fontWeight: '700', marginBottom: 8, marginTop: 4 },
  card: { marginBottom: 10 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1, gap: 3 },
  productName: { color: C.text, fontSize: 15, fontWeight: '700' },
  productSub: { color: C.textSec, fontSize: 12 },
  cardRight: { alignItems: 'flex-end', gap: 8 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 10 },
  emptyText: { color: C.textSec, fontSize: 18, fontWeight: '700' },
  emptyHint: { color: C.textMuted, fontSize: 14, textAlign: 'center' },
});
