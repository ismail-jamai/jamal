import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore, Employee, Advance, BonusDeduction, PayrollEntry } from '../store';
import { 
  ArrowLeft, 
  Edit2, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  CreditCard,
  Target,
  Banknote,
  Plus,
  Trash2,
  FileText,
  Clock,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  Package
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';

export default function EmployeeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { employees, advances, bonuses, payrollRuns, sales, settings, deleteAdvance, deleteBonusDeduction, addEmployeeNote, deleteEmployee } = useStore();
  const [activeTab, setActiveTab] = useState<'general' | 'sales' | 'advances' | 'payroll' | 'notes'>('general');
  const [noteContent, setNoteContent] = useState('');

  const employee = employees.find(e => e.id === id);
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  if (!employee) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h2 className="text-xl font-bold">Employee not found</h2>
        <button onClick={() => navigate('/employees')} className="mt-4 text-blue-600 font-bold">Go back to list</button>
      </div>
    );
  }

  const employeeAdvances = advances.filter(a => a.employeeId === id);
  const employeeBonuses = bonuses.filter(b => b.employeeId === id);
  const employeePayroll = payrollRuns.flatMap(r => r.runs).filter(entry => entry.employeeId === id);
  
  // Mock sales linked to this employee
  // In a real app we'd filter the sales array by a linked User ID or Employee ID
  const employeeSales = sales.filter((_, idx) => idx % 3 === 0); // Mocking: every 3rd sale belongs to them
  const totalSalesAmount = employeeSales.reduce((sum, s) => sum + s.total, 0);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent) return;
    addEmployeeNote(id!, { content: noteContent, user: 'Admin' });
    setNoteContent('');
    toast.success('Note added');
  };

  const tabs = [
    { id: 'general', label: t('general'), icon: User },
    { id: 'sales', label: t('sales'), icon: Package },
    { id: 'advances', label: t('advances'), icon: Target },
    { id: 'payroll', label: t('payrollHistory'), icon: Banknote },
    { id: 'notes', label: t('notes'), icon: FileText },
  ];

  function User(props: any) { return <Briefcase {...props} /> } // Helper

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/employees')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div className="flex items-center gap-3">
             <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-blue-100">
               {employee.photo ? (
                 <img src={employee.photo} alt={employee.name} className="w-full h-full rounded-2xl object-cover" referrerPolicy="no-referrer" />
               ) : (
                 employee.name.split(' ').map(n => n[0]).join('')
               )}
             </div>
             <div>
               <h1 className="text-2xl font-bold text-gray-900 leading-tight">{employee.name}</h1>
               <div className="flex items-center gap-2 mt-1">
                 <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-[10px] font-bold uppercase tracking-wider italic">
                   {employee.role}
                 </span>
                 <span className={cn(
                   "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1",
                   employee.status === 'active' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                 )}>
                   {employee.status === 'active' ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                   {t(employee.status)}
                 </span>
               </div>
             </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => navigate(`/employees/${id}/edit`)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold hover:bg-gray-50 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            {t('editEmployee')}
          </button>
          <button 
            onClick={() => {
              if (window.confirm('Delete this employee?')) {
                deleteEmployee(employee.id);
                navigate('/employees');
              }
            }}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-gray-100 shadow-sm w-fit overflow-x-auto scrollbar-hide">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all shrink-0",
              activeTab === tab.id 
                ? "bg-blue-600 text-white shadow-md shadow-blue-100" 
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="md:col-span-2 space-y-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                   <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('baseSalary')} Info</h3>
                   <div className="flex justify-between items-center bg-gray-50 p-4 rounded-xl">
                      <div>
                        <div className="text-2xl font-black text-gray-900">{employee.salary.base.toLocaleString()} {settings.currency}</div>
                        <div className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mt-1">{employee.salary.type}</div>
                      </div>
                      <Banknote className="w-8 h-8 text-green-500 opacity-20" />
                   </div>
                   <div className="space-y-3 pt-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Commission</span>
                        <span className="font-bold">{employee.salary.commissionType === 'none' ? 'None' : `${employee.salary.commissionValue}${employee.salary.commissionType === 'percentage' ? '%' : ' ' + settings.currency}`}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Method</span>
                        <span className="font-bold border-b-2 border-orange-200 uppercase text-[10px]">{employee.salary.paymentMethod}</span>
                      </div>
                   </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                   <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Contact Details</h3>
                   <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                          <Phone className="w-4 h-4 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest leading-none">Phone</p>
                          <p className="text-sm font-bold text-gray-900">{employee.phone}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center">
                          <Mail className="w-4 h-4 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest leading-none">Email</p>
                          <p className="text-sm font-bold text-gray-900">{employee.email || 'N/A'}</p>
                        </div>
                      </div>
                   </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                 <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Employment Info</h3>
                 <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-500 uppercase font-bold">Join Date</p>
                      <p className="text-sm font-bold">{employee.hireDate}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-500 uppercase font-bold">CIN / ID</p>
                      <p className="text-sm font-bold">{employee.cin || 'N/A'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-500 uppercase font-bold">Department</p>
                      <p className="text-sm font-bold">{employee.department || '--'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-500 uppercase font-bold">System ID</p>
                      <p className="text-sm font-mono text-[10px]">{employee.id}</p>
                    </div>
                 </div>
                 <div className="pt-4 border-t border-gray-50">
                    <p className="text-[10px] text-gray-500 uppercase font-bold pb-1">Primary Work Address</p>
                    <p className="text-sm text-gray-700 italic flex items-center gap-2">
                      <MapPin className="w-3 h-3 text-red-400" />
                      {employee.address || 'No address provided'}
                    </p>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'sales' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
               <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Recent Sales</h3>
                    <p className="text-xs text-gray-500">Sales attributed to this employee.</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-black text-blue-600">{totalSalesAmount.toLocaleString()} {settings.currency}</div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase">Total Volume</div>
                  </div>
               </div>
               <div className="overflow-x-auto">
                 <table className="w-full text-sm text-left rtl:text-right">
                   <thead className="bg-gray-50 text-gray-500 font-bold text-[10px] uppercase tracking-wider">
                     <tr>
                       <th className="px-6 py-3">Sale ID</th>
                       <th className="px-6 py-3">Date</th>
                       <th className="px-6 py-3">Customer</th>
                       <th className="px-6 py-3 text-right">Amount</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-50">
                     {employeeSales.map(sale => (
                       <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 font-mono text-xs">{sale.id}</td>
                          <td className="px-6 py-4 text-xs">{new Date(sale.date).toLocaleDateString()}</td>
                          <td className="px-6 py-4 font-bold">{sale.customerName || 'Anonymous'}</td>
                          <td className="px-6 py-4 text-right font-bold text-blue-600">{sale.total.toLocaleString()} {settings.currency}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
            </div>
          )}

          {activeTab === 'advances' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{t('advances')}</h3>
                  <p className="text-xs text-gray-500">Track balance and history.</p>
                </div>
                <button 
                  onClick={() => navigate('/advances/new', { state: { employeeId: employee.id } })}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold"
                >
                  <Plus className="w-4 h-4" />
                  Add Advance
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                 <table className="w-full text-sm text-left rtl:text-right">
                    <thead className="bg-gray-50 text-gray-400 font-bold text-[10px] uppercase">
                      <tr>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Reason</th>
                        <th className="px-6 py-3">Method</th>
                        <th className="px-6 py-3 text-right">Amount</th>
                        <th className="px-6 py-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-gray-700">
                      {employeeAdvances.map(adv => (
                        <tr key={adv.id}>
                          <td className="px-6 py-4">{adv.date}</td>
                          <td className="px-6 py-4">{adv.reason}</td>
                          <td className="px-6 py-4 uppercase text-[10px] font-bold">{adv.method}</td>
                          <td className="px-6 py-4 text-right font-black text-red-600">-{adv.amount.toLocaleString()} {settings.currency}</td>
                          <td className="px-6 py-4 text-right">
                             <button 
                               onClick={() => deleteAdvance(adv.id)}
                               className="p-1.5 text-gray-300 hover:text-red-600"
                             >
                               <Trash2 className="w-4 h-4" />
                             </button>
                          </td>
                        </tr>
                      ))}
                      {employeeAdvances.length === 0 && (
                        <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400 italic">No advances recorded yet.</td></tr>
                      )}
                    </tbody>
                 </table>
              </div>
            </div>
          )}

          {activeTab === 'payroll' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
               <div className="p-6 border-b border-gray-50">
                  <h3 className="text-lg font-bold text-gray-900">{t('payrollHistory')}</h3>
                  <p className="text-xs text-gray-500">Summary of payments over time.</p>
               </div>
               <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left rtl:text-right text-gray-700">
                    <thead className="bg-gray-50 text-gray-400 font-bold text-[10px] uppercase">
                      <tr>
                        <th className="px-6 py-3">Month</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Method</th>
                        <th className="px-6 py-3 text-right">Net Paid</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {employeePayroll.map(run => (
                        <tr key={run.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-bold">{run.id.split('-').slice(2, 4).join('/')}</td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
                              run.status === 'paid' ? "bg-green-50 text-green-700" : "bg-orange-50 text-orange-700"
                            )}>{run.status}</span>
                          </td>
                          <td className="px-6 py-4 uppercase text-[10px] font-bold">{run.paymentMethod || '--'}</td>
                          <td className="px-6 py-4 text-right font-black text-gray-900">{run.netSalary.toLocaleString()} {settings.currency}</td>
                        </tr>
                      ))}
                      {employeePayroll.length === 0 && (
                        <tr><td colSpan={4} className="px-6 py-10 text-center text-gray-400 italic">No payroll entries yet.</td></tr>
                      )}
                    </tbody>
                  </table>
               </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Internal Notes</h3>
                <form onSubmit={handleAddNote} className="space-y-4">
                  <textarea 
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Write a private note about this employee..."
                    className="w-full p-4 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    rows={3}
                  />
                  <div className="flex justify-end">
                    <button 
                      type="submit"
                      disabled={!noteContent}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold disabled:opacity-50"
                    >
                      {t('addNote')}
                    </button>
                  </div>
                </form>
              </div>

              <div className="space-y-4">
                {employee.notes.map(note => (
                  <div key={note.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                       <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{note.user}</span>
                       <span className="text-[10px] text-gray-400 font-medium">{new Date(note.date).toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">{note.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Info Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6 text-center">
             <div className="flex flex-col items-center">
               <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black text-2xl mb-4">
                 {employee.photo ? (
                   <img src={employee.photo} alt={employee.name} className="w-full h-full rounded-full object-cover shadow-lg border-2 border-white" />
                 ) : (
                   employee.name.split(' ').map(n => n[0]).join('')
                 )}
               </div>
               <h2 className="text-lg font-black text-gray-900 leading-tight">{employee.name}</h2>
               <p className="text-sm text-gray-500 font-medium">{employee.role}</p>
             </div>
             
             <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 p-3 rounded-2xl">
                   <div className="text-xs text-green-700 font-bold">{t('paid')}</div>
                   <div className="text-xl font-black text-green-800">
                     {employeePayroll.filter(p => p.status === 'paid').length}
                   </div>
                   <div className="text-[10px] text-green-600 font-bold uppercase tracking-widest">Salaries</div>
                </div>
                <div className="bg-orange-50 p-3 rounded-2xl">
                   <div className="text-xs text-orange-700 font-bold">{t('advances')}</div>
                   <div className="text-xl font-black text-orange-800">
                     {employeeAdvances.length}
                   </div>
                   <div className="text-[10px] text-orange-600 font-bold uppercase tracking-widest">Requests</div>
                </div>
             </div>

             <div className="pt-4 border-t border-gray-50 space-y-2">
                <button 
                  onClick={() => navigate('/payroll')}
                  className="w-full py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-bold hover:bg-blue-100 transition-colors"
                >
                  Run Payroll
                </button>
             </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
             <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">System User</h3>
             {employee.linkedUserId ? (
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center">
                   <CheckCircle2 className="w-5 h-5 text-green-500" />
                 </div>
                 <div>
                    <p className="text-sm font-bold text-gray-900">Account Linked</p>
                    <p className="text-[10px] text-gray-500">ID: {employee.linkedUserId}</p>
                 </div>
               </div>
             ) : (
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center">
                   <AlertCircle className="w-5 h-5 text-gray-300" />
                 </div>
                 <div>
                    <p className="text-sm font-bold text-gray-400 italic">No account linked</p>
                    <p className="text-[10px] text-gray-400">Can't log in to Jamal ERP</p>
                 </div>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
}
