
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, Driver, Transaction, AppSettings, View, ThemeType } from './types';
import { ICONS, DEFAULT_SETTINGS } from './constants';
import CalculatorView from './components/CalculatorView';
import CRMView from './components/CRMView';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';
import LockScreen from './components/LockScreen';
import Toast from './components/Toast';

const STORAGE_KEY = 'truckscale_pro_state';

const App: React.FC = () => {
  // State Initialization
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...parsed, isLocked: true };
    }
    return {
      drivers: [],
      history: [],
      settings: DEFAULT_SETTINGS,
      isLocked: true,
    };
  });

  const [currentView, setCurrentView] = useState<View>(View.CALCULATOR);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);
  const lockTimerRef = useRef<number | null>(null);

  // Auto-lock Logic
  const resetLockTimer = useCallback(() => {
    if (lockTimerRef.current) {
      window.clearTimeout(lockTimerRef.current);
    }
    if (!state.isLocked && state.settings.autoLockMinutes > 0) {
      lockTimerRef.current = window.setTimeout(() => {
        setState(prev => ({ ...prev, isLocked: true }));
      }, state.settings.autoLockMinutes * 60 * 1000);
    }
  }, [state.isLocked, state.settings.autoLockMinutes]);

  useEffect(() => {
    const handleInteraction = () => resetLockTimer();
    window.addEventListener('mousedown', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);
    window.addEventListener('keydown', handleInteraction);
    resetLockTimer();
    return () => {
      window.removeEventListener('mousedown', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
      if (lockTimerRef.current) window.clearTimeout(lockTimerRef.current);
    };
  }, [resetLockTimer]);

  // Persist State
  useEffect(() => {
    const { isLocked, ...persistentData } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistentData));
  }, [state]);

  // Apply Theme & Font Scale
  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.settings.theme === 'dark');
    document.body.style.fontSize = `${state.settings.fontScale}rem`;
  }, [state.settings.theme, state.settings.fontScale]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleUnlock = (pin: string) => {
    if (pin === state.settings.pin) {
      setState(prev => ({ ...prev, isLocked: false }));
      return true;
    }
    return false;
  };

  const addDriver = (driver: Driver) => {
    setState(prev => ({ ...prev, drivers: [...prev.drivers, driver] }));
    showToast('Driver added successfully');
  };

  const deleteDriver = (id: string) => {
    setState(prev => ({ ...prev, drivers: prev.drivers.filter(d => d.id !== id) }));
    showToast('Driver removed');
  };

  const updateDriver = (driver: Driver) => {
    setState(prev => ({
      ...prev,
      drivers: prev.drivers.map(d => d.id === driver.id ? driver : d)
    }));
    showToast('Driver updated');
  };

  const addTransaction = (transaction: Transaction) => {
    setState(prev => ({ ...prev, history: [transaction, ...prev.history] }));
    showToast('Transaction saved');
  };

  const deleteTransaction = (id: string) => {
    setState(prev => ({ ...prev, history: prev.history.filter(t => t.id !== id) }));
    showToast('Record deleted');
  };

  const updateSettings = (newSettings: AppSettings) => {
    setState(prev => ({ ...prev, settings: newSettings }));
    showToast('Settings saved');
  };

  const factoryReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  if (state.isLocked) {
    return <LockScreen onUnlock={handleUnlock} theme={state.settings.theme} />;
  }

  return (
    <div className={`h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100`}>
      <header className="px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 glass dark:glass-dark sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-600 rounded-lg">
            <ICONS.Truck className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-bold tracking-tight">TruckScale <span className="text-blue-600">Pro</span></h1>
        </div>
        <button 
          onClick={() => setState(prev => ({ ...prev, isLocked: true }))}
          className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
        >
          <ICONS.Lock className="w-5 h-5 text-slate-500" />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto pb-20">
        {currentView === View.CALCULATOR && (
          <CalculatorView 
            drivers={state.drivers} 
            settings={state.settings}
            historyCount={state.history.length}
            onSaveTransaction={addTransaction}
          />
        )}
        {currentView === View.CRM && (
          <CRMView 
            drivers={state.drivers} 
            onAdd={addDriver} 
            onUpdate={updateDriver}
            onDelete={deleteDriver}
            theme={state.settings.theme}
          />
        )}
        {currentView === View.HISTORY && (
          <HistoryView 
            history={state.history} 
            onDelete={deleteTransaction}
            theme={state.settings.theme}
          />
        )}
        {currentView === View.SETTINGS && (
          <SettingsView 
            settings={state.settings} 
            onUpdate={updateSettings} 
            onFactoryReset={factoryReset}
            history={state.history}
            drivers={state.drivers}
            setState={setState}
          />
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 h-16 glass dark:glass-dark border-t border-slate-200 dark:border-slate-800 flex items-center justify-around px-2 z-50">
        {[
          { id: View.CALCULATOR, icon: ICONS.Calculator, label: 'Scale' },
          { id: View.CRM, icon: ICONS.Users, label: 'Drivers' },
          { id: View.HISTORY, icon: ICONS.History, label: 'Log' },
          { id: View.SETTINGS, icon: ICONS.Settings, label: 'Setup' }
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentView(item.id)}
            className={`flex flex-col items-center gap-1 px-4 py-1 rounded-xl transition-all duration-200 ${
              currentView === item.id 
                ? 'text-blue-600 dark:text-blue-400 scale-110' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            <item.icon className="w-6 h-6" />
            <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
          </button>
        ))}
      </nav>

      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
};

export default App;
