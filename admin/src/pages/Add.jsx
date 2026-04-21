import React, { useState } from "react";
import axios from "axios";
import { backendUrl } from "../App";
import { toast } from "react-toastify";

const CATEGORIES = ["Fruits","Vegetables","Dairy & Eggs","Bakery","Beverages","Snacks","Staples","Meat & Seafood","Frozen","Personal Care"];
const SUBCATEGORIES = { "Fruits":["Fresh","Exotic","Dried"],"Vegetables":["Fresh","Leafy Greens","Root Vegetables","Exotic"],"Dairy & Eggs":["Milk","Eggs","Yogurt","Cheese","Butter & Cream"],"Bakery":["Bread","Pastry","Muffins","Cakes"],"Beverages":["Coffee","Tea","Juice","Water","Soft Drinks","Energy Drinks"],"Snacks":["Chips","Biscuits","Nuts","Chocolates"],"Staples":["Rice","Flour","Pulses","Oil","Spices"],"Meat & Seafood":["Chicken","Mutton","Fish","Prawns"],"Frozen":["Frozen Vegetables","Frozen Snacks","Ice Cream"],"Personal Care":["Skincare","Haircare","Hygiene"] };
const QUICK_LABELS = ["100g","200g","250g","500g","1 kg","2 kg","5 kg","10 kg","100 ml","200 ml","500 ml","1 L","2 L","1 piece","2 pcs","4 pcs","6 pcs","12 pcs","1 bunch","1 pack"];

const emptyVariant = () => ({ label: '', sku: '', price: '', compareAtPrice: '', stock: '100', lowStockThreshold: '10', isActive: true });

export default function Add({ token }) {
  const [images, setImages] = useState([null,null,null,null]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Fruits');
  const [subCategory, setSubCategory] = useState('Fresh');
  const [bestseller, setBestseller] = useState(false);
  const [variants, setVariants] = useState([emptyVariant()]);
  const [loading, setLoading] = useState(false);

  const subs = SUBCATEGORIES[category] || [];

  const addVariant = () => setVariants(v => [...v, emptyVariant()]);
  const removeVariant = (i) => setVariants(v => v.filter((_, idx) => idx !== i));
  const updateVariant = (i, field, value) => setVariants(v => v.map((item, idx) => idx === i ? { ...item, [field]: value } : item));

  const addQuickLabel = (label) => {
    // Add as new variant if not already present
    if (!variants.find(v => v.label === label)) {
      setVariants(v => [...v, { ...emptyVariant(), label }]);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (variants.length === 0) { toast.error('Add at least one variant'); return; }
    const invalid = variants.find(v => !v.label.trim() || !v.price);
    if (invalid) { toast.error('Each variant needs a label and price'); return; }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('subCategory', subCategory);
      formData.append('bestseller', String(bestseller));
      formData.append('variants', JSON.stringify(variants.map(v => ({
        label: v.label.trim(),
        sku: v.sku.trim(),
        price: Number(v.price),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
        stock: Number(v.stock) || 0,
        lowStockThreshold: Number(v.lowStockThreshold) || 10,
        isActive: v.isActive,
      }))));
      images.forEach((img, i) => { if (img) formData.append(`image${i+1}`, img); });

      const res = await axios.post(backendUrl + '/api/product/add', formData, { headers: { token } });
      if (res.data.success) {
        toast.success('Product added');
        setName(''); setDescription(''); setImages([null,null,null,null]);
        setVariants([emptyVariant()]); setBestseller(false);
        setCategory('Fruits'); setSubCategory('Fresh');
      } else toast.error(res.data.message);
    } catch (err) { toast.error(err.message); }
    setLoading(false);
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <h1 className="page-title">Add Product</h1>

      <form onSubmit={onSubmit} className="space-y-5">
        {/* Images */}
        <div className="card p-5 space-y-3">
          <p className="text-white font-semibold text-sm">Product Images (up to 4)</p>
          <div className="flex gap-3 flex-wrap">
            {images.map((img, i) => (
              <label key={i} htmlFor={`img${i}`} className="cursor-pointer">
                <div className="w-24 h-24 rounded-xl border-2 border-dashed border-white/[0.1] hover:border-emerald-500/40 overflow-hidden flex items-center justify-center bg-white/[0.03] transition-all">
                  {img ? <img src={URL.createObjectURL(img)} className="w-full h-full object-cover" alt="" />
                       : <div className="flex flex-col items-center gap-1 text-slate-600"><svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg><span className="text-[10px]">Add</span></div>}
                </div>
                <input id={`img${i}`} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files[0]; if (f) setImages(prev => { const n=[...prev]; n[i]=f; return n; }); }} />
              </label>
            ))}
          </div>
        </div>

        {/* Basic Info */}
        <div className="card p-5 space-y-4">
          <p className="text-white font-semibold text-sm">Basic Information</p>
          <div>
            <label className="section-label block mb-1.5">Product Name *</label>
            <input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Organic Bananas" className="field" />
          </div>
          <div>
            <label className="section-label block mb-1.5">Description *</label>
            <textarea required value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Describe the product..." className="field resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="section-label block mb-1.5">Category *</label>
              <select value={category} onChange={e => { setCategory(e.target.value); setSubCategory(SUBCATEGORIES[e.target.value]?.[0]||''); }} className="field">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="section-label block mb-1.5">Subcategory *</label>
              <select value={subCategory} onChange={e => setSubCategory(e.target.value)} className="field">
                {subs.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Variants */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-semibold text-sm">Variants (Size / Weight / Pack) *</p>
              <p className="text-slate-500 text-xs mt-0.5">Each variant has its own price and stock. e.g. 500g @ ₹45, 1kg @ ₹85</p>
            </div>
            <button type="button" onClick={addVariant} className="btn-primary btn-sm">+ Add Variant</button>
          </div>

          {/* Quick add labels */}
          <div>
            <p className="section-label mb-2">Quick add</p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_LABELS.map(l => (
                <button key={l} type="button" onClick={() => addQuickLabel(l)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${variants.find(v=>v.label===l) ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-white/[0.08] text-slate-500 hover:border-emerald-500/30 hover:text-slate-300'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Variant rows */}
          <div className="space-y-3">
            {/* Header */}
            <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-slate-600 uppercase tracking-wider px-1">
              <div className="col-span-3">Label *</div>
              <div className="col-span-2">Price (₹) *</div>
              <div className="col-span-2">Compare At</div>
              <div className="col-span-2">Stock *</div>
              <div className="col-span-2">SKU</div>
              <div className="col-span-1"></div>
            </div>

            {variants.map((v, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center bg-white/[0.02] rounded-xl p-2 border border-white/[0.06]">
                <div className="col-span-3">
                  <input value={v.label} onChange={e => updateVariant(i,'label',e.target.value)} placeholder="500g" className="field py-2 text-xs" />
                </div>
                <div className="col-span-2">
                  <input type="number" min="0" value={v.price} onChange={e => updateVariant(i,'price',e.target.value)} placeholder="99" className="field py-2 text-xs" />
                </div>
                <div className="col-span-2">
                  <input type="number" min="0" value={v.compareAtPrice} onChange={e => updateVariant(i,'compareAtPrice',e.target.value)} placeholder="—" className="field py-2 text-xs" />
                </div>
                <div className="col-span-2">
                  <input type="number" min="0" value={v.stock} onChange={e => updateVariant(i,'stock',e.target.value)} placeholder="100" className="field py-2 text-xs" />
                </div>
                <div className="col-span-2">
                  <input value={v.sku} onChange={e => updateVariant(i,'sku',e.target.value)} placeholder="SKU-001" className="field py-2 text-xs" />
                </div>
                <div className="col-span-1 flex items-center justify-center gap-1">
                  <button type="button" onClick={() => updateVariant(i,'isActive',!v.isActive)}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${v.isActive ? 'border-emerald-500 bg-emerald-500' : 'border-slate-600'}`}>
                    {v.isActive && <div className="w-2 h-2 bg-white rounded-full" />}
                  </button>
                  {variants.length > 1 && (
                    <button type="button" onClick={() => removeVariant(i)} className="text-red-400 hover:text-red-300 text-lg leading-none">×</button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="text-slate-600 text-xs">● = Active variant visible to customers</p>
        </div>

        {/* Bestseller toggle */}
        <div className="card p-5">
          <label className="flex items-center gap-3 cursor-pointer">
            <div className={`w-10 h-5 rounded-full transition-colors flex items-center px-0.5 ${bestseller ? 'bg-amber-500' : 'bg-white/[0.1]'}`} onClick={() => setBestseller(v => !v)}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${bestseller ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
            <div>
              <p className="text-white text-sm font-semibold">Mark as Bestseller</p>
              <p className="text-slate-500 text-xs">Shows 🔥 badge on product card</p>
            </div>
          </label>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-sm">
          {loading ? <div className="spinner-sm" /> : '+ Add Product'}
        </button>
      </form>
    </div>
  );
}
