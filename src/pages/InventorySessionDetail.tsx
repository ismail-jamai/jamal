import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { 
  ArrowLeft, 
  Download, 
  Printer, 
  Package, 
  CheckCircle2, 
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  User,
  Calendar,
  FileText
} from 'lucide-react';
import { translations } from '../i18n/translations';
import { exportToCsv } from '../utils/exportCsv';
import { cn } from '../lib/utils';

export default function InventorySessionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { inventorySessions, settings } = useStore();
  
  const session = inventorySessions.find(s => s.id === id);
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  if (!session) return null;

  const exportCSV = () => {
    const data = session.items.map(i => ({
      Product: i.productName,
      Variant: i.variantName,
      SKU: i.sku,
      System: i.systemStock,
      Counted: i.countedStock,
      Diff: i.difference,
      Value: i.differenceValue,
      Reason: i.reason || '—'
    }));
    exportToCsv(data, `${session.number}_details.csv`);
  };

  const printSession = () => window.print();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/inventory')} className="p-2 hover:bg-white rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
               {session.number}
            </h1>
            <div className="flex items-center gap-3 mt-1">
               <span className="text-[10px] font-black uppercase tracking-widest text-green-600 bg-green-50 px-2 py-0.5 rounded flex items-center gap-1">
                 <CheckCircle2 className="w-3 h-3" /> Approved
               </span>
               <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{session.date}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={printSession}
            className="p-2 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4" />
          </button>
          <button 
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm"
          >
            <Download className="w-4 h-4" />
            {t('export')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="md:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-black">
                      <TrendingDown className="w-6 h-6" />
                   </div>
                   <div>
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Financial Impact</div>
                      <div className={cn(
                        "text-xl font-black",
                        session.netValue >= 0 ? "text-green-600" : "text-red-600"
                      )}>
                        {session.netValue > 0 ? '+' : ''}{session.netValue.toLocaleString()} {settings.currency}
                      </div>
                   </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-50">
                   <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400 font-black uppercase tracking-widest">Category</span>
                      <span className="font-black text-gray-700">{session.category || 'Full Inventory'}</span>
                   </div>
                   <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400 font-black uppercase tracking-widest">Created By</span>
                      <span className="font-black text-gray-700">{session.createdBy}</span>
                   </div>
                   <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400 font-black uppercase tracking-widest">Approved By</span>
                      <span className="font-black text-gray-700">{session.approvedBy}</span>
                   </div>
                   <div className="flex justify-between items-center text-xs">
                      <span className="text-gray-400 font-black uppercase tracking-widest">Items Counts</span>
                      <span className="font-black text-gray-700">{session.productsCounted} / {session.items.length}</span>
                   </div>
                </div>
            </div>

            {session.notes && (
                <div className="bg-blue-950 p-8 rounded-3xl text-white shadow-2xl space-y-3">
                   <h3 className="text-xs font-black text-blue-300 uppercase tracking-widest flex items-center gap-2">
                      <FileText className="w-4 h-4" /> Internal Notes
                   </h3>
                   <p className="text-xs text-blue-100 leading-relaxed italic">"{session.notes}"</p>
                </div>
            )}
         </div>

         <div className="md:col-span-2 space-y-4">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
               <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                  <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Adjustment Results</h3>
               </div>
               <table className="w-full text-left border-collapse">
                  <thead className="bg-gray-50">
                     <tr className="border-b border-gray-100">
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Product</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">System</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Counted</th>
                        <th className="px-4 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Diff</th>
                        <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Impact</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                     {session.items.map(item => (
                        <tr key={item.id} className={cn(
                          "hover:bg-gray-50/50 transition-colors",
                          item.difference !== 0 ? "bg-red-50/10" : ""
                        )}>
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                                    <Package className="w-4 h-4" />
                                 </div>
                                 <div className="text-xs font-black text-gray-900">{item.productName}</div>
                              </div>
                           </td>
                           <td className="px-6 py-4 text-center text-xs font-bold text-gray-400">{item.systemStock}</td>
                           <td className="px-6 py-4 text-center text-xs font-black text-gray-700">{item.countedStock}</td>
                           <td className="px-4 py-4 text-center">
                              <span className={cn(
                                "text-[10px] font-black px-1.5 py-0.5 rounded",
                                item.difference > 0 ? "text-blue-600 bg-blue-50" : item.difference < 0 ? "text-red-600 bg-red-50" : "text-gray-400"
                              )}>
                                 {item.difference > 0 ? `+${item.difference}` : item.difference}
                              </span>
                           </td>
                           <td className="px-6 py-4 text-right">
                              <span className={cn(
                                "text-xs font-black",
                                item.difference > 0 ? "text-green-600" : item.difference < 0 ? "text-red-600" : "text-gray-400"
                              )}>
                                 {item.differenceValue > 0 ? '+' : ''}{item.differenceValue.toLocaleString()} {settings.currency}
                              </span>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
    </div>
  );
}
