import React, { useState, useMemo } from 'react';
import { useStore, StockMovement, Product } from '../store';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, History, ArrowRightLeft, FileDown, Plus, Minus, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { downloadCSV } from '../utils/exportCsv';

export default function Stock() {
  const navigate = useNavigate();
  const { products, stockMovements, adjustStock } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState<'inventory' | 'movements'>('inventory');

  // Adjust Stock Modal State
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [adjustTarget, setAdjustTarget] = useState<{product: Product, variantId: string} | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(0);
  const [adjustType, setAdjustType] = useState<StockMovement['type']>('set');
  const [adjustReason, setAdjustReason] = useState<StockMovement['reason']>('manual');
  const [adjustNote, setAdjustNote] = useState('');

  const inventoryRows = useMemo(() => {
    return products.flatMap(p => 
      p.variants.map(v => ({
        product: p,
        variant: v,
        status: v.stock === 0 ? 'out' : v.stock <= 5 ? 'low' : 'healthy',
        searchString: `${p.name} ${p.sku} ${v.sku} ${Object.values(v.attributes).join(' ')}`.toLowerCase()
      }))
    ).filter(row => {
      const matchSearch = row.searchString.includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || row.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [products, search, statusFilter]);

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;

    adjustStock(adjustTarget.product.id, adjustTarget.variantId, {
      type: adjustType,
      changeAmount: adjustAmount,
      reason: adjustReason,
      note: adjustNote,
      user: 'Admin Jamal'
    });
    
    toast.success('Stock adjusted successfully');
    setAdjustModalOpen(false);
    setAdjustAmount(0);
    setAdjustNote('');
    setAdjustTarget(null);
  };

  const openAdjust = (product: Product, variantId: string) => {
    setAdjustTarget({ product, variantId });
    setAdjustType('increase');
    setAdjustAmount(0);
    setAdjustReason('manual');
    setAdjustNote('');
    setAdjustModalOpen(true);
  };

  return (
    <div className="w-full h-full flex flex-col text-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Inventory Management</h1>
          <p className="text-xs text-gray-500 mt-1">Track levels, movements, and adjust stock directly.</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg flex flex-col flex-1 min-h-[500px]">
        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-4">
          <button 
            className={cn("px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors border-b-2", activeTab === 'inventory' ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-900')}
            onClick={() => setActiveTab('inventory')}
          >
            Inventory View
          </button>
          <button 
            className={cn("px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors border-b-2", activeTab === 'movements' ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-900')}
            onClick={() => setActiveTab('movements')}
          >
            Movement History
          </button>
        </div>

        {/* Dynamic Content */}
        {activeTab === 'inventory' ? (
          <>
            <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 items-center justify-between bg-gray-50/50">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search by name, SKU..." 
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                  />
                </div>
                <select 
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="py-1.5 px-3 text-xs bg-white border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="healthy">Healthy</option>
                  <option value="low">Low Stock</option>
                  <option value="out">Out of Stock</option>
                </select>
              </div>
              <button onClick={() => {
                downloadCSV('stock-inventory.csv', inventoryRows.map(r => ({ Product: r.product.name, SKU: r.variant.sku, Stock: r.variant.stock, status: r.status })));
                toast.success('Exported to CSV');
              }} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5">
                <FileDown className="w-4 h-4" /> Export CSV
              </button>
            </div>
            
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left text-xs align-middle">
                <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
                  <tr>
                    <th className="p-3 font-medium uppercase tracking-wider">Product / Variant</th>
                    <th className="p-3 font-medium uppercase tracking-wider">SKU</th>
                    <th className="p-3 font-medium uppercase tracking-wider text-right">Count</th>
                    <th className="p-3 font-medium uppercase tracking-wider">Status</th>
                    <th className="p-3 font-medium text-right uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {inventoryRows.map((row, idx) => (
                    <tr key={`${row.product.id}-${row.variant.id}`} className="hover:bg-gray-50">
                      <td className="p-3">
                        <div className="font-bold text-gray-900">{row.product.name}</div>
                        {Object.keys(row.variant.attributes).length > 0 && (
                          <div className="text-[10px] text-gray-500 mt-0.5 tracking-wide">
                            {Object.entries(row.variant.attributes).map(([k,v]) => `${k}: ${v}`).join(' / ')}
                          </div>
                        )}
                      </td>
                      <td className="p-3 font-mono text-[10px] text-gray-600">{row.variant.sku}</td>
                      <td className="p-3 text-right">
                        <span className={cn("text-sm object-tabular font-black", row.status === 'out' ? 'text-red-600' : row.status === 'low' ? 'text-orange-500' : 'text-gray-900')}>{row.variant.stock}</span>
                      </td>
                      <td className="p-3">
                         <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider", 
                           row.status === 'healthy' ? 'bg-green-100 text-green-700' :
                           row.status === 'low' ? 'bg-orange-100 text-orange-700' :
                           'bg-red-100 text-red-700'
                         )}>
                           {row.status === 'healthy' ? 'In Stock' : row.status === 'low' ? 'Low Stock' : 'Out of Stock'}
                         </span>
                      </td>
                      <td className="p-3 text-right">
                        <button onClick={() => openAdjust(row.product, row.variant.id)} className="text-[10px] uppercase font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-1 rounded hover:bg-blue-100">Adjust</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left text-xs align-middle">
              <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="p-3 font-medium uppercase tracking-wider">Date & Time</th>
                  <th className="p-3 font-medium uppercase tracking-wider">Action</th>
                  <th className="p-3 font-medium uppercase tracking-wider">Product ID / Variant Id</th>
                  <th className="p-3 font-medium uppercase tracking-wider text-right">Delta</th>
                  <th className="p-3 font-medium uppercase tracking-wider text-right">New Stock</th>
                  <th className="p-3 font-medium text-right uppercase tracking-wider">User</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stockMovements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-gray-400">
                      <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No stock movements recorded yet.</p>
                    </td>
                  </tr>
                ) : (
                  stockMovements.map(m => (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="p-3 text-gray-500 whitespace-nowrap">{new Date(m.date).toLocaleString()}</td>
                      <td className="p-3">
                         <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                           m.reason === 'sale' ? 'bg-blue-100 text-blue-700' :
                           m.reason === 'return' ? 'bg-green-100 text-green-700' :
                           m.reason === 'damage' ? 'bg-red-100 text-red-700' :
                           'bg-gray-100 text-gray-700'
                         )}>
                           {m.reason}
                         </span>
                      </td>
                      <td className="p-3 text-[10px] font-mono text-gray-500">
                        P: {m.productId} {m.variantId && <><br/>V: {m.variantId}</>}
                      </td>
                      <td className="p-3 text-right">
                        <span className={cn("font-bold text-[13px]", m.type === 'increase' ? 'text-green-600' : m.type === 'decrease' ? 'text-red-500' : 'text-gray-900')}>
                          {m.type === 'increase' ? `+${m.changeAmount}` : m.type === 'decrease' ? `-${m.changeAmount}` : `=${m.changeAmount}`}
                        </span>
                      </td>
                      <td className="p-3 text-right font-black text-gray-900">{m.newStock}</td>
                      <td className="p-3 text-right text-gray-500">{m.user}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {adjustModalOpen && adjustTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900 text-[13px]">Adjust Stock</h3>
              <button onClick={() => setAdjustModalOpen(false)} className="text-gray-400 hover:text-red-500"><X className="w-4 h-4"/></button>
            </div>
            
            <form onSubmit={handleAdjustSubmit} className="p-5 flex flex-col gap-4">
              <div className="bg-blue-50 border border-blue-100 p-3 rounded text-[11px] text-blue-900 font-medium">
                Target: {adjustTarget.product.name}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={() => setAdjustType('increase')} className={cn("py-2 border rounded font-semibold text-[11px] flex items-center justify-center gap-1", adjustType === 'increase' ? 'bg-green-50 border-green-500 text-green-700' : 'bg-white border-gray-300 text-gray-600')}>
                  <Plus className="w-3 h-3"/> Add
                </button>
                <button type="button" onClick={() => setAdjustType('decrease')} className={cn("py-2 border rounded font-semibold text-[11px] flex items-center justify-center gap-1", adjustType === 'decrease' ? 'bg-red-50 border-red-500 text-red-700' : 'bg-white border-gray-300 text-gray-600')}>
                  <Minus className="w-3 h-3"/> Sub
                </button>
                <button type="button" onClick={() => setAdjustType('set')} className={cn("py-2 border rounded font-semibold text-[11px] flex items-center justify-center gap-1", adjustType === 'set' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-gray-300 text-gray-600')}>
                   Set
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Amount</label>
                <input required type="number" min="0" value={adjustAmount} onChange={e => setAdjustAmount(parseInt(e.target.value) || 0)} className="w-full text-[13px] p-2 border border-gray-300 rounded outline-none font-mono" />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Reason</label>
                <select value={adjustReason} onChange={e => setAdjustReason(e.target.value as any)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none bg-white">
                  <option value="manual">Manual Adjustment</option>
                  <option value="damage">Damage / Loss</option>
                  <option value="return">Customer Return</option>
                  <option value="correction">Inventory Cycle Count</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Notes (Optional)</label>
                <input type="text" value={adjustNote} onChange={e => setAdjustNote(e.target.value)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none" placeholder="e.g., Found 2 extra in back..." />
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded text-xs font-bold hover:bg-blue-700 shadow flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4"/> Confirm Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
