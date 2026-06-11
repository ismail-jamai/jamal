import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore, MarketplaceOrder } from '../store';
import { ArrowLeft, Package, Clock, ShieldAlert, CheckCircle, XCircle, Truck, Printer, Search, AlertTriangle, Key } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { useTranslation } from '../hooks/useTranslation';

export default function MarketplaceOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, updateOrderStatus, adjustStock } = useStore();
  const { t, language } = useTranslation();
  
  const order = useMemo(() => orders.find(o => o.id === id), [orders, id]);

  const [rejectReason, setRejectReason] = useState('');
  const [rejectModal, setRejectModal] = useState(false);
  
  const [trackingModal, setTrackingModal] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState(order?.trackingNumber || '');
  const [carrier, setCarrier] = useState(order?.carrier || 'amanah');

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-4">
        <Package className="w-12 h-12 text-gray-300" />
        <h2 className="text-xl font-bold">{t('orderNotFound')}</h2>
        <button onClick={() => navigate('/marketplace')} className="text-blue-600 hover:underline text-sm font-bold uppercase tracking-tighter">{t('goBack')}</button>
      </div>
    );
  }

  const handleConfirm = () => {
    // Reserve stock conceptually (decrease stock)
    order.items.forEach(item => {
      adjustStock(item.productId, item.variantId, {
        type: 'decrease',
        changeAmount: item.quantity,
        reason: 'sale',
        note: `Marketplace reserved ${order.number}`,
        user: 'System'
      });
    });
    updateOrderStatus(order.id, 'confirmed', 'Order confirmed. Stock reserved.', 'Admin');
    toast.success(t('success'));
  };

  const handleReject = () => {
    if (!rejectReason) {
      toast.error(t('error'));
      return;
    }
    // If it was previously confirmed, return stock
    if (order.status === 'confirmed' || order.status === 'preparing') {
      order.items.forEach(item => {
        adjustStock(item.productId, item.variantId, {
          type: 'increase',
          changeAmount: item.quantity,
          reason: 'correction',
          note: `Marketplace rejected ${order.number} - stock return`,
          user: 'System'
        });
      });
    }
    updateOrderStatus(order.id, 'cancelled', `Order rejected: ${rejectReason}`, 'Admin');
    setRejectModal(false);
    toast.error(t('cancelled'));
  };

  const handleMarkPreparing = () => {
    updateOrderStatus(order.id, 'preparing', 'Started preparation', 'Admin');
    toast.success(t('success'));
  };

  const handleSaveTracking = () => {
    if (!trackingNumber) {
      toast.error(t('error'));
      return;
    }
    updateOrderStatus(order.id, 'shipped', `Marked as shipped. Tracking: ${trackingNumber}`, 'Admin', { trackingNumber, carrier });
    setTrackingModal(false);
    toast.success(t('success'));
  };

  const handleMarkDelivered = () => {
    updateOrderStatus(order.id, 'delivered', 'Order successfully delivered', 'Admin');
    // Note: in a real system we'd update wallet balance here via a dedicated KPI func
    toast.success(t('success'));
  };

  const printLabel = () => {
    const w = window.open('', '_blank');
    if (w) {
      w.document.write(`
        <html>
        <head>
          <style>
            body { font-family: sans-serif; padding: 20px; width: 400px; margin: 0 auto; border: 1px dashed #ccc; }
            .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
            .logo { font-size: 24px; font-weight: 900; letter-spacing: -1px; }
            .barcode { height: 60px; background: #eee; margin: 20px 0; text-align: center; line-height: 60px; font-family: monospace; font-size: 20px; letter-spacing: 5px; border: 1px solid #000;}
            .info { margin-bottom: 10px; font-size: 14px; }
            .items { margin-top: 20px; border-top: 1px dashed #ccc; padding-top: 10px; }
            h3 { margin: 0 0 5px 0; font-size: 16px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">MARKETPLACE PLATFORM</div>
            <div style="font-size:12px;margin-top:5px;">Fulfilled by Platform Supplier</div>
          </div>
          <div class="info"><strong>Order ID:</strong> ${order.number}</div>
          <div class="info"><strong>Destination:</strong> ${order.items.length > 0 ? 'Casablanca (Zone A)' : 'Standard'}</div>
          <div class="barcode">|||| | | ||| | || | |||</div>
          <div class="items">
            <h3>Items (${order.items.reduce((a,b)=>a+b.quantity, 0)} total)</h3>
            ${order.items.map(i => `<div style="font-size:12px; margin-bottom:4px;">- ${i.quantity}x ${i.productName}</div>`).join('')}
          </div>
          <div style="margin-top: 30px; font-size:10px; text-align:center; color:#666;">
            Do not include internal supplier invoices inside the package.
          </div>
          <script>window.print();window.close();</script>
        </body>
        </html>
      `);
    }
  };

  return (
    <div className="w-full h-full flex flex-col text-sm -m-5 p-5 bg-gray-50 overflow-auto">
      <div className="max-w-5xl mx-auto w-full flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 border border-gray-200 bg-white rounded-lg text-gray-500 hover:bg-gray-50 shadow-sm transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">{t('order')} {order.number}</h1>
            <div className="flex gap-2 items-center mt-1 text-[10px]">
              <span className="bg-gray-200 text-gray-700 px-2 py-0.5 rounded font-black uppercase tracking-widest">{t(order.status)}</span>
              <span className="text-gray-400 font-bold">{t('received')}: {new Date(order.date).toLocaleString(language)}</span>
            </div>
          </div>
        </div>

        {/* Notice */}
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl flex gap-4 text-blue-800 shadow-sm">
          <ShieldAlert className="w-6 h-6 shrink-0 text-blue-600" />
          <div className="text-xs leading-relaxed">
            <strong className="block mb-1 text-sm">{t('privacyEnforced')}</strong>
            {t('privacyNotice')}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="col-span-1 md:col-span-2 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
              <div className="p-4 border-b border-gray-100 bg-white flex justify-between items-center">
                <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('orderItems')}</h2>
                <span className="font-black text-gray-900 bg-gray-50 px-3 py-1 rounded-full text-[11px] border border-gray-100">{t('supplierSplit')}: {order.supplierAmount.toFixed(2)} DH</span>
              </div>
              <div className="p-0 overflow-x-auto">
                <table className="w-full text-left text-xs align-middle">
                  <thead className="bg-gray-50 text-gray-400 border-b border-gray-100">
                    <tr>
                      <th className="p-3 font-bold uppercase tracking-tight">{t('product')}</th>
                      <th className="p-3 font-bold uppercase tracking-tight">{t('variant')}</th>
                      <th className="p-3 font-bold text-center uppercase tracking-tight">{t('qty')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {order.items.map((i, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50">
                        <td className="p-3 font-bold text-gray-900">{i.productName}</td>
                        <td className="p-3 text-gray-500 font-medium">{i.variantName}</td>
                        <td className="p-3 font-black text-center text-blue-600 bg-blue-50/20">{i.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col p-6">
               <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 border-b border-gray-50 pb-3">{t('statusTimeline')}</h2>
               <div className="relative pl-6 space-y-8 before:absolute before:inset-y-0 before:left-[11px] before:w-0.5 before:bg-gray-100">
                 {order.timeline.map((tAction, idx) => (
                   <div key={tAction.id} className="relative">
                     <div className="absolute -left-8 top-1 w-3 h-3 bg-white border-2 border-blue-500 rounded-full z-10 shadow-sm" />
                     <div className="text-xs font-bold text-gray-900">{tAction.action}</div>
                     <div className="text-[10px] text-gray-400 mt-1 font-medium">{new Date(tAction.date).toLocaleString(language)} • {tAction.user}</div>
                   </div>
                 ))}
               </div>
            </div>
          </div>

          <div className="col-span-1 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-5">
               <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-3">{t('prepDeadlines')}</h2>
               <div>
                  <div className="flex items-center gap-2 text-red-500 font-black mb-1 uppercase text-[10px] tracking-tight">
                    <Clock className="w-4 h-4" /> {t('dropOffDeadline')}
                  </div>
                  <div className="text-sm font-black text-gray-900">{new Date(order.deadline).toLocaleString(language)}</div>
               </div>
               {order.instructions && (
                 <div className="pt-4 border-t border-gray-50">
                    <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">{t('internalInstructions')}</div>
                    <p className="text-xs text-blue-700 bg-blue-50 p-3 rounded-lg border border-blue-100 font-medium leading-relaxed italic">"{order.instructions}"</p>
                 </div>
               )}
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-3">
               <h2 className="text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 pb-3">{t('actions')}</h2>
               
               {order.status === 'new' && (
                 <div className="grid grid-cols-2 gap-2">
                   <button onClick={handleConfirm} className="bg-blue-600 text-white py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-blue-700 shadow-sm transition-all"><CheckCircle className="w-4 h-4"/> {t('confirm')}</button>
                   <button onClick={()=>setRejectModal(true)} className="bg-white border border-red-100 text-red-600 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-red-50 transition-all"><XCircle className="w-4 h-4"/> {t('reject')}</button>
                 </div>
               )}

               {order.status === 'confirmed' && (
                 <button onClick={handleMarkPreparing} className="w-full bg-orange-500 text-white py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-orange-600 shadow-sm transition-all"><Package className="w-4 h-4"/> {t('markPreparing')}</button>
               )}

               {(order.status === 'preparing' || order.status === 'confirmed') && (
                  <button onClick={printLabel} className="w-full bg-gray-900 text-white py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-black border border-transparent shadow-sm transition-all"><Printer className="w-4 h-4"/> {t('printLabel')}</button>
               )}

               {order.status === 'preparing' && (
                  <button onClick={()=>setTrackingModal(true)} className="w-full bg-blue-600 text-white py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-blue-700 shadow-sm transition-all"><Truck className="w-4 h-4"/> {t('shipAddTracking')}</button>
               )}

               {order.status === 'shipped' && (
                  <button onClick={handleMarkDelivered} className="w-full bg-green-600 text-white py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 hover:bg-green-700 shadow-sm transition-all"><CheckCircle className="w-4 h-4"/> {t('markDelivered')}</button>
               )}

               <button onClick={()=>window.location.href=`mailto:support@platform.com?subject=Order Support: ${order.number}`} className="w-full py-2.5 bg-gray-50 text-gray-500 border border-gray-200 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-gray-100 transition-all flex items-center justify-center gap-1.5">
                 {t('contactSupport')}
               </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col border border-gray-100">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-black text-gray-900 text-xs uppercase tracking-widest flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-red-500"/> {t('reject')} {t('order')}</h3>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">{t('rejectReason')}</label>
                <select value={rejectReason} onChange={e=>setRejectReason(e.target.value)} className="w-full text-xs p-3 border border-gray-200 rounded-xl outline-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-red-100 transition-all font-bold">
                  <option value="">{t('selectReason')}</option>
                  <option value="out_of_stock">{t('outOfStock')}</option>
                  <option value="pricing_error">{t('pricingError')}</option>
                  <option value="cannot_fulfill">{t('cannotFulfill')}</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={()=>setRejectModal(false)} className="flex-1 py-3 text-gray-500 bg-gray-100 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all">{t('cancel')}</button>
                <button type="button" onClick={handleReject} className="flex-1 bg-red-600 text-white py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-700 shadow-lg shadow-red-100 transition-all">OK</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tracking Modal */}
      {trackingModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col border border-gray-100">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-black text-gray-900 text-xs uppercase tracking-widest flex items-center gap-2"><Truck className="w-4 h-4 text-blue-500"/> {t('shipAddTracking')}</h3>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">{t('carrier')}</label>
                <select value={carrier} onChange={e=>setCarrier(e.target.value)} className="w-full text-xs p-3 border border-gray-200 rounded-xl outline-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all font-bold">
                  <option value="amanah">Amanah</option>
                  <option value="aramex">Aramex</option>
                  <option value="catil">Catil</option>
                  <option value="platform">Platform Fleet</option>
                </select>
              </div>
               <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">{t('trackingNumber')}</label>
                <input type="text" value={trackingNumber} onChange={e=>setTrackingNumber(e.target.value)} placeholder="e.g. TR-20239..." className="w-full text-xs p-3 border border-gray-200 rounded-xl outline-none bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all font-mono font-bold" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={()=>setTrackingModal(false)} className="flex-1 py-3 text-gray-500 bg-gray-100 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all">{t('cancel')}</button>
                <button type="button" onClick={handleSaveTracking} className="flex-1 bg-blue-600 text-white py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all">{t('saveMarkShipped')}</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
