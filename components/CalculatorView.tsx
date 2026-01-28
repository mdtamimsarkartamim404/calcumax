
import React, { useState, useEffect, useRef } from 'react';
import { Driver, AppSettings, Transaction } from '../types';
import { ICONS } from '../constants';

interface Props {
  drivers: Driver[];
  settings: AppSettings;
  historyCount: number;
  onSaveTransaction: (t: Transaction) => void;
}

const CalculatorView: React.FC<Props> = ({ drivers, settings, historyCount, onSaveTransaction }) => {
  const [expression, setExpression] = useState('');
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const calculateGross = () => {
    try {
      // Basic sanitized eval for simple math expressions
      const sanitized = expression.replace(/[^0-9+\-*/.]/g, '');
      if (!sanitized) return 0;
      // Use Function instead of eval for slightly better safety
      const result = new Function(`return ${sanitized}`)();
      return Number(result.toFixed(settings.precision));
    } catch {
      return 0;
    }
  };

  const grossWeight = calculateGross();
  const tareWeight = selectedDriver ? selectedDriver.tareWeight : 0;
  const netWeight = Math.max(0, grossWeight - tareWeight);

  const handleKeyPress = (key: string) => {
    if (settings.hapticsEnabled && window.navigator.vibrate) {
      window.navigator.vibrate(10);
    }

    if (key === 'C') {
      setExpression('');
    } else if (key === 'DEL') {
      setExpression(prev => prev.slice(0, -1));
    } else if (key === '=') {
      const res = calculateGross();
      setExpression(res.toString());
    } else {
      setExpression(prev => prev + key);
    }
  };

  const handleSave = () => {
    if (grossWeight <= 0) return;

    const transaction: Transaction = {
      id: crypto.randomUUID(),
      serial: historyCount + 1,
      timestamp: Date.now(),
      driverId: selectedDriver?.id || 'manual',
      driverName: selectedDriver?.name || 'Walk-in',
      truckId: selectedDriver?.truckId || 'Unknown',
      grossWeight,
      tareWeight,
      netWeight,
      formula: `${grossWeight} - ${tareWeight} = ${netWeight} ${settings.unit}`
    };

    onSaveTransaction(transaction);
    setExpression('');
    setSelectedDriver(null);
  };

  const filteredDrivers = drivers.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    d.truckId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full p-4 gap-4 max-w-md mx-auto w-full">
      {/* Display Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col gap-2">
        <div className="flex justify-between items-start">
          <button 
            onClick={() => setIsDriverModalOpen(true)}
            className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            {selectedDriver ? (
              <>
                <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">
                  {selectedDriver.initials}
                </div>
                <span className="text-xs font-semibold">{selectedDriver.truckId}</span>
              </>
            ) : (
              <>
                <ICONS.Users className="w-4 h-4 text-slate-500" />
                <span className="text-xs font-semibold">Select Driver</span>
              </>
            )}
          </button>
          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">
            {settings.unit.toUpperCase()} Mode
          </span>
        </div>

        <div className="mt-4 flex flex-col items-end">
          <div className="text-slate-400 text-sm font-mono h-6 overflow-hidden w-full text-right truncate">
            {expression || '0'}
          </div>
          <div className="text-4xl font-black text-blue-600 dark:text-blue-400 font-mono tracking-tight">
            {netWeight.toLocaleString()}
          </div>
          <div className="flex gap-4 mt-2 text-[10px] font-bold uppercase text-slate-500">
            <span>Gross: {grossWeight}</span>
            <span>Tare: {tareWeight}</span>
          </div>
        </div>
      </div>

      {/* Driver Modal */}
      {isDriverModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDriverModalOpen(false)}></div>
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl z-10 flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold">Select Vehicle</h3>
              <button onClick={() => setIsDriverModalOpen(false)} className="p-2">
                <ICONS.X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50">
              <div className="relative">
                <ICONS.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search Driver or Truck ID..."
                  className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {filteredDrivers.map(driver => (
                <button
                  key={driver.id}
                  onClick={() => {
                    setSelectedDriver(driver);
                    setIsDriverModalOpen(false);
                  }}
                  className="w-full flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border-b border-slate-50 dark:border-slate-800 last:border-0"
                >
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-lg">
                    {driver.initials}
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-bold text-sm">{driver.truckId}</div>
                    <div className="text-xs text-slate-500">{driver.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-sm">{driver.tareWeight}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Tare</div>
                  </div>
                </button>
              ))}
              {filteredDrivers.length === 0 && (
                <div className="py-8 text-center text-slate-400 text-sm">No drivers found</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Custom Keypad */}
      <div className="flex-1 grid grid-cols-4 gap-2">
        {['7', '8', '9', 'DEL', '4', '5', '6', '+', '1', '2', '3', '-', '.', '0', 'C', '='].map(key => (
          <button
            key={key}
            onClick={() => handleKeyPress(key)}
            className={`calc-btn h-full min-h-[60px] rounded-2xl flex items-center justify-center text-xl font-bold shadow-sm transition-all
              ${key === '=' ? 'bg-blue-600 text-white col-span-1' : ''}
              ${['+', '-', 'DEL', 'C'].includes(key) ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300' : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'}
              ${key === 'C' ? 'text-red-500 dark:text-red-400' : ''}
            `}
          >
            {key === 'DEL' ? <ICONS.ArrowLeft className="w-6 h-6" /> : key}
          </button>
        ))}
      </div>

      {/* Action Button */}
      <button
        onClick={handleSave}
        disabled={grossWeight <= 0}
        className="w-full py-4 rounded-2xl bg-slate-900 dark:bg-blue-600 text-white font-bold text-lg shadow-lg active:scale-95 transition-transform disabled:opacity-50 disabled:grayscale"
      >
        SAVE TRANSACTION
      </button>
    </div>
  );
};

export default CalculatorView;
