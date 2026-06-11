import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore, InventoryItem } from '../store';
import { 
  Scan, 
  Search, 
  LayoutGrid, 
  List, 
  ArrowLeft, 
  Plus, 
  Minus, 
  RotateCcw, 
  FastForward,
  CheckCircle2,
  XCircle,
  Save,
  Package,
  Barcode,
  ArrowRight,
  AlertCircle,
  ClipboardCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';

export default function InventoryCounting() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { inventorySessions, updateInventoryCount, finishInventoryCounting, cancelInventorySession, settings } = useStore();
  
  const [search, setSearch] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [filter, setFilter] = useState<'all' | 'uncounted' | 'differences'>('all');
  const barcodeRef = useRef<HTMLInputElement>(null);

  const session = inventorySessions.find(s => s.id === id);
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  useEffect(() => {
    if (!session || (session.status !== 'in_progress' && session.status !== 'draft')) {
      navigate('/inventory');
    }
  }, [session, navigate]);

  if (!session) return null;

  const filteredItems = session.items.filter(item => {
    const matchSearch = item.productName.toLowerCase().includes(search.toLowerCase()) || 
                      item.sku.toLowerCase().includes(search.toLowerCase()) ||
                      item.barcode.includes(search);
    
    if (filter === 'uncounted') return matchSearch && item.countedStock === null;
    if (filter === 'differences') return matchSearch && item.countedStock !== null && item.difference !== 0;
    return matchSearch;
  });

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item = session.items.find(i => i.barcode === barcodeInput || i.sku === barcodeInput);
    if (item) {
      const currentCount = item.countedStock || 0;
      updateInventoryCount(session.id, item.productId, item.variantId, currentCount + 1);
      toast.success(`Incremented ${item.productName}`);
      setBarcodeInput('');
    } else {
      toast.error('Product not found in this session');
    }
  };

  const handleQuickCount = (item: InventoryItem, delta: number) => {
    const current = item.countedStock || 0;
    const next = Math.max(0, current + delta);
    updateInventoryCount(session.id, item.productId, item.variantId, next);
  };

  const handleManualCount = (item: InventoryItem, value: string) => {
    const num = value === '' ? null : parseInt(value);
    updateInventoryCount(session.id, item.productId, item.variantId, num);
  };

  const handleFinish = () => {
    const uncounted = session.items.filter(i => i.countedStock === null).length;
    if (uncounted > 0) {
      if (!window.confirm(`You have ${uncounted} items not counted. These will be marked as missing if you continue. Proceed?`)) {
         return;
      }
      // Auto-zero uncounted items
      session.items.forEach(i => {
        if (i.countedStock === null) {
          updateInventoryCount(session.id, i.productId, i.variantId, 0);
        }
      });
    }

    finishInventoryCounting(session.id);
    toast.success('Inventory counting finished');
    navigate(`/inventory/review/${session.id}`);
  };

  const stats = {
    total: session.items.length,
    counted: session.items.filter(i => i.countedStock !== null).length,
    matches: session.items.filter(i => i.status === 'match').length,
    differences: session.items.filter(i => i.status === 'surplus' || i.status === 'deficit').length,
    surpluses: session.items.filter(i => i.status === 'surplus').length,
    deficits: session.items.filter(i => i.status === 'deficit').length,
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-4">
            <button onClick={() => navigate('/inventory')} className="p-2 hover:bg-white rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </button>
            <div>
               <h1 className="text-xl font-black text-gray-900 tracking-tight">{session.number}</h1>
               <div className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-[8px] font-black uppercase tracking-widest">
                     {session.type} Count
                  </span>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                     {session.date}
                  </span>
               </div>
            </div>
         </div>
         <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/inventory')}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Progress
            </button>
            <button 
              onClick={handleFinish}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-xl shadow-blue-200"
            >
              <CheckCircle2 className="w-4 h-4" />
              Finish Counting
            </button>
         </div>
      </div>

      {/* Summary Stats Strip */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Items</div>
            <div className="text-lg font-black text-gray-900">{stats.total}</div>
         </div>
         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Counted</div>
            <div className="text-lg font-black text-blue-600">{stats.counted}</div>
         </div>
         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Matches</div>
            <div className="text-lg font-black text-green-600">{stats.matches}</div>
         </div>
         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Diffs</div>
            <div className="text-lg font-black text-orange-600">{stats.differences}</div>
         </div>
         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Loss Value</div>
            <div className="text-lg font-black text-red-600">-{session.totalLossValue.toLocaleString()} {settings.currency}</div>
         </div>
         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Gain Value</div>
            <div className="text-lg font-black text-green-600">+{session.totalGainValue.toLocaleString()} {settings.currency}</div>
         </div>
      </div>

      {/* Toolbox */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-6 items-center">
         <form onSubmit={handleBarcodeSubmit} className="relative flex-1 group w-full">
            <Scan className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
            <input 
              ref={barcodeRef}
              type="text"
              placeholder="Scan Barcode or SKU..."
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              className="w-full pl-10 pr-24 py-3 bg-gray-50 border-none rounded-2xl text-sm font-black focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">
               Enter
            </button>
         </form>

         <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative w-full">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
               <input 
                 type="text"
                 placeholder="Search items..."
                 value={search}
                 onChange={(e) => setSearch(e.target.value)}
                 className="w-full md:w-48 pl-8 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-xs font-bold outline-none"
               />
            </div>
            <select 
               value={filter}
               onChange={(e) => setFilter(e.target.value as any)}
               className="px-4 py-3 bg-gray-50 border-none rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none"
            >
               <option value="all">All Items</option>
               <option value="uncounted">Not Counted</option>
               <option value="differences">Differences</option>
            </select>
         </div>
      </div>

      {/* Work Area */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-white rounded-3xl border border-gray-100 shadow-xl">
         <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-gray-50 z-10">
               <tr className="border-b border-gray-100">
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Product / Variant</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">System</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Counted</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Difference</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
               </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
               {filteredItems.map(item => (
                  <tr key={item.id} className={cn(
                    "hover:bg-gray-50/50 transition-colors",
                    item.status === 'surplus' && "bg-blue-50/30",
                    item.status === 'deficit' && "bg-red-50/30",
                    item.status === 'match' && "bg-green-50/30"
                  )}>
                     <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                           <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
                              <Package className="w-5 h-5" />
                           </div>
                           <div>
                              <div className="text-sm font-black text-gray-900 line-clamp-1">{item.productName}</div>
                              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                 <Barcode className="w-3 h-3" /> {item.sku} {item.variantName !== 'Default' && `• ${item.variantName}`}
                              </div>
                           </div>
                        </div>
                     </td>
                     <td className="px-6 py-4 text-center">
                        <div className="text-sm font-black text-gray-400">{item.systemStock}</div>
                     </td>
                     <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-3">
                           <button 
                             onClick={() => handleQuickCount(item, -1)}
                             className="p-1 hover:bg-gray-200 rounded text-gray-400 transition-colors"
                           >
                             <Minus className="w-4 h-4" />
                           </button>
                           <input 
                             type="number"
                             value={item.countedStock === null ? '' : item.countedStock}
                             onChange={(e) => handleManualCount(item, e.target.value)}
                             className="w-16 h-10 bg-white border-2 border-transparent hover:border-gray-100 focus:border-blue-500 rounded-xl text-center font-black text-lg focus:ring-0 outline-none transition-all shadow-sm"
                           />
                           <button 
                             onClick={() => handleQuickCount(item, 1)}
                             className="p-1 hover:bg-gray-200 rounded text-gray-400 transition-colors"
                           >
                             <Plus className="w-4 h-4" />
                           </button>
                        </div>
                     </td>
                     <td className="px-6 py-4 text-center">
                        {item.countedStock !== null ? (
                          <div className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest leading-none",
                            item.status === 'match' && "bg-green-100 text-green-700",
                            item.status === 'surplus' && "bg-blue-100 text-blue-700",
                            item.status === 'deficit' && "bg-red-100 text-red-700"
                          )}>
                             {item.difference > 0 ? `+${item.difference}` : item.difference}
                             {item.status === 'match' && <CheckCircle2 className="w-3 h-3" />}
                             {item.status === 'deficit' && <AlertCircle className="w-3 h-3" />}
                          </div>
                        ) : (
                          <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Pending</span>
                        )}
                     </td>
                     <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                           <button 
                             onClick={() => updateInventoryCount(session.id, item.productId, item.variantId, null)}
                             className="p-2 text-gray-300 hover:text-orange-500 transition-colors rounded-lg"
                             title="Reset Count"
                           >
                              <RotateCcw className="w-4 h-4" />
                           </button>
                           <button 
                             onClick={() => updateInventoryCount(session.id, item.productId, item.variantId, item.systemStock)}
                             className="p-2 text-gray-300 hover:text-blue-500 transition-colors rounded-lg"
                             title="Match System Stock"
                           >
                              <FastForward className="w-4 h-4" />
                           </button>
                        </div>
                     </td>
                  </tr>
               ))}
               {filteredItems.length === 0 && (
                  <tr>
                     <td colSpan={5} className="py-20 text-center">
                        <ClipboardCheck className="w-12 h-12 text-gray-100 mx-auto mb-4" />
                        <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No items matching filters</p>
                     </td>
                  </tr>
               )}
            </tbody>
         </table>
      </div>

    </div>
  );
}
