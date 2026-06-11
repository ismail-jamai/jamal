import React, { useState, useMemo } from 'react';
import { useStore, Product, Variant, CartItem, Customer, Sale } from '../store';
import { Search, Plus, Minus, Trash2, User, CreditCard, Check, X, FileText, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from '../hooks/useTranslation';

export default function POS() {
  const { products, customers, completeSale, settings } = useStore();
  const { t, language } = useTranslation();
  
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'cash'|'transfer'|'cheque'|'credit'>('cash');
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [reference, setReference] = useState('');
  const [globalDiscount, setGlobalDiscount] = useState<number>(0);

  const [showVariantModal, setShowVariantModal] = useState<Product | null>(null);

  // Cart calculations
  const subtotal = cart.reduce((acc, item) => acc + ((item.overridePrice ?? item.variant.price) * item.quantity), 0);
  const totalItemDiscount = cart.reduce((acc, item) => {
    const val = item.discountType === 'fixed' ? item.discount * item.quantity : ((item.overridePrice ?? item.variant.price) * (item.discount/100)) * item.quantity;
    return acc + val;
  }, 0);
  const taxableAmount = subtotal - totalItemDiscount - globalDiscount;
  const tax = taxableAmount * (settings.taxRate / 100);
  const total = taxableAmount + tax;

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products.slice(0, 12);
    const s = search.toLowerCase();
    return products.filter(p => p.name.toLowerCase().includes(s) || p.sku.toLowerCase().includes(s));
  }, [products, search]);

  const addToCart = (product: Product, variant: Variant) => {
    setCart(prev => {
      const existing = prev.find(i => i.variant.id === variant.id);
      if (existing) {
        return prev.map(i => i.variant.id === variant.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { product, variant, quantity: 1, discount: 0, discountType: 'percentage' }];
    });
    toast.success(`${product.name}: ${t('addedToCart')}`);
  };

  const handleProductClick = (product: Product) => {
    if (product.variants.length > 1) {
      setShowVariantModal(product);
    } else {
      addToCart(product, product.variants[0]);
    }
  };

  const handleCartQty = (variantId: string, q: number) => {
    if (q <= 0) {
      setCart(cart.filter(i => i.variant.id !== variantId));
    } else {
      setCart(cart.map(i => i.variant.id === variantId ? { ...i, quantity: q } : i));
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.error(t('cartEmpty'));
      return;
    }
    
    try {
      const sale = completeSale({
        items: cart,
        subtotal,
        totalDiscount: totalItemDiscount + globalDiscount,
        tax,
        total,
        customerId: selectedCustomer?.id,
        customerName: selectedCustomer?.name,
        payments: [{ method: paymentMethod, amount: paidAmount || total, reference }]
      });

      toast.success(t('saleComplete'));
      
      // Print Ticket simulation
      if (window.confirm(t('printReceipt'))) {
        const ticketWindow = window.open('', '_blank');
        if (ticketWindow) {
          ticketWindow.document.write(`
            <html><head><title>${t('receipt')} ${sale.id}</title>
            <style>body{font-family:monospace;width:300px;margin:0 auto;padding:20px} .text-center{text-align:center} .flex{display:flex;justify-content:space-between}</style>
            </head><body>
            <div class="text-center">
              <h2>${settings.storeName}</h2>
              <p>${settings.storeAddress}<br/>${settings.storePhone}</p>
              <hr/>
              <p>${t('receipt')}: ${sale.id}<br/>${t('date')}: ${new Date(sale.date).toLocaleString(language)}</p>
            </div>
            <hr/>
            ${sale.items.map(i => `<div class="flex"><span>${i.quantity}x ${i.product.name}</span><span>${((i.overridePrice ?? i.variant.price)*i.quantity).toFixed(2)}</span></div>`).join('')}
            <hr/>
            <div class="flex"><b>${t('total')}</b><b>${sale.total.toFixed(2)} ${settings.currency}</b></div>
            <p class="text-center">${t('thankYouVisit')}</p>
            <script>window.print(); window.close();</script>
            </body></html>
          `);
        }
      }

      // Reset
      setCart([]);
      setSelectedCustomer(null);
      setPaidAmount(0);
      setGlobalDiscount(0);
      setReference('');
    } catch (e) {
      toast.error(t('saleError'));
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-80px)] w-full overflow-hidden bg-gray-100 -m-5">
      
      {/* Products Grid */}
      <div className="flex-1 flex flex-col h-full bg-white border-r border-gray-200">
        <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
          <div className="flex items-center gap-2">
             <ShoppingCart className="w-5 h-5 text-gray-400" />
             <h2 className="font-black text-gray-800 uppercase tracking-tight">{t('storeSales')} <span className="text-gray-400 text-xs font-medium ml-1">({t('offlinePOS')})</span></h2>
          </div>
          <div className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded font-black uppercase">{t('liveRegister')}</div>
        </div>
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder={t('searchProducts')} 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-100 border-none rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm font-medium"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map(p => (
              <div 
                key={p.id} 
                onClick={() => handleProductClick(p)}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden cursor-pointer hover:border-blue-500 hover:shadow-md transition-all flex flex-col group"
              >
                <div className="h-24 bg-gray-50 flex items-center justify-center border-b border-gray-100 text-3xl">
                  {p.images[0] ? <img src={p.images[0]} className="w-full h-full object-cover" referrerPolicy="no-referrer" /> : '📦'}
                </div>
                <div className="p-3 flex-1 flex flex-col">
                  <div className="text-xs font-bold text-gray-900 line-clamp-2 leading-tight">{p.name}</div>
                  <div className="text-[10px] text-gray-400 mt-1">{p.variants.length} {p.variants.length > 1 ? t('variants') : t('variant')}</div>
                  <div className="mt-auto pt-2 flex justify-between items-end">
                    <span className="font-black text-blue-600 text-sm">{p.prices.store.toFixed(2)} {settings.currency}</span>
                    <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 rounded">{p.variants.reduce((a,v)=>a+v.stock,0)} {t('inStock')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cart sidebar */}
      <div className="w-full lg:w-96 flex flex-col h-full bg-gray-50 border-l border-gray-200">
        
        {/* Customer Select */}
        <div className="p-3 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-gray-400" />
            <select 
              value={selectedCustomer?.id || ''}
              onChange={e => setSelectedCustomer(customers.find(c => c.id === e.target.value) || null)}
              className="flex-1 text-sm bg-transparent font-medium text-gray-700 outline-none w-full"
            >
              <option value="">{t('walkInCustomer')}</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-3">
              <ShoppingCart className="w-12 h-12 opacity-20" />
              <p className="text-sm font-medium">{t('cartEmpty')}</p>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.variant.id} className="bg-white border border-gray-200 p-3 rounded-lg shadow-sm flex flex-col gap-2">
                <div className="flex justify-between">
                  <div className="font-bold text-gray-800 text-sm leading-tight flex-1">
                    {item.product.name}
                    {Object.values(item.variant.attributes).length > 0 && (
                      <span className="block text-[10px] text-gray-500 font-normal">
                        ({Object.values(item.variant.attributes).join(' / ')})
                      </span>
                    )}
                  </div>
                  <button onClick={() => handleCartQty(item.variant.id, 0)} className="text-red-400 hover:text-red-600 ml-2">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center border border-gray-300 rounded overflow-hidden">
                    <button onClick={() => handleCartQty(item.variant.id, item.quantity - 1)} className="px-2 py-1 bg-gray-50 hover:bg-gray-100 text-gray-600"><Minus className="w-3 h-3"/></button>
                    <input 
                      type="number" 
                      value={item.quantity} 
                      onChange={e => handleCartQty(item.variant.id, parseInt(e.target.value)||1)} 
                      className="w-10 text-center text-xs font-bold py-1 outline-none appearance-none"
                    />
                    <button onClick={() => handleCartQty(item.variant.id, item.quantity + 1)} className="px-2 py-1 bg-gray-50 hover:bg-gray-100 text-gray-600"><Plus className="w-3 h-3"/></button>
                  </div>
                  
                  <div className="font-black text-sm text-gray-900 line-content-rtl">
                    {((item.overridePrice ?? item.variant.price) * item.quantity).toFixed(2)} {settings.currency}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Payment & Totals */}
        <div className="bg-white border-t border-gray-200 p-4 shrink-0">
          <div className="space-y-1.5 mb-4 text-sm">
            <div className="flex justify-between text-gray-500 text-xs">
              <span>{t('subtotal')}</span>
              <span className="line-content-rtl">{subtotal.toFixed(2)} {settings.currency}</span>
            </div>
            {totalItemDiscount > 0 && (
              <div className="flex justify-between text-red-500 text-xs">
                <span>{t('discount')}</span>
                <span className="line-content-rtl">-{totalItemDiscount.toFixed(2)} {settings.currency}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-500 text-xs">
              <span>{t('tax')} ({settings.taxRate}%)</span>
              <span className="line-content-rtl">{tax.toFixed(2)} {settings.currency}</span>
            </div>
            <div className="flex justify-between font-black text-xl text-gray-900 pt-2 border-t border-gray-100">
              <span>{t('total')}</span>
              <span className="line-content-rtl">{total.toFixed(2)} {settings.currency}</span>
            </div>
          </div>

          <select 
            value={paymentMethod} 
            onChange={e => setPaymentMethod(e.target.value as any)}
            className="w-full p-2 mb-3 bg-gray-50 border border-gray-200 rounded text-sm outline-none font-medium text-gray-700"
          >
            <option value="cash">{t('cash')}</option>
            <option value="card">{t('card')}</option>
            <option value="transfer">{t('transfer')}</option>
            <option value="cheque">{t('cheque')}</option>
            <option value="credit">{t('credit')}</option>
          </select>

          {['cash', 'cheque', 'transfer'].includes(paymentMethod) && (
            <input 
              type="number" 
              placeholder={`${t('amountPaid')} (${t('optional')})`} 
              value={paidAmount || ''}
              onChange={e => setPaidAmount(parseFloat(e.target.value)||0)}
              className="w-full mb-3 p-2 border border-gray-300 rounded text-sm outline-none"
            />
          )}

          <div className="flex gap-2">
            <button onClick={() => {if(window.confirm(`${t('clear')} ${t('cart')}?`)) setCart([])}} className="flex-1 py-3 text-red-600 bg-red-50 rounded-lg text-sm font-bold hover:bg-red-100 transition-colors">
              {t('clear')}
            </button>
            <button onClick={handleCheckout} className="flex-[2] py-3 text-white bg-blue-600 rounded-lg text-sm font-bold shadow hover:bg-blue-700 hover:shadow-lg transition-all flex items-center justify-center gap-2">
              <Check className="w-5 h-5"/> {t('completeSale')}
            </button>
          </div>
        </div>

      </div>

      {/* Variant Selection Modal */}
      {showVariantModal && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900 uppercase tracking-tight">{t('selectVariant')}</h3>
              <button onClick={() => setShowVariantModal(null)} className="text-gray-400 hover:text-red-500 transition-colors"><X className="w-5 h-5"/></button>
            </div>
            <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
              {showVariantModal.variants.map(v => (
                <button 
                  key={v.id}
                  onClick={() => { addToCart(showVariantModal, v); setShowVariantModal(null); }}
                  className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors flex justify-between items-center group"
                >
                  <div>
                    <div className="font-bold text-gray-800 text-sm group-hover:text-blue-700">
                      {Object.values(v.attributes).join(' / ') || t('default')}
                    </div>
                    <div className="text-[10px] text-gray-500 mt-1 uppercase font-semibold">{v.stock} {t('inStock')}</div>
                  </div>
                  <div className="font-black text-gray-900 group-hover:text-blue-600">{v.price.toFixed(2)} {settings.currency}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
