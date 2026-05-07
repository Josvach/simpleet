import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Invoice } from '../types';
import { C, STATUS_COLORS, STATUS_LABELS } from './theme';
import { formatCurrency, formatDate } from '../utils/numberFormat';

interface Props {
  invoice: Invoice;
  onPress: () => void;
}

export default function DocumentItem({ invoice, onPress }: Props) {
  const sc = STATUS_COLORS[invoice.status] ?? STATUS_COLORS.draft;
  const isReceipt = invoice.type === 'receipt';
  const iconColor = isReceipt ? C.receipt : C.primary;
  const iconBg = isReceipt ? C.receiptLight : C.primaryLight;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.wrap}>
      <View style={[styles.iconBox, { backgroundColor: iconBg }]}>
        <Ionicons
          name={isReceipt ? 'receipt-outline' : 'document-text-outline'}
          size={20}
          color={iconColor}
        />
      </View>

      <View style={styles.middle}>
        <Text style={styles.number}>{invoice.number}</Text>
        <Text style={styles.client} numberOfLines={1}>
          {invoice.clientName || 'Zákazník'}
        </Text>
        <Text style={styles.date}>{formatDate(invoice.issueDate)}</Text>
      </View>

      <View style={styles.right}>
        <Text style={styles.amount}>{formatCurrency(invoice.total)}</Text>
        <View style={[styles.badge, { backgroundColor: sc.bg, borderColor: sc.border }]}>
          <Text style={[styles.badgeText, { color: sc.text }]}>
            {STATUS_LABELS[invoice.status]}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: C.bgCard,
    borderRadius: C.radius,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    ...C.shadow,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: { flex: 1, gap: 2 },
  number: { color: C.text, fontSize: 14, fontWeight: '700' },
  client: { color: C.textSec, fontSize: 13 },
  date: { color: C.textMuted, fontSize: 11 },
  right: { alignItems: 'flex-end', gap: 6 },
  amount: { color: C.text, fontSize: 15, fontWeight: '800' },
  badge: {
    borderRadius: C.radiusFull,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 11, fontWeight: '600' },
});
