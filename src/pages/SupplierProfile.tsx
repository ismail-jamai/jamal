import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore, Supplier, SupplierNote, PurchaseOrder } from '../store';
import { 
  Truck, 
  Phone, 
  Mail, 
  MapPin, 
  Globe, 
  MessageCircle, 
  Plus, 
  Edit, 
  Trash2, 
  MoreVertical,
  ChevronRight,
  ClipboardList,
  History,
  FileText,
  Banknote,
  ExternalLink,
  Target,
  User
} from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';
import { translations } from '../i18n/translations';

export default function SupplierProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    suppliers, 
    purchaseOrders, 
    supplierPayments, 
    deleteSupplier, 
    addSupplierNote, 
    deleteSupplierNote, 
    settings 
  } = useStore();
  
  const supplier = suppliers.find(s => s.id === id);
  const [activeTab, setActiveTab] = useState<'info' | 'orders' | 'payments' | 'notes'>('info');
  const [newNote, setNewNote] = useState('');
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  if (!supplier) {
    return (
      <div className="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <Truck className="w-12 h-12 text-gray-200 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-gray-400">Supplier not found</h2>
        <button onClick={() => navigate('/suppliers')} className="mt-4 text-blue-600 font-bold hover:underline">
          Go back to list
        </button>
      </div>
    );
  }

  const supplierOrders = purchaseOrders.filter(po => po.supplierId === id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const payments = supplierPayments.filter(p => p.supplierId === id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    addSupplierNote(supplier.id, { content: newNote, user: 'Admin' });
    setNewNote('');
    toast.success('Note added');
  };

  const handleDelete = () => {
    if (window.confirm(t('confirmDelete'))) {
      deleteSupplier(supplier.id);
      navigate('/suppliers');
      toast.success('Supplier deleted');
    }
  };

  const lastPurchase = supplierOrders[0]?.date || 'No purchases yet';

  return (
    <div className="space-y-6 pb-20">
      {/* Header Profile */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-blue-600 to-indigo-700 relative">
           <button 
             onClick={() => navigate('/suppliers')}
             className="absolute top-6 left-6 p-2 bg-white/20 hover:bg-white/30 rounded-full text-white backdrop-blur-sm transition-colors"
           >
             <ChevronRight className="w-5 h-5 rotate-180" />
           </button>
           <div className="absolute top-6 right-6 flex items-center gap-2">
             <button 
               onClick={() => navigate(`/suppliers/${id}/edit`)}
               className="p-2 bg-white/20 hover:bg-white/30 rounded-lg text-white backdrop-blur-sm transition-colors"
             >
               <Edit className="w-4 h-4" />
             </button>
             <button 
               onClick={handleDelete}
               className="p-2 bg-white/20 hover:bg-red-500 rounded-lg text-white backdrop-blur-sm transition-colors"
             >
               <Trash2 className="w-4 h-4" />
             </button>
           </div>
        </div>
        
        <div className="px-8 pb-8 flex flex-col md:flex-row gap-6 items-start md:items-end -mt-12">
          <div className="w-24 h-24 bg-white rounded-3xl p-1 shadow-2xl flex items-center justify-center relative z-10">
             <div className="w-full h-full bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-black text-3xl ring-4 ring-blue-50">
                {supplier.name[0]}
             </div>
          </div>
          <div className="flex-1 space-y-1">
             <h1 className="text-3xl font-black text-gray-900 tracking-tight">{supplier.companyName}</h1>
             <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 font-medium">
                <span className="flex items-center gap-1.5"><Truck className="w-4 h-4" /> {supplier.category}</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {supplier.city}, {supplier.country}</span>
                <span className={cn(
                  "px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest leading-none",
                  supplier.status === 'active' ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                )}>{supplier.status}</span>
             </div>
          </div>
          <div className="flex items-center gap-3">
             <button 
               onClick={() => navigate('/purchase-orders/new', { state: { supplierId: supplier.id } })}
               className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-2xl shadow-blue-200"
             >
               <Plus className="w-4 h-4" />
               New PO
             </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Stats & Contact */}
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl space-y-6">
              <div className="space-y-4">
                 <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">Financial Summary</h2>
                 <div className="space-y-3">
                    <div className="flex justify-between items-end border-b border-gray-50 pb-3">
                       <span className="text-sm font-medium text-gray-500">Total Purchased</span>
                       <span className="text-lg font-black text-gray-900">{supplier.totalPurchases.toLocaleString()} {settings.currency}</span>
                    </div>
                    <div className="flex justify-between items-end border-b border-gray-50 pb-3">
                       <span className="text-sm font-medium text-gray-500">Paid Amount</span>
                       <span className="text-lg font-black text-gray-900">{supplier.totalPaid.toLocaleString()} {settings.currency}</span>
                    </div>
                    <div className="flex justify-between items-end pt-1">
                       <span className="text-sm font-medium text-gray-500">Balance Owed</span>
                       <span className={cn("text-xl font-black", supplier.balance > 0 ? "text-red-600 underline decoration-red-200" : "text-green-600")}>
                          {supplier.balance.toLocaleString()} {settings.currency}
                       </span>
                    </div>
                 </div>
              </div>

              <div className="space-y-4 pt-4">
                 <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">Contact Info</h2>
                 <div className="space-y-3">
                    <button className="flex items-center gap-3 w-full p-3 bg-gray-50 rounded-2xl hover:bg-blue-50 transition-colors group cursor-pointer" onClick={() => window.open(`tel:${supplier.phone}`)}>
                       <Phone className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                       <span className="text-sm font-bold text-gray-700 group-hover:text-blue-700">{supplier.phone}</span>
                    </button>
                    {supplier.whatsapp && (
                       <button className="flex items-center gap-3 w-full p-3 bg-gray-50 rounded-2xl hover:bg-green-50 transition-colors group cursor-pointer" onClick={() => window.open(`https://wa.me/${supplier.whatsapp}`)}>
                          <MessageCircle className="w-4 h-4 text-gray-400 group-hover:text-green-600" />
                          <span className="text-sm font-bold text-gray-700 group-hover:text-green-700">WhatsApp</span>
                       </button>
                    )}
                    {supplier.email && (
                       <button className="flex items-center gap-3 w-full p-3 bg-gray-50 rounded-2xl hover:bg-blue-50 transition-colors group cursor-pointer" onClick={() => window.open(`mailto:${supplier.email}`)}>
                          <Mail className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                          <span className="text-sm font-bold text-gray-700 group-hover:text-blue-700 truncate">Email</span>
                       </button>
                    )}
                 </div>
              </div>

              <div className="space-y-4 pt-4">
                 <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest font-mono">Payment Terms</h2>
                 <div className="p-4 bg-blue-50 text-blue-700 rounded-2xl text-xs font-bold flex items-center gap-2">
                    <Banknote className="w-4 h-4" />
                    {supplier.paymentTerms.replace('_', ' ').toUpperCase()}
                 </div>
              </div>
           </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 space-y-6">
           <div className="bg-white rounded-3xl border border-gray-100 shadow-xl min-h-[600px] flex flex-col">
              <div className="flex border-b border-gray-100 px-6 overflow-x-auto no-scrollbar">
                {[
                  { id: 'info', name: t('general'), icon: User },
                  { id: 'orders', name: t('purchaseOrders'), icon: ClipboardList },
                  { id: 'payments', name: 'Payments', icon: Banknote },
                  { id: 'notes', name: t('notes'), icon: FileText },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={cn(
                        "flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 shrink-0 capitalize",
                        activeTab === tab.id 
                          ? "border-blue-600 text-blue-600 bg-blue-50/10" 
                          : "border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 p-8">
                 {activeTab === 'info' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                       <div className="space-y-6">
                          <div>
                             <h3 className="text-xs font-black text-gray-300 uppercase tracking-widest mb-4">Contact Details</h3>
                             <div className="space-y-2">
                                <p className="text-lg font-bold text-gray-900">{supplier.contactPerson || 'No contact person specified'}</p>
                                <p className="text-sm text-gray-500">{t('phone')}: {supplier.phone}</p>
                                <p className="text-sm text-gray-500">{t('email')}: {supplier.email || 'N/A'}</p>
                             </div>
                          </div>
                          <div>
                             <h3 className="text-xs font-black text-gray-300 uppercase tracking-widest mb-4">Business Location</h3>
                             <div className="space-y-2">
                                <p className="text-sm font-bold text-gray-700 leading-relaxed">{supplier.address || 'No address specified'}</p>
                                <p className="text-sm text-gray-500">{supplier.city}, {supplier.country}</p>
                             </div>
                          </div>
                       </div>
                       <div className="space-y-6 bg-gray-50 p-6 rounded-3xl border border-gray-100">
                          <div>
                             <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Purchase Stats</h3>
                             <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                   <span className="text-xs text-gray-500">Orders Count</span>
                                   <span className="text-sm font-black text-blue-600">{supplierOrders.length}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                   <span className="text-xs text-gray-500">Last Purchase</span>
                                   <span className="text-sm font-black text-gray-700">{lastPurchase}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                   <span className="text-xs text-gray-500">Category</span>
                                   <span className="text-sm font-black text-gray-700">{supplier.category}</span>
                                </div>
                             </div>
                          </div>
                          {supplier.bankDetails && (
                             <div>
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Bank Details</h3>
                                <pre className="text-xs font-mono text-gray-600 bg-white p-4 rounded-xl border border-gray-100 whitespace-pre-wrap leading-relaxed">
                                   {supplier.bankDetails}
                                </pre>
                             </div>
                          )}
                       </div>
                    </div>
                 )}

                 {activeTab === 'orders' && (
                    <div className="space-y-4">
                       <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-black text-gray-900">Purchase History</h3>
                       </div>
                       {supplierOrders.length > 0 ? (
                         <div className="space-y-3">
                           {supplierOrders.map(po => (
                             <div key={po.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-white transition-all group">
                                <div className="flex items-center gap-4">
                                   <div className="w-10 h-10 bg-white rounded-xl border border-gray-100 flex items-center justify-center text-blue-600">
                                      <ClipboardList className="w-5 h-5 font-bold" />
                                   </div>
                                   <div>
                                      <h4 className="text-sm font-black text-gray-900 flex items-center gap-2">
                                         {po.number} 
                                         <span className={cn(
                                           "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                                           po.status === 'fully_received' ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-600"
                                         )}>{po.status.replace('_', ' ')}</span>
                                      </h4>
                                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">{po.date} • {po.items.length} Items</p>
                                   </div>
                                </div>
                                <div className="flex items-center gap-6">
                                   <div className="text-right">
                                      <div className="text-xs text-gray-400 font-bold uppercase tracking-widest leading-none mb-1">Total TTC</div>
                                      <div className="text-sm font-black text-gray-900">{po.total.toLocaleString()} {settings.currency}</div>
                                   </div>
                                   <button 
                                     onClick={() => navigate(`/purchase-orders/${po.id}`)}
                                     className="p-2 text-gray-300 hover:text-blue-600 transition-colors"
                                   >
                                      <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                                   </button>
                                </div>
                             </div>
                           ))}
                         </div>
                       ) : (
                         <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                            <ClipboardList className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                            <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">No orders yet</p>
                         </div>
                       )}
                    </div>
                 )}

                 {activeTab === 'payments' && (
                    <div className="space-y-4">
                       <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-black text-gray-900">Payment History</h3>
                          <button 
                            onClick={() => navigate('/supplier-payments/new', { state: { supplierId: supplier.id } })}
                            className="flex items-center gap-1 text-xs font-black text-blue-600 hover:underline"
                          >
                            <Plus className="w-3.5 h-3.5" /> ADD PAYMENT
                          </button>
                       </div>
                       {payments.length > 0 ? (
                         <div className="space-y-3">
                           {payments.map(pay => (
                             <div key={pay.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-white transition-all group">
                                <div className="flex items-center gap-4">
                                   <div className="w-10 h-10 bg-white rounded-xl border border-gray-100 flex items-center justify-center text-green-600">
                                      <Banknote className="w-5 h-5" />
                                   </div>
                                   <div>
                                      <h4 className="text-sm font-black text-gray-900">{pay.method.toUpperCase()} - {pay.reference || 'No Ref'}</h4>
                                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">{pay.date}</p>
                                   </div>
                                </div>
                                <div className="text-right">
                                   <div className="text-xs text-gray-400 font-bold uppercase tracking-widest leading-none mb-1">Amount</div>
                                   <div className="text-sm font-black text-green-600">-{pay.amount.toLocaleString()} {settings.currency}</div>
                                </div>
                             </div>
                           ))}
                         </div>
                       ) : (
                         <div className="text-center py-20 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                            <Banknote className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                            <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">No payments yet</p>
                         </div>
                       )}
                    </div>
                 )}

                 {activeTab === 'notes' && (
                    <div className="space-y-6 max-w-2xl mx-auto">
                       <form onSubmit={handleAddNote} className="spaace-y-3">
                          <textarea 
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            placeholder="Type a note about this supplier..."
                            className="w-full h-32 px-5 py-4 bg-gray-50 border-none rounded-3xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none shadow-inner"
                          />
                          <div className="flex justify-end mt-2">
                             <button className="px-6 py-2 bg-blue-600 text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100">
                                Add Note
                             </button>
                          </div>
                       </form>

                       <div className="space-y-4">
                          {supplier.notes.map(note => (
                             <div key={note.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative group">
                                <button 
                                  onClick={() => deleteSupplierNote(supplier.id, note.id)}
                                  className="absolute top-4 right-4 p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                >
                                   <Trash2 className="w-3.5 h-3.5" />
                                </button>
                                <p className="text-sm text-gray-700 leading-relaxed italic">"{note.content}"</p>
                                <div className="flex items-center gap-3 mt-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                   <span>{note.user}</span>
                                   <span>•</span>
                                   <span>{note.date}</span>
                                </div>
                             </div>
                          ))}
                          {supplier.notes.length === 0 && (
                             <div className="text-center py-10 text-gray-300 italic text-sm">
                                No notes recorded yet.
                             </div>
                          )}
                       </div>
                    </div>
                 )}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
