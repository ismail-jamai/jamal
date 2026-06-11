import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useStore, PurchaseOrder, PurchaseOrderItem, Product, Variant } from '../store';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  Search, 
  Calculator, 
  Truck, 
  User, 
  Calendar, 
  FileText,
  CreditCard,
  X,
  Package,
  PlusCircle,
  Clock,
  MapPin,
  Banknote,
  Percent
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';

export default function PurchaseOrderForm() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { 
    purchaseOrders, 
    suppliers, 
    products, 
    addPurchaseOrder, 
    updatePurchaseOrder, 
    settings 
  } = useStore();
  
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const [formData, setFormData] = useState<Partial<PurchaseOrder>>({
    supplierId: (location.state as any)?.supplierId || '',
    date: new Date().toISOString().split('T')[0],
    expectedDate: '',
    items: [],
    subtotal: 0,
    totalDiscount: 0,
    totalVat: 0,
    total: 0,
    status: 'draft',
    deliveryAddress: settings.storeAddress,
    notes: '',
    paymentTerms: '',
    deliveryTerms: ''
  });

  const [searchProduct, setSearchProduct] = useState('');
  const [showProductSearch, setShowProductSearch] = useState(false);

  useEffect(() => {
    if (id) {
      const existing = purchaseOrders.find(po => po.id === id);
      if (existing) {
        setFormData(existing);
      }
    }
  }, [id, purchaseOrders]);

  const calculateTotals = (items: PurchaseOrderItem[]) => {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const totalDiscount = items.reduce((sum, item) => sum + item.discount, 0);
    const totalVat = items.reduce((sum, item) => sum + item.vat, 0);
    const total = subtotal - totalDiscount + totalVat;
    
    setFormData(prev => ({ ...prev, items, subtotal, totalDiscount, totalVat, total }));
  };

  const addItem = (product: Product, variant: Variant) => {
    const newItem: PurchaseOrderItem = {
      id: `item-${Date.now()}`,
      productId: product.id,
      variantId: variant.id,
      productName: product.name,
      variantName: Object.values(variant.attributes).join(' ') || 'Default',
      quantity: 1,
      unitCost: variant.costPrice || 0,
      discount: 0,
      vat: 0,
      total: variant.costPrice || 0
    };
    
    const newItems = [...(formData.items || []), newItem];
    calculateTotals(newItems);
    setShowProductSearch(false);
    setSearchProduct('');
  };

  const removeItem = (itemId: string) => {
    const newItems = (formData.items || []).filter(i => i.id !== itemId);
    calculateTotals(newItems);
  };

  const updateItem = (itemId: string, data: Partial<PurchaseOrderItem>) => {
    const newItems = (formData.items || []).map(item => {
      if (item.id === itemId) {
        const updated = { ...item, ...data };
        updated.total = updated.quantity * updated.unitCost;
        return updated;
      }
      return item;
    });
    calculateTotals(newItems);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.supplierId || !formData.items?.length) {
      toast.error('Please select a supplier and add at least one item');
      return;
    }

    if (id) {
      updatePurchaseOrder(id, formData);
      toast.success('Purchase order updated');
    } else {
      addPurchaseOrder(formData as any);
      toast.success('Purchase order created successfully');
    }
    navigate('/purchase-orders');
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchProduct.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchProduct.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto pb-20 space-y-6">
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
              {id ? 'Edit Purchase Order' : 'New Purchase Order'}
            </h1>
            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Stock Procurement</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSubmit}
            className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-2xl shadow-blue-200"
          >
            <Save className="w-4 h-4" />
            {id ? 'Update PO' : 'Save Order'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Header Info */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-8">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                   <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest leading-none flex items-center gap-1.5 mb-2">
                        <Truck className="w-3.5 h-3.5" /> {t('suppliers')} Selection
                      </label>
                      <select 
                        required
                        value={formData.supplierId}
                        onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
                      >
                         <option value="">Select Supplier...</option>
                         {suppliers.map(sup => (
                           <option key={sup.id} value={sup.id}>{sup.companyName} ({sup.name})</option>
                         ))}
                      </select>
                   </div>
                   <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest leading-none flex items-center gap-1.5 mb-2">
                        <MapPin className="w-3.5 h-3.5" /> Delivery Address
                      </label>
                      <textarea 
                        value={formData.deliveryAddress}
                        onChange={(e) => setFormData({ ...formData, deliveryAddress: e.target.value })}
                        rows={2}
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                      />
                   </div>
                </div>

                <div className="space-y-4">
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                         <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                            <Calendar className="w-3.5 h-3.5" /> Order Date
                         </label>
                         <input 
                           type="date"
                           value={formData.date}
                           onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                           className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                         />
                      </div>
                      <div className="space-y-1.5">
                         <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mb-2 text-blue-600">
                            <Clock className="w-3.5 h-3.5" /> Expected
                         </label>
                         <input 
                           type="date"
                           value={formData.expectedDate}
                           onChange={(e) => setFormData({ ...formData, expectedDate: e.target.value })}
                           className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                         />
                      </div>
                   </div>
                   <div className="space-y-1.5">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
                        <Banknote className="w-3.5 h-3.5" /> {t('paymentTerms')}
                      </label>
                      <input 
                        type="text"
                        value={formData.paymentTerms}
                        onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                        placeholder="e.g. Net 30, COD..."
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                   </div>
                </div>
             </div>
          </div>

          {/* Product Lines */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
             <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                <h2 className="text-lg font-black text-gray-900 tracking-tight">Order Line Items</h2>
                <div className="relative">
                  <button 
                    onClick={() => setShowProductSearch(!showProductSearch)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                  >
                     <Plus className="w-4 h-4" /> Add Product
                  </button>
                  
                  {showProductSearch && (
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-100 shadow-2xl rounded-2xl p-4 z-50">
                       <div className="relative mb-4">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <input 
                            autoFocus
                            type="text"
                            placeholder="Search products..."
                            value={searchProduct}
                            onChange={(e) => setSearchProduct(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500"
                          />
                       </div>
                       <div className="max-h-64 overflow-y-auto space-y-1 pt-1 pr-1 custom-scrollbar">
                          {filteredProducts.map(p => (
                             <div key={p.id} className="space-y-1 pb-2 mb-2 border-b border-gray-50 last:border-0 last:mb-0 last:pb-0">
                                <div className="text-xs font-black text-gray-900 truncate">{p.name}</div>
                                <div className="space-y-1">
                                   {p.variants.map(v => (
                                      <button 
                                        key={v.id}
                                        onClick={() => addItem(p, v)}
                                        className="w-full px-3 py-2 text-left hover:bg-blue-50 rounded-lg text-[10px] flex items-center justify-between group transition-colors"
                                      >
                                         <span className="text-gray-500">{Object.values(v.attributes).join(' ') || 'Default'}</span>
                                         <span className="font-black text-blue-600 opacity-0 group-hover:opacity-100">+ Add</span>
                                      </button>
                                   ))}
                                </div>
                             </div>
                          ))}
                          {filteredProducts.length === 0 && (
                             <div className="text-center py-4 text-xs text-gray-400 italic">No products found</div>
                          )}
                       </div>
                    </div>
                  )}
                </div>
             </div>

             <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                   <thead>
                      <tr className="bg-gray-50/50">
                         <th className="px-8 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Product / Variant</th>
                         <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">Qty</th>
                         <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Unit Cost</th>
                         <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Total</th>
                         <th className="px-8 py-4"></th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50 px-8">
                      {formData.items?.map(item => (
                        <tr key={item.id} className="group hover:bg-gray-50/30 transition-colors">
                           <td className="px-8 py-4">
                              <div className="text-sm font-bold text-gray-800">{item.productName}</div>
                              <div className="text-[10px] font-black text-blue-600/60 uppercase tracking-widest">{item.variantName}</div>
                           </td>
                           <td className="px-6 py-4">
                              <div className="flex items-center justify-center">
                                 <input 
                                   type="number"
                                   min="1"
                                   value={item.quantity}
                                   onChange={(e) => updateItem(item.id, { quantity: parseInt(e.target.value) || 0 })}
                                   className="w-16 px-2 py-1 bg-gray-50 border border-gray-100 rounded-lg text-center text-sm font-black focus:ring-2 focus:ring-blue-500 outline-none"
                                 />
                              </div>
                           </td>
                           <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                 <input 
                                   type="number"
                                   step="0.01"
                                   value={item.unitCost}
                                   onChange={(e) => updateItem(item.id, { unitCost: parseFloat(e.target.value) || 0 })}
                                   className="w-24 px-2 py-1 bg-gray-50 border border-gray-100 rounded-lg text-right text-sm font-black focus:ring-2 focus:ring-blue-500 outline-none"
                                 />
                                 <span className="text-[10px] font-bold text-gray-400">{settings.currency}</span>
                              </div>
                           </td>
                           <td className="px-6 py-4 text-right">
                              <div className="text-sm font-black text-gray-900">{item.total.toLocaleString()} {settings.currency}</div>
                           </td>
                           <td className="px-8 py-4 text-right">
                              <button 
                                onClick={() => removeItem(item.id)}
                                className="p-2 text-gray-300 hover:text-red-500 transition-colors"
                              >
                                 <Trash2 className="w-4 h-4" />
                              </button>
                           </td>
                        </tr>
                      ))}
                      {(!formData.items || formData.items.length === 0) && (
                        <tr>
                           <td colSpan={5} className="py-20 text-center">
                              <Package className="w-12 h-12 text-gray-100 mx-auto mb-4" />
                              <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">No products added for this order</p>
                              <button onClick={() => setShowProductSearch(true)} className="mt-4 text-blue-600 font-black text-[10px] uppercase tracking-widest hover:underline">
                                 Search products to add
                              </button>
                           </td>
                        </tr>
                      )}
                   </tbody>
                </table>
             </div>
          </div>
        </div>

        {/* Totals Sidebar */}
        <div className="space-y-6">
           <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                 <Calculator className="w-4 h-4" /> Order Totals
              </h2>
              
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 font-medium">Subtotal HT</span>
                    <span className="font-bold text-gray-900">{formData.subtotal?.toLocaleString()} {settings.currency}</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 font-medium">Extra Discount</span>
                    <div className="flex items-center gap-2">
                       <input 
                         type="number"
                         value={formData.totalDiscount}
                         onChange={(e) => setFormData({ ...formData, totalDiscount: parseFloat(e.target.value) || 0 })}
                         className="w-20 px-2 py-1 bg-gray-50 border border-gray-100 rounded-lg text-right text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                       />
                       <span className="text-xs text-gray-400">{settings.currency}</span>
                    </div>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-1">
                       <span className="text-gray-500 font-medium">TVA ({settings.taxRate}%)</span>
                       {/* Simplified VAT check for now */}
                    </div>
                    <span className="font-bold text-gray-900">{formData.totalVat?.toLocaleString()} {settings.currency}</span>
                 </div>
                 
                 <div className="pt-6 border-t border-gray-100">
                    <div className="flex justify-between items-end mb-1">
                       <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Payable TTC</span>
                       <span className="text-3xl font-black text-blue-600 leading-none">
                          {((formData.total || 0) - (formData.totalDiscount || 0)).toLocaleString()}
                       </span>
                    </div>
                    <div className="text-[10px] text-right font-bold text-gray-400 uppercase tracking-widest mt-1">
                       Currency: {settings.currency}
                    </div>
                 </div>
              </div>
           </div>

           <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                 <FileText className="w-4 h-4" /> Internal Notes
              </h2>
              <textarea 
                rows={4}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Optional notes for internal use or supplier instructions..."
                className="w-full px-5 py-4 bg-gray-50 border-none rounded-3xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              />
           </div>
        </div>
      </div>
    </div>
  );
}
