import React, { useState } from 'react';
import { useStore, InventorySession } from '../store';
import { 
  ClipboardCheck, 
  Search, 
  Plus, 
  Download, 
  Filter, 
  Trash2, 
  ChevronRight,
  Calendar,
  User,
  AlertCircle,
  CheckCircle2,
  Clock,
  Ban,
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';
import { exportToCsv } from '../utils/exportCsv';

export default function InventorySessions() {
  const navigate = useNavigate();
  const { inventorySessions, cancelInventorySession, settings } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const filteredSessions = inventorySessions.filter(s => {
    const matchSearch = s.number.toLowerCase().includes(search.toLowerCase()) || 
                      (s.name?.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchSearch && matchStatus;
  }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-600';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'pending_review': return 'bg-orange-100 text-orange-700';
      case 'approved': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const handleCancel = (id: string) => {
    if (window.confirm('Are you sure you want to cancel this session?')) {
      cancelInventorySession(id);
      toast.success('Session cancelled');
    }
  };

  const exportCSV = () => {
    const data = filteredSessions.map(s => ({
      ID: s.number,
      Name: s.name || '—',
      Date: s.date,
      Type: s.type,
      Status: s.status,
      Counted: s.productsCounted,
      Differences: s.differencesFound,
      Loss: s.totalLossValue,
      Gain: s.totalGainValue
    }));
    exportToCsv(data, 'inventory_sessions.csv');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-blue-600" />
            {t('physicalInventory')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage stock counts, identify discrepancies, and adjust inventory.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            {t('export')}
          </button>
          <button 
            onClick={() => navigate('/inventory/new')}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-xl shadow-blue-200"
          >
            <Plus className="w-4 h-4" />
            {t('newInventory')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
         {/* Stats Bar */}
         <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl space-y-4">
               <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Monthly Summary</h3>
               <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-gray-500 font-bold">Sessions</span>
                     <span className="font-black text-gray-900">{inventorySessions.length}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-gray-500 font-bold">Loss Value</span>
                     <span className="font-black text-red-600">-{inventorySessions.reduce((sum, s) => sum + s.totalLossValue, 0).toLocaleString()} {settings.currency}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-gray-500 font-bold">Gain Value</span>
                     <span className="font-black text-green-600">+{inventorySessions.reduce((sum, s) => sum + s.totalGainValue, 0).toLocaleString()} {settings.currency}</span>
                  </div>
               </div>
               <button 
                onClick={() => navigate('/inventory/losses')}
                className="w-full py-3 bg-gray-50 text-gray-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-100 transition-colors"
               >
                 View Comprehensive Report
               </button>
            </div>

            <div className="bg-gray-900 p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600 blur-[80px] opacity-20 -mr-16 -mt-16 group-hover:opacity-40 transition-opacity"></div>
               <AlertCircle className="w-10 h-10 text-blue-400 mb-6" />
               <h3 className="text-xl font-black leading-tight mb-2">Inventory Counts</h3>
               <p className="text-xs text-gray-400 leading-relaxed">Systematic counting helps identify theft, damages, and supply errors early.</p>
            </div>
         </div>

         {/* Main List */}
         <div className="lg:col-span-3 space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
               <div className="relative flex-1 group w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  <input 
                    type="text"
                    placeholder="Search sessions..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
               </div>
               <div className="flex items-center gap-2 w-full md:w-auto">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="flex-1 md:w-40 px-3 py-2 bg-gray-50 border-none rounded-xl text-sm font-bold text-gray-700 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                     <option value="all">All Status</option>
                     <option value="draft">Draft</option>
                     <option value="in_progress">In Progress</option>
                     <option value="pending_review">Pending Review</option>
                     <option value="approved">Approved</option>
                     <option value="cancelled">Cancelled</option>
                  </select>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {filteredSessions.map(session => (
                  <div key={session.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all group flex flex-col">
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                           <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-bold">
                              {session.number.slice(-3)}
                           </div>
                           <div>
                              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{session.date}</div>
                              <h3 className="font-black text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{session.number}</h3>
                           </div>
                        </div>
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                          getStatusColor(session.status)
                        )}>
                          {session.status.replace('_', ' ')}
                        </span>
                     </div>

                     <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="space-y-1">
                           <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest block">Accuracy</span>
                           <div className="text-sm font-black text-gray-700">
                              {session.items.length > 0 ? Math.round(((session.items.length - session.differencesFound) / session.items.length) * 100) : 0}%
                           </div>
                        </div>
                        <div className="space-y-1">
                           <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest block">Net Impact</span>
                           <div className={cn(
                             "text-sm font-black",
                             session.netValue > 0 ? "text-green-600" : session.netValue < 0 ? "text-red-600" : "text-gray-400"
                           )}>
                              {session.netValue > 0 ? '+' : ''}{session.netValue.toLocaleString()} {settings.currency}
                           </div>
                        </div>
                     </div>

                     <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                           <User className="w-3 h-3" /> {session.createdBy}
                        </div>
                        <div className="flex items-center gap-2">
                           {session.status === 'draft' && (
                             <button onClick={() => handleCancel(session.id)} className="p-2 text-gray-300 hover:text-red-500 transition-colors rounded-lg">
                               <Trash2 className="w-4 h-4" />
                             </button>
                           )}
                           <button 
                             onClick={() => {
                               if (session.status === 'draft' || session.status === 'in_progress') navigate(`/inventory/count/${session.id}`);
                               else if (session.status === 'pending_review') navigate(`/inventory/review/${session.id}`);
                               else navigate(`/inventory/view/${session.id}`);
                             }}
                             className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all shadow-blue-100"
                           >
                             {session.status === 'draft' ? 'Start' : session.status === 'in_progress' ? 'Continue' : session.status === 'pending_review' ? 'Review' : 'View'}
                             <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                           </button>
                        </div>
                     </div>
                  </div>
               ))}
               {filteredSessions.length === 0 && (
                  <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-gray-200">
                     <Ban className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                     <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No sessions found</p>
                  </div>
               )}
            </div>
         </div>
      </div>
    </div>
  );
}
