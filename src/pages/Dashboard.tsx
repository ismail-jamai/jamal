import React from 'react';
import { 
  PlusCircle, 
  FileText, 
  Box, 
  ShoppingCart, 
  AlertTriangle, 
  Monitor, 
  Wallet, 
  Users,
  CheckCircle,
  Package,
  Store
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { toast } from 'sonner';
import { useTranslation } from '../hooks/useTranslation';

export default function Dashboard() {
  const navigate = useNavigate();
  const { sales, orders, unpaidCredit, walletBalance, products } = useStore();
  const { t } = useTranslation();

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const salesToday = sales.filter(s => s.date.startsWith(todayStr)).reduce((acc, s) => acc + s.total, 0);
  const marketplaceDeliveredToday = orders.filter(o => o.status === 'delivered' && o.date.startsWith(todayStr)).reduce((acc, o) => acc + o.supplierAmount, 0);
  const pendingOrders = orders.filter(o => o.status === 'new' || o.status === 'confirmed').length;

  const lowStockItems = products.reduce((acc, p) => {
    return acc + p.variants.filter(v => v.stock <= 5).length;
  }, 0);

  const handleQuickAction = (action: string, route: string) => {
    toast.success(`${t('success')}: ${action}`);
    navigate(route);
  };

  const kpiCards = [
    { title: t('kpiTodaySales'), value: `${salesToday.toFixed(2)} DH`, route: '/pos', icon: ShoppingCart, color: 'text-emerald-600', bg: 'bg-emerald-100', key: 'kpiTodaySales' },
    { title: t('kpiMarketplace'), value: `${marketplaceDeliveredToday.toFixed(2)} DH`, route: '/reports', icon: Package, color: 'text-blue-600', bg: 'bg-blue-100', key: 'kpiMarketplace' },
    { title: t('kpiPendingOrders'), value: pendingOrders, route: '/marketplace', icon: Box, color: 'text-blue-600', bg: 'bg-blue-100', key: 'kpiPendingOrders' },
    { title: t('kpiLowStock'), value: lowStockItems, route: '/stock', icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-100', key: 'kpiLowStock' },
    { title: t('kpiWallet'), value: `${walletBalance.toFixed(2)} DH`, route: '/finance', icon: Wallet, color: 'text-indigo-600', bg: 'bg-indigo-100', key: 'kpiWallet' },
  ];

  return (
    <div className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800">{t('dashboardOverview')}</h1>
          <p className="text-xs text-gray-500 mt-1">{t('dashboardSubtitle')}</p>
        </div>
        <div className="flex gap-2">
           <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded text-[10px] font-black border border-emerald-100 uppercase tracking-tighter">
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> {t('storeActive')}
           </div>
           <div className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded text-[10px] font-black border border-blue-100 uppercase tracking-tighter">
             <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div> {t('platformConnected')}
           </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        {kpiCards.map((card, idx) => {
          let valueColor = 'text-gray-900';
          let subTextColor = 'text-gray-400';
          let subTextStr = '';

          // Match reference coloring
          if (card.key === 'kpiTodaySales') { valueColor = 'text-gray-900'; subTextColor = 'text-green-600'; subTextStr = '↑ 12%'; }
          if (card.key === 'kpiMarketplace') { valueColor = 'text-gray-900'; subTextColor = 'text-blue-600'; subTextStr = t('platformDeliveries'); }
          if (card.key === 'kpiPendingOrders') { valueColor = 'text-blue-600'; subTextStr = t('readyForPickup'); }
          if (card.key === 'kpiLowStock') { valueColor = 'text-orange-500'; subTextStr = t('criticalPriority'); }
          if (card.key === 'kpiWallet') { valueColor = 'text-gray-900'; subTextColor = 'text-blue-600'; subTextStr = t('availableToWithdraw'); }

          return (
            <button
              key={idx}
              onClick={() => handleQuickAction(`${t('view')} ${card.title}`, card.route)}
              className="bg-white border border-gray-200 p-3 rounded hover:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] hover:border-blue-500 transition-all text-left group"
            >
              <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">{card.title}</div>
              <div className={`text-xl font-black ${valueColor} mt-1`}>{card.value}</div>
              <div className={`text-[10px] ${subTextColor} font-bold mt-1`}>{subTextStr}</div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-8">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-tight">{t('quickActions')}</h2>
              <span className="text-[10px] text-blue-600 cursor-pointer hover:underline">{t('manageShortcuts')}</span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: t('newSale'), emoji: '💰', route: '/pos' },
                { label: t('newQuote'), emoji: '📝', route: '/documents' },
                { label: t('addProduct'), emoji: '➕', route: '/products' },
                { label: t('viewOrders'), emoji: '📦', route: '/marketplace' },
                { label: t('lowStock'), emoji: '⚠️', route: '/stock' },
                { label: t('openPOS'), emoji: '🖥️', route: '/pos' },
                { label: t('viewWallet'), emoji: '👛', route: '/finance' },
                { label: t('creditClients'), emoji: '👤', route: '/credit' },
              ].map((action, idx) => {
                return (
                  <button
                    key={idx}
                    onClick={() => handleQuickAction(`${t('quickActions')}: ${action.label}`, action.route)}
                    className="bg-white border border-gray-300 p-2.5 rounded-md flex flex-col items-center justify-center text-xs font-medium gap-1.5 cursor-pointer transition-all hover:border-blue-500 hover:text-blue-500 hover:bg-blue-50 group"
                  >
                    <span className="text-xl leading-none">{action.emoji}</span>
                    <span>{action.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Alerts Section */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-bold text-gray-800 uppercase tracking-tight">{t('priorityAlerts')}</h2>
              <span className="text-[10px] text-white bg-red-500 px-1.5 py-0.5 rounded font-bold uppercase">
                {lowStockItems + pendingOrders > 0 ? `${lowStockItems + pendingOrders} ${t('newAlerts')}` : `0 ${t('newAlerts')}`}
              </span>
            </div>
            
            {lowStockItems === 0 && pendingOrders === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center text-gray-400 py-6">
                <CheckCircle className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-xs">{t('caughtUp')}</p>
              </div>
            ) : (
              <div className="space-y-3 flex-1 overflow-hidden">
                {lowStockItems > 0 && (
                  <button
                    onClick={() => handleQuickAction(t('kpiLowStock'), '/stock')}
                    className="w-full text-left flex items-start gap-3 p-2 bg-orange-50 border border-orange-100 rounded cursor-pointer hover:bg-orange-100 transition-colors"
                  >
                    <div className="text-orange-500 text-sm mt-0.5 leading-none">⚠️</div>
                    <div className="flex-1">
                      <div className="text-[11px] font-bold text-gray-800 uppercase tracking-tighter">{t('kpiLowStock')}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{lowStockItems} {t('lowStockItemsMsg')}</div>
                    </div>
                  </button>
                )}
                {pendingOrders > 0 && (
                  <button
                    onClick={() => handleQuickAction(t('kpiPendingOrders'), '/marketplace')}
                    className="w-full text-left flex items-start gap-3 p-2 bg-blue-50 border border-blue-100 rounded cursor-pointer hover:bg-blue-100 transition-colors"
                  >
                    <div className="text-blue-500 text-sm mt-0.5 leading-none">🛒</div>
                    <div className="flex-1">
                      <div className="text-[11px] font-bold text-gray-800 uppercase tracking-tighter">{t('kpiPendingOrders')}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{t('pendingOrdersMsg').replace('{count}', pendingOrders.toString())}</div>
                    </div>
                  </button>
                )}
                {unpaidCredit > 0 && (
                  <button
                    onClick={() => handleQuickAction(t('kpiCredit'), '/credit')}
                    className="w-full text-left flex items-start gap-3 p-2 bg-red-50 border border-red-100 rounded cursor-pointer hover:bg-red-100 transition-colors"
                  >
                    <div className="text-red-500 text-sm mt-0.5 leading-none">💳</div>
                    <div className="flex-1">
                      <div className="text-[11px] font-bold text-gray-800 uppercase tracking-tighter">{t('kpiCredit')}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{unpaidCredit.toFixed(2)} DH {t('unpaidBalances')}</div>
                    </div>
                  </button>
                )}
              </div>
            )}
            
            <button className="w-full mt-4 pt-3 border-t border-gray-100 text-[11px] text-gray-400 font-medium hover:text-blue-600 transition-colors uppercase tracking-widest text-center">
              {t('viewAllAlerts')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
