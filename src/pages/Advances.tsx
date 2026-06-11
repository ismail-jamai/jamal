import React, { useState } from 'react';
import { useStore, Advance } from '../store';
import { 
  Target, 
  Search, 
  Plus, 
  Filter, 
  Trash2, 
  Banknote,
  Calendar,
  User,
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';

export default function Advances() {
  const { advances, employees, deleteAdvance, settings } = useStore();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const filteredAdvances = advances.filter(adv => {
    const employee = employees.find(e => e.id === adv.employeeId);
    return employee?.name.toLowerCase().includes(search.toLowerCase()) || 
           adv.reason.toLowerCase().includes(search.toLowerCase());
  }).map(adv => ({
    ...adv,
    employeeName: employees.find(e => e.id === adv.employeeId)?.name || 'Deleted Employee'
  }));

  const handleDelete = (id: string) => {
    if (window.confirm(t('confirmDelete'))) {
      deleteAdvance(id);
      toast.success(t('success'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Target className="w-6 h-6 text-red-600" />
            {t('advances')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Salary advances and loans tracking.</p>
        </div>
        <button 
          onClick={() => navigate('/advances/new')}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Request Advance
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder={t('search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none rtl:pr-10 rtl:pl-4"
          />
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-lg text-sm font-medium text-gray-600">
           <Banknote className="w-4 h-4 text-gray-400" />
           Total Outstanding: <span className="font-bold text-red-600 ml-1">{advances.reduce((s, a) => s + a.amount, 0).toLocaleString()} {settings.currency}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAdvances.map(adv => (
          <div key={adv.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
             <div className="flex items-start justify-between mb-4">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center font-bold text-xs ring-2 ring-white">
                    {adv.employeeName.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 leading-tight">{adv.employeeName}</h3>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{adv.date}</p>
                  </div>
               </div>
               <button 
                 onClick={() => handleDelete(adv.id)}
                 className="p-1.5 text-gray-300 hover:text-red-500 rounded opacity-0 group-hover:opacity-100 transition-opacity"
               >
                 <Trash2 className="w-4 h-4" />
               </button>
             </div>

             <div className="bg-gray-50 p-4 rounded-xl space-y-3 mb-4">
                <div className="flex justify-between items-center text-xs">
                   <span className="text-gray-500">Method</span>
                   <span className="font-bold uppercase tracking-widest text-[9px] bg-white px-2 py-0.5 rounded border border-gray-100">{adv.method}</span>
                </div>
                <div className="text-sm font-medium text-gray-700 italic leading-snug">
                   "{adv.reason}"
                </div>
             </div>

             <div className="flex items-center justify-between">
                <div>
                   <div className="text-xs text-gray-400 font-bold uppercase tracking-widest">Amount</div>
                   <div className="text-lg font-black text-red-600">{adv.amount.toLocaleString()} {settings.currency}</div>
                </div>
                <button 
                  onClick={() => navigate(`/employees/${adv.employeeId}`)}
                  className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:gap-2 transition-all"
                >
                  Profile
                  <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                </button>
             </div>
          </div>
        ))}
        
        {filteredAdvances.length === 0 && (
          <div className="col-span-full py-20 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
             <Target className="w-12 h-12 text-gray-200 mx-auto mb-3" />
             <h2 className="text-lg font-bold text-gray-400">No advances found</h2>
             <p className="text-sm text-gray-400">Try adjusting your search or add a new advance request.</p>
          </div>
        )}
      </div>
    </div>
  );
}
