import React, { useState, useEffect } from 'react';
import { useStore, Product, Variant, StockMovement } from '../store';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, FileText, Settings, Key, DollarSign, Boxes, Plus, X, Upload } from 'lucide-react';
import { toast } from 'sonner';

export default function ProductForm() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const { products, addProduct, updateProduct, adjustStock } = useStore();

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '', description: '', category: '', collection: '', brand: '', sku: '', barcode: '',
    images: [],
    status: 'active', marketplacePublished: false,
    prices: { store: 0, wholesale: 0, dropship: 0, promo: 0, promoActive: false, moq: 1 },
    variants: [{ id: `v-${Date.now()}`, attributes: {}, sku: '', price: 0, stock: 0 }]
  });

  const [attributes, setAttributes] = useState<{name: string, values: string[]}[]>([]);
  const [newAttrBase, setNewAttrBase] = useState('');
  const [newAttrValue, setNewAttrValue] = useState('');

  useEffect(() => {
    if (!isNew) {
      const existing = products.find(p => p.id === id);
      if (existing) {
        setFormData(existing);
        // Extract attributes from permutations
        const attrMap = new Map<string, Set<string>>();
        existing.variants.forEach(v => {
          Object.entries(v.attributes).forEach(([k, val]) => {
            if (!attrMap.has(k)) attrMap.set(k, new Set());
            attrMap.get(k)!.add(val);
          });
        });
        const extracted = Array.from(attrMap.entries()).map(([name, valuesSet]) => ({
          name, values: Array.from(valuesSet)
        }));
        setAttributes(extracted);
      } else {
        toast.error('Product not found');
        navigate('/products');
      }
    }
  }, [id, products, isNew, navigate]);

  const handleChange = (field: keyof Product, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const handlePriceChange = (field: keyof Product['prices'], value: number | boolean) => {
    setFormData(prev => ({ ...prev, prices: { ...prev.prices!, [field]: value } }));
  };

  const handleGenerateVariantCombinations = () => {
    if (attributes.length === 0) {
      setFormData(prev => ({ ...prev, variants: [{ id: `v-${Date.now()}`, attributes: {}, sku: `${formData.sku || 'SKU'}-DEFAULT`, price: formData.prices?.store || 0, stock: 0 }]}));
      return;
    }

    const combinations: Record<string, string>[] = [{}];
    for (const attr of attributes) {
      const temp: Record<string, string>[] = [];
      for (const combo of combinations) {
        for (const val of attr.values) {
          temp.push({ ...combo, [attr.name]: val });
        }
      }
      combinations.length = 0;
      combinations.push(...temp);
    }

    // Attempt to merge existing stock/prices
    const newVariants: Variant[] = combinations.map((combo, idx) => {
      const existing = formData.variants?.find(v => JSON.stringify(v.attributes) === JSON.stringify(combo));
      return existing || {
        id: `v-${Date.now()}-${idx}`,
        attributes: combo,
        sku: `${formData.sku || 'SKU'}-${Object.values(combo).map(v => v.substring(0,3).toUpperCase()).join('-')}`,
        price: formData.prices?.store || 0,
        stock: 0
      };
    });

    setFormData(prev => ({ ...prev, variants: newVariants }));
    toast.success('Variants regenerated');
  };

  const addAttribute = () => {
    if (!newAttrBase.trim()) return;
    setAttributes([...attributes, { name: newAttrBase.trim(), values: [] }]);
    setNewAttrBase('');
  };

  const addAttributeValue = (attrIndex: number, value: string) => {
    if (!value.trim()) return;
    const newAttrs = [...attributes];
    if (!newAttrs[attrIndex].values.includes(value.trim())) {
      newAttrs[attrIndex].values.push(value.trim());
      setAttributes(newAttrs);
    }
  };

  const removeAttribute = (index: number) => {
    const newAttrs = [...attributes];
    newAttrs.splice(index, 1);
    setAttributes(newAttrs);
  };

  const handleVariantChange = (vid: string, field: keyof Variant, value: any) => {
    const nv = formData.variants?.map(v => v.id === vid ? { ...v, [field]: value } : v);
    setFormData(prev => ({ ...prev, variants: nv }));
  };

  const saveProduct = (status: 'active' | 'inactive' = 'active') => {
    if (!formData.name || !formData.sku) {
      toast.error('Name and SKU are required');
      return;
    }

    const finalProduct: Product = {
      ...formData as Product,
      id: isNew ? `p-${Date.now()}` : id!,
      status,
      createdAt: isNew ? new Date().toISOString() : formData.createdAt!,
      updatedAt: new Date().toISOString(),
    };

    if (isNew) {
      addProduct(finalProduct);
      // adjust initial stock explicitly
      finalProduct.variants.forEach(v => {
        if (v.stock > 0) {
          adjustStock(finalProduct.id, v.id, {
            type: 'set', changeAmount: v.stock, reason: 'manual', note: 'Initial setup', user: 'System'
          });
        }
      });
      toast.success('Product created');
    } else {
      updateProduct(finalProduct.id, finalProduct);
      toast.success('Product updated');
    }
    navigate('/products');
  };

  return (
    <div className="w-full h-full flex flex-col text-sm">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/products')} className="p-2 border border-gray-200 bg-white rounded-lg text-gray-500 hover:bg-gray-50">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{isNew ? 'New Product' : 'Edit Product'}</h1>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => saveProduct('inactive')} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded text-xs font-semibold hover:bg-gray-50">
            Save Draft
          </button>
          <button onClick={() => saveProduct('active')} className="bg-blue-600 text-white px-4 py-2 rounded text-xs font-semibold hover:bg-blue-700 flex items-center gap-1.5 shadow-sm">
            <Save className="w-4 h-4" /> {isNew ? 'Create Product' : 'Update Product'}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 flex flex-col gap-6">
          {/* General */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2"><FileText className="w-4 h-4" /> General Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Product Name</label>
                <input value={formData.name} onChange={e => handleChange('name', e.target.value)} type="text" className="w-full text-xs p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none" placeholder="e.g., Organic Honey" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Description</label>
                <textarea value={formData.description} onChange={e => handleChange('description', e.target.value)} rows={3} className="w-full text-xs p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none" placeholder="Detailed product description..."></textarea>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2"><DollarSign className="w-4 h-4" /> Pricing & Wholesale</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Store Price</label>
                <input value={formData.prices?.store} onChange={e => handlePriceChange('store', parseFloat(e.target.value))} type="number" className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Wholesale Price</label>
                <input value={formData.prices?.wholesale} onChange={e => handlePriceChange('wholesale', parseFloat(e.target.value))} type="number" className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Dropship Price</label>
                <input value={formData.prices?.dropship} onChange={e => handlePriceChange('dropship', parseFloat(e.target.value))} type="number" className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Wholesale MOQ</label>
                <input value={formData.prices?.moq} onChange={e => handlePriceChange('moq', parseInt(e.target.value))} type="number" className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-3">
              <input type="checkbox" checked={formData.prices?.promoActive} onChange={e => handlePriceChange('promoActive', e.target.checked)} className="rounded" />
              <label className="text-xs font-semibold text-gray-900">Enable Promo Price</label>
              {formData.prices?.promoActive && (
                <input value={formData.prices?.promo} onChange={e => handlePriceChange('promo', parseFloat(e.target.value))} type="number" placeholder="Promo Price" className="ml-2 w-32 text-xs p-1 border border-gray-300 rounded outline-none" />
              )}
            </div>
          </div>

          {/* Variants */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2"><Boxes className="w-4 h-4" /> Variants Manager</h2>
            </div>
            
            <div className="mb-6 space-y-3 p-4 bg-gray-50 border border-gray-200 rounded-lg">
              {attributes.map((attr, idx) => (
                <div key={idx} className="flex flex-col gap-2 p-3 bg-white border border-gray-200 rounded">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-900">{attr.name}</span>
                    <button onClick={() => removeAttribute(idx)} className="text-gray-400 hover:text-red-500"><X className="w-3 h-3"/></button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {attr.values.map(v => (
                      <span key={v} className="bg-gray-100 border border-gray-200 px-2 py-0.5 rounded text-[10px] text-gray-700">{v}</span>
                    ))}
                    <div className="flex items-center">
                       <input 
                         type="text" 
                         placeholder={`Add ${attr.name}...`} 
                         className="w-24 text-[10px] p-1 border border-gray-300 rounded outline-none"
                         onKeyDown={(e) => {
                           if (e.key === 'Enter') {
                             e.preventDefault();
                             addAttributeValue(idx, e.currentTarget.value);
                             e.currentTarget.value = '';
                           }
                         }}
                       />
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="flex items-center gap-2 pt-2">
                <input 
                  type="text" 
                  value={newAttrBase} 
                  onChange={e => setNewAttrBase(e.target.value)} 
                  placeholder="New Attribute (e.g. Color, Size)" 
                  className="w-48 text-xs p-1.5 border border-gray-300 rounded outline-none"
                />
                <button onClick={addAttribute} className="bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded text-xs font-medium hover:bg-gray-50 shadow-sm">
                  Add Attribute
                </button>
                <button onClick={handleGenerateVariantCombinations} className="ml-auto bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded text-xs font-bold hover:bg-blue-100">
                  Generate Combinations {attributes.length > 0 && `(Will reset config)`}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-500">
                  <tr>
                    <th className="p-2 font-medium">Variant</th>
                    <th className="p-2 font-medium">SKU</th>
                    <th className="p-2 font-medium">Price</th>
                    <th className="p-2 font-medium">Stock</th>
                    <th className="p-2 font-medium w-32">Image</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {formData.variants?.map((v, idx) => (
                    <tr key={idx}>
                      <td className="p-2 font-medium text-gray-800">
                        {Object.values(v.attributes).length > 0 ? Object.values(v.attributes).join(' / ') : 'Default'}
                      </td>
                      <td className="p-2">
                        <input value={v.sku} onChange={e => handleVariantChange(v.id, 'sku', e.target.value)} className="w-full text-xs p-1 border border-gray-200 rounded" />
                      </td>
                      <td className="p-2">
                        <input type="number" value={v.price} onChange={e => handleVariantChange(v.id, 'price', e.target.value)} className="w-20 text-xs p-1 border border-gray-200 rounded" />
                      </td>
                      <td className="p-2">
                        <input type="number" value={v.stock} onChange={e => handleVariantChange(v.id, 'stock', parseInt(e.target.value)||0)} className="w-16 text-xs p-1 border border-gray-200 rounded" />
                      </td>
                      <td className="p-2">
                        <button className="text-[10px] text-blue-600 border border-blue-200 bg-blue-50 px-2 py-1 rounded hover:bg-blue-100" onClick={() => {
                          const input = document.createElement('input');
                          input.type = 'file';
                          input.accept = 'image/*';
                          input.onchange = (e: any) => {
                             if(e.target.files?.length) toast.success(`Image ${e.target.files[0].name} selected`);
                          };
                          input.click();
                        }}>Add Img</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        </div>

        {/* Sidebar settings */}
        <div className="w-full lg:w-80 flex flex-col gap-6">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2"><Settings className="w-4 h-4" /> Organization</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Category</label>
                <input value={formData.category} onChange={e => handleChange('category', e.target.value)} type="text" className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Brand</label>
                <input value={formData.brand} onChange={e => handleChange('brand', e.target.value)} type="text" className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2"><Key className="w-4 h-4" /> Identifiers</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Master SKU</label>
                <div className="flex gap-2">
                  <input value={formData.sku} onChange={e => handleChange('sku', e.target.value)} type="text" className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
                  <button onClick={() => handleChange('sku', `SKU-${Math.random().toString(36).substring(2,7).toUpperCase()}`)} className="px-2 text-[10px] bg-gray-100 border border-gray-300 rounded whitespace-nowrap hover:bg-gray-200">Auto</button>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">Barcode</label>
                <input value={formData.barcode} onChange={e => handleChange('barcode', e.target.value)} type="text" className="w-full text-xs p-2 border border-gray-300 rounded outline-none" />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">Media</h2>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center text-center hover:bg-gray-50 cursor-pointer" onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.accept = 'image/*,video/*';
              input.multiple = true;
              input.onchange = (e: any) => {
                 if(e.target.files?.length) toast.success(`Uploaded ${e.target.files.length} media files`);
              };
              input.click();
            }}>
               <Upload className="w-6 h-6 text-gray-400 mb-2" />
               <span className="text-xs font-semibold text-blue-600">Click to upload</span>
               <span className="text-[10px] text-gray-500 mt-1">SVG, PNG, JPG (max 2MB)</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
