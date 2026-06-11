import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore, InventoryItem } from '../store';
import { 
  ArrowLeft, 
  CheckCircle2, 
  AlertTriangle, 
  Info,
  ChevronDown,
  ChevronUp,
  FileText,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Scale,
  Settings,
  History,
  Check
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { useTranslation } from '../hooks/useTranslation';

export default function InventoryReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { inventorySessions, updateInventorySession, approveInventoryAdjustments, settings } = useStore();
  const { t, language } = useTranslation();
  
  const session = inventorySessions.find(s => s.id === id);

  useEffect(() => {
    if (!session || session.status !== 'pending_review') {
      // If approved, we might still want to view it, but this screen is specifically for Review & Approve
      if (session?.status !== 'approved') navigate('/inventory');
    }
  }, [session, navigate]);

  if (!session) return null;

  const itemsWithDiff = session.items.filter(i => i.difference !== 0);

  const handleReasonChange = (item: InventoryItem, reason: InventoryItem['reason']) => {
    const updatedItems = session.items.map(it => 
       it.id === item.id ? { ...it, reason } : it
    );
    updateInventorySession(session.id, { items: updatedItems });
  };

  const handleNoteChange = (item: InventoryItem, note: string) => {
    const updatedItems = session.items.map(it => 
       it.id === item.id ? { ...it, note } : it
    );
    updateInventorySession(session.id, { items: updatedItems });
  };

  const handleApprove = () => {
    // Check if reasons are set for all losses
    const missingReasons = itemsWithDiff.some(i => i.difference < 0 && !i.reason);
    if (missingReasons) {
      toast.error(t('specifyReasons'));
      return;
    }

    if (window.confirm(t('confirmAdjustment'))) {
      approveInventoryAdjustments(session.id, 'Admin Account');
      toast.success(t('success'));
      navigate('/inventory');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
         <div className="flex items-center gap-4">
            <button onClick={() => navigate('/inventory')} className="p-2 hover:bg-white rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-gray-500" />
            </button>
            <div>
               <h1 className="text-2xl font-black text-gray-900 tracking-tight">{t('review')}</h1>
               <div className="flex items-center gap-3 mt-1">
                  <span className="text-sm text-gray-500 font-bold uppercase tracking-wider">{session.number}</span>
                  <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                    {t('needsApproval')}
                  </span>
               </div>
            </div>
         </div>
         <button 
           onClick={handleApprove}
           disabled={session.status === 'approved'}
           className={cn(
             "flex items-center gap-2 px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-xl",
             session.status === 'approved' 
               ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
               : "bg-green-600 text-white hover:bg-green-700 shadow-green-100"
           )}
         >
           <ShieldCheck className="w-4 h-4" />
           {session.status === 'approved' ? t('adjustedApproved') : t('approveAdjustments')}
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="md:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-8">
               <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> {t('comparisonSummary')}
               </h3>

               <div className="space-y-4">
                  <div className="flex justify-between items-center">
                     <div className="flex items-center gap-2 text-sm text-gray-600 font-bold">
                        <Scale className="w-4 h-4 text-blue-500" /> {t('countAccuracy')}
                     </div>
                     <span className="text-lg font-black text-gray-900">
                        {Math.round(((session.items.length - session.differencesFound) / session.items.length) * 100)}%
                     </span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                     <div 
                       className="h-full bg-blue-600 rounded-full transition-all" 
                       style={{ width: `${((session.items.length - session.differencesFound) / session.items.length) * 100}%` }}
                     />
                  </div>

                  <div className="pt-4 border-t border-gray-50 flex justify-between items-center text-sm">
                     <span className="text-gray-500 font-bold">{t('totalGainValue')}</span>
                     <span className="font-black text-green-600">+{session.totalGainValue.toLocaleString(language)} {settings.currency}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-gray-500 font-bold">{t('totalLossValue')}</span>
                     <span className="font-black text-red-600">-{session.totalLossValue.toLocaleString(language)} {settings.currency}</span>
                  </div>
                  <div className="pt-4 border-t border-gray-50 flex justify-between items-baseline">
                     <span className="text-xs font-black text-gray-900 uppercase tracking-widest">{t('netValueImpact')}</span>
                     <span className={cn(
                       "text-2xl font-black",
                       session.netValue > 0 ? "text-green-600" : session.netValue < 0 ? "text-red-600" : "text-gray-900"
                     )}>
                       {session.netValue > 0 ? '+' : ''}{session.netValue.toLocaleString(language)} <span className="text-xs">{settings.currency}</span>
                     </span>
                  </div>
               </div>
            </div>

            <div className="bg-orange-950 p-8 rounded-3xl text-white shadow-2xl relative overflow-hidden group">
               <div className="absolute top-0 right-0 w-32 h-32 bg-orange-600 blur-[80px] opacity-20 -mr-16 -mt-16 group-hover:opacity-40 transition-opacity"></div>
               <AlertTriangle className="w-10 h-10 text-orange-400 mb-6" />
               <h3 className="text-xl font-black leading-tight mb-2">{t('finalReview')}</h3>
               <p className="text-xs text-gray-400 leading-relaxed italic">"{t('finalReviewNotice')}"</p>
            </div>
         </div>

          <div className="md:col-span-2 space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
               <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('discrepancies')} ({itemsWithDiff.length})</span>
               <div className="flex gap-2">
                   <div className="flex items-center gap-1.5 px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-[9px] font-black uppercase tracking-widest">
                      <TrendingUp className="w-3 h-3" /> {t('surplus')}: {session.items.filter(i => i.status === 'surplus').length}
                   </div>
                   <div className="flex items-center gap-1.5 px-2 py-1 bg-red-50 text-red-700 rounded-lg text-[9px] font-black uppercase tracking-widest">
                      <TrendingDown className="w-3 h-3" /> {t('deficit')}: {session.items.filter(i => i.status === 'deficit').length}
                   </div>
               </div>
            </div>

            {itemsWithDiff.map(item => (
               <div key={item.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                     <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center font-black",
                          item.difference > 0 ? "bg-blue-50 text-blue-600" : "bg-red-50 text-red-600"
                        )}>
                           {item.difference > 0 ? `+${item.difference}` : item.difference}
                        </div>
                        <div>
                           <h4 className="font-black text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{item.productName}</h4>
                           <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                             {item.sku} • {item.variantName}
                           </div>
                        </div>
                     </div>
                     <div className="text-right">
                        <div className={cn(
                          "text-sm font-black",
                          item.difference > 0 ? "text-blue-600" : "text-red-600"
                        )}>
                          {item.differenceValue > 0 ? '+' : ''}{item.differenceValue.toLocaleString(language)} {settings.currency}
                        </div>
                        <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">{t('valueDifference')}</div>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">{t('adjustmentReason')}</label>
                        <select 
                           value={item.reason || ''}
                           onChange={(e) => handleReasonChange(item, e.target.value as any)}
                           className={cn(
                             "w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-xs font-black outline-none appearance-none cursor-pointer",
                             !item.reason && item.difference < 0 ? "ring-1 ring-red-300 bg-red-50/20" : ""
                           )}
                        >
                           <option value="">{t('selectReason')}</option>
                           <option value="normal_loss">{t('normalLoss')}</option>
                           <option value="theft">{t('theft')}</option>
                           <option value="damage">{t('damage')}</option>
                           <option value="expired">{t('expired')}</option>
                           <option value="counting_error">{t('countingError')}</option>
                           <option value="supplier_error">{t('supplierError')}</option>
                           <option value="other">{t('otherUnknown')}</option>
                        </select>
                     </div>
                     <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">{t('internalContext')}</label>
                        <input 
                           type="text"
                           value={item.note || ''}
                           onChange={(e) => handleNoteChange(item, e.target.value)}
                           placeholder={t('incidentDescription')}
                           className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-xs font-medium outline-none"
                        />
                     </div>
                  </div>
               </div>
            ))}

            {itemsWithDiff.length === 0 && (
               <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-gray-200">
                  <CheckCircle2 className="w-12 h-12 text-green-200 mx-auto mb-4" />
                  <p className="text-sm font-black text-gray-400 uppercase tracking-widest text-center">{t('perfectCount')}</p>
               </div>
            )}
         </div>
      </div>
    </div>
  );
}
