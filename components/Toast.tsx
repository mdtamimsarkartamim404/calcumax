
import React from 'react';

interface Props {
  message: string;
  type: 'success' | 'error';
}

const Toast: React.FC<Props> = ({ message, type }) => {
  return (
    <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[80] animate-bounce-in">
      <div className={`px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border ${
        type === 'success' 
          ? 'bg-emerald-500 text-white border-emerald-400' 
          : 'bg-red-500 text-white border-red-400'
      }`}>
        <span className="text-sm font-bold tracking-tight">{message}</span>
      </div>
      <style>{`
        @keyframes bounce-in {
          0% { transform: translate(-50%, 20px) scale(0.9); opacity: 0; }
          70% { transform: translate(-50%, -5px) scale(1.05); opacity: 1; }
          100% { transform: translate(-50%, 0) scale(1); opacity: 1; }
        }
        .animate-bounce-in {
          animation: bounce-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Toast;
