import React, { useState, useMemo } from 'react';
import { useStore, Product } from '../store';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Search, Filter, Download, Upload, MoreHorizontal, Archive, Trash2, Edit, AlertCircle, Eye, EyeOff, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { useTranslation } from '../hooks/useTranslation';

export default function Products() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { products, bulkArchiveProducts, bulkDeleteProducts, setProducts, archiveProduct, deleteProduct, updateProduct } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Derive filtered list
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [products, search, statusFilter]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedIds(new Set(filteredProducts.map(p => p.id)));
    else setSelectedIds(new Set());
  };

  const handleSelectOne = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleBulkArchive = () => {
    if (selectedIds.size === 0) return;
    bulkArchiveProducts(Array.from(selectedIds));
    toast.success(`Archived ${selectedIds.size} products`);
    setSelectedIds(new Set());
  };

  const handleBulkDelete = () => {
    if (selectedIds.size === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedIds.size} products?`)) {
      bulkDeleteProducts(Array.from(selectedIds));
      toast.success(`Deleted ${selectedIds.size} products`);
      setSelectedIds(new Set());
    }
  };

  const exportCSV = () => {
    const header = 'ID,Name,SKU,Status,Marketplace\n';
    const rows = products.map(p => `${p.id},"${p.name}",${p.sku},${p.status},${p.marketplacePublished}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products_export.csv';
    a.click();
    toast.success('Exported products to CSV');
  };

  const handleDuplicate = (p: Product) => {
    const copy = { ...p, id: `p-${Date.now()}`, name: `${p.name} (Copy)`, sku: `${p.sku}-COPY` };
    useStore.getState().addProduct(copy);
    toast.success('Product duplicated');
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">{t('products')}</h1>
          <p className="text-xs text-gray-500 mt-1">{t('productsDescription')}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-medium hover:bg-gray-50 flex items-center gap-1.5">
            <Download className="w-4 h-4" /> {t('export')}
          </button>
          <button className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-medium hover:bg-gray-50 flex items-center gap-1.5" onClick={() => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.csv';
            input.onchange = (e: any) => {
               if(e.target.files?.length) toast.success(t('success'));
            };
            input.click();
          }}>
            <Upload className="w-4 h-4" /> {t('import')}
          </button>
          <button onClick={() => navigate('/products/new')} className="bg-blue-600 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-blue-700 flex items-center gap-1.5">
            <PlusCircle className="w-4 h-4" /> {t('addProduct')}
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg flex flex-col flex-1 min-h-[500px]">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder={t('searchProducts')} 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <select 
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="py-1.5 px-3 text-xs bg-gray-50 border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 outline-none"
            >
              <option value="all">{t('allStatus')}</option>
              <option value="active">{t('active')}</option>
              <option value="inactive">{t('inactive')}</option>
              <option value="archived">{t('archived')}</option>
            </select>
          </div>
          
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-medium">{selectedIds.size} {t('selected')}</span>
              <button onClick={handleBulkArchive} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2.5 py-1 rounded border border-gray-200">{t('archive')}</button>
              <button onClick={handleBulkDelete} className="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-2.5 py-1 rounded border border-red-200">{t('delete')}</button>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left text-xs align-middle">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
              <tr>
                <th className="p-3 w-10">
                  <input 
                    type="checkbox" 
                    checked={selectedIds.size === filteredProducts.length && filteredProducts.length > 0} 
                    onChange={handleSelectAll}
                    className="rounded border-gray-300"
                  />
                </th>
                <th className="p-3 font-medium uppercase tracking-wider">{t('productInfo')}</th>
                <th className="p-3 font-medium uppercase tracking-wider">{t('status')}</th>
                <th className="p-3 font-medium uppercase tracking-wider">{t('inventory')}</th>
                <th className="p-3 font-medium uppercase tracking-wider">{t('priceStore')}</th>
                <th className="p-3 font-medium uppercase tracking-wider">{t('margin')}</th>
                <th className="p-3 font-medium text-right uppercase tracking-wider">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-gray-400">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>{t('noProductsFound')}</p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map(p => {
                  const totalStock = p.variants.reduce((acc, v) => acc + v.stock, 0);
                  const avgCost = p.variants.reduce((acc, v) => acc + (v.costPrice || 0), 0) / (p.variants.length || 1);
                  const margin = p.prices.store - avgCost;
                  const marginPercent = p.prices.store > 0 ? (margin / p.prices.store) * 100 : 0;
                  
                  return (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="p-3">
                        <input 
                          type="checkbox" 
                          checked={selectedIds.has(p.id)} 
                          onChange={() => handleSelectOne(p.id)}
                          className="rounded border-gray-300"
                        />
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 border border-gray-200 rounded flex items-center justify-center text-gray-400">
                            {p.images[0] ? <img src={p.images[0]} alt="" className="w-full h-full object-cover rounded" /> : '🖼️'}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">{p.name}</div>
                            <div className="text-[10px] text-gray-500 tracking-wider font-mono">{p.sku} • {p.variants.length} variant(s)</div>
                          </div>
                        </div>
                      </td>
                       <td className="p-3">
                        <div className="flex flex-col gap-1 items-start">
                           <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                             p.status === 'active' ? 'bg-green-100 text-green-700' :
                             p.status === 'archived' ? 'bg-gray-100 text-gray-600' :
                             'bg-orange-100 text-orange-700'
                           }`}>
                             {t(p.status)}
                           </span>
                           {p.marketplacePublished ? (
                             <span className="flex items-center gap-1 text-[10px] text-blue-600"><Eye className="w-3 h-3"/> {t('public')}</span>
                           ) : (
                             <span className="flex items-center gap-1 text-[10px] text-gray-400"><EyeOff className="w-3 h-3"/> {t('hidden')}</span>
                           )}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="font-medium text-gray-900">{totalStock} {t('inStock')}</div>
                        {totalStock <= 5 && <div className="text-[10px] text-red-500 font-bold">{t('lowWarning')}</div>}
                      </td>
                      <td className="p-3 font-medium text-gray-900">
                        ${p.prices.store.toFixed(2)}
                      </td>
                      <td className="p-3">
                        <div className={cn(
                          "font-bold",
                          margin > 0 ? "text-green-600" : "text-red-600"
                        )}>
                          ${margin.toFixed(2)}
                        </div>
                        <div className="text-[10px] text-gray-400">{marginPercent.toFixed(1)}% margin</div>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => navigate(`/products/${p.id}/edit`)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded" title="Edit">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDuplicate(p)} className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded" title="Duplicate">
                            <Copy className="w-4 h-4" />
                          </button>
                          {p.status !== 'archived' && (
                            <button onClick={() => { archiveProduct(p.id); toast.success(t('success')); }} className="p-1.5 text-gray-500 hover:text-orange-600 hover:bg-orange-50 rounded" title={t('archive')}>
                              <Archive className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => {
                            if (window.confirm(t('deleteForever'))) {
                              deleteProduct(p.id);
                              toast.success(t('success'));
                            }
                          }} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded" title={t('delete')}>
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
