import React, { useState } from 'react';
import { useStore } from '../store';
import { 
  TrendingDown, 
  Search, 
  Download, 
  Filter, 
  ArrowLeft,
  Calendar,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Package
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { translations } from '../i18n/translations';
import { exportToCsv } from '../utils/exportCsv';

export default function LossesReport() {
  const navigate = useNavigate();
  const { lossRecords, inventorySessions, products, settings } = useStore();
  const [search, setSearch] = useState('');
  const [reasonFilter, setReasonFilter] = useState('all');

  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const getProduct = (id: string) => products.find(p => p.id === id);

  const filteredLosses = lossRecords.filter(l => {
    const p = getProduct(l.productId);
    const matchSearch = p?.name.toLowerCase().includes(search.toLowerCase()) || 
                      l.sessionId.toLowerCase().includes(search.toLowerCase());
    const matchReason = reasonFilter === 'all' || l.reason === reasonFilter;
    return matchSearch && matchReason;
  }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalValue = filteredLosses.reduce((sum, l) => sum + l.value, 0);
  const totalQty = filteredLosses.reduce((sum, l) => sum + l.quantity, 0);

  const reasons = Array.from(new Set(lossRecords.map(l => l.reason)));

  const exportCSV = () => {
    const data = filteredLosses.map(l => {
        const p = getProduct(l.productId);
        return {
            Date: l.date.split('T')[0],
            Product: p?.name || 'Unknown',
            Quantity: l.quantity,
            Value: l.value,
            Reason: l.reason,
            SessionID: l.sessionId
        };
    });
    exportToCsv(data, 'inventory_losses.csv');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <TrendingDown className="w-6 h-6 text-red-600" />
            {t('lossReport')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Detailed tracking of inventory shrinkage, theft, and damages.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            {t('export')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {/* Sidebar Stats */}
         <div className="md:col-span-1 space-y-4">
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl space-y-4">
               <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Loss Summary</h3>
               <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-gray-500 font-bold">Total Items Lost</span>
                     <span className="font-black text-gray-900">{totalQty}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-gray-500 font-bold">Shrinkage Value</span>
                     <span className="font-black text-red-600">-{totalValue.toLocaleString()} {settings.currency}</span>
                  </div>
               </div>
            </div>

            <div className="bg-red-950 p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-red-600 blur-[80px] opacity-20 -mr-16 -mt-16 group-hover:opacity-40 transition-opacity"></div>
               <AlertTriangle className="w-10 h-10 text-red-400 mb-6" />
               <h3 className="text-xl font-black leading-tight mb-2">Shrinkage Alert</h3>
               <p className="text-xs text-gray-400 leading-relaxed italic">High shrinkage in specific categories usually indicates systemic theft or poor damage handling.</p>
            </div>
         </div>

         {/* Main List */}
         <div className="md:col-span-3 space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
               <div className="relative flex-1 group w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                  <input 
                    type="text"
                    placeholder="Search products or sessions..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
               </div>
               <div className="flex items-center gap-2 w-full md:w-auto">
                  <select 
                    value={reasonFilter}
                    onChange={(e) => setReasonFilter(e.target.value)}
                    className="flex-1 md:w-48 px-3 py-2 bg-gray-50 border-none rounded-xl text-sm font-black uppercase tracking-widest text-gray-700 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                     <option value="all">All Reasons</option>
                     {reasons.map(r => <option key={r} value={r}>{r.replace('_', ' ').toUpperCase()}</option>)}
                  </select>
               </div>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
               <table className="w-full text-left border-collapse">
                  <thead className="bg-gray-50">
                     <tr className="border-b border-gray-100">
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date / Item</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Reason</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Qty</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Value</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Session</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                     {filteredLosses.map(loss => {
                        const p = getProduct(loss.productId);
                        const s = inventorySessions.find(sess => sess.id === loss.sessionId);
                        return (
                           <tr key={loss.id} className="hover:bg-gray-50/50 transition-colors">
                              <td className="px-6 py-4">
                                 <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center font-bold">
                                       <TrendingDown className="w-5 h-5" />
                                    </div>
                                    <div>
                                       <div className="text-sm font-black text-gray-900">{p?.name || 'Deleted Product'}</div>
                                       <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                          <Calendar className="w-3 h-3" /> {loss.date.split('T')[0]}
                                       </div>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-6 py-4 px-6 py-4">
                                 <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-[9px] font-black uppercase tracking-widest">
                                    {loss.reason.replace('_', ' ')}
                                 </span>
                              </td>
                              <td className="px-6 py-4 text-center font-black text-gray-900">
                                 {loss.quantity}
                              </td>
                              <td className="px-6 py-4 text-right font-black text-red-600">
                                 -{loss.value.toLocaleString()} {settings.currency}
                              </td>
                              <td className="px-6 py-4 text-right">
                                 <button 
                                   onClick={() => navigate(`/inventory/view/${loss.sessionId}`)}
                                   className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest"
                                 >
                                    {s?.number || 'VIEW'}
                                 </button>
                              </td>
                           </tr>
                        );
                     })}
                     {filteredLosses.length === 0 && (
                        <tr>
                           <td colSpan={5} className="py-20 text-center">
                              <Package className="w-12 h-12 text-gray-100 mx-auto mb-4" />
                              <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No loss records recorded yet</p>
                           </td>
                        </tr>
                     )}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
    </div>
  );
}
