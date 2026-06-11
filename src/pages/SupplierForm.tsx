import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore, Supplier } from '../store';
import { 
  ArrowLeft, 
  Save, 
  Truck, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Globe, 
  CreditCard, 
  FileText,
  MessageCircle,
  Hash
} from 'lucide-react';
import { toast } from 'sonner';
import { translations } from '../i18n/translations';

export default function SupplierForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { suppliers, addSupplier, updateSupplier, settings } = useStore();
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const [formData, setFormData] = useState<Partial<Supplier>>({
    name: '',
    companyName: '',
    contactPerson: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    city: '',
    country: '',
    category: '',
    paymentTerms: 'cash',
    bankDetails: '',
    status: 'active'
  });

  useEffect(() => {
    if (id) {
      const existing = suppliers.find(s => s.id === id);
      if (existing) {
        setFormData(existing);
      }
    }
  }, [id, suppliers]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.companyName || !formData.phone) {
      toast.error('Please fill in required fields (Name, Company, Phone)');
      return;
    }

    if (id) {
      updateSupplier(id, formData);
      toast.success('Supplier updated successfully');
    } else {
      addSupplier(formData as any);
      toast.success('Supplier added successfully');
    }
    navigate('/suppliers');
  };

  const handleSaveAndNew = () => {
    if (!formData.name || !formData.companyName || !formData.phone) {
      toast.error('Please fill in required fields');
      return;
    }
    addSupplier(formData as any);
    toast.success('Supplier added');
    setFormData({
      name: '',
      companyName: '',
      contactPerson: '',
      phone: '',
      whatsapp: '',
      email: '',
      address: '',
      city: '',
      country: '',
      category: '',
      paymentTerms: 'cash',
      bankDetails: '',
      status: 'active'
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/suppliers')}
          className="p-2 hover:bg-white rounded-full transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-500" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          {id ? t('editSupplier') : t('addSupplier')}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Company Info */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-bold">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                 <h2 className="text-lg font-bold text-gray-900 leading-tight">Company Overview</h2>
                 <p className="text-xs text-gray-500 mt-0.5">Basic information about the supplier entity.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('companyName')} *</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    required
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. Acme Wholesale Ltd"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('name')} *</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="e.g. John Supplier"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('category')}</label>
                  <input 
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="Electronics"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('status')}</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center font-bold">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                 <h2 className="text-lg font-bold text-gray-900 leading-tight">Contact Information</h2>
                 <p className="text-xs text-gray-500 mt-0.5">How to reach the supplier or person in charge.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('phone')} *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                      required
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">WhatsApp</label>
                  <div className="relative">
                    <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                      type="text"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('email')}</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('city')}</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Country</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                      type="text"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment & Terms */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center font-bold">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                 <h2 className="text-lg font-bold text-gray-900 leading-tight">Financial & Terms</h2>
                 <p className="text-xs text-gray-500 mt-0.5">Define how you pay this supplier.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('paymentTerms')}</label>
                <select 
                  value={formData.paymentTerms}
                  onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value as any })}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
                >
                  <option value="cash">Cash on delivery</option>
                  <option value="credit">Credit / Account</option>
                  <option value="30_days">Net 30 Days</option>
                  <option value="60_days">Net 60 Days</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Bank Details / Payment Info</label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <textarea 
                    rows={3}
                    value={formData.bankDetails}
                    onChange={(e) => setFormData({ ...formData, bankDetails: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    placeholder="IBAN, Bank Name, SWIFT..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Address & Misc */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-xl space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center font-bold">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                 <h2 className="text-lg font-bold text-gray-900 leading-tight">Mailing Address</h2>
                 <p className="text-xs text-gray-500 mt-0.5">Physical location of headquarters.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('address')}</label>
                <textarea 
                  rows={4}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                  placeholder="Street, Building, Suite..."
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 justify-end pt-4">
           <button 
             type="button"
             onClick={() => navigate('/suppliers')}
             className="px-8 py-3 text-sm font-bold text-gray-500 hover:bg-white rounded-2xl transition-colors"
           >
             {t('cancel')}
           </button>
           {!id && (
             <button 
               type="button"
               onClick={handleSaveAndNew}
               className="px-8 py-3 text-sm font-bold text-blue-600 border-2 border-blue-600 rounded-2xl hover:bg-blue-50 transition-colors"
             >
               Save & New
             </button>
           )}
           <button 
             type="submit"
             className="flex items-center gap-2 px-12 py-3 bg-blue-600 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-2xl shadow-blue-200"
           >
             <Save className="w-4 h-4" />
             {t('save')}
           </button>
        </div>
      </form>
    </div>
  );
}
