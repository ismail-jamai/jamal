import React, { useState } from 'react';
import { useStore, PayrollRun, PayrollEntry } from '../store';
import { 
  Banknote, 
  Calendar, 
  Plus, 
  Search, 
  Eye, 
  Recycle, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  ChevronDown,
  Printer,
  Download,
  Receipt,
  FileText
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { translations } from '../i18n/translations';

export default function Payroll() {
  const { payrollRuns, generatePayroll, deletePayrollRun, markPayrollPaid, settings } = useStore();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [activeRunId, setActiveRunId] = useState<string | null>(null);
  const navigate = useNavigate();
  const lang = settings.language;
  const t = (key: string) => translations[key]?.[lang] || translations[key]?.['en'] || key;

  const activeRun = payrollRuns.find(r => r.id === activeRunId);

  const handleGenerate = () => {
    const exists = payrollRuns.find(r => r.month === selectedMonth);
    if (exists) {
      if (!window.confirm('A payroll run already exists for this month. Recalculate?')) return;
      deletePayrollRun(exists.id);
    }
    generatePayroll(selectedMonth);
    toast.success('Payroll generated successfully');
    const newRun = useStore.getState().payrollRuns.find(r => r.month === selectedMonth);
    if (newRun) setActiveRunId(newRun.id);
  };

  const handlePayEntry = (runId: string, entryId: string, method: string) => {
    markPayrollPaid(runId, entryId, method);
    toast.success('Salary marked as paid');
  };

  const handlePrintPayslip = (entry: PayrollEntry) => {
    toast.info('Generating payslip PDF...');
    // In real app, open PDF or print view
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Banknote className="w-6 h-6 text-green-600" />
            {t('payroll')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">Generate and manage monthly salary payments.</p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-gray-100 shadow-sm">
           <input 
             type="month"
             value={selectedMonth}
             onChange={(e) => setSelectedMonth(e.target.value)}
             className="px-3 py-1.5 border-none outline-none text-sm font-bold bg-transparent"
           />
           <button 
             onClick={handleGenerate}
             className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors"
           >
             <Recycle className="w-4 h-4" />
             {t('generatePayroll')}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Runs History */}
        <div className="lg:col-span-1 space-y-4">
           <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Runs History</h3>
           <div className="space-y-2">
              {payrollRuns.map(run => (
                <button
                  key={run.id}
                  onClick={() => setActiveRunId(run.id)}
                  className={cn(
                    "w-full p-4 rounded-2xl border transition-all text-left",
                    activeRunId === run.id 
                      ? "bg-white border-blue-200 shadow-md ring-1 ring-blue-50" 
                      : "bg-white/50 border-transparent hover:border-gray-200"
                  )}
                >
                   <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-black text-gray-900">{run.month}</span>
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[9px] font-black uppercase",
                        run.status === 'paid' ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                      )}>{run.status}</span>
                   </div>
                   <div className="flex items-center justify-between text-[10px] text-gray-500">
                      <span>{run.runs.length} Employees</span>
                      <span>{run.runs.reduce((s, e) => s + e.netSalary, 0).toLocaleString()} {settings.currency}</span>
                   </div>
                </button>
              ))}
              {payrollRuns.length === 0 && (
                <div className="p-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200 text-gray-400">
                   <Clock className="w-8 h-8 mx-auto mb-2 opacity-20" />
                   <p className="text-xs">No payroll runs yet.</p>
                </div>
              )}
           </div>
        </div>

        {/* Active Run Details */}
        <div className="lg:col-span-3 space-y-6">
           {activeRun ? (
             <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                   <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl font-black text-gray-900">Payroll: {activeRun.month}</h2>
                        <button onClick={() => deletePayrollRun(activeRun.id)} className="text-red-300 hover:text-red-500 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Generated on {new Date(activeRun.date).toLocaleString()}</p>
                   </div>
                   <div className="flex items-center gap-2">
                      <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-600">
                        <Printer className="w-4 h-4" />
                      </button>
                      <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-gray-600">
                        <Download className="w-4 h-4" />
                      </button>
                   </div>
                </div>

                <div className="overflow-x-auto">
                   <table className="w-full text-sm text-left rtl:text-right">
                      <thead className="bg-gray-50 text-gray-400 font-bold text-[10px] uppercase">
                        <tr>
                          <th className="px-6 py-4">Employee</th>
                          <th className="px-6 py-4">Base + Comm</th>
                          <th className="px-6 py-4">Adj / Adv</th>
                          <th className="px-6 py-4 text-right">Net Salary</th>
                          <th className="px-6 py-4 text-center">Status</th>
                          <th className="px-6 py-4"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {activeRun.runs.map(entry => (
                          <tr key={entry.id} className="hover:bg-gray-50 transition-colors group">
                            <td className="px-6 py-4">
                               <div className="font-bold text-gray-900">{entry.employeeName}</div>
                               <div className="text-[10px] text-gray-400 font-bold uppercase">{entry.role}</div>
                            </td>
                            <td className="px-6 py-4">
                               <div className="text-gray-900 font-medium">B: {entry.baseSalary.toLocaleString()}</div>
                               <div className="text-[10px] text-blue-600 font-bold">C: +{entry.commissionAmount.toLocaleString()}</div>
                            </td>
                            <td className="px-6 py-4">
                               <div className="text-[10px] font-bold text-green-600">B: +{entry.bonuses.reduce((s, b) => s + b.amount, 0).toLocaleString()}</div>
                               <div className="text-[10px] font-bold text-red-600">D: -{(entry.deductions.reduce((s, d) => s + d.amount, 0) + entry.advancesAmount).toLocaleString()}</div>
                            </td>
                            <td className="px-6 py-4 text-right">
                               <div className="text-lg font-black text-gray-900">{entry.netSalary.toLocaleString()} {settings.currency}</div>
                            </td>
                            <td className="px-6 py-4 text-center">
                               {entry.status === 'paid' ? (
                                 <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-100">
                                   <CheckCircle2 className="w-3 h-3" />
                                   Paid
                                 </span>
                               ) : (
                                 <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-orange-50 text-orange-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-orange-100">
                                   <Clock className="w-3 h-3" />
                                   Pending
                                 </span>
                               )}
                            </td>
                            <td className="px-6 py-4">
                               <div className="flex items-center justify-end gap-2">
                                  {entry.status === 'pending' && (
                                     <button 
                                       onClick={() => handlePayEntry(activeRun.id, entry.id, 'cash')}
                                       className="px-3 py-1 bg-green-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-green-700 transition-colors shadow-lg shadow-green-100"
                                     >
                                       Pay Now
                                     </button>
                                  )}
                                  <button 
                                    onClick={() => handlePrintPayslip(entry)}
                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100"
                                    title="View Payslip"
                                  >
                                    <FileText className="w-4 h-4" />
                                  </button>
                               </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                   </table>
                </div>

                <div className="p-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                   <div className="flex items-center gap-6">
                      <div>
                        <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Total Payroll</div>
                        <div className="text-xl font-black text-gray-900">{activeRun.runs.reduce((s, e) => s + e.netSalary, 0).toLocaleString()} {settings.currency}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Paid Total</div>
                        <div className="text-xl font-black text-green-600">{activeRun.runs.filter(e => e.status === 'paid').reduce((s, e) => s + e.netSalary, 0).toLocaleString()} {settings.currency}</div>
                      </div>
                   </div>
                   {activeRun.status !== 'paid' && (
                      <button className="px-8 py-3 bg-gray-900 text-white rounded-xl text-sm font-black uppercase tracking-widest hover:bg-black transition-colors shadow-xl">
                        Batch Mark Paid
                      </button>
                   )}
                </div>
             </div>
           ) : (
             <div className="bg-white p-12 rounded-3xl border border-gray-100 shadow-sm text-center flex flex-col items-center">
                <div className="w-20 h-20 bg-gray-50 text-gray-200 rounded-full flex items-center justify-center mb-6">
                   <Banknote className="w-10 h-10" />
                </div>
                <h2 className="text-xl font-black text-gray-900 mb-2">Select a Payroll Run</h2>
                <p className="text-gray-500 max-w-sm mb-8">Select a previous run from the history or generate a new one for {selectedMonth} using the button above.</p>
                <div className="flex items-center gap-2">
                   <button 
                     onClick={() => navigate('/employees')}
                     className="px-6 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors"
                   >
                     Manage Team
                   </button>
                   <button 
                     onClick={() => navigate('/advances/new')}
                     className="px-6 py-2 bg-blue-50 text-blue-600 rounded-xl text-sm font-bold hover:bg-blue-100 transition-colors"
                   >
                     Add Advance
                   </button>
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
