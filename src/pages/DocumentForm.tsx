import React, { useState, useEffect } from 'react';
import { useStore, BusinessDocument, DocumentLine, DocumentType, Product } from '../store';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Save, FileText, Plus, Trash2, Search, X, CheckCircle, Printer, MessageCircle, Mail, ArrowRightLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function DocumentForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const initialType = (searchParams.get('type') || 'quote') as DocumentType;
  
  const isNew = !id;
  const navigate = useNavigate();
  const { documents, saveDocument, customers, products, getNextDocumentNumber, settings } = useStore();

  const [formData, setFormData] = useState<Partial<BusinessDocument>>({
    type: initialType,
    number: getNextDocumentNumber(initialType),
    date: new Date().toISOString().split('T')[0],
    validityDate: '',
    customerId: '',
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    lines: [],
    deliveryFee: 0,
    status: 'draft',
    terms: 'Paiement à réception. Les marchandises voyagent aux risques et périls du destinataire.',
    internalNote: '',
    footerNote: 'Merci de votre confiance.'
  });

  const [productSearch, setProductSearch] = useState('');
  const [showProductPicker, setShowProductPicker] = useState(false);

  useEffect(() => {
    if (!isNew && id) {
      const existing = documents.find(d => d.id === id);
      if (existing) {
        setFormData(existing);
      } else {
        toast.error('Document not found');
        navigate('/documents');
      }
    } else {
      // Regenerate number based on chosen type if switched
      setFormData(prev => ({ ...prev, number: getNextDocumentNumber(prev.type as DocumentType) }));
    }
  }, [id, isNew, documents, getNextDocumentNumber, formData.type]);

  // Derived computations
  const subtotal = formData.lines?.reduce((acc, l) => acc + (l.unitPrice * l.quantity), 0) || 0;
  const totalLineDiscount = formData.lines?.reduce((acc, l) => acc + l.discount, 0) || 0;
  const preTax = subtotal - totalLineDiscount;
  const vatTotal = preTax * (settings.taxRate / 100);
  const total = preTax + vatTotal + (formData.deliveryFee || 0);

  const handleCustomerSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (!val) {
      setFormData(prev => ({ ...prev, customerId: '', customerName: '', customerPhone: '', customerAddress: '' }));
      return;
    }
    const c = customers.find(x => x.id === val);
    if (c) {
      setFormData(prev => ({ ...prev, customerId: c.id, customerName: c.name, customerPhone: c.phone, customerAddress: c.address }));
    }
  };

  const handleAddLine = (product: Product, variantId?: string) => {
    const v = variantId ? product.variants.find(x => x.id === variantId) : product.variants[0];
    if (!v) return;

    const newLine: DocumentLine = {
      id: `l-${Date.now()}`,
      productId: product.id,
      variantId: v.id,
      name: `${product.name} ${Object.values(v.attributes).join(' ')}`,
      quantity: 1,
      unitPrice: v.price,
      discount: 0,
      vat: settings.taxRate,
      total: v.price
    };
    setFormData(prev => ({ ...prev, lines: [...(prev.lines||[]), newLine] }));
    setShowProductPicker(false);
    setProductSearch('');
  };

  const handleLineChange = (lineId: string, field: keyof DocumentLine, value: any) => {
    setFormData(prev => {
      const newLines = prev.lines?.map(l => {
        if (l.id === lineId) {
          const updated = { ...l, [field]: value };
          updated.total = (updated.unitPrice * updated.quantity) - updated.discount;
          return updated;
        }
        return l;
      }) || [];
      return { ...prev, lines: newLines };
    });
  };

  const handleRemoveLine = (lineId: string) => {
    setFormData(prev => ({ ...prev, lines: prev.lines?.filter(l => l.id !== lineId) }));
  };

  const handleSave = (status: BusinessDocument['status'] = 'draft') => {
    if (!formData.customerName) return toast.error('Customer name is required');
    if (!formData.lines || formData.lines.length === 0) return toast.error('At least one product line is required');

    const finalDoc = {
      ...formData as BusinessDocument,
      id: isNew ? `doc-${Date.now()}` : id!,
      status,
      subtotal,
      totalDiscount: totalLineDiscount,
      vatTotal,
      total,
      paid: status === 'paid' ? total : 0,
    };

    saveDocument(finalDoc);
    toast.success(`Document ${isNew ? 'created' : 'updated'}`);
    navigate('/documents');
  };

  return (
    <div className="w-full h-full flex flex-col text-sm bg-gray-50 -m-5 p-5 overflow-auto">
      <div className="flex justify-between items-center mb-6 max-w-5xl mx-auto w-full">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/documents')} className="p-2 border border-gray-200 bg-white rounded-lg text-gray-500 hover:bg-gray-50 shadow-sm">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{isNew ? 'Create Document' : `Edit ${formData.number}`}</h1>
          </div>
        </div>
        <div className="flex gap-2">
          {(!isNew && formData.status === 'draft') && (
            <button onClick={() => handleSave('draft')} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded text-xs font-semibold hover:bg-gray-50">
              Save Draft
            </button>
          )}
          {isNew && (
             <button onClick={() => handleSave('draft')} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded text-xs font-semibold hover:bg-gray-50">
               Save as Draft
             </button>
          )}
          <button onClick={() => handleSave('sent')} className="bg-blue-600 text-white px-4 py-2 rounded text-xs font-semibold hover:bg-blue-700 shadow-sm">
             Save & Mark as Sent
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto w-full bg-white border border-gray-200 rounded-xl shadow-sm p-8">
        {/* Header Grid */}
        <div className="grid grid-cols-2 gap-8 border-b border-gray-200 pb-8 mb-8">
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Document Type</label>
              <select 
                disabled={!isNew}
                value={formData.type} 
                onChange={e => setFormData(prev => ({...prev, type: e.target.value as DocumentType}))} 
                className="w-full text-sm p-2 border border-gray-300 rounded outline-none font-medium bg-gray-50"
              >
                <option value="quote">Quote / Devis</option>
                <option value="invoice">Invoice / Facture</option>
                <option value="receipt">Receipt / Reçu</option>
                <option value="purchase_order">Purchase Order / BC</option>
                <option value="credit_note">Credit Note / Avoir</option>
              </select>
            </div>
            <div>
               <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Select Customer</label>
               <select value={formData.customerId || ''} onChange={handleCustomerSelect} className="w-full text-sm p-2 border border-gray-300 rounded outline-none">
                 <option value="">-- Manual Entry --</option>
                 {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
               </select>
            </div>
            {!formData.customerId && (
              <div className="space-y-2 p-3 bg-gray-50 border border-gray-200 rounded">
                <input value={formData.customerName} onChange={e=>setFormData(prev=>({...prev, customerName: e.target.value}))} placeholder="Customer Name" className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
                <input value={formData.customerPhone} onChange={e=>setFormData(prev=>({...prev, customerPhone: e.target.value}))} placeholder="Phone" className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
                <textarea value={formData.customerAddress} onChange={e=>setFormData(prev=>({...prev, customerAddress: e.target.value}))} placeholder="Address" rows={2} className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
              </div>
            )}
          </div>
          
          <div className="space-y-4 text-right">
             <div className="mb-6">
                <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">{formData.type?.replace('_', ' ')}</h2>
                <div className="text-gray-500 font-mono text-sm">#{formData.number}</div>
             </div>
             <div className="flex items-center justify-end gap-3">
               <label className="text-xs font-bold text-gray-500 uppercase">Date</label>
               <input type="date" value={formData.date?.split('T')[0]} onChange={e => setFormData(prev=>({...prev, date: e.target.value}))} className="text-sm p-2 border border-gray-300 rounded outline-none w-40" />
             </div>
             {formData.type === 'quote' && (
               <div className="flex items-center justify-end gap-3">
                 <label className="text-xs font-bold text-gray-500 uppercase">Valid Until</label>
                 <input type="date" value={formData.validityDate} onChange={e => setFormData(prev=>({...prev, validityDate: e.target.value}))} className="text-sm p-2 border border-gray-300 rounded outline-none w-40" />
               </div>
             )}
          </div>
        </div>

        {/* Lines Table */}
        <div className="mb-6">
          <table className="w-full text-left text-sm mb-3">
            <thead className="bg-gray-800 text-white border-b border-gray-800">
              <tr>
                <th className="p-3 font-medium w-full">Description</th>
                <th className="p-3 font-medium text-right w-24">Qty</th>
                <th className="p-3 font-medium text-right w-32">Unit Price</th>
                <th className="p-3 font-medium text-right w-24">Discount</th>
                <th className="p-3 font-medium text-right w-32">Total</th>
                <th className="p-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="border-b border-gray-200">
              {formData.lines?.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-6 text-gray-400 text-xs">No lines added. Click "Add Line" to search products or enter manually.</td></tr>
              ) : (
                formData.lines?.map((line, idx) => (
                  <tr key={line.id} className="border-b border-gray-50 hover:bg-gray-50 group">
                    <td className="p-2 relative">
                      <input type="text" value={line.name} onChange={e => handleLineChange(line.id, 'name', e.target.value)} className="w-full text-xs font-bold text-gray-900 bg-transparent border-none outline-none p-1" />
                    </td>
                    <td className="p-2">
                       <input type="number" value={line.quantity} onChange={e => handleLineChange(line.id, 'quantity', parseInt(e.target.value)||0)} className="w-full text-right text-xs p-1 border border-gray-200 rounded" />
                    </td>
                    <td className="p-2">
                       <input type="number" step="0.01" value={line.unitPrice} onChange={e => handleLineChange(line.id, 'unitPrice', parseFloat(e.target.value)||0)} className="w-full text-right text-xs p-1 border border-gray-200 rounded" />
                    </td>
                    <td className="p-2">
                       <input type="number" step="0.01" value={line.discount} onChange={e => handleLineChange(line.id, 'discount', parseFloat(e.target.value)||0)} className="w-full text-right text-xs p-1 border border-gray-200 rounded" />
                    </td>
                    <td className="p-2 text-right font-bold text-gray-900">
                      {(line.unitPrice * line.quantity - line.discount).toFixed(2)}
                    </td>
                    <td className="p-2 text-center">
                      <button onClick={() => handleRemoveLine(line.id)} className="text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-4 h-4"/></button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          
          <div className="relative">
            <button onClick={() => setShowProductPicker(true)} className="text-xs font-bold text-blue-600 flex items-center gap-1 hover:underline">
              <Plus className="w-4 h-4" /> Add Line from Products
            </button>
            <button 
              onClick={() => {
                const newLine: DocumentLine = { id: `m-${Date.now()}`, name: 'Custom Item', quantity: 1, unitPrice: 0, discount: 0, vat: settings.taxRate, total: 0 };
                setFormData(prev => ({ ...prev, lines: [...(prev.lines||[]), newLine] }));
              }} 
              className="mt-2 text-xs font-bold text-gray-500 flex items-center gap-1 hover:underline"
            >
              <Plus className="w-4 h-4" /> Add Manual Line
            </button>
            
            {showProductPicker && (
               <div className="absolute top-10 left-0 w-96 bg-white border border-gray-200 rounded-lg shadow-xl z-10 p-2">
                 <div className="flex justify-between items-center mb-2 px-1">
                   <input autoFocus type="text" placeholder="Search products..." value={productSearch} onChange={e=>setProductSearch(e.target.value)} className="w-full text-xs p-2 bg-gray-50 border border-gray-200 rounded outline-none" />
                   <button onClick={()=>setShowProductPicker(false)} className="ml-2 text-gray-400 hover:text-red-500"><X className="w-4 h-4"/></button>
                 </div>
                 <div className="max-h-60 overflow-y-auto">
                   {products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase())).map(p => (
                     <div key={p.id}>
                        {p.variants.length > 1 ? (
                          p.variants.map(v => (
                            <button key={v.id} onClick={() => handleAddLine(p, v.id)} className="w-full text-left p-2 hover:bg-gray-50 text-xs border-b border-gray-100 flex justify-between">
                              <span>{p.name} ({Object.values(v.attributes).join(' ')})</span>
                              <span className="font-bold">${v.price.toFixed(2)}</span>
                            </button>
                          ))
                        ) : (
                          <button onClick={() => handleAddLine(p)} className="w-full text-left p-2 hover:bg-gray-50 text-xs border-b border-gray-100 flex justify-between">
                            <span>{p.name}</span>
                            <span className="font-bold">${p.prices.store.toFixed(2)}</span>
                          </button>
                        )}
                     </div>
                   ))}
                 </div>
               </div>
            )}
          </div>
        </div>

        {/* Totals & Notes Grid */}
        <div className="grid grid-cols-2 gap-8">
          <div>
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Terms / Conditions</label>
              <textarea value={formData.terms} onChange={e=>setFormData(prev=>({...prev, terms: e.target.value}))} className="w-full text-xs p-2 border border-gray-200 rounded outline-none" rows={3}></textarea>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Internal Note (Hidden)</label>
              <textarea value={formData.internalNote} onChange={e=>setFormData(prev=>({...prev, internalNote: e.target.value}))} className="w-full text-xs p-2 border border-gray-200 bg-yellow-50 rounded outline-none" rows={2}></textarea>
            </div>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal HT</span>
                <span>{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-red-500">
                <span>Total Discount</span>
                <span>-{totalLineDiscount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>VAT ({settings.taxRate}%)</span>
                <span>{vatTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-gray-600">
                <span>Delivery Fee</span>
                <input type="number" value={formData.deliveryFee} onChange={e => setFormData(prev=>({...prev, deliveryFee: parseFloat(e.target.value)||0}))} className="w-24 text-right text-sm p-1 border border-gray-300 rounded outline-none bg-white"/>
              </div>
              <div className="flex justify-between font-black text-xl text-gray-900 pt-3 border-t border-gray-200 mt-2">
                <span>Total TTC</span>
                <span>{total.toFixed(2)} {settings.currency}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
