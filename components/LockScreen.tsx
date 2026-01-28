
import React, { useState } from 'react';
import { ICONS } from '../constants';
import { ThemeType } from '../types';

interface Props {
  onUnlock: (pin: string) => boolean;
  theme: ThemeType;
}

const LockScreen: React.FC<Props> = ({ onUnlock, theme }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 4) {
        const success = onUnlock(newPin);
        if (!success) {
          setError(true);
          setTimeout(() => {
            setError(false);
            setPin('');
          }, 600);
        }
      }
    }
  };

  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
  };

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 transition-colors duration-500`}>
      <div className="mb-12 flex flex-col items-center">
        <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/30 mb-6">
          <ICONS.Truck className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-2xl font-black dark:text-white">TruckScale <span className="text-blue-600">Pro</span></h1>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Enter Secure PIN</p>
      </div>

      <div className={`flex gap-4 mb-12 transition-transform ${error ? 'animate-shake' : ''}`}>
        {[0, 1, 2, 3].map(i => (
          <div 
            key={i} 
            className={`w-4 h-4 rounded-full border-2 transition-all duration-300 
              ${pin.length > i 
                ? 'bg-blue-600 border-blue-600 scale-125' 
                : 'border-slate-300 dark:border-slate-700'}
              ${error ? 'bg-red-500 border-red-500' : ''}
            `}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6 max-w-xs w-full">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'DEL'].map((k, i) => (
          <button
            key={i}
            onClick={() => k === 'DEL' ? handleBackspace() : k ? handleDigit(k) : null}
            disabled={!k && k !== '0'}
            className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold transition-all
              ${!k && k !== '0' ? 'invisible' : 'bg-white dark:bg-slate-900 shadow-sm active:scale-90 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-slate-800 dark:text-slate-200'}
            `}
          >
            {k === 'DEL' ? <ICONS.ArrowLeft className="w-6 h-6" /> : k}
          </button>
        ))}
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default LockScreen;
