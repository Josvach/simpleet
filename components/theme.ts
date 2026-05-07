// Clean Professional theme – no gradients, no glassmorphism
export const C = {
  // Backgrounds
  bg: '#f1f5f9',
  bgCard: '#ffffff',
  bgInput: '#f8fafc',
  bgMuted: '#f1f5f9',

  // Primary (blue)
  primary: '#2563eb',
  primaryLight: '#eff6ff',
  primaryDark: '#1d4ed8',

  // Semantic
  success: '#059669',
  successLight: '#ecfdf5',
  warning: '#d97706',
  warningLight: '#fffbeb',
  danger: '#dc2626',
  dangerLight: '#fef2f2',
  info: '#0891b2',
  infoLight: '#ecfeff',

  // Receipt accent
  receipt: '#7c3aed',
  receiptLight: '#f5f3ff',

  // Text
  text: '#0f172a',
  textSec: '#475569',
  textMuted: '#94a3b8',
  textInverse: '#ffffff',

  // Border / divider
  border: '#e2e8f0',
  borderFocus: '#2563eb',

  // Radius
  radius: 14,
  radiusSm: 10,
  radiusLg: 20,
  radiusFull: 999,

  // Shadow
  shadow: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  shadowSm: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
};

export const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  draft:     { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' },
  sent:      { bg: '#ecfeff', text: '#0e7490', border: '#a5f3fc' },
  paid:      { bg: '#ecfdf5', text: '#047857', border: '#6ee7b7' },
  overdue:   { bg: '#fef2f2', text: '#b91c1c', border: '#fca5a5' },
  cancelled: { bg: '#f8fafc', text: '#94a3b8', border: '#e2e8f0' },
};

export const STATUS_LABELS: Record<string, string> = {
  draft: 'Koncept',
  sent: 'Odesláno',
  paid: 'Zaplaceno',
  overdue: 'Po splatnosti',
  cancelled: 'Storno',
};

export const PAYMENT_LABELS: Record<string, string> = {
  cash: 'Hotovost',
  card: 'Karta',
  bank: 'Převod',
  qr: 'QR platba',
};

export const VAT_RATES = [0, 10, 12, 21] as const;
export const UNITS = ['ks', 'hod', 'den', 'km', 'm', 'm²', 'kg', 'l', 'balení', 'sada', 'paušál'];
