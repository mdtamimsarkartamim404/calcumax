
import React from 'react';
import { 
  Calculator, 
  Users, 
  History, 
  Settings as SettingsIcon,
  Trash2,
  Plus,
  ArrowLeft,
  ChevronRight,
  Download,
  Upload,
  Lock,
  Unlock,
  Moon,
  Sun,
  Truck,
  FileText,
  Search,
  X
} from 'lucide-react';

export const ICONS = {
  Calculator,
  Users,
  History,
  Settings: SettingsIcon,
  Trash2,
  Plus,
  ArrowLeft,
  ChevronRight,
  Download,
  Upload,
  Lock,
  Unlock,
  Moon,
  Sun,
  Truck,
  FileText,
  Search,
  X
};

export const DEFAULT_SETTINGS = {
  pin: '1234',
  autoLockMinutes: 5,
  theme: 'light' as const,
  fontScale: 1,
  hapticsEnabled: true,
  precision: 0,
  autoSave: true,
  unit: 'kg' as const
};
