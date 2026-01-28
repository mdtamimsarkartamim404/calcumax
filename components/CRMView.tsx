
import React, { useState } from 'react';
import { Driver, ThemeType } from '../types';
import { ICONS } from '../constants';

interface Props {
  drivers: Driver[];
  onAdd: (d: Driver) => void;
  onUpdate: (d: Driver) => void;
  onDelete: (id: string) => void;
  theme: ThemeType;
}

const CRMView: React.FC<Props> = ({ drivers, onAdd, onUpdate, onDelete, theme }) => {
  const [isEditing, setIsEditing] = useState<Driver | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [search, setSearch] = useState('');

  const [formData, setFormData] = useState<Partial<Driver>>({
    name: '',
    truckId: '',
    tareWeight: 0,
    photo: ''
  });

  const generateInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleSave = () => {
    if (!formData.name || !formData.truckId || formData.tareWeight === undefined) return;

    const driver: Driver = {
      id: isEditing?.id || crypto.randomUUID(),
      name: formData.name,
      truckId: formData.truckId,
      tareWeight: formData.tareWeight,
      photo: formData.photo,
      initials: generateInitials(formData.name)
    };

    if (isEditing) onUpdate(driver);
    else onAdd(driver);

    setIsEditing(null);
    setIsAdding(false);
    setFormData({ name: '', truckId: '', tareWeight: 0, photo: '' });
  };

  const openEdit = (driver: Driver) => {
    setFormData(driver);
    setIsEditing(driver);
  };

  const filtered = drivers.filter(d => 
    d.name.toLowerCase().includes(search.toLowerCase()) || 
    d.truckId.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 max-w-2xl mx-auto w-full flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black">Driver CRM</h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-blue-600 text-white p-2 rounded-xl shadow-lg hover:bg-blue-700 transition-colors"
        >
          <ICONS.Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="relative">
        <ICONS.Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input 
          type="text" 
          placeholder="Search by name or truck..."
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid gap-3">
        {filtered.map(driver => (
          <div key={driver.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xl overflow-hidden">
              {driver.photo ? <img src={driver.photo} alt={driver.name} className="w-full h-full object-cover" /> : driver.initials}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-sm">{driver.truckId}</h3>
              <p className="text-xs text-slate-500">{driver.name}</p>
              <p className="text-[10px] font-mono mt-1 text-slate-400">Fixed Tare: {driver.tareWeight} kg</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => openEdit(driver)} className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg">
                <ICONS.Settings className="w-4 h-4" />
              </button>
              <button onClick={() => onDelete(driver.id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                <ICONS.Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <ICONS.Users className="w-12 h-12 mx-auto mb-2 opacity-20" />
            <p>No drivers found</p>
          </div>
        )}
      </div>

      {(isAdding || isEditing) && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setIsAdding(false); setIsEditing(null); }}></div>
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl z-10 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold">{isEditing ? 'Edit Driver' : 'Add New Driver'}</h3>
              <button onClick={() => { setIsAdding(false); setIsEditing(null); }} className="p-2">
                <ICONS.X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Driver Name (Bengali supported)</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. মোঃ করিম উদ্দিন"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Truck ID / Number Plate</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.truckId}
                  onChange={(e) => setFormData({...formData, truckId: e.target.value})}
                  placeholder="e.g. ঢাকা মেট্রো-ট ১১-২২৩৩"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Tare Weight (kg)</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  value={formData.tareWeight}
                  onChange={(e) => setFormData({...formData, tareWeight: Number(e.target.value)})}
                  placeholder="0"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Profile Image (optional)</label>
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => setFormData({...formData, photo: reader.result as string});
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
              <button 
                onClick={handleSave}
                className="w-full py-3 mt-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-colors"
              >
                SAVE PROFILE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CRMView;
