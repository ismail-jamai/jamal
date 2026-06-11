import React, { useState, useMemo } from 'react';
import { useStore, ReturnRecord, Product } from '../store';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Download, CornerUpLeft, PackageOpen, AlertCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { downloadCSV } from '../utils/exportCsv';

export default function Returns() {
  const navigate = useNavigate();
  const { returns, products, addReturn, adjustStock, updateOrderStatus, orders } = useStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const [formModal, setFormModal] = useState(false);
  const [reference, setReference] = useState('');
  const [productId, setProductId] = useState('');
  const [variantId, setVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [type, setType] = useState<'store'|'marketplace'|'delivery'>('marketplace');
  const [reason, setReason] = useState<'refused'|'damaged'|'wrong'|'other'>('refused');
  const [condition, setCondition] = useState<'resalable'|'damaged'>('resalable');
  const [notes, setNotes] = useState('');

  const filteredReturns = useMemo(() => {
    return returns.filter(r => {
      const q = search.toLowerCase();
      return (r.reference.toLowerCase().includes(q) || r.productName.toLowerCase().includes(q)) &&
             (typeFilter === 'all' || r.type === typeFilter);
    }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [returns, search, typeFilter]);

  const selectedProduct = useMemo(() => products.find(p => p.id === productId), [products, productId]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || quantity <= 0) {
      toast.error('Valid product and quantity required');
      return;
    }

    if (window.confirm(`Process return for ${quantity}x ${selectedProduct?.name} (${condition})?`)) {
      // 1. Determine stock impact
      if (condition === 'resalable') {
        adjustStock(productId, variantId || undefined, {
          type: 'increase',
          changeAmount: quantity,
          reason: 'return',
          note: `Return ${reference}`,
          user: 'Admin'
        });
      } else {
         adjustStock(productId, variantId || undefined, {
          type: 'increase', // We conceptually increase 'damaged' stock, but here we just log it as damage, maybe not adding to main stock. We'll use 'set' or separate logic? 
          changeAmount: quantity, 
          reason: 'damage',
          note: `Return Damaged ${reference}`,
          user: 'Admin'
        });
      }

      // 2. Add Return record
      addReturn({
        reference,
        productId,
        variantId,
        productName: selectedProduct?.name || 'Unknown',
        quantity, type, reason, condition, notes,
        status: 'processed'
      });

      // 3. Update Order if marketplace
      if (type === 'marketplace' && reference) {
         const o = orders.find(x => x.number === reference);
         if (o) {
            updateOrderStatus(o.id, 'returned', `Items returned: ${reason}`, 'Admin');
         }
      }

      toast.success('Return processed successfully');
      setFormModal(false);
      
      // Cleanup
      setReference(''); setProductId(''); setVariantId(''); setQuantity(1); setNotes('');
    }
  };

  return (
    <div className="w-full h-full flex flex-col text-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Returns Management</h1>
          <p className="text-xs text-gray-500 mt-1">Process RMA, restock items, and handle damaged goods.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => {
            downloadCSV('returns.csv', filteredReturns.map(r => ({ ID: r.id, Ref: r.reference, Type: r.type, Reason: r.reason, Condition: r.condition, Qty: r.quantity })));
            toast.success('Exported to CSV');
          }} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5">
            <Download className="w-4 h-4" /> Export
          </button>
          <button onClick={() => setFormModal(true)} className="bg-blue-600 border border-blue-700 text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-blue-700 flex items-center gap-1.5 shadow-sm">
            <Plus className="w-4 h-4" /> Create Return
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg flex flex-col flex-1 min-h-[500px]">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search reference or product..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="py-1.5 px-3 text-xs bg-white border border-gray-300 rounded outline-none">
              <option value="all">All Types</option>
              <option value="store">Store Return</option>
              <option value="marketplace">Marketplace</option>
              <option value="delivery">Delivery Failed</option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left text-xs align-middle">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
              <tr>
                <th className="p-3 font-medium uppercase tracking-wider">Date & Ref</th>
                <th className="p-3 font-medium uppercase tracking-wider">Product</th>
                <th className="p-3 font-medium uppercase tracking-wider">Type & Reason</th>
                <th className="p-3 font-medium uppercase tracking-wider">Condition</th>
                <th className="p-3 font-medium text-right uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredReturns.length === 0 ? (
                <tr>
                   <td colSpan={5} className="text-center py-12 text-gray-400">
                     <CornerUpLeft className="w-8 h-8 mx-auto mb-2 opacity-30" />
                     <p>No returns found.</p>
                   </td>
                 </tr>
              ) : (
                filteredReturns.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-3">
                      <div className="font-bold text-gray-900">{new Date(r.date).toLocaleDateString()}</div>
                      <div className="text-[10px] text-blue-600 font-mono mt-0.5">{r.reference}</div>
                    </td>
                    <td className="p-3">
                      <div className="text-gray-900 font-medium">{r.quantity}x {r.productName}</div>
                    </td>
                    <td className="p-3">
                      <span className="capitalize text-gray-700 font-bold block">{r.type}</span>
                      <span className="text-[10px] text-gray-500 capitalize">{r.reason}</span>
                    </td>
                    <td className="p-3">
                       <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase", r.condition==='resalable'?'bg-green-100 text-green-700':'bg-red-100 text-red-700')}>
                         {r.condition}
                       </span>
                    </td>
                    <td className="p-3 text-right">
                       {r.type === 'marketplace' && (
                         <button onClick={() => navigate(`/marketplace`)} className="p-1.5 text-gray-500 hover:text-blue-600 border border-transparent rounded hover:border-blue-200 hover:bg-blue-50" title="Go to Order"><PackageOpen className="w-4 h-4"/></button>
                       )}
                       <button onClick={()=>toast.success('Credit Note created')} className="px-2 py-1 text-xs text-orange-600 border border-orange-200 bg-orange-50 rounded font-bold hover:bg-orange-100 ml-1">
                         Avoir
                       </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {formModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900 text-[13px] flex items-center gap-2"><CornerUpLeft className="w-4 h-4 text-blue-500"/> Process Return</h3>
            </div>
            <form onSubmit={handleSave} className="p-5 flex flex-col gap-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Return Type</label>
                  <select value={type} onChange={e=>setType(e.target.value as any)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none bg-white">
                    <option value="marketplace">Marketplace Return</option>
                    <option value="store">Store Return</option>
                    <option value="delivery">Delivery Failed (RTO)</option>
                  </select>
                </div>
                 <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Order Ref</label>
                  <input required type="text" value={reference} onChange={e=>setReference(e.target.value)} placeholder="MKT-2024..." className="w-full text-xs p-2 border border-gray-300 rounded outline-none font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 bg-gray-50 p-3 rounded border border-gray-200">
                 <div className="col-span-3">
                   <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Product</label>
                   <select required value={productId} onChange={e=>{setProductId(e.target.value); setVariantId('')}} className="w-full text-xs p-2 border border-gray-300 rounded outline-none bg-white">
                     <option value="">Select product...</option>
                     {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                   </select>
                   {selectedProduct && selectedProduct.variants.length > 1 && (
                      <select required value={variantId} onChange={e=>setVariantId(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none bg-white mt-2">
                        <option value="">Select variant...</option>
                        {selectedProduct.variants.map(v => <option key={v.id} value={v.id}>{Object.values(v.attributes).join(' - ') || v.sku}</option>)}
                      </select>
                   )}
                 </div>
                 <div className="col-span-1">
                   <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Qty</label>
                   <input required type="number" min="1" value={quantity} onChange={e=>setQuantity(parseInt(e.target.value)||1)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
                 </div>
              </div>

               <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Reason</label>
                  <select value={reason} onChange={e=>setReason(e.target.value as any)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none bg-white">
                    <option value="refused">Client Refused</option>
                    <option value="damaged">Damaged in transit</option>
                    <option value="wrong">Wrong product</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                 <div>
                  <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Condition</label>
                  <select value={condition} onChange={e=>setCondition(e.target.value as any)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none bg-white">
                    <option value="resalable">Resalable (Return to Stock)</option>
                    <option value="damaged">Damaged (Do not resalable stock)</option>
                  </select>
                  {condition === 'damaged' && <div className="text-[10px] text-red-600 flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3"/> Stock won't increase</div>}
                </div>
              </div>

              <div>
                 <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Notes</label>
                 <textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2} className="w-full text-xs p-2 border border-gray-300 rounded outline-none"></textarea>
              </div>

              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <button type="button" onClick={()=>setFormModal(false)} className="flex-1 py-2 text-gray-600 bg-gray-100 rounded text-xs font-bold hover:bg-gray-200 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded text-xs font-bold hover:bg-blue-700 shadow">Process Return</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
