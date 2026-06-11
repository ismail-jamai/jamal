import React, { useMemo, useState } from 'react';
import { useStore } from '../store';
import { Search, Download, Filter } from 'lucide-react';
import { downloadCSV } from '../utils/exportCsv';
import { toast } from 'sonner';

export default function HistoryLog() {
  const store = useStore();
  const [filterType, setFilterType] = useState('all');

  // Derive consolidated global history securely from all sources
  const historyLines = useMemo(() => {
    const lines: {id:string, date:string, type:string, ref:string, desc:string, amount?:number, user:string}[] = [];
    
    // POS
    store.sales.forEach(s => {
      lines.push({ id: s.id, date: s.date, type: 'POS Sale', ref: s.id, desc: `Sale ${s.items.length} items (Status: ${s.status})`, amount: s.total, user: 'Admin' });
    });

    // Marketplace
    store.orders.forEach(o => {
      o.timeline.forEach(t => {
        lines.push({ id: t.id, date: t.date, type: 'Marketplace', ref: o.number, desc: t.action, amount: o.supplierAmount, user: t.user });
      });
    });

    // Credit Ledger
    store.ledger.forEach(l => {
      lines.push({ id: l.id, date: l.date, type: 'Credit Ledger', ref: l.reference, desc: l.note || (`Credit ${l.type}`), amount: l.amount, user: l.user });
    });

    // Documents
    store.documents.forEach(d => {
      lines.push({ id: d.id, date: d.date, type: 'Document', ref: d.number, desc: `${d.type.toUpperCase()} created for ${d.customerName}`, amount: d.total, user: 'Admin' });
    });

    // Expenses
    store.expenses.forEach(e => {
        lines.push({ id: e.id, date: e.date, type: 'Finance Expense', ref: `EXP-${e.id.substring(0,4)}`, desc: e.note || e.category, amount: -e.amount, user: e.user });
    });

    // Sort by chronological descending
    return lines.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [store]);

  const filtered = filterType === 'all' ? historyLines : historyLines.filter(h => h.type.toLowerCase().includes(filterType.toLowerCase()));

  return (
    <div className="w-full h-full flex flex-col text-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Global History</h1>
          <p className="text-xs text-gray-500 mt-1">Unified audit log of all system activities.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => {
            downloadCSV('global-history.csv', filtered);
            toast.success('Exported to CSV');
          }} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-semibold hover:bg-gray-50 flex items-center gap-1.5">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg flex flex-col flex-1 min-h-[500px]">
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 flex gap-3 items-center bg-gray-50/50">
           <select value={filterType} onChange={e=>setFilterType(e.target.value)} className="w-48 text-xs p-2 border border-gray-300 rounded outline-none bg-white font-bold text-gray-700">
             <option value="all">All Events</option>
             <option value="pos">POS Sales</option>
             <option value="marketplace">Marketplace</option>
             <option value="credit">Credit Ledger</option>
             <option value="document">Documents</option>
             <option value="expense">Expenses</option>
           </select>
        </div>

        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left text-xs align-middle">
            <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
              <tr>
                <th className="p-3 font-medium uppercase tracking-wider">Date/Time</th>
                <th className="p-3 font-medium uppercase tracking-wider">Type</th>
                <th className="p-3 font-medium uppercase tracking-wider">Reference</th>
                <th className="p-3 font-medium uppercase tracking-wider">Description</th>
                <th className="p-3 font-medium uppercase tracking-wider">User</th>
                <th className="p-3 font-medium text-right uppercase tracking-wider">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                   <td colSpan={6} className="text-center py-12 text-gray-400">
                     <p>No records found.</p>
                   </td>
                 </tr>
              ) : (
                filtered.map(l => (
                  <tr key={l.id+`-`+l.date} className="hover:bg-gray-50 transition-colors">
                    <td className="p-3 whitespace-nowrap text-gray-900">{new Date(l.date).toLocaleString()}</td>
                    <td className="p-3 font-bold"><span className="bg-gray-100 px-2 py-0.5 rounded text-[10px] text-gray-700 uppercase tracking-widest">{l.type}</span></td>
                    <td className="p-3 font-mono text-blue-600">{l.ref}</td>
                    <td className="p-3 text-gray-600">{l.desc}</td>
                    <td className="p-3 text-gray-500">{l.user}</td>
                    <td className="p-3 text-right">
                      {l.amount !== undefined ? (
                         <span className={`font-bold ${l.amount < 0 ? 'text-red-500' : 'text-green-600'}`}>
                           {l.amount > 0 ? '+' : ''}{l.amount.toFixed(2)} DH
                         </span>
                      ) : <span className="text-gray-300">-</span>}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
