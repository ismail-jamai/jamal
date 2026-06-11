import React, { useState } from 'react';
import { useStore, InventorySession } from '../store';
import { 
  ClipboardCheck, 
  ArrowLeft, 
  Calendar, 
  Tag, 
  Layers, 
  User, 
  FileText,
  Rocket
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';

export default function InventorySessionForm() {
  const navigate = useNavigate();
  const { createInventorySession, startInventorySession, products, settings } = useStore();
  
  const [formData, setFormData] = useState({
    name: '',
    date: new Date().toISOString().split('T')[0],
    type: 'full' as 'full' | 'partial',
    category: '',
    notes: '',
    assignedTo: '',
    createdBy: 'Admin Account' // Hardcoded for simulation
  });

  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const categories = Array.from(new Set(products.map(p => p.category)));

  const handleSubmit = (e: React.FormEvent, startImmediately: boolean) => {
    e.preventDefault();
    
    const sessionId = createInventorySession(formData as any);
    
    if (startImmediately) {
      startInventorySession(sessionId);
      toast.success('Session started successfully');
      navigate(`/inventory/count/${sessionId}`);
    } else {
      toast.success('Session draft saved');
      navigate('/inventory');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/inventory')} className="p-2 hover:bg-white rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">{t('newInventory')}</h1>
          <p className="text-sm text-gray-500">Plan your next stock audit session.</p>
        </div>
      </div>

      <form className="space-y-6">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-8">
           <div className="space-y-6">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                 <FileText className="w-4 h-4" /> Session Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Session Name (Optional)</label>
                    <input 
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Year End Audit 2026"
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Date</label>
                    <div className="relative">
                       <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                       <input 
                         type="date"
                         value={formData.date}
                         onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                         className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none block"
                       />
                    </div>
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Inventory Type</label>
                    <div className="flex gap-2">
                       <button 
                         type="button"
                         onClick={() => setFormData({ ...formData, type: 'full', category: '' })}
                         className={cn(
                           "flex-1 py-3 px-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all",
                           formData.type === 'full' ? "bg-blue-600 text-white shadow-lg shadow-blue-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                         )}
                       >
                         Full Stock
                       </button>
                       <button 
                         type="button"
                         onClick={() => setFormData({ ...formData, type: 'partial' })}
                         className={cn(
                           "flex-1 py-3 px-4 rounded-2xl text-xs font-black uppercase tracking-widest transition-all",
                           formData.type === 'partial' ? "bg-blue-600 text-white shadow-lg shadow-blue-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200"
                         )}
                       >
                         Partial
                       </button>
                    </div>
                 </div>
                 {formData.type === 'partial' && (
                    <div className="space-y-1.5 animate-in slide-in-from-top-2 duration-300">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Category Filter</label>
                       <select 
                         value={formData.category}
                         onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                         className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none ring-2 ring-blue-100"
                       >
                          <option value="">Select Category...</option>
                          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                       </select>
                    </div>
                 )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Assigned Auditor</label>
                    <div className="relative">
                       <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                       <input 
                         type="text"
                         value={formData.assignedTo}
                         onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                         placeholder="e.g., John Doe"
                         className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                       />
                    </div>
                 </div>
              </div>

              <div className="space-y-1.5">
                 <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Notes / Instructions</label>
                 <textarea 
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Provide guidelines for the counting team..."
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                 />
              </div>
           </div>
        </div>

        <div className="flex gap-4">
           <button 
             type="button"
             onClick={(e) => handleSubmit(e, false)}
             className="flex-1 py-4 bg-white border border-gray-200 text-gray-600 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-gray-50 transition-colors shadow-sm"
           >
             Save Draft
           </button>
           <button 
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-2xl shadow-blue-200 flex items-center justify-center gap-2 group"
           >
              <Rocket className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              {t('startInventory')}
           </button>
        </div>
      </form>

      <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100 flex gap-4">
         <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0">
            <ClipboardCheck className="w-6 h-6" />
         </div>
         <div>
            <h4 className="text-sm font-black text-blue-900 uppercase tracking-tight">Counting Process</h4>
            <p className="text-xs text-blue-700 leading-relaxed mt-1">Starting a session will lock the system stock values for comparison. All products in the selected scope will be added to the count sheet.</p>
         </div>
      </div>
    </div>
  );
}
