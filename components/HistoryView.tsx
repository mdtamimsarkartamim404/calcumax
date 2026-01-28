
import React, { useState } from 'react';
import { Transaction, ThemeType } from '../types';
import { ICONS } from '../constants';

interface Props {
  history: Transaction[];
  onDelete: (id: string) => void;
  theme: ThemeType;
}

const HistoryView: React.FC<Props> = ({ history, onDelete, theme }) => {
  const [search, setSearch] = useState('');

  const filtered = history.filter(t => 
    t.driverName.toLowerCase().includes(search.toLowerCase()) || 
    t.truckId.toLowerCase().includes(search.toLowerCase()) ||
    t.serial.toString().includes(search)
  );

  return (
    <div className="p-4 max-w-2xl mx-auto w-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black">Weight Log</h2>
        <span className="text-[10px] font-bold bg-slate-200 dark:bg-slate-800 px-2 py-1 rounded-full text-slate-600 dark:text-slate-400 uppercase">
          {history.length} Records
        </span>
      </div>

      <div className="relative">
        <ICONS.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input 
          type="text" 
          placeholder="Search serial, truck, or driver..."
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-3">
        {filtered.map(entry => (
          <div key={entry.id} className="bg-white dark:bg-slate-900 p-4 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-white bg-slate-900 dark:bg-slate-700 px-2 py-0.5 rounded-md">
                  #{entry.serial.toString().padStart(4, '0')}
                </span>
                <span className="text-[10px] font-bold text-slate-400">
                  {new Date(entry.timestamp).toLocaleString()}
                </span>
              </div>
              <button 
                onClick={() => { if(confirm('Delete this record?')) onDelete(entry.id); }}
                className="p-1 text-slate-300 hover:text-red-500 transition-colors"
              >
                <ICONS.X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm">{entry.truckId}</h4>
                <p className="text-xs text-slate-500">{entry.driverName}</p>
              </div>
              <div className="text-right">
                <div className="text-xl font-black text-blue-600 dark:text-blue-400 font-mono">
                  {entry.netWeight} <span className="text-[10px]">KG</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  {entry.formula}
                </div>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <ICONS.FileText className="w-12 h-12 mx-auto mb-2 opacity-20" />
            <p>No transactions found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryView;
