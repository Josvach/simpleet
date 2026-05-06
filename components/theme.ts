export const C = {
  bg: '#0a0a1a',
  bg2: '#12102a',
  bg3: '#1e1a3a',
  card: 'rgba(255,255,255,0.07)',
  cardBorder: 'rgba(255,255,255,0.12)',
  primary: ['#667eea', '#764ba2'] as [string, string],
  accent: ['#f093fb', '#f5576c'] as [string, string],
  success: ['#43e97b', '#38f9d7'] as [string, string],
  warning: ['#f7971e', '#ffd200'] as [string, string],
  danger: ['#f64f59', '#c0392b'] as [string, string],
  info: ['#4facfe', '#00f2fe'] as [string, string],
  text: '#ffffff',
  textSec: 'rgba(255,255,255,0.65)',
  textMuted: 'rgba(255,255,255,0.35)',
  border: 'rgba(255,255,255,0.1)',
  inputBg: 'rgba(255,255,255,0.06)',
  radius: 16,
  radiusSm: 10,
  radiusLg: 24,
};

export const STATUS_COLORS: Record<string, [string, string]> = {
  draft:     ['#888', '#aaa'],
  sent:      ['#4facfe', '#00f2fe'],
  paid:      ['#43e97b', '#38f9d7'],
  overdue:   ['#f64f59', '#c0392b'],
  cancelled: ['#555', '#777'],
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
