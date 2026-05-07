import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  INVOICES: 'simpleet_invoices',
  CLIENTS: 'simpleet_clients',
  PRODUCTS: 'simpleet_products',
  SETTINGS: 'simpleet_settings',
  ONBOARDING: 'simpleet_onboarding',
};

async function load<T>(key: string): Promise<T | null> {
  const json = await AsyncStorage.getItem(key);
  return json ? JSON.parse(json) : null;
}

async function save<T>(key: string, data: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

export const Storage = {
  loadInvoices: () => load<any[]>(KEYS.INVOICES),
  saveInvoices: (data: any[]) => save(KEYS.INVOICES, data),
  loadClients: () => load<any[]>(KEYS.CLIENTS),
  saveClients: (data: any[]) => save(KEYS.CLIENTS, data),
  loadProducts: () => load<any[]>(KEYS.PRODUCTS),
  saveProducts: (data: any[]) => save(KEYS.PRODUCTS, data),
  loadSettings: () => load<any>(KEYS.SETTINGS),
  saveSettings: (data: any) => save(KEYS.SETTINGS, data),
  loadOnboarding: () => load<boolean>(KEYS.ONBOARDING),
  saveOnboarding: (v: boolean) => save(KEYS.ONBOARDING, v),
};
