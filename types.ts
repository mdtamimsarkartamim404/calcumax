
export interface Driver {
  id: string;
  name: string;
  truckId: string;
  tareWeight: number;
  photo?: string;
  initials: string;
}

export interface Transaction {
  id: string;
  serial: number;
  timestamp: number;
  driverId: string;
  driverName: string;
  truckId: string;
  grossWeight: number;
  tareWeight: number;
  netWeight: number;
  formula: string;
}

export type ThemeType = 'light' | 'dark';

export interface AppSettings {
  pin: string;
  autoLockMinutes: number;
  theme: ThemeType;
  fontScale: number;
  hapticsEnabled: boolean;
  precision: number;
  autoSave: boolean;
  unit: 'kg' | 'lb';
}

export interface AppState {
  drivers: Driver[];
  history: Transaction[];
  settings: AppSettings;
  isLocked: boolean;
}

export enum View {
  CALCULATOR = 'calculator',
  CRM = 'crm',
  HISTORY = 'history',
  SETTINGS = 'settings'
}
