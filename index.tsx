
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createRoot } from 'react-dom/client';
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

// --- TYPES ---
interface Driver {
  id: string;
  name: string;
  truckId: string;
  tareWeight: number;
  photo?: string;
  initials: string;
}

interface Transaction {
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

type ThemeType = 'light' | 'dark';

interface AppSettings {
  pin: string;
  autoLockMinutes: number;
  theme: ThemeType;
  fontScale: number;
  hapticsEnabled: boolean;
  precision: number;
  autoSave: boolean;
  unit: 'kg' | 'lb';
}

interface AppState {
  drivers: Driver[];
  history: Transaction[];
  settings: AppSettings;
  isLocked: boolean;
}

enum View {
  CALCULATOR = 'calculator',
  CRM = 'crm',
  HISTORY = 'history',
  SETTINGS = 'settings'
}

// --- CONSTANTS ---
const ICONS = {
  Calculator, Users, History, Settings: SettingsIcon,
  Trash2, Plus, ArrowLeft, ChevronRight, Download,
  Upload, Lock, Unlock, Moon, Sun, Truck, FileText, Search, X
};

const DEFAULT_SETTINGS: AppSettings = {
  pin: '1234',
  autoLockMinutes: 5,
  theme: 'light',
  fontScale: 1,
  hapticsEnabled: true,
  precision: 0,
  autoSave: true,
  unit: 'kg'
};

const STORAGE_KEY = 'truckscale_pro_state';

// --- COMPONENTS ---

const Toast: React.FC<{ message: string, type: 'success' | 'error' }> = ({ message, type }) => (
  <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[80] animate-bounce-in">
    <div className={`px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border ${
      type === 'success' ? 'bg-emerald-500 text-white border-emerald-400' : 'bg-red-500 text-white border-red-400'
    }`}>
      <span className="text-sm font-bold tracking-tight">{message}</span>
    </div>
    <style>{`
      @keyframes bounce-in {
        0% { transform: translate(-50%, 20px) scale(0.9); opacity: 0; }
        70% { transform: translate(-50%, -5px) scale(1.05); opacity: 1; }
        100% { transform: translate(-50%, 0) scale(1); opacity: 1; }
      }
      .animate-bounce-in { animation: bounce-in 0.3s ease-out forwards; }
    `}</style>
  </div>
);

const LockScreen: React.FC<{ onUnlock: (pin: string) => boolean, theme: ThemeType }> = ({ onUnlock, theme }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 4) {
        if (!onUnlock(newPin)) {
          setError(true);
          setTimeout(() => { setError(false); setPin(''); }, 600);
        }
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="mb-12 flex flex-col items-center">
        <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl mb-6">
          <ICONS.Truck className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-2xl font-black dark:text-white">TruckScale <span className="text-blue-600">Pro</span></h1>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Enter Secure PIN</p>
      </div>
      <div className={`flex gap-4 mb-12 ${error ? 'animate-shake' : ''}`}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`w-4 h-4 rounded-full border-2 transition-all ${pin.length > i ? 'bg-blue-600 border-blue-600 scale-125' : 'border-slate-300 dark:border-slate-700'} ${error ? 'bg-red-500 border-red-500' : ''}`} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-6 max-w-xs w-full">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'DEL'].map((k, i) => (
          <button key={i} onClick={() => k === 'DEL' ? setPin(p => p.slice(0, -1)) : k ? handleDigit(k) : null} className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold bg-white dark:bg-slate-900 shadow-sm active:scale-90 text-slate-800 dark:text-slate-200 ${!k && k !== '0' ? 'invisible' : ''}`}>
            {k === 'DEL' ? <ICONS.ArrowLeft className="w-6 h-6" /> : k}
          </button>
        ))}
      </div>
      <style>{`
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
        .animate-shake { animation: shake 0.2s ease-in-out; }
      `}</style>
    </div>
  );
};

const CalculatorView: React.FC<{ drivers: Driver[], settings: AppSettings, historyCount: number, onSaveTransaction: (t: Transaction) => void }> = ({ drivers, settings, historyCount, onSaveTransaction }) => {
  const [expression, setExpression] = useState('');
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');

  const grossWeight = (() => {
    try {
      const sanitized = expression.replace(/[^0-9+\-*/.]/g, '');
      if (!sanitized) return 0;
      return Number(new Function(`return ${sanitized}`)().toFixed(settings.precision));
    } catch { return 0; }
  })();

  const tareWeight = selectedDriver ? selectedDriver.tareWeight : 0;
  const netWeight = Math.max(0, grossWeight - tareWeight);

  const handleKey = (key: string) => {
    if (settings.hapticsEnabled && navigator.vibrate) navigator.vibrate(10);
    if (key === 'C') setExpression('');
    else if (key === 'DEL') setExpression(prev => prev.slice(0, -1));
    else if (key === '=') setExpression(grossWeight.toString());
    else setExpression(p => p + key);
  };

  const save = () => {
    if (grossWeight <= 0) return;
    onSaveTransaction({
      id: crypto.randomUUID(), serial: historyCount + 1, timestamp: Date.now(),
      driverId: selectedDriver?.id || 'manual', driverName: selectedDriver?.name || 'Walk-in',
      truckId: selectedDriver?.truckId || 'Unknown', grossWeight, tareWeight, netWeight,
      formula: `${grossWeight} - ${tareWeight} = ${netWeight} ${settings.unit}`
    });
    setExpression(''); setSelectedDriver(null);
  };

  return (
    <div className="flex flex-col h-full p-4 gap-4 max-w-md mx-auto w-full">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full text-xs font-semibold">
            {selectedDriver ? <><div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">{selectedDriver.initials}</div>{selectedDriver.truckId}</> : <><ICONS.Users className="w-4 h-4" />Select Driver</>}
          </button>
          <span className="text-[10px] font-bold uppercase text-slate-400">{settings.unit} MODE</span>
        </div>
        <div className="mt-4 flex flex-col items-end">
          <div className="text-slate-400 text-sm font-mono h-6 w-full text-right truncate">{expression || '0'}</div>
          <div className="text-4xl font-black text-blue-600 dark:text-blue-400 font-mono">{netWeight.toLocaleString()}</div>
          <div className="flex gap-4 mt-2 text-[10px] font-bold uppercase text-slate-500"><span>Gross: {grossWeight}</span><span>Tare: {tareWeight}</span></div>
        </div>
      </div>
      <div className="flex-1 grid grid-cols-4 gap-2">
        {['7','8','9','DEL','4','5','6','+','1','2','3','-','.','0','C','='].map(key => (
          <button key={key} onClick={() => handleKey(key)} className={`h-full min-h-[60px] rounded-2xl flex items-center justify-center text-xl font-bold ${key === '=' ? 'bg-blue-600 text-white' : ['+','-','DEL','C'].includes(key) ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300' : 'bg-white dark:bg-slate-900 shadow-sm'}`}>
            {key === 'DEL' ? <ICONS.ArrowLeft className="w-6 h-6" /> : key}
          </button>
        ))}
      </div>
      <button onClick={save} disabled={grossWeight <= 0} className="w-full py-4 rounded-2xl bg-slate-900 dark:bg-blue-600 text-white font-bold text-lg shadow-lg disabled:opacity-50">SAVE TRANSACTION</button>
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl z-10 flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold">Select Vehicle</h3>
              <button onClick={() => setIsModalOpen(false)}><ICONS.X className="w-5 h-5" /></button>
            </div>
            <div className="p-4"><input type="text" placeholder="Search..." className="w-full p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-sm" onChange={e => setSearch(e.target.value)} /></div>
            <div className="flex-1 overflow-y-auto p-2">
              {drivers.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.truckId.toLowerCase().includes(search.toLowerCase())).map(driver => (
                <button key={driver.id} onClick={() => { setSelectedDriver(driver); setIsModalOpen(false); }} className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 font-bold">{driver.initials}</div>
                  <div className="text-left flex-1"><div className="font-bold text-sm">{driver.truckId}</div><div className="text-xs text-slate-500">{driver.name}</div></div>
                  <div className="text-right font-mono font-bold text-sm">{driver.tareWeight}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const CRMView: React.FC<{ drivers: Driver[], onAdd: (d: Driver) => void, onUpdate: (d: Driver) => void, onDelete: (id: string) => void }> = ({ drivers, onAdd, onUpdate, onDelete }) => {
  const [modal, setModal] = useState<Driver | boolean | null>(null);
  const [form, setForm] = useState<Partial<Driver>>({ name: '', truckId: '', tareWeight: 0 });
  const [search, setSearch] = useState('');

  const save = () => {
    if (!form.name || !form.truckId) return;
    const driver: Driver = {
      id: (modal as Driver)?.id || crypto.randomUUID(),
      name: form.name, truckId: form.truckId, tareWeight: form.tareWeight || 0,
      initials: form.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    };
    if (typeof modal === 'object' && modal !== null) onUpdate(driver);
    else onAdd(driver);
    setModal(null); setForm({ name: '', truckId: '', tareWeight: 0 });
  };

  return (
    <div className="p-4 max-w-2xl mx-auto w-full flex flex-col gap-4">
      <div className="flex justify-between items-center"><h2 className="text-xl font-black">Driver CRM</h2><button onClick={() => setModal(true)} className="bg-blue-600 text-white p-2 rounded-xl"><ICONS.Plus className="w-5 h-5" /></button></div>
      <input type="text" placeholder="Search..." className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl" onChange={e => setSearch(e.target.value)} />
      <div className="grid gap-3">
        {drivers.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.truckId.toLowerCase().includes(search.toLowerCase())).map(driver => (
          <div key={driver.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 font-bold">{driver.initials}</div>
            <div className="flex-1"><h3 className="font-bold text-sm">{driver.truckId}</h3><p className="text-xs text-slate-500">{driver.name}</p></div>
            <div className="flex gap-2">
              <button onClick={() => { setForm(driver); setModal(driver); }} className="p-2 text-blue-500"><ICONS.Settings className="w-4 h-4" /></button>
              <button onClick={() => { if(confirm('Delete?')) onDelete(driver.id); }} className="p-2 text-red-500"><ICONS.Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
      {modal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModal(null)}></div>
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-6 z-10 space-y-4">
            <h3 className="font-bold">Driver Info</h3>
            <input placeholder="Name" className="w-full p-2 bg-slate-50 dark:bg-slate-800 rounded-xl" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            <input placeholder="Truck ID" className="w-full p-2 bg-slate-50 dark:bg-slate-800 rounded-xl" value={form.truckId} onChange={e => setForm({...form, truckId: e.target.value})} />
            <input placeholder="Tare Weight" type="number" className="w-full p-2 bg-slate-50 dark:bg-slate-800 rounded-xl" value={form.tareWeight} onChange={e => setForm({...form, tareWeight: Number(e.target.value)})} />
            <button onClick={save} className="w-full py-3 bg-blue-600 text-white rounded-2xl font-bold">SAVE PROFILE</button>
          </div>
        </div>
      )}
    </div>
  );
};

const HistoryView: React.FC<{ history: Transaction[], onDelete: (id: string) => void }> = ({ history, onDelete }) => {
  const [search, setSearch] = useState('');
  return (
    <div className="p-4 max-w-2xl mx-auto w-full flex flex-col gap-4">
      <h2 className="text-xl font-black">Weight Log</h2>
      <input type="text" placeholder="Search..." className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl" onChange={e => setSearch(e.target.value)} />
      <div className="flex flex-col gap-3">
        {history.filter(t => t.driverName.toLowerCase().includes(search.toLowerCase()) || t.truckId.toLowerCase().includes(search.toLowerCase())).map(entry => (
          <div key={entry.id} className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2"><span className="text-[10px] font-black text-white bg-slate-900 px-2 py-0.5 rounded-md">#{entry.serial}</span><span className="text-[10px] font-bold text-slate-400">{new Date(entry.timestamp).toLocaleString()}</span></div>
              <button onClick={() => { if(confirm('Delete?')) onDelete(entry.id); }}><ICONS.X className="w-4 h-4 text-slate-300" /></button>
            </div>
            <div className="flex items-center justify-between">
              <div><h4 className="font-bold text-sm">{entry.truckId}</h4><p className="text-xs text-slate-500">{entry.driverName}</p></div>
              <div className="text-right"><div className="text-xl font-black text-blue-600 font-mono">{entry.netWeight} KG</div><div className="text-[10px] font-mono text-slate-400">{entry.formula}</div></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SettingsView: React.FC<{ settings: AppSettings, onUpdate: (s: AppSettings) => void, onFactoryReset: () => void, history: Transaction[], drivers: Driver[], setState: React.Dispatch<React.SetStateAction<AppState>> }> = ({ settings, onUpdate, onFactoryReset, history, drivers, setState }) => {
  const exportData = (fmt: 'json' | 'csv') => {
    let content = fmt === 'json' ? JSON.stringify({ history, drivers, settings }, null, 2) : [['Serial','Time','Truck','Driver','Net'].join(','), ...history.map(h => [h.serial, new Date(h.timestamp).toISOString(), h.truckId, h.driverName, h.netWeight].join(','))].join('\n');
    const blob = new Blob([content], { type: fmt === 'json' ? 'application/json' : 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `backup_${Date.now()}.${fmt}`; a.click();
  };

  return (
    <div className="p-4 max-w-2xl mx-auto w-full flex flex-col gap-6">
      <h2 className="text-xl font-black">App Setup</h2>
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
        <div className="flex justify-between items-center"><span className="text-sm font-semibold">Dark Mode</span><button onClick={() => onUpdate({...settings, theme: settings.theme === 'dark' ? 'light' : 'dark'})} className={`w-12 h-6 rounded-full relative transition-colors ${settings.theme === 'dark' ? 'bg-blue-600' : 'bg-slate-200'}`}><div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.theme === 'dark' ? 'left-7' : 'left-1'}`} /></button></div>
        <div className="space-y-1"><label className="text-[10px] font-bold text-slate-400 uppercase">App PIN</label><input type="password" maxLength={4} className="w-full p-2 bg-slate-50 dark:bg-slate-800 rounded-xl font-mono text-center text-xl" value={settings.pin} onChange={e => onUpdate({...settings, pin: e.target.value.replace(/\D/g, '')})} /></div>
      </section>
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3">
        <button onClick={() => exportData('json')} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold"><ICONS.Download className="w-4 h-4" /> JSON</button>
        <button onClick={() => exportData('csv')} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold"><ICONS.FileText className="w-4 h-4" /> CSV</button>
        <button onClick={() => { if(confirm('Factory Reset?')) onFactoryReset(); }} className="col-span-2 p-3 bg-red-50 dark:bg-red-900/10 text-red-600 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold"><ICONS.Trash2 className="w-4 h-4" /> RESET ALL DATA</button>
      </section>
    </div>
  );
};

// --- MAIN APP ---
const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...JSON.parse(saved), isLocked: true } : { drivers: [], history: [], settings: DEFAULT_SETTINGS, isLocked: true };
  });

  const [currentView, setCurrentView] = useState<View>(View.CALCULATOR);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const { isLocked, ...data } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    document.documentElement.classList.toggle('dark', state.settings.theme === 'dark');
  }, [state]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type }); setTimeout(() => setToast(null), 3000);
  };

  if (state.isLocked) {
    return <LockScreen onUnlock={(pin) => { if (pin === state.settings.pin) { setState(s => ({ ...s, isLocked: false })); return true; } return false; }} theme={state.settings.theme} />;
  }

  return (
    <div className="h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      <header className="px-4 py-3 flex items-center justify-between border-b dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2"><div className="p-2 bg-blue-600 rounded-lg"><ICONS.Truck className="w-5 h-5 text-white" /></div><h1 className="font-bold">TruckScale <span className="text-blue-600">Pro</span></h1></div>
        <button onClick={() => setState(s => ({ ...s, isLocked: true }))} className="p-2"><ICONS.Lock className="w-5 h-5 text-slate-500" /></button>
      </header>

      <main className="flex-1 overflow-y-auto pb-20">
        {currentView === View.CALCULATOR && <CalculatorView drivers={state.drivers} settings={state.settings} historyCount={state.history.length} onSaveTransaction={(t) => { setState(s => ({ ...s, history: [t, ...s.history] })); showToast('Saved'); }} />}
        {currentView === View.CRM && <CRMView drivers={state.drivers} onAdd={d => setState(s => ({ ...s, drivers: [...s.drivers, d] }))} onUpdate={d => setState(s => ({ ...s, drivers: s.drivers.map(x => x.id === d.id ? d : x) }))} onDelete={id => setState(s => ({ ...s, drivers: s.drivers.filter(x => x.id !== id) }))} />}
        {currentView === View.HISTORY && <HistoryView history={state.history} onDelete={id => setState(s => ({ ...s, history: s.history.filter(x => x.id !== id) }))} />}
        {currentView === View.SETTINGS && <SettingsView settings={state.settings} onUpdate={s => setState(prev => ({ ...prev, settings: s }))} onFactoryReset={() => { localStorage.removeItem(STORAGE_KEY); window.location.reload(); }} history={state.history} drivers={state.drivers} setState={setState} />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-t dark:border-slate-800 flex items-center justify-around z-50">
        {[
          { id: View.CALCULATOR, icon: ICONS.Calculator, label: 'Scale' },
          { id: View.CRM, icon: ICONS.Users, label: 'Drivers' },
          { id: View.HISTORY, icon: ICONS.History, label: 'Log' },
          { id: View.SETTINGS, icon: ICONS.Settings, label: 'Setup' }
        ].map(item => (
          <button key={item.id} onClick={() => setCurrentView(item.id)} className={`flex flex-col items-center gap-1 px-4 py-1 rounded-xl transition-all ${currentView === item.id ? 'text-blue-600 scale-110' : 'text-slate-400'}`}>
            <item.icon className="w-6 h-6" /><span className="text-[10px] font-medium uppercase">{item.label}</span>
          </button>
        ))}
      </nav>

      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
};

// Root Render with Safety Check
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
} else {
  console.error("Critical Error: Root element not found.");
}
