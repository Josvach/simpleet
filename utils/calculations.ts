import { LineItem, VatBreakdown, VatRate } from '../types';

export function lineItemTotal(item: LineItem): {
  base: number;
  vat: number;
  total: number;
} {
  const discountFactor = 1 - item.discount / 100;
  const base = item.unitPrice * item.quantity * discountFactor;
  const vat = base * (item.vatRate / 100);
  return { base, vat, total: base + vat };
}

export function calculateTotals(items: LineItem[]): {
  subtotal: number;
  vatBreakdowns: VatBreakdown[];
  vatTotal: number;
  total: number;
} {
  const byRate: Record<number, VatBreakdown> = {};

  items.forEach((item) => {
    const { base, vat, total } = lineItemTotal(item);
    const rate = item.vatRate as VatRate;
    if (!byRate[rate]) {
      byRate[rate] = { rate, base: 0, vat: 0, total: 0 };
    }
    byRate[rate].base += base;
    byRate[rate].vat += vat;
    byRate[rate].total += total;
  });

  const vatBreakdowns = Object.values(byRate).sort((a, b) => a.rate - b.rate);
  const subtotal = vatBreakdowns.reduce((s, b) => s + b.base, 0);
  const vatTotal = vatBreakdowns.reduce((s, b) => s + b.vat, 0);
  const total = subtotal + vatTotal;

  return { subtotal, vatBreakdowns, vatTotal, total };
}
