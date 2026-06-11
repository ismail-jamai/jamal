import React, { useState } from 'react';
import { useStore } from '../store';
import { Save, Upload, Shield, Bell, Key, CreditCard, Users, Store, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from '../hooks/useTranslation';

export default function Settings() {
  const { settings, updateSettings, users } = useStore();
  const { t, language } = useTranslation();
  const [tab, setTab] = useState<'store'|'docs'|'tax'|'notif'|'payment'|'users'|'sec'|'lang'>('store');
  const [formData, setFormData] = useState({ ...settings });

  // Modal states
  const [showAddUser, setShowAddUser] = useState(false);
  const [showMatrix, setShowMatrix] = useState(false);
  const [showLoginHistory, setShowLoginHistory] = useState(false);
  const [show2FA, setShow2FA] = useState(false);

  const handleSave = () => {
    updateSettings(formData);
    toast.success(t('settingsSaved'));
  };

  const handleLanguageChange = (lang: 'en' | 'fr' | 'ar') => {
    updateSettings({ ...settings, language: lang });
    toast.success(t('languageChanged'));
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row gap-6">
       
       <div className="w-full md:w-64 shrink-0 flex flex-col gap-2">
         <h1 className="text-xl font-bold text-gray-800 mb-2">{t('settings')}</h1>
         
         {[
           {id: 'store', name: t('storeInfo'), icon: Store},
           {id: 'lang', name: t('language'), icon: Globe},
           {id: 'docs', name: t('documents'), icon: Save},
           {id: 'tax', name: t('vatTax'), icon: Shield},
           {id: 'notif', name: t('notifPrefs'), icon: Bell},
           {id: 'payment', name: t('payMethods'), icon: CreditCard},
           {id: 'users', name: t('usersPerms'), icon: Users},
           {id: 'sec', name: t('security'), icon: Key},
         ].map(tTab => (
           <button 
             key={tTab.id}
             onClick={() => setTab(tTab.id as any)}
             className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-all ${tab === tTab.id ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'}`}
           >
             <tTab.icon className="w-4 h-4" />
             {tTab.name}
           </button>
         ))}
       </div>

       <div className="flex-1 bg-white border border-gray-200 rounded-xl shadow-sm p-6 overflow-y-auto min-h-[500px]">
          {tab === 'lang' && (
            <div className="flex flex-col gap-6 max-w-2xl">
               <h2 className="text-lg font-bold text-gray-800 border-b pb-2">{t('language')}</h2>
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                 {[
                   { id: 'en', name: 'English', flag: '🇺🇸' },
                   { id: 'fr', name: 'Français', flag: '🇫🇷' },
                   { id: 'ar', name: 'العربية', flag: '🇲🇦' }
                 ].map(l => (
                   <button
                     key={l.id}
                     onClick={() => handleLanguageChange(l.id as any)}
                     className={`p-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${language === l.id ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-100' : 'border-gray-200 hover:border-blue-400'}`}
                   >
                     <span className="text-2xl">{l.flag}</span>
                     <span className="font-bold text-sm">{l.name}</span>
                     {language === l.id && <span className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">{t('active')}</span>}
                   </button>
                 ))}
               </div>
            </div>
          )}

          {tab === 'store' && (
            <div className="flex flex-col gap-6 max-w-2xl">
               <h2 className="text-lg font-bold text-gray-800 border-b pb-2">{t('storeInfo')}</h2>
               <div className="grid grid-cols-2 gap-4">
                 <div className="col-span-2 sm:col-span-1">
                   <label className="block text-xs font-bold text-gray-500 mb-1">{t('storeName')}</label>
                   <input type="text" value={formData.storeName} onChange={e=>setFormData({...formData, storeName: e.target.value})} className="w-full p-2 border rounded text-sm" />
                 </div>
                 <div className="col-span-2 sm:col-span-1">
                   <label className="block text-xs font-bold text-gray-500 mb-1">{t('iceRc')}</label>
                   <input type="text" value={formData.storeIce || ''} onChange={e=>setFormData({...formData, storeIce: e.target.value})} className="w-full p-2 border rounded text-sm" />
                 </div>
                 <div className="col-span-2 sm:col-span-1">
                   <label className="block text-xs font-bold text-gray-500 mb-1">{t('phone')}</label>
                   <input type="text" value={formData.storePhone} onChange={e=>setFormData({...formData, storePhone: e.target.value})} className="w-full p-2 border rounded text-sm" />
                 </div>
                 <div className="col-span-2 sm:col-span-1">
                   <label className="block text-xs font-bold text-gray-500 mb-1">{t('email')}</label>
                   <input type="email" value={formData.storeEmail} onChange={e=>setFormData({...formData, storeEmail: e.target.value})} className="w-full p-2 border rounded text-sm" />
                 </div>
                 <div className="col-span-2">
                   <label className="block text-xs font-bold text-gray-500 mb-1">{t('storeAddress')}</label>
                   <input type="text" value={formData.storeAddress} onChange={e=>setFormData({...formData, storeAddress: e.target.value})} className="w-full p-2 border rounded text-sm" />
                 </div>
               </div>
               <div>
                 <button onClick={handleSave} className="bg-blue-600 text-white px-6 py-2 rounded text-sm font-bold shadow hover:bg-blue-700">{t('saveStoreInfo')}</button>
               </div>
            </div>
          )}

          {tab === 'docs' && (
            <div className="flex flex-col gap-6 max-w-2xl">
               <h2 className="text-lg font-bold text-gray-800 border-b pb-2">{t('docConfig')}</h2>
               <div className="grid grid-cols-2 gap-4">
                 <div className="col-span-2">
                   <label className="block text-xs font-bold text-gray-500 mb-1">{t('accentColor')}</label>
                   <div className="flex gap-2">
                     <input type="color" value={formData.docColor || '#2563eb'} onChange={e=>setFormData({...formData, docColor: e.target.value})} className="w-12 h-10 border rounded p-1" />
                     <input type="text" value={formData.docColor || '#2563eb'} onChange={e=>setFormData({...formData, docColor: e.target.value})} className="w-32 p-2 border rounded text-sm uppercase" />
                   </div>
                 </div>
                 <div className="col-span-2">
                   <label className="block text-xs font-bold text-gray-500 mb-1">{t('termsConditions')}</label>
                   <textarea rows={3} value={formData.docTerms || ''} onChange={e=>setFormData({...formData, docTerms: e.target.value})} className="w-full p-2 border rounded text-sm"></textarea>
                 </div>
                 <div className="col-span-2">
                   <label className="block text-xs font-bold text-gray-500 mb-1">{t('footerText')}</label>
                   <input type="text" value={formData.docFooter || ''} onChange={e=>setFormData({...formData, docFooter: e.target.value})} placeholder={t('thankYouVisit')} className="w-full p-2 border rounded text-sm" />
                 </div>
               </div>
               <div className="flex gap-3">
                 <button onClick={handleSave} className="bg-blue-600 text-white px-6 py-2 rounded text-sm font-bold shadow hover:bg-blue-700">{t('saveSettings')}</button>
                 <button onClick={() => {
                   const win = window.open('', '_blank');
                   win?.document.write(`
                     <html><head><title>Document Preview</title></head>
                     <body style="font-family:sans-serif; padding:40px;">
                        <h1 style="color:${formData.docColor || '#000'}">${formData.storeName || 'Store'} Document Preview</h1>
                        <hr/>
                        <p><strong>${t('termsConditions')}:</strong><br/>${formData.docTerms || 'N/A'}</p>
                        <hr/>
                        <p><footer>${formData.docFooter || 'N/A'}</footer></p>
                     </body></html>
                   `);
                 }} className="bg-gray-100 text-gray-700 font-bold px-6 py-2 rounded text-sm border border-gray-200">{t('previewTemplate')}</button>
               </div>
            </div>
          )}

          {tab === 'tax' && (
            <div className="flex flex-col gap-6 max-w-xl">
               <h2 className="text-lg font-bold text-gray-800 border-b pb-2">{t('vatTax')}</h2>
               
               <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                 <div>
                   <div className="font-bold text-gray-800">{t('enableVat')}</div>
                 </div>
                 <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={formData.enableVat} onChange={e=>setFormData({...formData, enableVat: e.target.checked})} />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                 </label>
               </div>

               {formData.enableVat && (
                 <>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">{t('vatRate')} (%)</label>
                    <select value={formData.taxRate} onChange={e=>setFormData({...formData, taxRate: parseFloat(e.target.value)})} className="w-full p-2 border rounded text-sm bg-white font-medium">
                      <option value="0">0%</option>
                      <option value="7">7%</option>
                      <option value="10">10%</option>
                      <option value="14">14%</option>
                      <option value="20">20%</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">{t('salesMode')}</label>
                    <select value={formData.vatMode} onChange={e=>setFormData({...formData, vatMode: e.target.value as any})} className="w-full p-2 border rounded text-sm bg-white font-medium">
                      <option value="HT">{t('pricesHt')}</option>
                      <option value="TTC">{t('pricesTtc')}</option>
                    </select>
                  </div>
                 </>
               )}
               
               <div>
                 <button onClick={handleSave} className="bg-blue-600 text-white px-6 py-2 rounded text-sm font-bold shadow hover:bg-blue-700">{t('saveTaxSettings')}</button>
               </div>
            </div>
          )}

          {tab === 'payment' && (
            <div className="flex flex-col gap-6 max-w-xl">
               <h2 className="text-lg font-bold text-gray-800 border-b pb-2">{t('payMethods')}</h2>
               <div className="flex flex-col gap-3">
                 {[
                   { id: 'cash', label: t('cash') },
                   { id: 'card', label: t('card') },
                   { id: 'transfer', label: t('bankTransfer') },
                   { id: 'cheque', label: t('cheque') },
                   { id: 'credit', label: t('storeCredit') }
                 ].map(pm => {
                   const methods = formData.payMethods || [];
                   const checked = methods.includes(pm.id);
                   const toggle = () => {
                     if (checked) setFormData({...formData, payMethods: methods.filter(x=>x!==pm.id)});
                     else setFormData({...formData, payMethods: [...methods, pm.id]});
                   };
                   return (
                     <label key={pm.id} className="flex items-center gap-3 p-3 border rounded hover:bg-gray-50 cursor-pointer transition-colors">
                       <input type="checkbox" checked={checked} onChange={toggle} className="w-4 h-4 text-blue-600 rounded" />
                       <span className="font-bold text-sm">{pm.label}</span>
                     </label>
                   )
                 })}
               </div>
               <div>
                 <button onClick={handleSave} className="bg-blue-600 text-white px-6 py-2 rounded text-sm font-bold shadow hover:bg-blue-700">{t('savePayMethods')}</button>
               </div>
            </div>
          )}

          {tab === 'notif' && (
             <div className="flex flex-col gap-6 max-w-xl">
               <h2 className="text-lg font-bold text-gray-800 border-b pb-2">{t('notifPrefs')}</h2>
               {[
                 {k: 'notifyMarketplace', label: t('marketplaceOrdersNotif')},
                 {k: 'notifyLowStock', label: t('lowStockNotif')},
                 {k: 'notifyCredit', label: t('overdueCreditNotif')},
                 {k: 'notifyReturn', label: t('returnRequestsNotif')},
                 {k: 'notifyWithdrawal', label: t('withdrawalNotif')},
               ].map(opt => (
                 <div key={opt.k} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                   <div className="font-bold text-gray-800 text-sm">{opt.label}</div>
                   <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={(formData as any)[opt.k] !== false} onChange={e=>setFormData({...formData, [opt.k]: e.target.checked})} />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                   </label>
                 </div>
               ))}
               <div>
                 <button onClick={handleSave} className="bg-blue-600 text-white px-6 py-2 rounded text-sm font-bold shadow hover:bg-blue-700">{t('saveNotifPrefs')}</button>
               </div>
            </div>
          )}

          {tab === 'users' && (
             <div className="flex flex-col gap-6">
               <div className="flex justify-between items-center border-b pb-2">
                 <h2 className="text-lg font-bold text-gray-800">{t('usersRoles')}</h2>
                 <button className="bg-blue-100 text-blue-700 px-3 py-1.5 rounded text-xs font-bold uppercase tracking-tight hover:bg-blue-200 transition-colors" onClick={()=>setShowAddUser(true)}>+ {t('addUser')}</button>
               </div>

               <div className="border rounded overflow-hidden">
                 <table className="w-full text-left text-sm align-middle">
                  <thead className="bg-gray-50 text-gray-500 border-b">
                    <tr>
                      <th className="p-3 font-medium text-xs uppercase tracking-widest">{t('name')}</th>
                      <th className="p-3 font-medium text-xs uppercase tracking-widest">{t('role')}</th>
                      <th className="p-3 font-medium text-xs uppercase tracking-widest">{t('email')}</th>
                      <th className="p-3 font-medium text-xs uppercase tracking-widest text-right">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {users.map(u => (
                      <tr key={u.id}>
                        <td className="p-3 font-bold">{u.name} {u.isActive?'':<span className="text-[10px] text-red-500 uppercase ml-2 bg-red-50 px-1 rounded">{t('disabled')}</span>}</td>
                        <td className="p-3"><span className="bg-gray-100 text-gray-800 px-2 py-0.5 rounded text-xs uppercase font-bold">{u.role}</span></td>
                        <td className="p-3 text-gray-600 text-xs">{u.email}</td>
                        <td className="p-3 text-right">
                           <button onClick={()=>setShowMatrix(true)} className="text-blue-600 hover:underline mr-4 font-bold text-xs uppercase tracking-tighter">{t('permissions')}</button>
                           <button onClick={()=>{
                             if(window.confirm(t('confirm') + ' ' + u.email + '?')) {
                               toast.success(t('success') + ': ' + u.email);
                             }
                           }} className="text-orange-600 hover:underline font-bold text-xs uppercase tracking-tighter">{t('resetPwd')}</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                 </table>
               </div>
            </div>
          )}

          {tab === 'sec' && (
            <div className="flex flex-col gap-6 max-w-xl">
               <h2 className="text-lg font-bold text-gray-800 border-b pb-2">{t('security')}</h2>
               <div className="grid grid-cols-1 gap-4 text-left">
                 <div>
                   <label className="block text-xs font-bold text-gray-500 mb-1">{t('currentPwd')}</label>
                   <input type="password" placeholder="••••••••" className="w-full p-2 border rounded text-sm" />
                 </div>
                 <div>
                   <label className="block text-xs font-bold text-gray-500 mb-1">{t('newPwd')}</label>
                   <input type="password" placeholder="••••••••" className="w-full p-2 border rounded text-sm" />
                 </div>
                 <div className="pt-2">
                   <button onClick={() => toast.success(t('success'))} className="bg-gray-900 text-white px-6 py-2 rounded text-sm font-bold shadow hover:bg-black transition-colors">{t('changePwd')}</button>
                 </div>
               </div>

               <div className="border-t pt-6 mt-4">
                 <div className="flex justify-between items-center">
                   <div>
                     <div className="font-bold text-gray-900">{t('twoFactor')}</div>
                     <div className="text-xs text-gray-500 pt-1">Add an extra layer of security.</div>
                   </div>
                   <button onClick={() => setShow2FA(true)} className="border border-gray-300 bg-white shadow-sm px-4 py-1.5 rounded font-bold text-sm hover:bg-gray-50 transition-colors uppercase tracking-tight">{t('enable2FA')}</button>
                 </div>
               </div>

               <div className="border-t pt-6 mt-4">
                 <button onClick={() => {toast.success(t('success'));}} className="text-red-600 font-bold hover:underline mb-2 block text-sm transition-colors">{t('logoutOthers')}</button>
                 <button onClick={() => setShowLoginHistory(true)} className="text-blue-600 font-bold hover:underline text-sm transition-colors">{t('viewLoginHistory')}</button>
               </div>
            </div>
          )}

       </div>

       {showAddUser && (
         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <form className="bg-white rounded-xl shadow-xl w-full max-w-sm flex flex-col overflow-hidden" onSubmit={(e) => {
             e.preventDefault();
             toast.success(t('success'));
             setShowAddUser(false);
           }}>
             <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-sm uppercase tracking-tight">{t('inviteNewUser')}</h3>
                <button type="button" onClick={()=>setShowAddUser(false)} className="text-gray-400 hover:text-red-500 transition-colors">×</button>
             </div>
             <div className="p-4 flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">{t('name')}</label>
                  <input autoFocus required className="w-full text-xs p-2 border rounded" placeholder="John Doe" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">{t('email')}</label>
                  <input type="email" required className="w-full text-xs p-2 border rounded" placeholder="john@example.com" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">{t('role')}</label>
                  <select className="w-full text-xs p-2 border rounded font-medium">
                    <option>Admin</option>
                    <option>Manager</option>
                    <option>Cashier</option>
                  </select>
                </div>
             </div>
             <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
                <button type="button" onClick={()=>setShowAddUser(false)} className="px-4 py-2 border rounded text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors uppercase tracking-widest">{t('cancel')}</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded text-xs font-bold hover:bg-blue-700 transition-colors uppercase tracking-widest shadow-md">{t('sendInvite')}</button>
             </div>
           </form>
         </div>
       )}

       {showMatrix && (
         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-lg flex flex-col overflow-hidden">
             <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-sm uppercase tracking-tight">{t('permissionMatrix')}</h3>
                <button onClick={()=>setShowMatrix(false)} className="text-gray-400 hover:text-red-500 transition-colors">×</button>
             </div>
             <div className="p-4 flex flex-col gap-2 max-h-96 overflow-y-auto">
               <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" defaultChecked /> Can view Finance</label>
               <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" defaultChecked /> Can edit Products</label>
               <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" defaultChecked /> Can process Returns</label>
               <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" /> Can access Settings</label>
             </div>
             <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
                <button onClick={()=>setShowMatrix(false)} className="px-4 py-2 bg-blue-600 text-white rounded text-xs font-bold hover:bg-blue-700 transition-colors uppercase tracking-widest shadow-md">{t('save')}</button>
             </div>
           </div>
         </div>
       )}

       {showLoginHistory && (
         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-md flex flex-col overflow-hidden">
             <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-sm uppercase tracking-tight">{t('activeSessions')}</h3>
                <button onClick={()=>setShowLoginHistory(false)} className="text-gray-400 hover:text-red-500 transition-colors">×</button>
             </div>
             <div className="p-4 flex flex-col gap-3">
               <div className="text-sm p-3 border rounded-lg bg-gray-50">
                 <strong className="text-gray-900">Mac OS / Safari</strong> - IP: 192.168.1.1 <br/>
                 <span className="text-[10px] text-green-600 font-bold uppercase tracking-widest mt-1 block">Current Session (Active now)</span>
               </div>
               <div className="text-sm p-3 border rounded-lg bg-white">
                 <strong className="text-gray-900">iOS / Safari</strong> - IP: 104.22.41.3 <br/>
                 <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1 block">Last active: 2 hours ago</span>
               </div>
             </div>
             <div className="p-4 border-t bg-gray-50">
                <button onClick={()=>setShowLoginHistory(false)} className="w-full px-4 py-2 border rounded text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors uppercase tracking-widest">{t('close')}</button>
             </div>
           </div>
         </div>
       )}

       {show2FA && (
         <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-xl shadow-xl w-full max-w-sm flex flex-col overflow-hidden">
             <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                <h3 className="font-bold text-sm uppercase tracking-tight">{t('setup2FA')}</h3>
                <button onClick={()=>setShow2FA(false)} className="text-gray-400 hover:text-red-500 transition-colors">×</button>
             </div>
             <div className="p-6 text-center flex flex-col items-center">
               <div className="w-32 h-32 bg-gray-100 border border-gray-200 rounded flex items-center justify-center mb-4 text-[10px] text-gray-500 uppercase font-bold tracking-widest">[QR CODE MOCK]</div>
               <p className="text-xs text-gray-600 mb-4 font-medium leading-relaxed">{t('scanQrCode')}</p>
               <input type="text" placeholder={t('enter6DigitCode')} className="w-full text-center p-3 border rounded-lg mb-2 font-mono tracking-[0.5em] text-lg outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
             </div>
             <div className="p-4 border-t bg-gray-50 flex justify-end gap-2">
                <button onClick={()=>setShow2FA(false)} className="px-4 py-2 border rounded text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors uppercase tracking-widest">{t('cancel')}</button>
                <button onClick={()=>{toast.success(t('success')); setShow2FA(false);}} className="px-4 py-2 bg-blue-600 text-white rounded text-xs font-bold hover:bg-blue-700 transition-colors uppercase tracking-widest shadow-md">{t('verify')}</button>
             </div>
           </div>
         </div>
       )}

    </div>
  );
}
