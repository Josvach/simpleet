export type VatRate = 0 | 10 | 12 | 21;
export type PaymentMethod = 'cash' | 'card' | 'bank' | 'qr';
export type DocumentType = 'invoice' | 'receipt';
export type DocumentStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export interface LineItem {
  id: string;
  productId?: string;
  name: string;
  description?: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  vatRate: VatRate;
  discount: number; // %
}

export interface VatBreakdown {
  rate: VatRate;
  base: number;
  vat: number;
  total: number;
}

export interface Invoice {
  id: string;
  type: DocumentType;
  number: string;
  // Klient
  clientId?: string;
  clientName: string;
  clientIco?: string;
  clientDic?: string;
  clientAddress: string;
  clientCity: string;
  clientZip: string;
  clientEmail?: string;
  // Data
  issueDate: string;
  dueDate: string;
  taxableDate: string;
  paymentMethod: PaymentMethod;
  variableSymbol: string;
  // Položky
  items: LineItem[];
  notes?: string;
  internalNote?: string;
  // Stav
  status: DocumentStatus;
  // Součty
  subtotal: number;
  vatBreakdowns: VatBreakdown[];
  vatTotal: number;
  total: number;
  // EET ready
  eetEnabled: boolean;
  pkp?: string;
  bkp?: string;
  fik?: string;
  // Meta
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  name: string;
  ico?: string;
  dic?: string;
  address: string;
  city: string;
  zip: string;
  country: string;
  email?: string;
  phone?: string;
  notes?: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  unit: string;
  price: number;
  vatRate: VatRate;
  isFavorite: boolean;
  createdAt: string;
}

export interface CompanySettings {
  name: string;
  ico: string;
  dic: string;
  vatPayer: boolean;
  address: string;
  city: string;
  zip: string;
  country: string;
  email: string;
  phone: string;
  web?: string;
  bankAccount: string;
  bankCode: string;
  iban?: string;
  bic?: string;
  logoUri?: string;
  // Číslování
  invoicePrefix: string;
  receiptPrefix: string;
  nextInvoiceNumber: number;
  nextReceiptNumber: number;
  numberYear: boolean;
  // Výchozí nastavení
  defaultDueDays: number;
  defaultVatRate: VatRate;
  defaultPaymentMethod: PaymentMethod;
  invoiceFooter: string;
  // EET
  eetEnabled: boolean;
}

export const DEFAULT_SETTINGS: CompanySettings = {
  name: '',
  ico: '',
  dic: '',
  vatPayer: false,
  address: '',
  city: '',
  zip: '',
  country: 'CZ',
  email: '',
  phone: '',
  bankAccount: '',
  bankCode: '',
  invoicePrefix: 'FAK',
  receiptPrefix: 'PAR',
  nextInvoiceNumber: 1,
  nextReceiptNumber: 1,
  numberYear: true,
  defaultDueDays: 14,
  defaultVatRate: 21,
  defaultPaymentMethod: 'bank',
  invoiceFooter: 'Děkujeme za Vaši objednávku.',
  eetEnabled: false,
};
