
import React from 'react';
import { AppSettings, AppState, Transaction, Driver } from '../types';
import { ICONS } from '../constants';

interface Props {
  settings: AppSettings;
  onUpdate: (s: AppSettings) => void;
  onFactoryReset: () => void;
  history: Transaction[];
  drivers: Driver[];
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}

const SettingsView: React.FC<Props> = ({ settings, onUpdate, onFactoryReset, history, drivers, setState }) => {
  
  const handleExport = (format: 'json' | 'csv') => {
    const data = { history, drivers, settings };
    let content = '';
    let mimeType = '';
    let fileName = `truckscale_backup_${Date.now()}`;

    if (format === 'json') {
      content = JSON.stringify(data, null, 2);
      mimeType = 'application/json';
      fileName += '.json';
    } else {
      const headers = ['Serial', 'Timestamp', 'TruckID', 'Driver', 'Gross', 'Tare', 'Net'];
      const rows = history.map(h => [
        h.serial,
        new Date(h.timestamp).toISOString(),
        h.truckId,
        h.driverName,
        h.grossWeight,
        h.tareWeight,
        h.netWeight
      ]);
      content = [headers, ...rows].map(r => r.join(',')).join('\n');
      mimeType = 'text/csv';
      fileName += '.csv';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (confirm('Import data? This will merge with existing records.')) {
          setState(prev => ({
            ...prev,
            history: [...data.history, ...prev.history],
            drivers: [...data.drivers, ...prev.drivers]
          }));
        }
      } catch {
        alert('Invalid data format');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-4 max-w-2xl mx-auto w-full flex flex-col gap-6">
      <h2 className="text-xl font-black">App Setup</h2>

      {/* Theme & Display */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">Display & Haptics</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Dark Mode</span>
            <button 
              onClick={() => onUpdate({...settings, theme: settings.theme === 'dark' ? 'light' : 'dark'})}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.theme === 'dark' ? 'bg-blue-600' : 'bg-slate-200'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.theme === 'dark' ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Vibration Feedback</span>
            <button 
              onClick={() => onUpdate({...settings, hapticsEnabled: !settings.hapticsEnabled})}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.hapticsEnabled ? 'bg-blue-600' : 'bg-slate-200'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.hapticsEnabled ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-semibold">Font Scale</span>
              <span className="text-blue-500 font-mono">{settings.fontScale}x</span>
            </div>
            <input 
              type="range" min="0.8" max="1.5" step="0.1" 
              className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer"
              value={settings.fontScale}
              onChange={(e) => onUpdate({...settings, fontScale: parseFloat(e.target.value)})}
            />
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">Security</h3>
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase">App PIN (4 digits)</label>
            <input 
              type="password" maxLength={4}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-mono tracking-widest text-center text-xl"
              value={settings.pin}
              onChange={(e) => onUpdate({...settings, pin: e.target.value.replace(/[^0-9]/g, '')})}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Auto-lock (Minutes)</span>
            <select 
              className="bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-lg text-sm font-bold"
              value={settings.autoLockMinutes}
              onChange={(e) => onUpdate({...settings, autoLockMinutes: parseInt(e.target.value)})}
            >
              <option value={1}>1 Min</option>
              <option value={5}>5 Min</option>
              <option value={15}>15 Min</option>
              <option value={0}>Disabled</option>
            </select>
          </div>
        </div>
      </section>

      {/* Data Portability */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
        <h3 className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest">Data Portability</h3>
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => handleExport('json')}
            className="flex items-center justify-center gap-2 p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
          >
            <ICONS.Download className="w-4 h-4" />
            <span className="text-xs font-bold">Export JSON</span>
          </button>
          <button 
            onClick={() => handleExport('csv')}
            className="flex items-center justify-center gap-2 p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
          >
            <ICONS.FileText className="w-4 h-4" />
            <span className="text-xs font-bold">Export CSV</span>
          </button>
          <label className="flex items-center justify-center gap-2 p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl cursor-pointer hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors">
            <ICONS.Upload className="w-4 h-4" />
            <span className="text-xs font-bold">Import Data</span>
            <input type="file" className="hidden" accept=".json" onChange={handleImport} />
          </label>
          <button 
            onClick={() => { if(confirm('Factory Reset will wipe all data. Continue?')) onFactoryReset(); }}
            className="flex items-center justify-center gap-2 p-3 bg-red-50 dark:bg-red-900/10 text-red-600 rounded-2xl hover:bg-red-100 transition-colors"
          >
            <ICONS.Trash2 className="w-4 h-4" />
            <span className="text-xs font-bold">Factory Reset</span>
          </button>
        </div>
      </section>

      <div className="py-8 text-center">
        <p className="text-[10px] font-bold text-slate-300 dark:text-slate-700 uppercase tracking-[0.3em]">
          TruckScale Pro v1.0.0 Offline Build
        </p>
      </div>
    </div>
  );
};

export default SettingsView;
