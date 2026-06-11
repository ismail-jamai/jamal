import React, { useState, useMemo } from 'react';
import { useStore, OrderStatus } from '../store';
import { useNavigate } from 'react-router-dom';
import { Search, Download, Package, ArrowRight, Eye, RefreshCcw, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { useTranslation } from '../hooks/useTranslation';

export default function MarketplaceOrders() {
  const navigate = useNavigate();
  const { orders, settings } = useStore();
  const { t, language } = useTranslation();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'dropshipper' | 'reseller'>('all');

  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchSearch = o.number.toLowerCase().includes(search.toLowerCase()) || 
                          o.items.some(i => i.productName.toLowerCase().includes(search.toLowerCase()));
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchSource = sourceFilter === 'all' || o.source === sourceFilter;
      return matchSearch && matchStatus && matchSource;
    }).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [orders, search, statusFilter, sourceFilter]);

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + `${t('orderNumber')},${t('date')},${t('items')},${t('total')},${t('status')}\n`
      + filteredOrders.map(o => `${o.number},${new Date(o.date).toLocaleDateString(language)},${o.items.length},${o.supplierAmount},${t(o.status)}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "marketplace_orders.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(t('csvExported'));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-purple-100 text-purple-800';
      case 'preparing': return 'bg-orange-100 text-orange-800';
      case 'shipped': return 'bg-blue-100 text-blue-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'returned': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const tabs: (OrderStatus | 'all')[] = ['all', 'new', 'confirmed', 'preparing', 'shipped', 'delivered', 'returned', 'cancelled'];

  return (
    <div className="w-full h-full flex flex-col text-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">{t('marketplaceOrders')}</h1>
          <p className="text-xs text-gray-500 mt-1">{t('marketplaceSubtitle')}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-bold hover:bg-gray-50 flex items-center gap-1.5 transition-colors shadow-sm">
            <Download className="w-4 h-4" /> {t('export')} CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg flex flex-col flex-1 min-h-[500px] overflow-hidden">
        
        {/* Tabs */}
        <div className="flex overflow-x-auto border-b border-gray-200 hide-scrollbar bg-gray-50/50">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={cn(
                "px-4 py-3 text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all border-b-2",
                statusFilter === tab 
                  ? "text-blue-600 border-blue-600 bg-white" 
                  : "text-gray-400 border-transparent hover:text-gray-700 hover:bg-gray-50/80"
              )}
            >
              {t(tab)}
              <span className="ml-2 px-1.5 py-0.5 rounded-full bg-gray-100 text-[10px] text-gray-500 font-bold group-hover:bg-gray-200">
                {tab === 'all' ? orders.length : orders.filter(o => o.status === tab).length}
              </span>
            </button>
          ))}
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 items-center justify-between bg-white">
          <div className="flex gap-2 flex-1 w-full sm:w-auto">
            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder={t('search')} 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all font-medium"
              />
            </div>
            <select 
              value={sourceFilter}
              onChange={e => setSourceFilter(e.target.value as any)}
              className="px-3 py-2 border border-gray-200 rounded text-xs font-bold bg-gray-50 text-gray-700 outline-none hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <option value="all">{t('allSources')}</option>
              <option value="dropshipper">{t('dropshippers')}</option>
              <option value="reseller">{t('resellers')}</option>
            </select>
          </div>
          <button onClick={() => { setSearch(''); setStatusFilter('all'); setSourceFilter('all'); }} className="text-xs text-gray-400 hover:text-blue-600 font-bold uppercase tracking-tighter transition-colors">
            {t('resetFilters')}
          </button>
        </div>

        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left text-xs align-middle">
            <thead className="bg-gray-50 text-gray-400 border-b border-gray-100">
              <tr>
                <th className="p-3 font-bold uppercase tracking-wider">{t('order')}</th>
                <th className="p-3 font-bold uppercase tracking-wider">{t('source')}</th>
                <th className="p-3 font-bold uppercase tracking-wider">{t('date')} & {t('deadline')}</th>
                <th className="p-3 font-bold uppercase tracking-wider">{t('products')}</th>
                <th className="p-3 font-bold uppercase tracking-wider text-right">{t('amount')}</th>
                <th className="p-3 font-bold uppercase tracking-wider">{t('status')}</th>
                <th className="p-3 font-bold text-right uppercase tracking-wider">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredOrders.length === 0 ? (
                <tr>
                   <td colSpan={7} className="text-center py-20 text-gray-400 bg-gray-50/20">
                     <Package className="w-10 h-10 mx-auto mb-3 opacity-20" />
                     <p className="font-medium text-sm">{t('noOrdersFound')}</p>
                   </td>
                 </tr>
              ) : (
                filteredOrders.map(o => (
                  <tr key={o.id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="p-3">
                      <div className="font-black text-gray-900 cursor-pointer hover:text-blue-600 transition-colors" onClick={() => navigate(`/marketplace/${o.id}`)}>
                        {o.number}
                      </div>
                      {o.trackingNumber && <div className="text-[10px] text-gray-400 mt-1 font-mono tracking-tighter">{o.trackingNumber}</div>}
                    </td>
                    <td className="p-3">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter",
                        o.source === 'dropshipper' ? "bg-orange-50 text-orange-600 border border-orange-100" : "bg-purple-50 text-purple-600 border border-purple-100"
                      )}>
                        {o.source === 'dropshipper' ? t('dropshippers') : t('resellers')}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="text-gray-900 font-bold">{new Date(o.date).toLocaleDateString(language)}</div>
                      <div className="text-[10px] text-red-500 font-black mt-1 flex items-center gap-1 uppercase tracking-tighter">
                        <Calendar className="w-3 h-3" /> {t('due')} {new Date(o.deadline).toLocaleDateString(language)}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-gray-700">
                        {t('itemsCount').replace('{count}', o.items.length.toString())}
                      </div>
                      <div className="text-[10px] text-gray-400 max-w-[200px] truncate mt-0.5">
                        {o.items.map(i => `${i.quantity}x ${i.productName}`).join(', ')}
                      </div>
                    </td>
                    <td className="p-3 text-right">
                      <span className="font-black text-gray-900 line-content-rtl">{o.supplierAmount.toFixed(2)} {settings.currency}</span>
                    </td>
                    <td className="p-3">
                      <span className={cn("px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest border", getStatusColor(o.status))}>
                        {t(o.status)}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button onClick={() => navigate(`/marketplace/${o.id}`)} className="bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded text-[10px] font-black uppercase tracking-wider hover:border-blue-500 hover:text-blue-600 transition-all flex items-center gap-1.5 ml-auto shadow-sm">
                        <Eye className="w-3.5 h-3.5" /> {t('view')}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
