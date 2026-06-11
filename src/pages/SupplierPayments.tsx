import React, { useState, useEffect } from 'react';
import { useStore, SupplierPayment, Supplier, PurchaseOrder } from '../store';
import { 
  Banknote, 
  Search, 
  Plus, 
  Filter, 
  Trash2, 
  Download, 
  MoreVertical,
  Calendar,
  Truck,
  ClipboardList,
  ChevronRight,
  ArrowRight,
  CheckCircle2,
  XCircle,
  FileText,
  History,
  LayoutGrid
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';
import { exportToCsv } from '../utils/exportCsv';

export default function SupplierPayments() {
  const navigate = useNavigate();
  const location = useLocation();
  const { suppliers, purchaseOrders, supplierPayments, addSupplierPayment, settings } = useStore();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState('');
  
  const initialSupplierId = (location.state as any)?.supplierId || '';

  const [formData, setFormData] = useState<Partial<SupplierPayment>>({
    supplierId: initialSupplierId,
    poId: '',
    amount: 0,
    method: 'cash',
    reference: '',
    note: '',
    user: 'Admin'
  });

  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  useEffect(() => {
    if (initialSupplierId) setShowAddModal(true);
  }, [initialSupplierId]);

  const filteredPayments = supplierPayments.filter(p => {
    const supplier = suppliers.find(s => s.id === p.supplierId);
    return supplier?.companyName.toLowerCase().includes(search.toLowerCase()) || 
           p.reference?.toLowerCase().includes(search.toLowerCase());
  }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.supplierId || !formData.amount) {
      toast.error('Supplier and Amount are required');
      return;
    }
    
    addSupplierPayment(formData as any);
    toast.success('Payment recorded successfully');
    setShowAddModal(false);
    setFormData({
      supplierId: '',
      poId: '',
      amount: 0,
      method: 'cash',
      reference: '',
      note: '',
      user: 'Admin'
    });
  };

  const exportCSV = () => {
    const data = filteredPayments.map(p => {
      const supplier = suppliers.find(s => s.id === p.supplierId);
      return {
        Date: p.date,
        Supplier: supplier?.companyName || 'Unknown',
        Amount: p.amount,
        Method: p.method,
        Reference: p.reference,
        Note: p.note
      };
    });
    exportToCsv(data, 'supplier_payments.csv');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Banknote className="w-6 h-6 text-blue-600" />
            {t('supplierPayments')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Track payments issued to your wholesale partners.</p>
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
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-2xl shadow-blue-200"
          >
            <Plus className="w-4 h-4" />
            Record Payment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Stats Column */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl space-y-6">
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                 <History className="w-4 h-4" /> Stats
              </h2>
              <div className="space-y-4">
                 <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                    <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Total Paid (Month)</div>
                    <div className="text-xl font-black text-blue-700">
                      {supplierPayments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()} {settings.currency}
                    </div>
                 </div>
                 <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100 font-mono">
                    <div className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Unpaid Balance</div>
                    <div className="text-xl font-black text-orange-700">
                       {suppliers.reduce((sum, s) => sum + s.balance, 0).toLocaleString()} {settings.currency}
                    </div>
                 </div>
              </div>
           </div>

           <div className="bg-gray-900 p-8 rounded-3xl text-white shadow-2xl space-y-6">
              <PlusCircleIcon className="w-10 h-10 text-blue-400" />
              <div>
                 <h3 className="text-xl font-black leading-tight">Supplier Accounts</h3>
                 <p className="text-xs text-gray-400 mt-1">Keep your credit score healthy with your partners.</p>
              </div>
              <button 
                onClick={() => navigate('/suppliers')}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-colors shadow-xl shadow-blue-900/50"
              >
                Manage Suppliers
              </button>
           </div>
        </div>

        {/* Main List Column */}
        <div className="lg:col-span-3 space-y-4">
           <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text"
                  placeholder="Search by supplier or reference..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none rtl:pr-10 rtl:pl-4"
                />
             </div>
           </div>

           <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead>
                      <tr className="bg-gray-50/50 border-b border-gray-100">
                         <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date / ID</th>
                         <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Supplier</th>
                         <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Method</th>
                         <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Reference</th>
                         <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Amount</th>
                         <th className="px-8 py-4"></th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50 font-medium tracking-tight">
                      {filteredPayments.map(pay => {
                        const sup = suppliers.find(s => s.id === pay.supplierId);
                        const po = purchaseOrders.find(p => p.id === pay.poId);
                        return (
                          <tr key={pay.id} className="hover:bg-gray-50/30 transition-colors">
                             <td className="px-8 py-4">
                                <div className="text-sm font-black text-gray-900">{pay.date.split('T')[0]}</div>
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{pay.id.slice(-8)}</div>
                             </td>
                             <td className="px-6 py-4">
                                <div className="text-sm font-bold text-gray-800">{sup?.companyName}</div>
                                {po && <div className="text-[10px] font-black text-blue-600 uppercase tracking-widest">PO: {po.number}</div>}
                             </td>
                             <td className="px-6 py-4">
                                <div className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-black uppercase tracking-widest leading-none">
                                   {pay.method}
                                </div>
                             </td>
                             <td className="px-6 py-4">
                                <div className="text-xs font-bold text-gray-500">{pay.reference || '—'}</div>
                             </td>
                             <td className="px-6 py-4 text-right">
                                <div className="text-sm font-black text-green-600">-{pay.amount.toLocaleString()} {settings.currency}</div>
                             </td>
                             <td className="px-8 py-4 text-right">
                                <button className="p-2 text-gray-300 hover:text-blue-600 transition-colors">
                                   <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                                </button>
                             </td>
                          </tr>
                        );
                      })}
                      {filteredPayments.length === 0 && (
                        <tr>
                           <td colSpan={6} className="py-20 text-center">
                              <Banknote className="w-12 h-12 text-gray-100 mx-auto mb-4" />
                              <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">No payments recorded</p>
                           </td>
                        </tr>
                      )}
                   </tbody>
                </table>
             </div>
           </div>
        </div>
      </div>

      {/* Add Payment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
           <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden scale-in">
              <form onSubmit={handleSubmit}>
                 <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center">
                          <Banknote className="w-6 h-6" />
                       </div>
                       <div>
                          <h2 className="text-xl font-black text-gray-900 tracking-tight">Record Supplier Payment</h2>
                          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Accounting entry</p>
                       </div>
                    </div>
                    <button type="button" onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                       <XCircle className="w-6 h-6 text-gray-300" />
                    </button>
                 </div>

                 <div className="p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Select Supplier</label>
                          <select 
                            required
                            value={formData.supplierId}
                            onChange={(e) => setFormData({ ...formData, supplierId: e.target.value, poId: '' })}
                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                          >
                             <option value="">Select Supplier...</option>
                             {suppliers.map(s => <option key={s.id} value={s.id}>{s.companyName}</option>)}
                          </select>
                       </div>
                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center justify-between">
                             <span>Link to PO</span>
                             <span className="text-[8px] font-bold text-gray-300">(Optional)</span>
                          </label>
                          <select 
                            value={formData.poId}
                            onChange={(e) => setFormData({ ...formData, poId: e.target.value })}
                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                            disabled={!formData.supplierId}
                          >
                             <option value="">Not linked to PO</option>
                             {purchaseOrders
                               .filter(p => p.supplierId === formData.supplierId && p.paymentStatus !== 'paid')
                               .map(po => (
                                 <option key={po.id} value={po.id}>{po.number} (Bal: {(po.total - po.paidAmount).toLocaleString()})</option>
                               ))
                             }
                          </select>
                       </div>
                    </div>

                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount to Pay</label>
                        <div className="relative">
                          <Banknote className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                          <input 
                            required
                            type="number"
                            step="0.01"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
                            className="w-full pl-12 pr-4 py-4 bg-blue-50 text-blue-700 border-none rounded-2xl text-xl font-black focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Payment Method</label>
                          <select 
                            value={formData.method}
                            onChange={(e) => setFormData({ ...formData, method: e.target.value as any })}
                            className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                          >
                             <option value="cash">Cash</option>
                             <option value="transfer">Bank Transfer</option>
                             <option value="cheque">Cheque</option>
                             <option value="other">Other</option>
                          </select>
                       </div>
                       <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Reference / Check #</label>
                          <input 
                             type="text"
                             value={formData.reference}
                             onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                             placeholder="REF123456"
                             className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                       </div>
                    </div>

                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Note</label>
                       <div className="relative">
                          <FileText className="absolute left-4 top-4 w-4 h-4 text-gray-400" />
                          <textarea 
                            rows={2}
                            value={formData.note}
                            onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                            placeholder="Add memo..."
                          />
                       </div>
                    </div>
                 </div>

                 <div className="p-8 bg-gray-50 border-t border-gray-100 flex gap-4">
                    <button 
                      type="button" 
                      onClick={() => setShowAddModal(false)}
                      className="flex-1 py-4 text-sm font-bold text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="flex-1 py-4 bg-blue-600 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-xl shadow-blue-200"
                    >
                      Confirm Payment
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
}

function PlusCircleIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" /><path d="M8 12h8" /><path d="M12 8v8" />
    </svg>
  );
}
