import React, { useState } from 'react';
import { useStore, Employee, EmployeeRole } from '../store';
import { 
  Users, 
  Search, 
  Plus, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Eye, 
  Trash2, 
  UserMinus, 
  UserCheck,
  FileDown,
  Mail,
  Phone
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';
import { exportToCsv } from '../utils/exportCsv';

export default function Employees() {
  const { employees, deleteEmployee, updateEmployee, settings } = useStore();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<EmployeeRole | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'active' | 'inactive'>('All');
  const navigate = useNavigate();
  const lang = settings.language;
  const isRTL = lang === 'ar';

  const t = (key: string) => {
    return translations[key]?.[lang] || translations[key]?.['en'] || key;
  };

  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(search.toLowerCase()) || 
                         emp.phone.includes(search) || 
                         emp.role.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === 'All' || emp.role === roleFilter;
    const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleDelete = (id: string) => {
    if (window.confirm(t('confirmDelete'))) {
      deleteEmployee(id);
      toast.success(t('success'));
    }
  };

  const toggleStatus = (emp: Employee) => {
    const newStatus = emp.status === 'active' ? 'inactive' : 'active';
    updateEmployee(emp.id, { status: newStatus });
    toast.success(`${emp.name} is now ${newStatus}`);
  };

  const handleExport = () => {
    const data = filteredEmployees.map(emp => ({
      Name: emp.name,
      Role: emp.role,
      Phone: emp.phone,
      Status: emp.status,
      BaseSalary: emp.salary.base,
      SalaryType: emp.salary.type
    }));
    exportToCsv(data, `employees_${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            {t('employeesList')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage your team, roles, and basic payroll info.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <FileDown className="w-4 h-4" />
            {t('export')}
          </button>
          <button 
            onClick={() => navigate('/employees/new')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {t('addEmployee')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text"
            placeholder={t('search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none rtl:pr-10 rtl:pl-4"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as any)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer appearance-none rtl:pr-10 rtl:pl-4"
          >
            <option value="All">{t('role')}: All</option>
            <option value="Manager">Manager</option>
            <option value="Cashier">Cashier</option>
            <option value="Sales">Sales</option>
            <option value="Driver">Driver</option>
            <option value="Cleaner">Cleaner</option>
            <option value="Accountant">Accountant</option>
          </select>
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer appearance-none rtl:pr-10 rtl:pl-4"
          >
            <option value="All">{t('status')}: All</option>
            <option value="active">{t('active')}</option>
            <option value="inactive">{t('inactive')}</option>
          </select>
        </div>
        <div className="flex items-center justify-end">
          <span className="text-xs text-gray-500 font-medium">{filteredEmployees.length} {t('employees')}</span>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left rtl:text-right">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="px-6 py-4">{t('name')}</th>
                <th className="px-6 py-4">{t('role')}</th>
                <th className="px-6 py-4">{t('phone')}</th>
                <th className="px-6 py-4">{t('status')}</th>
                <th className="px-6 py-4 text-right rtl:text-left">{t('salary')}</th>
                <th className="px-6 py-4 text-center">{t('actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                        {emp.photo ? (
                          <img src={emp.photo} alt={emp.name} className="w-full h-full rounded-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          emp.name.split(' ').map(n => n[0]).join('')
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 leading-tight">{emp.name}</div>
                        <div className="text-xs text-gray-500">{emp.email || 'No email'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-0.5 bg-gray-100 text-gray-700 rounded-full text-[10px] font-bold uppercase tracking-wider">
                      {emp.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                       <span className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
                         <Phone className="w-3 h-3 text-gray-400" />
                         {emp.phone}
                       </span>
                       {emp.whatsapp && (
                         <span className="text-[10px] text-green-600 font-bold">WhatsApp Linked</span>
                       )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1",
                      emp.status === 'active' ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                    )}>
                      {emp.status === 'active' ? <UserCheck className="w-3 h-3" /> : <UserMinus className="w-3 h-3" />}
                      {t(emp.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right rtl:text-left">
                    <div className="font-bold text-gray-900">{emp.salary.base.toLocaleString()} {settings.currency}</div>
                    <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">{emp.salary.type}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => navigate(`/employees/${emp.id}`)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                        title={t('view')}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => navigate(`/employees/${emp.id}/edit`)}
                        className="p-1.5 text-gray-600 hover:bg-gray-100 rounded"
                        title={t('edit')}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => toggleStatus(emp)}
                        className={cn(
                          "p-1.5 rounded",
                          emp.status === 'active' ? "text-orange-600 hover:bg-orange-50" : "text-green-600 hover:bg-green-50"
                        )}
                        title={emp.status === 'active' ? 'Disable' : 'Enable'}
                      >
                        {emp.status === 'active' ? <UserMinus className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </button>
                      <button 
                        onClick={() => handleDelete(emp.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                        title={t('delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                       <Users className="w-12 h-12 text-gray-200" />
                       <p>No employees found matching your filters.</p>
                       <button 
                         onClick={() => { setSearch(''); setRoleFilter('All'); setStatusFilter('All'); }}
                         className="text-blue-600 font-bold text-sm hover:underline"
                       >
                         Clear All Filters
                       </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
