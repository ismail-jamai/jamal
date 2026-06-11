import React, { useState, useMemo } from 'react';
import { useStore, Expense, Withdrawal } from '../store';
import { Download, Plus, AlertCircle, RefreshCw, Wallet as WalletIcon, CreditCard, ArrowDownRight, ArrowUpRight, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { downloadCSV } from '../utils/exportCsv';
import { useTranslation } from '../hooks/useTranslation';

export default function Finance() {
  const [tab, setTab] = useState<'caisse'|'wallet'|'expenses'>('caisse');
  const store = useStore();
  const { t, language } = useTranslation();
  const { 
    cashRegister, openCashRegister, closeCashRegister, addExpense, addCashOut, 
    walletBalance, withdrawals, requestWithdrawal,
    expenses, deleteExpense, sales 
  } = store;

  // Caisse Data
  const [caisseAmount, setCaisseAmount] = useState<number | ''>('');
  const [cashoutAmount, setCashoutAmount] = useState<number | ''>('');
  const [cashoutReason, setCashoutReason] = useState('');
  const [cashoutModal, setCashoutModal] = useState(false);
  const [closingModal, setClosingModal] = useState(false);
  const [actualBalance, setActualBalance] = useState<number | ''>('');

  // Expenses Form
  const [expenseModal, setExpenseModal] = useState(false);
  const [expenseCat, setExpenseCat] = useState('Rent');
  const [expenseAmt, setExpenseAmt] = useState<number|''>('');
  const [expenseNote, setExpenseNote] = useState('');

  // Wallet
  const [withdrawalModal, setWithdrawalModal] = useState(false);
  const [wAmount, setWAmount] = useState<number|''>('');
  const [wMethod, setWMethod] = useState<'bank'|'wallet'>('bank');
  const [wDetails, setWDetails] = useState('');
  
  // Computations
  const salesToday = useMemo(() => {
    if (!cashRegister.openedAt) return 0;
    const since = new Date(cashRegister.openedAt).getTime();
    return sales.filter(s => new Date(s.date).getTime() >= since && s.status === 'completed' && s.source === 'offline_pos').reduce((sum, s) => sum + s.total, 0);
  }, [sales, cashRegister.openedAt]);

  const expensesToday = useMemo(() => {
    if (!cashRegister.openedAt) return 0;
    const since = new Date(cashRegister.openedAt).getTime();
    return expenses.filter(e => new Date(e.date).getTime() >= since).reduce((sum, e) => sum + e.amount, 0);
  }, [expenses, cashRegister.openedAt]);

  const expectedBalance = cashRegister.openingAmount + salesToday - expensesToday;
  const differenceValue = (actualBalance || 0) - expectedBalance;

  const totalWithdrawn = withdrawals.filter(w => w.status === 'approved').reduce((sum, w) => sum + w.amount, 0);
  const pendingWithdrawn = withdrawals.filter(w => w.status === 'pending').reduce((sum, w) => sum + w.amount, 0);
  const totalEarnedValue = walletBalance + totalWithdrawn + pendingWithdrawn;

  // Handlers
  const handleOpenRegister = () => {
    if (typeof caisseAmount !== 'number' || caisseAmount < 0) return toast.error(t('error'));
    openCashRegister(caisseAmount);
    toast.success(t('success'));
    setCaisseAmount('');
  };

  const handleCashOut = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof cashoutAmount !== 'number' || cashoutAmount <= 0) return toast.error(t('error'));
    addCashOut(cashoutAmount, cashoutReason || 'Manual Cash Out');
    toast.success(t('success'));
    setCashoutModal(false); setCashoutAmount(''); setCashoutReason('');
  };

  const handleExpenseSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof expenseAmt !== 'number' || expenseAmt <= 0) return toast.error(t('error'));
    addExpense({
      category: expenseCat,
      amount: expenseAmt,
      note: expenseNote,
      user: 'Admin'
    });
    toast.success(t('success'));
    setExpenseModal(false); setExpenseAmt(''); setExpenseNote('');
  };

  const handleCloseRegister = () => {
    if (typeof actualBalance !== 'number') return toast.error(t('error'));
    closeCashRegister(differenceValue);
    toast.success(t('success'));
    setClosingModal(false);
  };

  const handleWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof wAmount !== 'number' || wAmount <= 0 || wAmount > walletBalance) return toast.error(t('error'));
    if (!wDetails) return toast.error(t('error'));
    requestWithdrawal({ amount: wAmount, method: wMethod, details: wDetails, note: 'User requested' });
    toast.success(t('success'));
    setWithdrawalModal(false); setWAmount(''); setWDetails('');
  };

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-800">{t('finance')}</h1>
          <p className="text-xs text-gray-500 mt-1">{t('financeDescription')}</p>
        </div>
      </div>

      <div className="flex bg-gray-200 p-1 rounded-lg w-fit mb-6 shadow-inner">
        {['caisse', 'wallet', 'expenses'].map(tabKey => (
          <button 
            key={tabKey}
            onClick={() => setTab(tabKey as any)}
            className={`px-6 py-2 text-xs font-bold rounded-md transition-all ${tab === tabKey ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {tabKey === 'caisse' ? t('caisseMagasin') : tabKey === 'wallet' ? t('platformWallet') : t('expenses')}
          </button>
        ))}
      </div>

      {tab === 'caisse' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex-1">
          {cashRegister.status === 'closed' ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
               <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                 <WalletIcon className="w-8 h-8 text-gray-400" />
               </div>
               <h2 className="text-xl font-bold text-gray-800 mb-2">{t('registerClosed')}</h2>
               <p className="text-sm text-gray-500 mb-6 max-w-sm">{t('registerOpenNotice')}</p>
               <div className="flex items-center gap-3 w-full max-w-xs">
                 <input type="number" min="0" placeholder={`${t('openingAmount')} (DH)`} value={caisseAmount} onChange={e=>setCaisseAmount(parseFloat(e.target.value)||'')} className="flex-1 p-3 border border-gray-300 rounded font-bold text-gray-800 focus:ring-1 focus:ring-blue-500 outline-none" />
                 <button onClick={handleOpenRegister} className="px-6 py-3 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 shadow shrink-0">{t('open')}</button>
               </div>
            </div>
          ) : (
            <div className="flex flex-col h-full">
               <div className="flex justify-between items-center mb-8">
                 <div>
                   <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                     <span className="w-3 h-3 rounded-full bg-green-500 block"></span> {t('activeRegister')}
                   </h2>
                   <p className="text-xs text-gray-500 mt-1">{t('openedAt')}: {new Date(cashRegister.openedAt!).toLocaleString(language)}</p>
                 </div>
                 <div className="flex gap-2">
                   <button onClick={()=>setExpenseModal(true)} className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">{t('addExpense')}</button>
                   <button onClick={()=>setCashoutModal(true)} className="px-4 py-2 bg-orange-50 text-orange-600 border border-orange-200 rounded text-xs font-bold hover:bg-orange-100">{t('cashOut')}</button>
                   <button onClick={()=>setClosingModal(true)} className="px-4 py-2 bg-gray-900 text-white rounded text-xs font-bold hover:bg-black shadow">{t('closeRegister')}</button>
                 </div>
               </div>

               <div className="grid grid-cols-4 gap-6 mb-8">
                 <div className="p-5 bg-gray-50 border border-gray-200 rounded-lg">
                   <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{t('openingAmount')}</div>
                   <div className="text-2xl font-black text-gray-800">{cashRegister.openingAmount.toFixed(2)} DH</div>
                 </div>
                 <div className="p-5 bg-green-50 border border-green-200 rounded-lg">
                   <div className="text-xs font-bold text-green-600 uppercase tracking-wider mb-2">{t('salesToday')}</div>
                   <div className="text-2xl font-black text-green-700">{salesToday.toFixed(2)} DH</div>
                 </div>
                 <div className="p-5 bg-red-50 border border-red-200 rounded-lg">
                   <div className="text-xs font-bold text-red-600 uppercase tracking-wider mb-2">{t('expensesCashOut')}</div>
                   <div className="text-2xl font-black text-red-700">{expensesToday.toFixed(2)} DH</div>
                 </div>
                 <div className="p-5 bg-blue-50 border border-blue-200 rounded-lg">
                   <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">{t('currentBalance')}</div>
                   <div className="text-2xl font-black text-blue-700">{cashRegister.currentBalance.toFixed(2)} DH</div>
                 </div>
               </div>
            </div>
          )}
        </div>
      )}

      {tab === 'wallet' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex-1 flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-lg font-bold text-gray-800">{t('platformWallet')}</h2>
              <p className="text-xs text-gray-500 mt-1">{t('earningsMarketplace')}</p>
            </div>
            <button onClick={()=>setWithdrawalModal(true)} className="px-4 py-2 bg-green-600 text-white rounded text-xs font-bold hover:bg-green-700 shadow">{t('requestWithdrawal')}</button>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-8">
             <div className="p-6 bg-gradient-to-br from-green-500 to-emerald-700 rounded-xl shadow border border-green-700 text-white">
               <div className="text-xs font-bold text-green-100 uppercase tracking-wider mb-2">{t('availableBalance')}</div>
               <div className="text-3xl font-black">{walletBalance.toFixed(2)} DH</div>
             </div>
             <div className="p-6 bg-gray-50 border border-gray-200 rounded-xl">
               <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{t('totalEarned')}</div>
               <div className="text-xl font-bold text-gray-800">{totalEarnedValue.toFixed(2)} DH</div>
             </div>
             <div className="p-6 bg-gray-50 border border-gray-200 rounded-xl">
               <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{t('totalWithdrawn')}</div>
               <div className="text-xl font-bold text-gray-800">{totalWithdrawn.toFixed(2)} DH</div>
             </div>
          </div>

          <h3 className="font-bold text-gray-800 mb-3 border-b border-gray-100 pb-2">{t('recentWithdrawals')}</h3>
          {withdrawals.length === 0 ? (
            <div className="py-8 text-center text-gray-500 text-sm">{t('noWithdrawalHistory')}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm align-middle">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="p-3 font-medium uppercase text-xs">{t('date')}</th>
                    <th className="p-3 font-medium uppercase text-xs">{t('amount')}</th>
                    <th className="p-3 font-medium uppercase text-xs">{t('method')}</th>
                    <th className="p-3 font-medium uppercase text-xs">{t('details')}</th>
                    <th className="p-3 font-medium uppercase text-xs text-right">{t('status')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {withdrawals.map(w => (
                    <tr key={w.id}>
                      <td className="p-3">{new Date(w.date).toLocaleDateString(language)}</td>
                      <td className="p-3 font-bold">{w.amount.toFixed(2)} DH</td>
                      <td className="p-3 uppercase text-xs">{t(w.method)}</td>
                      <td className="p-3 text-gray-600">{w.details}</td>
                      <td className="p-3 text-right">
                         <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${w.status==='approved'?'bg-green-100 text-green-700':w.status==='pending'?'bg-orange-100 text-orange-700':'bg-red-100 text-red-700'}`}>
                           {t(w.status)}
                         </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'expenses' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex-1 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-800">{t('expensesCosts')}</h2>
            <div className="flex gap-2">
              <button onClick={() => {
                downloadCSV('expenses.csv', expenses);
                toast.success(t('success'));
              }} className="px-3 py-1.5 border border-gray-300 rounded text-xs font-bold text-gray-700 hover:bg-gray-50 flex items-center gap-1"><Download className="w-4 h-4"/> {t('export')}</button>
              <button onClick={()=>setExpenseModal(true)} className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-bold hover:bg-blue-700 flex items-center gap-1"><Plus className="w-4 h-4"/> {t('addExpense')}</button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs align-middle">
              <thead className="bg-gray-50 text-gray-500 border-b border-gray-200">
                <tr>
                  <th className="p-3 font-medium uppercase">{t('date')}</th>
                  <th className="p-3 font-medium uppercase">{t('category')}</th>
                  <th className="p-3 font-medium uppercase">{t('description')}</th>
                  <th className="p-3 font-medium uppercase text-right">{t('amount')}</th>
                  <th className="p-3 font-medium uppercase text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {expenses.length === 0 ? (
                  <tr><td colSpan={5} className="py-8 text-center text-gray-500">{t('noExpensesRecorded')}</td></tr>
                ) : (
                  expenses.map(e => (
                    <tr key={e.id} className="hover:bg-gray-50">
                      <td className="p-3">{new Date(e.date).toLocaleDateString(language)}</td>
                      <td className="p-3">
                        <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-bold text-[10px] uppercase">{t(e.category.toLowerCase()) || e.category}</span>
                      </td>
                      <td className="p-3 text-gray-600">{e.note || '-'}</td>
                      <td className="p-3 text-right font-bold text-red-600">-{e.amount.toFixed(2)} DH</td>
                      <td className="p-3 text-right">
                        <button onClick={()=>{if(window.confirm(t('confirmDelete'))) deleteExpense(e.id)}} className="text-red-500 hover:text-red-700 font-bold">{t('delete')}</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODALS */}
      {cashoutModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl border border-gray-100 transition-all">
            <h3 className="font-black text-lg mb-6 text-gray-900 border-b border-gray-50 pb-3 uppercase tracking-tight">{t('cashOut')}</h3>
            <form onSubmit={handleCashOut} className="flex flex-col gap-5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">{t('amount')}</label>
                <input required type="number" min="0" value={cashoutAmount} onChange={e=>setCashoutAmount(parseFloat(e.target.value)||'')} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-orange-100 outline-none transition-all font-bold" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">{t('description')}</label>
                <input required type="text" value={cashoutReason} onChange={e=>setCashoutReason(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-orange-100 outline-none transition-all font-medium" />
              </div>
              <div className="flex gap-2 justify-end mt-4 pt-4 border-t border-gray-50">
                <button type="button" onClick={()=>setCashoutModal(false)} className="px-6 py-3 bg-gray-100 text-gray-500 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all">{t('cancel')}</button>
                <button type="submit" className="px-6 py-3 bg-orange-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-orange-700 transition-all shadow-lg shadow-orange-100">{t('save')} {t('cashOut')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {expenseModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl border border-gray-100 transition-all">
            <h3 className="font-black text-lg mb-6 text-gray-900 border-b border-gray-50 pb-3 uppercase tracking-tight">{t('addExpense')}</h3>
            <form onSubmit={handleExpenseSave} className="flex flex-col gap-5">
               <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">{t('category')}</label>
                <select value={expenseCat} onChange={e=>setExpenseCat(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all font-bold">
                  <option value="Rent">{t('rent')}</option>
                  <option value="Salary">{t('salary')}</option>
                  <option value="Transport">{t('transport')}</option>
                  <option value="Packaging">{t('packaging')}</option>
                  <option value="Marketing">{t('marketing')}</option>
                  <option value="Cash Out">{t('cashOut')}</option>
                  <option value="Other">{t('other')}</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">{t('amount')}</label>
                <input required type="number" min="0" value={expenseAmt} onChange={e=>setExpenseAmt(parseFloat(e.target.value)||'')} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all font-bold" />
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">{t('description')}</label>
                <input required type="text" value={expenseNote} onChange={e=>setExpenseNote(e.target.value)} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all font-medium" />
              </div>
              <div className="flex gap-2 justify-end mt-4 pt-4 border-t border-gray-50">
                <button type="button" onClick={()=>setExpenseModal(false)} className="px-6 py-3 bg-gray-100 text-gray-500 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all">{t('cancel')}</button>
                <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">{t('save')} {t('expense')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {closingModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-100 transition-all">
            <h3 className="font-black text-xl mb-6 text-center text-gray-900 uppercase tracking-tight">{t('registerSummary')}</h3>
            <div className="space-y-4 mb-8 text-sm bg-gray-50 p-6 rounded-2xl border border-gray-100">
              <div className="flex justify-between text-gray-500 font-bold"><span>{t('openingAmount')}:</span> <span className="text-gray-900">{cashRegister.openingAmount.toFixed(2)} DH</span></div>
              <div className="flex justify-between text-green-600 font-bold"><span>{t('salesToday')}:</span> <span>+{salesToday.toFixed(2)} DH</span></div>
              <div className="flex justify-between text-red-600 font-bold"><span>{t('expensesCashOut')}:</span> <span>-{expensesToday.toFixed(2)} DH</span></div>
              <div className="flex justify-between font-black text-gray-900 text-lg pt-4 border-t border-gray-200"><span>{t('expectedBalance')}:</span> <span>{expectedBalance.toFixed(2)} DH</span></div>
            </div>
            
            <div className="mb-8">
               <label className="block text-[10px] font-black justify-center text-center text-gray-400 uppercase tracking-widest mb-3">{t('actualBalanceInDrawer')} (DH)</label>
               <input required type="number" min="0" value={actualBalance} onChange={e=>setActualBalance(parseFloat(e.target.value)||'')} className="w-full p-4 border border-gray-200 rounded-2xl text-2xl font-black outline-none text-center bg-gray-50 focus:bg-white focus:ring-4 focus:ring-gray-100 transition-all" />
               {actualBalance !== '' && (
                 <div className={`mt-4 text-center text-sm font-black uppercase tracking-widest ${differenceValue === 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {t('difference')}: {differenceValue > 0 ? '+' : ''}{differenceValue.toFixed(2)} DH
                 </div>
               )}
            </div>

            <div className="flex gap-2">
              <button onClick={()=>setClosingModal(false)} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all">{t('cancel')}</button>
              <button onClick={handleCloseRegister} className="flex-1 py-4 bg-gray-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-gray-100">{t('confirm')} & {t('close')}</button>
            </div>
          </div>
        </div>
      )}

      {withdrawalModal && (
         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl border border-gray-100 transition-all">
            <h3 className="font-black text-lg mb-6 text-gray-900 border-b border-gray-50 pb-3 uppercase tracking-tight">{t('requestWithdrawal')}</h3>
            <form onSubmit={handleWithdrawal} className="flex flex-col gap-5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">{t('amount')} (Max: {walletBalance.toFixed(2)})</label>
                <input required type="number" min="1" max={walletBalance} value={wAmount} onChange={e=>setWAmount(parseFloat(e.target.value)||'')} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-green-100 outline-none transition-all font-bold" />
              </div>
               <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">{t('method')}</label>
                <select value={wMethod} onChange={e=>setWMethod(e.target.value as any)} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-green-100 outline-none transition-all font-bold">
                  <option value="bank">{t('bankTransfer')}</option>
                  <option value="wallet">{t('mobileWallet')}</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">{t('accountDetailsRib')}</label>
                <textarea required value={wDetails} onChange={e=>setWDetails(e.target.value)} rows={3} className="w-full p-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-green-100 outline-none transition-all resize-none font-medium" placeholder={t('incidentDescription')}></textarea>
              </div>
              <div className="flex gap-2 justify-end mt-4 pt-4 border-t border-gray-50">
                <button type="button" onClick={()=>setWithdrawalModal(false)} className="px-6 py-3 bg-gray-100 text-gray-500 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-all">{t('cancel')}</button>
                <button type="submit" className="px-6 py-3 bg-green-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg shadow-green-100">{t('submitRequest')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
