import React, { useState, useMemo } from 'react';
import { useStore, Customer, LedgerEntry } from '../store';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Download, ShieldAlert, ArrowRight, UserX, FileText, CheckCircle, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';
import { downloadCSV } from '../utils/exportCsv';

export default function Credit() {
  const navigate = useNavigate();
  const { customers, ledger, updateCustomer, addLedgerEntry } = useStore();
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal State
  const [paymentModal, setPaymentModal] = useState<Customer | null>(null);
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<'cash'|'transfer'|'cheque'>('cash');
  const [payRef, setPayRef] = useState('');

  // Derived state: calculate balances for every customer
  const creditClients = useMemo(() => {
    return customers.map(c => {
      const cLedger = ledger.filter(l => l.customerId === c.id);
      const totalOwed = cLedger.filter(l => l.type === 'charge').reduce((a, b) => a + b.amount, 0);
      const totalPaid = cLedger.filter(l => l.type === 'payment').reduce((a, b) => a + b.amount, 0);
      const balance = totalOwed - totalPaid;
      
      return {
        ...c,
        owed: totalOwed,
        paid: totalPaid,
        balance
      };
    }).filter(c => c.creditLimit > 0 || c.balance > 0 || c.type === 'credit')
      .filter(c => {
        const s = search.toLowerCase();
        const matchSearch = c.name.toLowerCase().includes(s) || c.phone.includes(s) || (c.city||'').toLowerCase().includes(s);
        
        let matchStatus = true;
        if (statusFilter === 'active') matchStatus = c.balance > 0 && c.status === 'active';
        if (statusFilter === 'paid') matchStatus = c.balance <= 0 && c.owed > 0;
        if (statusFilter === 'blacklisted') matchStatus = c.status === 'blacklisted';

        return matchSearch && matchStatus;
      });
  }, [customers, ledger, search, statusFilter]);

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModal || payAmount <= 0) return;

    addLedgerEntry({
      customerId: paymentModal.id,
      type: 'payment',
      reference: payRef || `PAY-${Date.now()}`,
      amount: payAmount,
      method: payMethod,
      note: 'Manual payment',
      user: 'Admin'
    });

    toast.success(`Payment of ${payAmount} recorded for ${paymentModal.name}`);
    setPaymentModal(null);
    setPayAmount(0);
    setPayRef('');
    
    // Receipt logic
    if (window.confirm('Print payment receipt?')) {
      const w = window.open('', '_blank');
      if (w) {
        w.document.write(`<html><body style="font-family:sans-serif;padding:20px;text-align:center">
          <h2>Payment Receipt</h2>
          <p>Client: ${paymentModal.name}</p>
          <p>Amount: +${payAmount}</p>
          <p>Method: ${payMethod.toUpperCase()}</p>
          <hr/><p>Thank you.</p>
          <script>window.print();window.close();</script>
        </body></html>`);
      }
    }
  };

  const blacklistClient = (c: Customer) => {
    if (window.confirm(`Blacklist ${c.name}?\nThey will not be allowed new credit.`)) {
      updateCustomer(c.id, { status: 'blacklisted' });
      toast.error('Client blacklisted');
    }
  };

  const unblacklistClient = (c: Customer) => {
    updateCustomer(c.id, { status: 'active' });
    toast.success('Client restored');
  };

  const sendReminder = (c: any) => {
    const msg = `Salam ${c.name}, nous vous rappelons qu'un solde de ${c.balance.toFixed(2)} DH est en attente. Merci de régulariser votre situation.`;
    const url = c.whatsapp 
      ? `https://wa.me/${c.whatsapp.replace(/\\D/g, '')}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="w-full h-full flex flex-col text-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Credit Clients</h1>
          <p className="text-xs text-gray-500 mt-1">Manage accounts receivable, ledgers, and reminders.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => {
            downloadCSV('credit-clients.csv', creditClients.map(c => ({ Name: c.name, Phone: c.phone, Balance: c.balance, Limit: c.creditLimit, Status: c.status })));
            toast.success('Exported to CSV');
          }} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5">
            <Download className="w-4 h-4" /> Export CSV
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
                placeholder="Search clients..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="py-1.5 px-3 text-xs bg-gray-50 border border-gray-200 rounded outline-none">
              <option value="all">All Status</option>
              <option value="active">Active Debt</option>
              <option value="paid">Fully Paid</option>
              <option value="blacklisted">Blacklisted</option>
            </select>
          </div>
        </div>

        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left text-xs align-middle">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
              <tr>
                <th className="p-3 font-medium uppercase tracking-wider">Client Name</th>
                <th className="p-3 font-medium uppercase tracking-wider text-right">Credit Limit</th>
                <th className="p-3 font-medium uppercase tracking-wider text-right">Remaining Debt</th>
                <th className="p-3 font-medium uppercase tracking-wider">Credit Usage</th>
                <th className="p-3 font-medium uppercase tracking-wider">Status</th>
                <th className="p-3 font-medium text-right uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {creditClients.length === 0 ? (
                <tr>
                   <td colSpan={6} className="text-center py-10 text-gray-400">
                     <UserX className="w-8 h-8 mx-auto mb-2 opacity-50" />
                     <p>No credit clients found.</p>
                   </td>
                 </tr>
              ) : (
                creditClients.map(c => {
                  const usagePct = c.creditLimit > 0 ? Math.min(100, (c.balance / c.creditLimit) * 100) : 0;
                  return (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="p-3">
                        <div className="font-bold text-gray-900 cursor-pointer hover:underline" onClick={() => navigate(`/credit/${c.id}`)}>{c.name}</div>
                        <div className="text-[10px] text-gray-500">{c.phone}</div>
                      </td>
                      <td className="p-3 text-right font-medium text-gray-600">
                        {c.creditLimit > 0 ? `${c.creditLimit.toFixed(0)} DH` : 'No Limit'}
                      </td>
                      <td className="p-3 text-right">
                        <span className={cn("font-black text-sm", c.balance > 0 ? 'text-red-600' : 'text-green-600')}>
                          {c.balance.toFixed(2)} DH
                        </span>
                      </td>
                      <td className="p-3 w-32">
                        <div className="flex flex-col gap-1">
                           <div className="flex justify-between text-[9px] font-bold text-gray-500">
                             <span>Usage</span> <span>{usagePct.toFixed(0)}%</span>
                           </div>
                           <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                             <div className={cn("h-1.5 rounded-full", usagePct > 90 ? 'bg-red-500' : usagePct > 75 ? 'bg-orange-500' : 'bg-blue-500')} style={{ width: `${usagePct}%` }}></div>
                           </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                          c.status === 'blacklisted' ? 'bg-red-100 text-red-700' :
                          c.balance <= 0 ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        )}>
                          {c.status === 'blacklisted' ? 'Blacklisted' : c.balance <= 0 ? 'Settled' : 'Active'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                          {c.status === 'active' && c.balance > 0 && (
                            <button onClick={() => setPaymentModal(c)} className="text-[10px] uppercase font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-1 rounded hover:bg-green-100">Pay</button>
                          )}
                          {c.balance > 0 && c.status !== 'blacklisted' && (
                             <button onClick={() => sendReminder(c)} className="p-1.5 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded" title="Reminder"><MessageCircle className="w-4 h-4"/></button>
                          )}
                          <button onClick={() => navigate(`/credit/${c.id}`)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded" title="Profile"><FileText className="w-4 h-4"/></button>
                          {c.status === 'blacklisted' ? (
                            <button onClick={() => unblacklistClient(c)} className="p-1.5 text-red-600 bg-red-50 rounded" title="Unblacklist"><ShieldAlert className="w-4 h-4"/></button>
                          ) : (
                            <button onClick={() => blacklistClient(c)} className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded" title="Blacklist"><ShieldAlert className="w-4 h-4"/></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {paymentModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900 text-[13px]">Register Payment</h3>
            </div>
            <form onSubmit={handlePayment} className="p-5 flex flex-col gap-4">
              <div className="bg-blue-50 border border-blue-100 p-3 rounded text-[11px] text-blue-900 font-medium flex justify-between">
                <span>Client: {paymentModal.name}</span>
                <span className="font-bold text-red-600">Owes: {(paymentModal as any).balance.toFixed(2)}</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Amount</label>
                <input required type="number" min="1" step="0.01" value={payAmount || ''} onChange={e => setPayAmount(parseFloat(e.target.value)||0)} className="w-full text-[13px] p-2 border border-gray-300 rounded outline-none font-mono" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Method</label>
                <select value={payMethod} onChange={e=>setPayMethod(e.target.value as any)} className="w-full text-xs p-2 border border-gray-300 rounded outline-none bg-white">
                  <option value="cash">Cash</option>
                  <option value="transfer">Bank Transfer</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Reference</label>
                <input type="text" value={payRef} onChange={e=>setPayRef(e.target.value)} placeholder="e.g. TR-20239..." className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={()=>setPaymentModal(null)} className="flex-1 py-2 text-gray-600 bg-gray-100 rounded text-xs font-bold hover:bg-gray-200 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 bg-green-600 text-white py-2 rounded text-xs font-bold hover:bg-green-700 shadow flex items-center justify-center gap-1.5"><CheckCircle className="w-4 h-4"/> Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
