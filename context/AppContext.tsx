import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import { Invoice, Client, Product, CompanySettings, DEFAULT_SETTINGS } from '../types';
import { Storage } from '../utils/storage';
import { calculateTotals } from '../utils/calculations';
import { formatDocNumber, todayISO, addDays } from '../utils/numberFormat';
function uuidv4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

interface AppContextType {
  invoices: Invoice[];
  clients: Client[];
  products: Product[];
  settings: CompanySettings;
  loaded: boolean;
  onboardingComplete: boolean;
  completeOnboarding: () => void;
  // Invoices
  addInvoice: (data: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt' | 'number' | 'subtotal' | 'vatBreakdowns' | 'vatTotal' | 'total'>) => Invoice;
  updateInvoice: (id: string, data: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  // Clients
  addClient: (data: Omit<Client, 'id' | 'createdAt'>) => Client;
  updateClient: (id: string, data: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  // Products
  addProduct: (data: Omit<Product, 'id' | 'createdAt'>) => Product;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  // Settings
  saveSettings: (data: CompanySettings) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  useEffect(() => {
    async function init() {
      const [inv, cli, prod, set, onb] = await Promise.all([
        Storage.loadInvoices(),
        Storage.loadClients(),
        Storage.loadProducts(),
        Storage.loadSettings(),
        Storage.loadOnboarding(),
      ]);
      if (inv) setInvoices(inv);
      if (onb) setOnboardingComplete(true);
      if (cli) setClients(cli);
      if (prod) setProducts(prod);
      if (set) setSettings({ ...DEFAULT_SETTINGS, ...set });
      setLoaded(true);
    }
    init();
  }, []);

  // --- Invoices ---
  const addInvoice = useCallback(
    (data: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt' | 'number' | 'subtotal' | 'vatBreakdowns' | 'vatTotal' | 'total'>): Invoice => {
      const isReceipt = data.type === 'receipt';
      const num = isReceipt ? settings.nextReceiptNumber : settings.nextInvoiceNumber;
      const prefix = isReceipt ? settings.receiptPrefix : settings.invoicePrefix;
      const number = formatDocNumber(prefix, num, settings.numberYear);

      const totals = calculateTotals(data.items);
      const now = new Date().toISOString();

      const invoice: Invoice = {
        ...data,
        id: uuidv4(),
        number,
        ...totals,
        createdAt: now,
        updatedAt: now,
      };

      const updated = [invoice, ...invoices];
      setInvoices(updated);
      Storage.saveInvoices(updated);

      const newSettings = {
        ...settings,
        ...(isReceipt
          ? { nextReceiptNumber: settings.nextReceiptNumber + 1 }
          : { nextInvoiceNumber: settings.nextInvoiceNumber + 1 }),
      };
      setSettings(newSettings);
      Storage.saveSettings(newSettings);

      return invoice;
    },
    [invoices, settings],
  );

  const updateInvoice = useCallback(
    (id: string, data: Partial<Invoice>) => {
      setInvoices((prev) => {
        const next = prev.map((inv) => {
          if (inv.id !== id) return inv;
          const merged = { ...inv, ...data, updatedAt: new Date().toISOString() };
          if (data.items) {
            const totals = calculateTotals(data.items);
            return { ...merged, ...totals };
          }
          return merged;
        });
        Storage.saveInvoices(next);
        return next;
      });
    },
    [],
  );

  const deleteInvoice = useCallback((id: string) => {
    setInvoices((prev) => {
      const next = prev.filter((i) => i.id !== id);
      Storage.saveInvoices(next);
      return next;
    });
  }, []);

  // --- Clients ---
  const addClient = useCallback(
    (data: Omit<Client, 'id' | 'createdAt'>): Client => {
      const client: Client = { ...data, id: uuidv4(), createdAt: new Date().toISOString() };
      setClients((prev) => {
        const next = [client, ...prev];
        Storage.saveClients(next);
        return next;
      });
      return client;
    },
    [],
  );

  const updateClient = useCallback((id: string, data: Partial<Client>) => {
    setClients((prev) => {
      const next = prev.map((c) => (c.id === id ? { ...c, ...data } : c));
      Storage.saveClients(next);
      return next;
    });
  }, []);

  const deleteClient = useCallback((id: string) => {
    setClients((prev) => {
      const next = prev.filter((c) => c.id !== id);
      Storage.saveClients(next);
      return next;
    });
  }, []);

  // --- Products ---
  const addProduct = useCallback(
    (data: Omit<Product, 'id' | 'createdAt'>): Product => {
      const product: Product = { ...data, id: uuidv4(), createdAt: new Date().toISOString() };
      setProducts((prev) => {
        const next = [product, ...prev];
        Storage.saveProducts(next);
        return next;
      });
      return product;
    },
    [],
  );

  const updateProduct = useCallback((id: string, data: Partial<Product>) => {
    setProducts((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, ...data } : p));
      Storage.saveProducts(next);
      return next;
    });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      Storage.saveProducts(next);
      return next;
    });
  }, []);

  // --- Settings ---
  const saveSettings = useCallback((data: CompanySettings) => {
    setSettings(data);
    Storage.saveSettings(data);
  }, []);

  const completeOnboarding = useCallback(() => {
    setOnboardingComplete(true);
    Storage.saveOnboarding(true);
  }, []);

  return (
    <AppContext.Provider
      value={{
        invoices, clients, products, settings, loaded,
        onboardingComplete, completeOnboarding,
        addInvoice, updateInvoice, deleteInvoice,
        addClient, updateClient, deleteClient,
        addProduct, updateProduct, deleteProduct,
        saveSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function useNextDocNumber(type: 'invoice' | 'receipt') {
  const { settings } = useApp();
  const isReceipt = type === 'receipt';
  const num = isReceipt ? settings.nextReceiptNumber : settings.nextInvoiceNumber;
  const prefix = isReceipt ? settings.receiptPrefix : settings.invoicePrefix;
  return formatDocNumber(prefix, num, settings.numberYear);
}
