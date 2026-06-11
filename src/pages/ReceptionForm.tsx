import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useStore, PurchaseOrder, PurchaseReception, PurchaseReceptionItem } from '../store';
import { 
  ArrowLeft, 
  Save, 
  Truck, 
  ClipboardList, 
  Package, 
  CheckCircle2, 
  AlertCircle,
  FileText,
  User,
  Calendar,
  Hash
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';

export default function ReceptionForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { purchaseOrders, addReception, settings } = useStore();
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const poId = (location.state as any)?.poId;
  const po = purchaseOrders.find(p => p.id === poId);

  const [formData, setFormData] = useState<Partial<PurchaseReception>>({
    poId: poId || '',
    reference: '',
    receivedBy: 'Admin',
    items: []
  });

  useEffect(() => {
    if (po) {
      setFormData(prev => ({
        ...prev,
        items: po.items.map(item => ({
          productId: item.productId,
          variantId: item.variantId,
          orderedQty: item.quantity,
          receivedQty: item.quantity, // Default to full reception
          condition: 'good',
          note: ''
        }))
      }));
    }
  }, [po]);

  if (!po) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <ClipboardList className="w-12 h-12 text-gray-200 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-gray-400">Order not found</h2>
        <button onClick={() => navigate('/purchase-orders')} className="mt-4 text-blue-600 font-bold hover:underline">
          Select order from list
        </button>
      </div>
    );
  }

  const updateItem = (variantId: string, data: Partial<PurchaseReceptionItem>) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items?.map(item => 
        item.variantId === variantId ? { ...item, ...data } : item
      )
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.items || formData.items.length === 0) return;
    
    addReception(formData as any);
    toast.success('Stock received and inventory updated');
    navigate('/receptions');
  };

  return (
    <div className="max-w-5xl mx-auto pb-20 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/purchase-orders')}
            className="p-2 hover:bg-white rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
               Receive Stock Order
            </h1>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">PO #{po.number}</p>
          </div>
        </div>
        <button 
          onClick={handleSubmit}
          className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-2xl shadow-blue-200"
        >
          <Save className="w-4 h-4" />
          Confirm Reception
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl space-y-6">
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                 <Truck className="w-4 h-4" /> Transit Details
              </h2>
              
              <div className="space-y-4">
                 <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Delivery Note Ref</label>
                    <div className="relative">
                       <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                       <input 
                         type="text"
                         value={formData.reference}
                         onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                         placeholder="Supplier's BL #"
                         className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                       />
                    </div>
                 </div>
                 <div className="space-y-1.5">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Received By</label>
                    <div className="relative">
                       <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                       <input 
                         type="text"
                         value={formData.receivedBy}
                         onChange={(e) => setFormData({ ...formData, receivedBy: e.target.value })}
                         className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                       />
                    </div>
                 </div>
              </div>
           </div>
           
           <div className="bg-blue-600 p-6 rounded-3xl text-white shadow-xl space-y-4">
              <ClipboardList className="w-8 h-8 opacity-50" />
              <div>
                 <h3 className="font-black text-lg">Purchase Order Info</h3>
                 <p className="text-xs text-blue-100 mt-1 opacity-75">Verification step before stock entry.</p>
              </div>
              <div className="space-y-2 pt-2">
                 <div className="flex justify-between text-sm py-2 border-b border-white/10 uppercase font-bold tracking-widest">
                    <span className="opacity-60 text-[10px]">Supplier</span>
                    <span>{po.supplierId}</span>
                 </div>
                 <div className="flex justify-between text-sm py-2 border-b border-white/10 uppercase font-bold tracking-widest">
                    <span className="opacity-60 text-[10px]">Total Value</span>
                    <span>{po.total.toLocaleString()} {settings.currency}</span>
                 </div>
              </div>
           </div>
        </div>

        <div className="lg:col-span-2">
           <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
              <div className="px-8 py-6 border-b border-gray-50 bg-gray-50/20">
                 <h2 className="text-lg font-black text-gray-900 tracking-tight">Stock Item Check</h2>
              </div>
              
              <div className="divide-y divide-gray-50">
                 {formData.items?.map(item => {
                    const poItem = po.items.find(pi => pi.variantId === item.variantId);
                    return (
                       <div key={item.variantId} className="p-8 hover:bg-gray-50/50 transition-colors">
                          <div className="flex flex-col md:flex-row gap-6 md:items-center">
                             <div className="flex-1 space-y-1">
                                <div className="text-sm font-black text-gray-900">{poItem?.productName}</div>
                                <div className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{poItem?.variantName}</div>
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2 bg-gray-100 inline-block px-2 py-0.5 rounded">Ordered: {item.orderedQty}</div>
                             </div>
                             
                             <div className="flex flex-wrap items-center gap-6">
                                <div className="space-y-1.5 flex-1 min-w-[120px]">
                                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Qty Received</label>
                                   <input 
                                     type="number"
                                     max={item.orderedQty}
                                     value={item.receivedQty}
                                     onChange={(e) => updateItem(item.variantId, { receivedQty: parseInt(e.target.value) || 0 })}
                                     className={cn(
                                       "w-24 px-3 py-2 bg-white border rounded-xl text-sm font-black focus:ring-2 focus:ring-blue-500 outline-none",
                                       item.receivedQty < item.orderedQty ? "border-orange-200 text-orange-600" : "border-gray-100"
                                     )}
                                   />
                                </div>
                                <div className="space-y-1.5 flex-1 min-w-[140px]">
                                   <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Condition</label>
                                   <select 
                                     value={item.condition}
                                     onChange={(e) => updateItem(item.variantId, { condition: e.target.value as any })}
                                     className={cn(
                                       "w-full px-3 py-2 bg-white border rounded-xl text-xs font-black focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer",
                                       item.condition === 'good' ? "border-green-100 text-green-600" : "border-red-100 text-red-600"
                                     )}
                                   >
                                      <option value="good">Good</option>
                                      <option value="damaged">Damaged</option>
                                      <option value="missing">Missing</option>
                                   </select>
                                </div>
                             </div>
                          </div>
                          
                          <div className="mt-4 pt-4 border-t border-dashed border-gray-100">
                             <div className="relative">
                                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-300" />
                                <input 
                                  type="text"
                                  value={item.note}
                                  onChange={(e) => updateItem(item.variantId, { note: e.target.value })}
                                  placeholder="Observation note (optional)..."
                                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border-none rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                             </div>
                          </div>
                       </div>
                    );
                 })}
              </div>
              
              <div className="p-8 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
                 <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    Verify each item condition
                 </div>
                 <div className="flex items-center gap-4 text-sm font-black">
                    <span className="text-gray-400">Items Count: {formData.items?.length}</span>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
