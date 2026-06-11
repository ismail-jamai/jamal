import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore, PurchaseOrder } from '../store';
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Truck, 
  Calendar, 
  MapPin, 
  Clock, 
  ClipboardList,
  Banknote,
  CheckCircle2,
  AlertCircle,
  Hash,
  ChevronRight,
  Package,
  User
} from 'lucide-react';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';

export default function PurchaseOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { purchaseOrders, suppliers, settings } = useStore();
  
  const po = purchaseOrders.find(p => p.id === id);
  const supplier = suppliers.find(s => s.id === po?.supplierId);
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  if (!po) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <ClipboardList className="w-12 h-12 text-gray-200 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-gray-400">Order not found</h2>
        <button onClick={() => navigate('/purchase-orders')} className="mt-4 text-blue-600 font-bold hover:underline">
          Go back to list
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto pb-20 space-y-6 print:pb-0">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/purchase-orders')}
            className="p-2 hover:bg-white rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">PO Details</h1>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Ref: {po.number}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          {po.status === 'draft' && (
            <button 
              onClick={() => navigate(`/purchase-orders/${po.id}/edit`)}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
            >
              Edit PO
            </button>
          )}
          {po.status !== 'cancelled' && po.status !== 'fully_received' && (
            <button 
              onClick={() => navigate('/receptions/new', { state: { poId: po.id } })}
              className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg text-sm font-bold hover:bg-green-700 transition-colors shadow-sm"
            >
              <Truck className="w-4 h-4" />
              Receive Stock
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden print:shadow-none print:border-none">
        {/* Banner Section */}
        <div className="p-10 flex flex-col md:flex-row justify-between gap-8 border-b border-gray-100 bg-gray-50/20">
           <div className="space-y-4">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-blue-100">
                 J
              </div>
              <div>
                 <h2 className="text-xl font-black text-gray-900">{settings.storeName}</h2>
                 <p className="text-sm text-gray-500 max-w-xs">{settings.storeAddress}</p>
              </div>
           </div>
           
           <div className="text-right space-y-4">
              <div>
                 <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Purchase Order</h2>
                 <p className="text-sm font-bold text-blue-600 mt-1"># {po.number}</p>
              </div>
              <div className="space-y-1">
                 <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Order Date</div>
                 <div className="text-sm font-black text-gray-900">{po.date}</div>
              </div>
           </div>
        </div>

        <div className="p-10 grid grid-cols-1 md:grid-cols-2 gap-12 border-b border-gray-100">
           {/* Supplier Section */}
           <div className="space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                 <Truck className="w-4 h-4" /> From Supplier
              </h3>
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
                 <div className="text-lg font-black text-gray-900">{supplier?.companyName}</div>
                 <div className="space-y-1 text-sm text-gray-500">
                    <p className="flex items-center gap-2 font-medium"><User className="w-4 h-4 text-gray-300" /> {supplier?.name}</p>
                    <p className="flex items-center gap-2 font-medium underline decoration-gray-200 cursor-pointer"><MapPin className="w-4 h-4 text-gray-300" /> {supplier?.address}</p>
                    <p className="flex items-center gap-2 font-medium"><Clock className="w-4 h-4 text-gray-300" /> {supplier?.paymentTerms}</p>
                 </div>
              </div>
           </div>

           {/* Terms Section */}
           <div className="space-y-4">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                 <MapPin className="w-4 h-4" /> Ship To
              </h3>
              <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
                 <div className="text-lg font-black text-gray-900">Main Warehouse</div>
                 <div className="space-y-1 text-sm text-gray-500">
                    <p className="font-medium leading-relaxed">{po.deliveryAddress || settings.storeAddress}</p>
                    <div className="flex items-center gap-4 pt-2">
                       <div className="space-y-1">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Expected Date</span>
                          <span className="text-sm font-black text-gray-900">{po.expectedDate || '—'}</span>
                       </div>
                       <div className="space-y-1">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Terms</span>
                          <span className="text-sm font-black text-gray-900">{po.deliveryTerms || 'FOB Destination'}</span>
                       </div>
                    </div>
                 </div>
              </div>
           </div>
        </div>

        {/* Status Bar */}
        <div className="px-10 py-6 border-b border-gray-100 flex flex-wrap items-center gap-8">
           <div className="space-y-1">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Order Status</span>
              <div className={cn(
                "inline-flex items-center px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest",
                po.status === 'fully_received' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"
              )}>
                 {po.status.replace('_', ' ')}
              </div>
           </div>
           <div className="space-y-1">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Payment Status</span>
              <div className={cn(
                "inline-flex items-center px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest",
                po.paymentStatus === 'paid' ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
              )}>
                 {po.paymentStatus.replace('_', ' ')}
              </div>
           </div>
           <div className="h-10 w-px bg-gray-100 hidden md:block"></div>
           <div className="space-y-1">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Paid Amount</span>
              <div className="text-sm font-black text-gray-900">{po.paidAmount.toLocaleString()} {settings.currency}</div>
           </div>
           <div className="space-y-1">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Balance Due</span>
              <div className="text-sm font-black text-red-600">{(po.total - po.paidAmount).toLocaleString()} {settings.currency}</div>
           </div>
        </div>

        {/* Table Section */}
        <div className="overflow-x-auto">
           <table className="w-full text-left border-collapse">
              <thead>
                 <tr className="bg-gray-50/50">
                    <th className="px-10 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">SKU / Item</th>
                    <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Quantity</th>
                    <th className="px-6 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Unit Price</th>
                    <th className="px-10 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Total</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-medium">
                 {po.items.map(item => (
                    <tr key={item.id}>
                       <td className="px-10 py-6">
                          <div className="text-sm font-black text-gray-900">{item.productName}</div>
                          <div className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-widest">{item.variantName}</div>
                       </td>
                       <td className="px-6 py-6 text-center">
                          <span className="text-sm font-black text-gray-700">{item.quantity}</span>
                       </td>
                       <td className="px-6 py-6 text-right">
                          <span className="text-sm font-bold text-gray-500">{item.unitCost.toLocaleString()} {settings.currency}</span>
                       </td>
                       <td className="px-10 py-6 text-right">
                          <span className="text-sm font-black text-gray-900">{item.total.toLocaleString()} {settings.currency}</span>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>

        {/* Totals Section */}
        <div className="p-10 bg-gray-50/30 flex justify-end">
           <div className="w-80 space-y-4">
              <div className="flex justify-between items-center text-sm">
                 <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Subtotal HT</span>
                 <span className="font-bold text-gray-900">{po.subtotal.toLocaleString()} {settings.currency}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                 <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">TVA ({settings.taxRate}%)</span>
                 <span className="font-bold text-gray-900">{po.totalVat.toLocaleString()} {settings.currency}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                 <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Discount</span>
                 <span className="font-bold text-red-500">-{po.totalDiscount.toLocaleString()} {settings.currency}</span>
              </div>
              <div className="pt-6 border-t border-gray-200">
                 <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-[#111827] uppercase tracking-widest">Total TTC</span>
                    <span className="text-2xl font-black text-blue-600">{po.total.toLocaleString()} {settings.currency}</span>
                 </div>
              </div>
           </div>
        </div>

        {po.notes && (
          <div className="p-10 border-t border-gray-100 bg-white">
             <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Order Notes / Instructions</h3>
             <p className="text-sm text-gray-600 leading-relaxed italic">"{po.notes}"</p>
          </div>
        )}
      </div>

      <div className="flex justify-center gap-6 text-gray-300 text-[10px] font-black uppercase tracking-widest print:hidden">
         <span>Authorized Signature</span>
         <span className="opacity-50">••••••••••••••••••••••••••••</span>
         <span>Company Seal</span>
      </div>
    </div>
  );
}
