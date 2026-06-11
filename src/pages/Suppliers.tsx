import React, { useState } from 'react';
import { useStore, Supplier } from '../store';
import { 
  Truck, 
  Search, 
  Plus, 
  Filter, 
  Trash2, 
  Edit, 
  Eye, 
  Download, 
  MessageCircle, 
  Phone,
  MoreVertical,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';
import { exportToCsv } from '../utils/exportCsv';

export default function Suppliers() {
  const { suppliers, deleteSupplier, settings } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const navigate = useNavigate();
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const cities = Array.from(new Set(suppliers.map(s => s.city).filter(Boolean)));

  const filteredSuppliers = suppliers.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                       s.companyName.toLowerCase().includes(search.toLowerCase()) ||
                       s.phone.includes(search);
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    const matchCity = cityFilter === 'all' || s.city === cityFilter;
    return matchSearch && matchStatus && matchCity;
  });

  const handleDelete = (id: string) => {
    if (window.confirm(t('confirmDelete'))) {
      deleteSupplier(id);
      toast.success(t('success'));
    }
  };

  const exportCSV = () => {
    const data = filteredSuppliers.map(s => ({
      Name: s.name,
      Company: s.companyName,
      Phone: s.phone,
      Email: s.email,
      City: s.city,
      Category: s.category,
      Total_Purchases: s.totalPurchases,
      Balance: s.balance,
      Status: s.status
    }));
    exportToCsv(data, 'suppliers.csv');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Truck className="w-6 h-6 text-blue-600" />
            {t('suppliers')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage your wholesale suppliers and partnerships.</p>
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
            onClick={() => navigate('/suppliers/new')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {t('addSupplier')}
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text"
              placeholder={t('search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none rtl:pr-10 rtl:pl-4"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 bg-gray-50 border-none rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select 
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="px-3 py-2 bg-gray-50 border-none rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
            >
              <option value="all">All Cities</option>
              {cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <button 
              onClick={() => { setSearch(''); setStatusFilter('all'); setCityFilter('all'); }}
              className="px-3 py-2 text-sm text-blue-600 font-bold hover:bg-blue-50 rounded-lg transition-colors"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSuppliers.map(sup => (
          <div key={sup.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group flex flex-col h-full">
            <div className="p-6 flex-1">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold text-lg">
                    {sup.name[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 leading-tight">{sup.companyName}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{sup.category}</p>
                  </div>
                </div>
                <div className={cn(
                  "px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest",
                  sup.status === 'active' ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                )}>
                  {sup.status}
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 cursor-pointer" onClick={() => window.open(`tel:${sup.phone}`)}>
                  <Phone className="w-3.5 h-3.5" />
                  {sup.phone}
                </div>
                {sup.whatsapp && (
                  <div className="flex items-center gap-2 text-sm text-green-600 hover:text-green-700 cursor-pointer" onClick={() => window.open(`https://wa.me/${sup.whatsapp}`)}>
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </div>
                )}
                {sup.city && (
                  <div className="text-sm text-gray-500 flex items-center gap-2">
                    <span className="font-bold text-[10px] uppercase tracking-widest text-gray-400">Location:</span> 
                    {sup.city}, {sup.country}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
                <div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{t('balanceOwed')}</div>
                  <div className={cn("text-lg font-black", sup.balance > 0 ? "text-red-600" : "text-gray-900")}>
                    {sup.balance.toLocaleString()} {settings.currency}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{t('totalPurchases')}</div>
                  <div className="text-lg font-black text-gray-900">
                    {sup.totalPurchases.toLocaleString()} {settings.currency}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-b-2xl border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => navigate(`/suppliers/${sup.id}`)}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-white rounded-lg transition-all shadow-sm"
                  title="View Profile"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => navigate(`/suppliers/${sup.id}/edit`)}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-white rounded-lg transition-all shadow-sm"
                  title="Edit Supplier"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDelete(sup.id)}
                  className="p-2 text-gray-500 hover:text-red-500 hover:bg-white rounded-lg transition-all shadow-sm"
                  title="Delete Supplier"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <button 
                onClick={() => navigate('/purchase-orders/new', { state: { supplierId: sup.id } })}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 text-[#111827] text-xs font-bold rounded-lg hover:border-blue-600 hover:text-blue-600 transition-all shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                {t('createPO')}
              </button>
            </div>
          </div>
        ))}
        
        {filteredSuppliers.length === 0 && (
          <div className="col-span-full py-20 text-center bg-white rounded-2xl border border-dashed border-gray-200 shadow-sm">
             <Truck className="w-12 h-12 text-gray-200 mx-auto mb-3" />
             <h2 className="text-lg font-bold text-gray-400">No suppliers found</h2>
             <p className="text-sm text-gray-400 max-w-xs mx-auto">Try adjusting your search or add a new supplier to your wholesale network.</p>
             <button 
               onClick={() => navigate('/suppliers/new')}
               className="mt-4 text-blue-600 font-bold text-sm hover:underline"
             >
               Add first supplier
             </button>
          </div>
        )}
      </div>
    </div>
  );
}
