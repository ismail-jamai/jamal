import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore, Employee, EmployeeRole, SalaryType, CommissionType } from '../store';
import { 
  ArrowLeft, 
  Save, 
  X, 
  Camera, 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  CreditCard, 
  Target,
  Banknote,
  Briefcase
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';

export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { employees, addEmployee, updateEmployee, settings, users } = useStore();
  const isEdit = !!id;
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const [formData, setFormData] = useState<Partial<Employee>>({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    address: '',
    city: '',
    cin: '',
    role: 'Sales',
    hireDate: new Date().toISOString().split('T')[0],
    status: 'active',
    salary: {
      type: 'monthly',
      base: 0,
      commissionType: 'none',
      commissionValue: 0,
      paymentMethod: 'cash'
    }
  });

  useEffect(() => {
    if (isEdit) {
      const emp = employees.find(e => e.id === id);
      if (emp) {
        setFormData(emp);
      } else {
        toast.error('Employee not found');
        navigate('/employees');
      }
    }
  }, [id, isEdit, employees, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      toast.error('Please fill in name and phone');
      return;
    }

    if (isEdit) {
      updateEmployee(id!, formData);
      toast.success(t('success'));
    } else {
      addEmployee(formData as Omit<Employee, 'id' | 'notes'>);
      toast.success(t('success'));
    }
    navigate('/employees');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/employees')}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors font-medium text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('cancel')}
        </button>
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">
          {isEdit ? t('editEmployee') : t('addEmployee')}
        </h1>
        <div className="w-20" /> {/* Spacer */}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal & Contact Info */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 leading-tight">Personal Information</h2>
              <p className="text-xs text-gray-500 mt-0.5">Basic contact and identification details.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('name')}</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. John Doe"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('phone')}</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+212 600..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">WhatsApp (Optional)</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400">W</div>
                <input 
                  type="tel"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  placeholder="WhatsApp number"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('email')} (Optional)</label>
              <input 
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="email@example.com"
                className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">CIN / ID Card</label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text"
                  value={formData.cin}
                  onChange={(e) => setFormData({ ...formData, cin: e.target.value })}
                  placeholder="e.g. AB123456"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('hireDate')}</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="date"
                  value={formData.hireDate}
                  onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('address')}</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <textarea 
                  rows={2}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Full street address"
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Roles & Permissions */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
               <h2 className="text-lg font-bold text-gray-900 leading-tight">Role & Access</h2>
               <p className="text-xs text-gray-500 mt-0.5">Define the job title and system role.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('role')}</label>
              <select 
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as EmployeeRole })}
                className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="Manager">Manager</option>
                <option value="Cashier">Cashier</option>
                <option value="Sales">Sales Agent</option>
                <option value="Driver">Driver / Delivery</option>
                <option value="Cleaner">Staff / Cleaner</option>
                <option value="Accountant">Accountant</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Linked System User</label>
              <select 
                value={formData.linkedUserId}
                onChange={(e) => setFormData({ ...formData, linkedUserId: e.target.value })}
                className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="">No system account</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Salary Configuration */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
              <Banknote className="w-6 h-6" />
            </div>
            <div>
               <h2 className="text-lg font-bold text-gray-900 leading-tight">Salary Configuration</h2>
               <p className="text-xs text-gray-500 mt-0.5">How this employee is paid.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Salary Type</label>
              <select 
                value={formData.salary?.type}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  salary: { ...formData.salary!, type: e.target.value as SalaryType } 
                })}
                className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="monthly">Monthly Fixed</option>
                <option value="weekly">Weekly</option>
                <option value="daily">Daily Rate</option>
                <option value="commission_only">Commission Only</option>
                <option value="monthly_commission">Monthly + Commission</option>
              </select>
            </div>

            {formData.salary?.type !== 'commission_only' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('baseSalary')} ({settings.currency})</label>
                <input 
                  type="number"
                  value={formData.salary?.base}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    salary: { ...formData.salary!, base: parseFloat(e.target.value) || 0 } 
                  })}
                  className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Commission Type</label>
              <select 
                value={formData.salary?.commissionType}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  salary: { ...formData.salary!, commissionType: e.target.value as CommissionType } 
                })}
                className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="none">None</option>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed per Sale</option>
              </select>
            </div>

            {formData.salary?.commissionType !== 'none' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                  {formData.salary?.commissionType === 'percentage' ? 'Commission %' : `Commission Amount (${settings.currency})`}
                </label>
                <div className="relative">
                   <Target className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                   <input 
                    type="number"
                    value={formData.salary?.commissionValue}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      salary: { ...formData.salary!, commissionValue: parseFloat(e.target.value) || 0 } 
                    })}
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('paymentMethod')}</label>
              <select 
                value={formData.salary?.paymentMethod}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  salary: { ...formData.salary!, paymentMethod: e.target.value as any } 
                })}
                className="w-full px-4 py-2.5 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="cash">Cash</option>
                <option value="transfer">Bank Transfer</option>
                <option value="wallet">E-Wallet</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{t('status')}</label>
              <select 
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                className={cn(
                  "w-full px-4 py-2.5 border-none rounded-xl text-sm font-bold focus:ring-2 outline-none",
                  formData.status === 'active' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                )}
              >
                <option value="active">{t('active')}</option>
                <option value="inactive">{t('inactive')}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 justify-end pt-4 pb-12">
           <button 
             type="button"
             onClick={() => navigate('/employees')}
             className="px-6 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors"
           >
             {t('cancel')}
           </button>
           <button 
             type="submit"
             className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200"
           >
             <Save className="w-4 h-4" />
             {isEdit ? t('save') : 'Create Employee'}
           </button>
        </div>
      </form>
    </div>
  );
}
