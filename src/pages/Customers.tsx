import React, { useState, useMemo } from 'react';
import { useStore, Customer } from '../store';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, Download, MoreHorizontal, User, Phone, MapPin, Building, ShieldAlert, Edit, Trash2, FileText, ShoppingCart, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

export default function Customers() {
  const navigate = useNavigate();
  const { customers, deleteCustomer, updateCustomer } = useStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCity, setNewCity] = useState('');

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      // Walk-in handled differently, skip or include? We can include but limit actions.
      if (c.id === 'c-1') return false; 
      
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.phone.toLowerCase().includes(search.toLowerCase()) ||
                          (c.city || '').toLowerCase().includes(search.toLowerCase()) ||
                          (c.companyName || '').toLowerCase().includes(search.toLowerCase());
      const matchType = typeFilter === 'all' || c.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [customers, search, typeFilter]);

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Name,Phone,City,Type,Status\n"
      + filteredCustomers.map(e => `${e.name},${e.phone},${e.city},${e.type},${e.status}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "customers.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Exported to CSV');
  };

  const handleBlacklist = (c: Customer) => {
    if (c.status === 'blacklisted') {
      updateCustomer(c.id, { status: 'active' });
      toast.success('Customer unblacklisted');
    } else {
      if (window.confirm('Do you want to blacklist this customer?')) {
        updateCustomer(c.id, { status: 'blacklisted' });
        toast.error('Customer blacklisted');
      }
    }
  };

  return (
    <div className="w-full h-full flex flex-col text-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">CRM Customers</h1>
          <p className="text-xs text-gray-500 mt-1">Manage directory, history and segments.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5">
            <Download className="w-4 h-4" /> Export
          </button>
          <button onClick={() => setShowAdd(true)} className="bg-blue-600 border border-blue-700 text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-blue-700 flex items-center gap-1.5 shadow-sm">
            <Plus className="w-4 h-4" /> Add Customer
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
                placeholder="Search name, phone, city..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="py-1.5 px-3 text-xs bg-gray-50 border border-gray-200 rounded outline-none">
              <option value="all">All Types</option>
              <option value="retail">Retail</option>
              <option value="wholesale">Wholesale</option>
              <option value="company">Company</option>
              <option value="credit">Credit Client</option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left text-xs align-middle">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
              <tr>
                <th className="p-3 font-medium uppercase tracking-wider">Customer</th>
                <th className="p-3 font-medium uppercase tracking-wider">Type / Company</th>
                <th className="p-3 font-medium uppercase tracking-wider">Contact</th>
                <th className="p-3 font-medium uppercase tracking-wider">Location</th>
                <th className="p-3 font-medium uppercase tracking-wider">Status</th>
                <th className="p-3 font-medium text-right uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">
                    <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No customers found.</p>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map(c => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="p-3">
                      <div className="font-bold text-gray-900 cursor-pointer hover:underline" onClick={() => navigate(`/customers/${c.id}`)}>{c.name}</div>
                      {c.status === 'blacklisted' && <span className="text-[10px] text-red-600 font-bold">Blacklisted</span>}
                    </td>
                    <td className="p-3">
                      <span className="capitalize font-medium text-gray-700">{c.type}</span>
                      {c.companyName && <div className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5"><Building className="w-3 h-3"/> {c.companyName}</div>}
                    </td>
                    <td className="p-3 font-medium text-gray-600">
                      <div>{c.phone}</div>
                      <div className="text-[10px] text-gray-400">{c.email}</div>
                    </td>
                    <td className="p-3 text-gray-600">
                      {c.city ? (
                        <div className="flex items-center gap-1"><MapPin className="w-3 h-3 text-gray-400"/> {c.city}</div>
                      ) : '-'}
                    </td>
                    <td className="p-3">
                      <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider", c.status === 'blacklisted' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700')}>
                        {c.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button onClick={() => navigate(`/documents/new?type=quote`)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded" title="Create Quote"><FileText className="w-4 h-4"/></button>
                        <button onClick={() => navigate(`/pos`)} className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded" title="New Sale"><ShoppingCart className="w-4 h-4"/></button>
                        {c.whatsapp && (
                           <button onClick={() => window.open(`https://wa.me/${c.whatsapp.replace(/\\D/g,'')}`, '_blank')} className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded" title="WhatsApp"><MessageCircle className="w-4 h-4"/></button>
                        )}
                        <button onClick={() => handleBlacklist(c)} className={cn("p-1.5 rounded", c.status === 'blacklisted' ? 'text-red-600 bg-red-50' : 'text-gray-500 hover:text-orange-600 hover:bg-orange-50')} title="Blacklist Toggle"><ShieldAlert className="w-4 h-4"/></button>
                        <button onClick={() => {if(window.confirm('Delete customer?')) deleteCustomer(c.id)}} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded" title="Delete"><Trash2 className="w-4 h-4"/></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <form className="bg-white rounded-xl shadow-xl w-full max-w-sm flex flex-col overflow-hidden" onSubmit={(e) => {
            e.preventDefault();
            if(!newName) return toast.error('Name required');
            useStore.getState().addCustomer({ name: newName, phone: newPhone, city: newCity, email: '', address: '', creditLimit: 0, type: 'retail', notes: [] });
            toast.success('Customer added');
            setShowAdd(false);
            setNewName(''); setNewPhone(''); setNewCity('');
          }}>
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
               <h3 className="font-bold text-sm">Add Customer</h3>
               <button type="button" onClick={()=>setShowAdd(false)} className="text-gray-400 hover:text-red-500">×</button>
            </div>
            <div className="p-4 flex flex-col gap-3">
               <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Name *</label>
                  <input value={newName} onChange={e=>setNewName(e.target.value)} autoFocus className="w-full text-xs p-2 border rounded" placeholder="John Doe" />
               </div>
               <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Phone</label>
                  <input value={newPhone} onChange={e=>setNewPhone(e.target.value)} className="w-full text-xs p-2 border rounded" placeholder="+212 ..." />
               </div>
               <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">City</label>
                  <input value={newCity} onChange={e=>setNewCity(e.target.value)} className="w-full text-xs p-2 border rounded" placeholder="Casablanca" />
               </div>
            </div>
            <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
               <button type="button" onClick={()=>setShowAdd(false)} className="px-4 py-2 border rounded text-xs font-bold text-gray-600 hover:bg-gray-100">Cancel</button>
               <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded text-xs font-bold hover:bg-blue-700">Save</button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
