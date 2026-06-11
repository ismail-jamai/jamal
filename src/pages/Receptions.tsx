import React, { useState } from 'react';
import { useStore, PurchaseReception } from '../store';
import { 
  ListChecks, 
  Search, 
  Plus, 
  Download, 
  ChevronRight,
  Truck,
  ClipboardList,
  Calendar,
  User,
  Package,
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';
import { exportToCsv } from '../utils/exportCsv';

export default function Receptions() {
  const navigate = useNavigate();
  const { receptions, purchaseOrders, suppliers, settings } = useStore();
  const [search, setSearch] = useState('');
  
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const filteredReceptions = receptions.filter(r => {
    const po = purchaseOrders.find(p => p.id === r.poId);
    const supplier = suppliers.find(s => s.id === po?.supplierId);
    return po?.number.toLowerCase().includes(search.toLowerCase()) || 
           supplier?.companyName.toLowerCase().includes(search.toLowerCase()) ||
           r.reference?.toLowerCase().includes(search.toLowerCase());
  }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const exportCSV = () => {
    const data = filteredReceptions.map(r => {
      const po = purchaseOrders.find(p => p.id === r.poId);
      const supplier = suppliers.find(s => s.id === po?.supplierId);
      return {
        Date: r.date,
        PO: po?.number,
        Supplier: supplier?.companyName,
        Ref: r.reference,
        Items: r.items.length,
        User: r.receivedBy
      };
    });
    exportToCsv(data, 'stock_receptions.csv');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <ListChecks className="w-6 h-6 text-blue-600" />
            {t('receptions')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">History of stock arrivals and quality checks.</p>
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
            onClick={() => navigate('/purchase-orders')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Receive from PO
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Search by PO #, supplier, or reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none rtl:pr-10 rtl:pl-4"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReceptions.map(r => {
           const po = purchaseOrders.find(p => p.id === r.poId);
           const supplier = suppliers.find(s => s.id === po?.supplierId);
           return (
             <div key={r.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group overflow-hidden">
                <div className="p-6 space-y-4">
                   <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                            <Truck className="w-5 h-5" />
                         </div>
                         <div>
                            <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{r.date.split('T')[0]}</div>
                            <h3 className="text-sm font-black text-gray-900 line-clamp-1">{supplier?.companyName}</h3>
                         </div>
                      </div>
                      <div className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest">
                         Completed
                      </div>
                   </div>

                   <div className="space-y-2 py-2">
                      <div className="flex items-center justify-between text-xs border-b border-gray-50 pb-2">
                         <span className="text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                            <ClipboardList className="w-3 h-3" /> PO Reference
                         </span>
                         <span className="font-black text-blue-600">{po?.number}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs border-b border-gray-50 pb-2">
                         <span className="text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                            <Package className="w-3 h-3" /> Received Items
                         </span>
                         <span className="font-black text-gray-900">{r.items.length} SKUs</span>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1">
                         <span className="text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                            <User className="w-3 h-3" /> Received By
                         </span>
                         <span className="font-black text-gray-700">{r.receivedBy}</span>
                      </div>
                   </div>

                   {r.reference && (
                     <div className="p-3 bg-gray-50 rounded-xl flex items-center gap-2">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Supplier BL:</span>
                        <span className="text-xs font-bold text-gray-700 truncate">{r.reference}</span>
                     </div>
                   )}
                </div>
                
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-50 flex items-center justify-between">
                   <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">ID: {r.id.slice(-8)}</div>
                   <button className="flex items-center gap-1 text-[10px] font-black text-blue-600 hover:bg-white px-3 py-1 rounded-full transition-colors border border-transparent hover:border-blue-100">
                      VIEW DETAILS <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                   </button>
                </div>
             </div>
           );
        })}
        {filteredReceptions.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-gray-200">
             <ListChecks className="w-12 h-12 text-gray-200 mx-auto mb-3" />
             <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">No stock receptions recorded</p>
          </div>
        )}
      </div>
    </div>
  );
}
