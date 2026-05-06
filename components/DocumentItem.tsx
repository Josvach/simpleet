import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Invoice } from '../types';
import { C, STATUS_COLORS, STATUS_LABELS } from './theme';
import { formatCurrency, formatDate } from '../utils/numberFormat';

interface Props {
  invoice: Invoice;
  onPress: () => void;
}

export default function DocumentItem({ invoice, onPress }: Props) {
  const statusColors = STATUS_COLORS[invoice.status] ?? C.primary;
  const isReceipt = invoice.type === 'receipt';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={styles.wrap}>
      <View style={styles.row}>
        <LinearGradient
          colors={isReceipt ? C.accent : C.primary}
          style={styles.iconBox}
        >
          <Ionicons
            name={isReceipt ? 'receipt-outline' : 'document-text-outline'}
            size={18}
            color="#fff"
          />
        </LinearGradient>

        <View style={styles.middle}>
          <Text style={styles.number}>{invoice.number}</Text>
          <Text style={styles.client} numberOfLines={1}>{invoice.clientName || 'Bez klienta'}</Text>
          <Text style={styles.date}>{formatDate(invoice.issueDate)}</Text>
        </View>

        <View style={styles.right}>
          <Text style={styles.amount}>{formatCurrency(invoice.total)}</Text>
          <LinearGradient colors={statusColors} style={styles.badge}>
            <Text style={styles.badgeText}>{STATUS_LABELS[invoice.status]}</Text>
          </LinearGradient>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.cardBorder,
    borderRadius: C.radius,
    padding: 14,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: {
    flex: 1,
    gap: 2,
  },
  number: {
    color: C.text,
    fontSize: 14,
    fontWeight: '700',
  },
  client: {
    color: C.textSec,
    fontSize: 13,
  },
  date: {
    color: C.textMuted,
    fontSize: 11,
  },
  right: {
    alignItems: 'flex-end',
    gap: 6,
  },
  amount: {
    color: C.text,
    fontSize: 15,
    fontWeight: '800',
  },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
});
