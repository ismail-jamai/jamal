import React, { useMemo } from 'react';
import { useStore } from '../store';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, MapPin, Building, ShieldAlert, History, Key, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

export default function CustomerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, ledger, sales, documents } = useStore();

  const customer = useMemo(() => customers.find(c => c.id === id), [customers, id]);

  const cLedger = useMemo(() => ledger.filter(l => l.customerId === id).sort((a,b)=>new Date(b.date).getTime() - new Date(a.date).getTime()), [ledger, id]);
  const cSales = useMemo(() => sales.filter(s => s.customerId === id).sort((a,b)=>new Date(b.date).getTime() - new Date(a.date).getTime()), [sales, id]);
  const cDocs = useMemo(() => documents.filter(d => d.customerId === id).sort((a,b)=>new Date(b.date).getTime() - new Date(a.date).getTime()), [documents, id]);

  const totalOwed = cLedger.filter(l => l.type === 'charge').reduce((a, b) => a + b.amount, 0);
  const totalPaid = cLedger.filter(l => l.type === 'payment').reduce((a, b) => a + b.amount, 0);
  const balance = totalOwed - totalPaid;

  if (!customer) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500 gap-4">
        <ShieldAlert className="w-12 h-12 text-gray-300" />
        <h2 className="text-xl font-bold">Customer Not Found</h2>
        <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline text-sm">Go Back</button>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col text-sm -m-5 p-5 bg-gray-50 overflow-auto">
      <div className="max-w-5xl mx-auto w-full flex flex-col gap-6">
        
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 border border-gray-200 bg-white rounded-lg text-gray-500 hover:bg-gray-50 shadow-sm">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{customer.name}</h1>
          </div>
          {customer.status === 'blacklisted' && (
            <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded uppercase">Blacklisted</span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="col-span-1 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Profile Overview</h2>
              <div className="space-y-3">
                <div className="flex gap-2 text-gray-600">
                  <Phone className="w-4 h-4 shrink-0 text-gray-400" />
                  <span className="font-medium text-gray-900">{customer.phone || 'No phone'}</span>
                </div>
                {customer.city && (
                  <div className="flex gap-2 text-gray-600">
                    <MapPin className="w-4 h-4 shrink-0 text-gray-400" />
                    <span className="font-medium text-gray-900">{customer.address}, {customer.city}</span>
                  </div>
                )}
                {customer.type === 'company' && (
                  <div className="flex gap-2 text-gray-600 items-center">
                    <Building className="w-4 h-4 shrink-0 text-gray-400" />
                    <div>
                      <div className="font-medium text-gray-900">{customer.companyName}</div>
                      <div className="text-[10px] text-gray-400 font-mono flex items-center gap-1"><Key className="w-3 h-3"/> ICE: {customer.ice}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
               <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">Credit Status</h2>
               <div className="space-y-4">
                 <div className="flex justify-between items-end">
                   <span className="text-xs font-semibold text-gray-500">Remaining Balance</span>
                   <span className={cn("text-2xl font-black", balance > 0 ? 'text-red-600' : 'text-green-600')}>{balance.toFixed(2)} DH</span>
                 </div>
                 <div className="flex justify-between items-end">
                   <span className="text-xs font-semibold text-gray-500">Total Borrowed</span>
                   <span className="font-bold text-gray-800">{totalOwed.toFixed(2)} DH</span>
                 </div>
                 <div className="flex justify-between items-end">
                   <span className="text-xs font-semibold text-gray-500">Total Paid</span>
                   <span className="font-bold text-gray-800">{totalPaid.toFixed(2)} DH</span>
                 </div>
                 {customer.creditLimit > 0 && (
                   <div className="pt-2 border-t border-gray-100">
                     <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-1">
                       <span>Limit usage</span>
                       <span>{Math.min(100, (balance/customer.creditLimit)*100).toFixed(0)}%</span>
                     </div>
                     <div className="w-full bg-gray-100 rounded-full h-1.5">
                       <div className="bg-blue-500 h-1.5 rounded-full" style={{width: `${Math.min(100, (balance/customer.creditLimit)*100)}%`}}></div>
                     </div>
                   </div>
                 )}
               </div>
            </div>
          </div>

          <div className="col-span-1 md:col-span-2 space-y-6">
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Ledger Timeline</h2>
              </div>
              <div className="p-0 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
                    <tr>
                      <th className="p-3 font-medium">Date</th>
                      <th className="p-3 font-medium">Type</th>
                      <th className="p-3 font-medium">Reference</th>
                      <th className="p-3 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {cLedger.length === 0 ? (
                       <tr><td colSpan={4} className="text-center py-6 text-gray-400">No ledger entries.</td></tr>
                    ) : (
                      cLedger.map(l => (
                        <tr key={l.id} className="hover:bg-gray-50">
                          <td className="p-3 text-gray-500">{new Date(l.date).toLocaleString()}</td>
                          <td className="p-3">
                            <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase", l.type === 'charge' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700')}>
                              {l.type === 'charge' ? 'Debt Added' : 'Payment'}
                            </span>
                          </td>
                          <td className="p-3 font-mono text-gray-500">{l.reference || l.note}</td>
                          <td className="p-3 text-right">
                             <span className={cn("font-bold text-[13px]", l.type === 'charge' ? 'text-red-600' : 'text-green-600')}>
                               {l.type === 'charge' ? `+${l.amount.toFixed(2)}` : `-${l.amount.toFixed(2)}`}
                             </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Sales & Documents</h2>
              </div>
              <div className="p-4 space-y-4">
                {cSales.length > 0 && (
                  <div>
                    <h3 className="font-bold mb-2">Recent Sales (POS)</h3>
                    <div className="space-y-2">
                       {cSales.slice(0, 3).map(s => (
                         <div key={s.id} className="text-xs flex justify-between p-2 border border-gray-100 rounded bg-gray-50">
                           <span className="text-gray-500">{new Date(s.date).toLocaleDateString()} - <span className="font-mono">{s.id}</span></span>
                           <span className="font-bold text-gray-900">{s.total.toFixed(2)} DH</span>
                         </div>
                       ))}
                    </div>
                  </div>
                )}
                {cDocs.length > 0 && (
                  <div>
                    <h3 className="font-bold mb-2">Recent Documents</h3>
                    <div className="space-y-2">
                       {cDocs.slice(0, 3).map(d => (
                         <div key={d.id} className="text-xs flex justify-between p-2 border border-gray-100 rounded bg-gray-50">
                            <span className="text-blue-600 font-bold hover:underline cursor-pointer" onClick={()=>navigate(`/documents/${d.id}`)}>{d.number}</span>
                            <span className="font-bold text-gray-900">{d.total.toFixed(2)} DH</span>
                         </div>
                       ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
