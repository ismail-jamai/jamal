import React, { useMemo, useState } from 'react';
import { useStore } from '../store';
import { Download, Calendar, ArrowUpRight, ArrowDownRight, Package, Users, Wallet, CreditCard, Store } from 'lucide-react';
import { toast } from 'sonner';
import { downloadCSV } from '../utils/exportCsv';
import { useTranslation } from '../hooks/useTranslation';

export default function Reports() {
  const store = useStore();
  const { t, language } = useTranslation();
  const [period, setPeriod] = useState<'today'|'week'|'month'|'all'>('month');

  // Filter items by period helper
  const filterByDate = (dateStr: string) => {
    const d = new Date(dateStr).getTime();
    const now = Date.now();
    if (period === 'today') return d >= now - 86400000;
    if (period === 'week') return d >= now - 86400000 * 7;
    if (period === 'month') return d >= now - 86400000 * 30;
    return true;
  };

  const sales = store.sales.filter(s => filterByDate(s.date) && s.status === 'completed');
  const marketOrders = store.orders.filter(o => filterByDate(o.date) && o.status === 'delivered');
  const expenses = store.expenses.filter(e => filterByDate(e.date));
  const ledger = store.ledger.filter(l => filterByDate(l.date));
  const supplierPayments = store.supplierPayments.filter(p => filterByDate(p.date));

  // Key Metrics
  const caMagasinValue = sales.filter(s => s.source === 'offline_pos').reduce((sum, s) => sum + s.total, 0);
  const caMarketplaceDropshipValue = marketOrders.filter(o => o.source === 'dropshipper').reduce((sum, o) => sum + o.supplierAmount, 0);
  const caMarketplaceResellerValue = marketOrders.filter(o => o.source === 'reseller').reduce((sum, o) => sum + o.supplierAmount, 0);
  const caMarketplaceValue = caMarketplaceDropshipValue + caMarketplaceResellerValue;
  
  // Cost computation: Use real cost if available, else estimate
  const realCOGSValue = useMemo(() => {
    let total = 0;
    sales.forEach(s => {
      s.items.forEach(i => {
        total += i.quantity * (i.variant.costPrice || 0);
      });
    });
    // Fallback if no real costs available yet
    return total > 0 ? total : (caMagasinValue + caMarketplaceValue) * 0.6;
  }, [sales, caMagasinValue, caMarketplaceValue]);
  
  const totalExpensesValue = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalPurchasesValue = supplierPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalReturnsCount = store.returns.filter(r => filterByDate(r.date)).reduce((sum, r) => sum + 1, 0);
  const caTotalValue = caMagasinValue + caMarketplaceValue;
  const netProfitValue = caTotalValue - realCOGSValue - totalExpensesValue;

  // Best selling products (POS)
  const productStats = useMemo(() => {
    const map = new Map<string, {name: string, qty: number, rev: number}>();
    sales.filter(s => s.source === 'offline_pos').forEach(s => {
      s.items.forEach(i => {
        const id = i.product.id;
        const exists = map.get(id) || { name: i.product.name, qty: 0, rev: 0 };
        map.set(id, { name: exists.name, qty: exists.qty + i.quantity, rev: exists.rev + (i.quantity * i.overridePrice! || i.variant.price) });
      });
    });
    return Array.from(map.values()).sort((a,b)=>b.rev - a.rev).slice(0, 5);
  }, [sales]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full h-full flex flex-col pt-2 pb-12">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">{t('reports')}</h1>
          <p className="text-xs text-gray-500 mt-1">{t('reportsDescription')}</p>
        </div>
        <div className="flex gap-2">
           <select value={period} onChange={e=>setPeriod(e.target.value as any)} className="border border-gray-300 rounded px-3 py-1.5 text-xs font-bold bg-white text-gray-700">
             <option value="today">{t('today')}</option>
             <option value="week">{t('past7Days')}</option>
             <option value="month">{t('past30Days')}</option>
             <option value="all">{t('allTime')}</option>
           </select>
           <button onClick={handlePrint} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-bold hover:bg-gray-50 flex items-center gap-1.5">
            {t('print')}
          </button>
          <button onClick={() => {
            downloadCSV('report.csv', [
              { Metric: t('caMagasinPos'), Value: caMagasinValue },
              { Metric: t('caMarketplace'), Value: caMarketplaceValue },
              { Metric: t('totalReturns'), Value: totalReturnsCount },
              { Metric: t('totalExpenses'), Value: totalExpensesValue },
              { Metric: t('netProfit'), Value: netProfitValue }
            ]);
            toast.success(t('success'));
          }} className="bg-blue-600 border border-blue-700 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-blue-700 flex items-center gap-1.5 shadow-sm">
            <Download className="w-4 h-4" /> {t('export')} CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4 mb-6">
         <div className="p-5 bg-white border border-gray-200 rounded-xl shadow-sm">
           <div className="flex items-center gap-2 text-gray-500 mb-2">
             <Store className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-wider">{t('caMagasinPos')}</span>
           </div>
           <div className="text-2xl font-black text-gray-900">{caMagasinValue.toLocaleString(language)} {store.settings.currency}</div>
         </div>
         <div className="p-5 bg-white border border-gray-200 rounded-xl shadow-sm">
           <div className="flex items-center gap-2 text-blue-500 mb-2">
             <Package className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-wider">{t('caMarketplace')}</span>
           </div>
           <div className="text-2xl font-black text-blue-700">{caMarketplaceValue.toLocaleString(language)} {store.settings.currency}</div>
           <div className="flex justify-between mt-1 text-[10px] font-bold">
              <span className="text-orange-600">{t('dropshipper')}: {caMarketplaceDropshipValue.toLocaleString(language, { maximumFractionDigits: 0 })}</span>
              <span className="text-purple-600">{t('reseller')}: {caMarketplaceResellerValue.toLocaleString(language, { maximumFractionDigits: 0 })}</span>
           </div>
         </div>
         <div className="p-5 bg-white border border-gray-200 rounded-xl shadow-sm">
           <div className="flex items-center gap-2 text-orange-500 mb-2">
             <ArrowDownRight className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-wider">{t('cogsStockCost')}</span>
           </div>
           <div className="text-2xl font-black text-orange-600">-{realCOGSValue.toLocaleString(language)} {store.settings.currency}</div>
         </div>
         <div className="p-5 bg-white border border-gray-200 rounded-xl shadow-sm">
           <div className="flex items-center gap-2 text-red-500 mb-2">
             <CreditCard className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-wider">{t('opExpenses')}</span>
           </div>
           <div className="text-2xl font-black text-red-600">-{totalExpensesValue.toLocaleString(language)} {store.settings.currency}</div>
           <div className="text-[10px] text-gray-400 mt-1">{t('purchases')}: {totalPurchasesValue.toLocaleString(language)} {store.settings.currency}</div>
         </div>
         <div className="p-5 bg-gray-900 border border-gray-800 rounded-xl shadow-sm text-white">
           <div className="flex items-center gap-2 mb-2">
             <Wallet className="w-4 h-4 text-green-400" /> <span className="text-xs font-bold uppercase tracking-wider text-green-400">{t('netProfit')}</span>
           </div>
           <div className="text-2xl font-black">{netProfitValue.toLocaleString(language)} {store.settings.currency}</div>
           <div className="text-[10px] text-gray-400 mt-1">{t('netMargin')}: {caTotalValue>0 ? ((netProfitValue/caTotalValue)*100).toFixed(1) : 0}%</div>
         </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
         {/* Top Products */}
         <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
           <div className="p-4 border-b border-gray-100 bg-gray-50/50">
             <h3 className="font-bold text-gray-800 text-sm">{t('topProductsPos')}</h3>
           </div>
           <table className="w-full text-left text-sm align-middle flex-1">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="p-3 font-medium uppercase text-xs">{t('product')}</th>
                  <th className="p-3 font-medium uppercase text-xs text-right">{t('units')}</th>
                  <th className="p-3 font-medium uppercase text-xs text-right">{t('revenue')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {productStats.length === 0 ? (
                  <tr><td colSpan={3} className="p-6 text-center text-gray-400 text-xs">{t('noSalesData')}</td></tr>
                ) : (
                  productStats.map(p => (
                    <tr key={p.name} className="hover:bg-gray-50">
                      <td className="p-3 font-bold text-xs">{p.name}</td>
                      <td className="p-3 text-right text-xs font-bold text-gray-600">{p.qty}</td>
                      <td className="p-3 text-right text-xs font-bold text-green-600">{p.rev.toLocaleString(language)} {store.settings.currency}</td>
                    </tr>
                  ))
                )}
              </tbody>
           </table>
         </div>

         {/* Profit Loss Summary */}
         <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col p-6 text-sm">
            <h3 className="font-bold text-gray-800 mb-6">{t('plSimulation')}</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <span className="text-gray-600">{t('totalRevenue')}</span>
                <span className="font-bold text-gray-900">{caTotalValue.toLocaleString(language)} {store.settings.currency}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <span className="text-gray-600">{t('costOfGoodsSold')}</span>
                <span className="font-bold text-orange-600">-{realCOGSValue.toLocaleString(language)} {store.settings.currency}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b-2 border-gray-200">
                <span className="text-gray-800 font-bold">{t('grossProfit')}</span>
                <span className="font-bold text-gray-900">{(caTotalValue - realCOGSValue).toLocaleString(language)} {store.settings.currency}</span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-gray-100 mt-4">
                <span className="text-gray-600">{t('opExpenses')}</span>
                <span className="font-bold text-red-600">-{totalExpensesValue.toLocaleString(language)} {store.settings.currency}</span>
              </div>
              
              <div className="flex justify-between items-center pt-2">
                <span className="text-gray-800 font-bold">{t('netMargin')}</span>
                <div className="text-right">
                  <span className="font-black text-green-600 block text-lg">{netProfitValue.toLocaleString(language)} {store.settings.currency}</span>
                </div>
              </div>
            </div>
         </div>
      </div>

    </div>
  );
}
