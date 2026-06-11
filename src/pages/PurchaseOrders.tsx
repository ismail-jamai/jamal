import React, { useState } from 'react';
import { useStore, PurchaseOrder } from '../store';
import { 
  ClipboardList, 
  Search, 
  Plus, 
  Filter, 
  Trash2, 
  Edit, 
  Eye, 
  Download, 
  MoreVertical,
  Calendar,
  Truck,
  Banknote,
  Copy,
  Printer,
  XCircle,
  Clock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';
import { exportToCsv } from '../utils/exportCsv';

export default function PurchaseOrders() {
  const { purchaseOrders, suppliers, deletePurchaseOrder, duplicatePurchaseOrder, updatePurchaseOrder, settings } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const filteredOrders = purchaseOrders.filter(po => {
    const supplier = suppliers.find(s => s.id === po.supplierId);
    const matchSearch = po.number.toLowerCase().includes(search.toLowerCase()) || 
                       supplier?.companyName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || po.status === statusFilter;
    return matchSearch && matchStatus;
  }).map(po => ({
    ...po,
    supplierName: suppliers.find(s => s.id === po.supplierId)?.companyName || 'Unknown Supplier'
  }));

  const handleDelete = (id: string) => {
    if (window.confirm(t('confirmDelete'))) {
      deletePurchaseOrder(id);
      toast.success('PO deleted');
    }
  };

  const handleDuplicate = (id: string) => {
    duplicatePurchaseOrder(id);
    toast.success('PO duplicated as draft');
  };

  const handleCancel = (id: string) => {
    if (window.confirm('Cancel this purchase order?')) {
      updatePurchaseOrder(id, { status: 'cancelled' });
      toast.error('PO cancelled');
    }
  };

  const exportCSV = () => {
    const data = filteredOrders.map(po => ({
      PO_Number: po.number,
      Supplier: po.supplierName,
      Date: po.date,
      Items: po.items.length,
      Total: po.total,
      Paid: po.paidAmount,
      Balance: po.total - po.paidAmount,
      Status: po.status,
      Payment: po.paymentStatus
    }));
    exportToCsv(data, 'purchase_orders.csv');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-blue-600" />
            {t('purchaseOrders')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage your active and completed stock orders.</p>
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
            onClick={() => navigate('/purchase-orders/new')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {t('newPO')}
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder="Search PO # or supplier..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none rtl:pr-10 rtl:pl-4"
          />
        </div>
        <select 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-gray-50 border-none rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="sent">Sent</option>
          <option value="confirmed">Confirmed</option>
          <option value="partially_received">Partially Received</option>
          <option value="fully_received">Fully Received</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('poNumber')}</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('suppliers')}</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Total</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Payment</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredOrders.map(po => (
                <tr key={po.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="text-sm font-black text-blue-600 cursor-pointer hover:underline" onClick={() => navigate(`/purchase-orders/${po.id}`)}>
                      {po.number}
                    </div>
                    {po.expectedDate && (
                      <div className="text-[10px] text-gray-400 font-bold flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" /> Due: {po.expectedDate}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-gray-900">{po.supplierName}</div>
                    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{po.items.length} Items</div>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-gray-500">
                    {po.date}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-black text-gray-900">{po.total.toLocaleString()} {settings.currency}</div>
                    <div className="text-[10px] text-gray-400 font-bold">Owed: {(po.total - po.paidAmount).toLocaleString()}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                      po.paymentStatus === 'paid' ? "bg-green-100 text-green-700" :
                      po.paymentStatus === 'partially_paid' ? "bg-orange-100 text-orange-700" : "bg-red-100 text-red-700"
                    )}>
                      {po.paymentStatus.replace('_', ' ')}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className={cn(
                      "inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest leading-none",
                      po.status === 'fully_received' ? "bg-green-600 text-white shadow-sm" :
                      po.status === 'draft' ? "bg-gray-100 text-gray-500" :
                      po.status === 'sent' ? "bg-blue-100 text-blue-600" :
                      po.status === 'cancelled' ? "bg-red-50 text-red-400" :
                      "bg-blue-600 text-white"
                    )}>
                      {po.status.replace('_', ' ')}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                       {po.status === 'draft' && (
                         <button onClick={() => navigate(`/purchase-orders/${po.id}/edit`)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                            <Edit className="w-4 h-4" />
                         </button>
                       )}
                       <button onClick={() => handleDuplicate(po.id)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors" title="Duplicate">
                          <Copy className="w-4 h-4" />
                       </button>
                       {po.status !== 'cancelled' && po.status !== 'fully_received' && (
                         <button 
                           onClick={() => navigate('/receptions/new', { state: { poId: po.id } })} 
                           className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-blue-100 transition-all"
                         >
                            <Truck className="w-3.5 h-3.5" /> Receive
                         </button>
                       )}
                       <button onClick={() => navigate(`/purchase-orders/${po.id}`)} className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                          <Eye className="w-4 h-4" />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                   <td colSpan={7} className="py-20 text-center">
                      <ClipboardList className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                      <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No purchase orders found</p>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
