import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { backendUrl } from '../App';
import { toast } from 'react-toastify';

const CATEGORIES = ["Fruits","Vegetables","Dairy & Eggs","Bakery","Beverages","Snacks","Staples","Meat & Seafood","Frozen","Personal Care"];
const SUBCATEGORIES = { "Fruits":["Fresh","Exotic","Dried"],"Vegetables":["Fresh","Leafy Greens","Root Vegetables","Exotic"],"Dairy & Eggs":["Milk","Eggs","Yogurt","Cheese","Butter & Cream"],"Bakery":["Bread","Pastry","Muffins","Cakes"],"Beverages":["Coffee","Tea","Juice","Water","Soft Drinks"],"Snacks":["Chips","Biscuits","Nuts","Chocolates"],"Staples":["Rice","Flour","Pulses","Oil","Spices"],"Meat & Seafood":["Chicken","Mutton","Fish","Prawns"],"Frozen":["Frozen Vegetables","Frozen Snacks","Ice Cream"],"Personal Care":["Skincare","Haircare","Hygiene"] };
const QUICK_LABELS = ["100g","200g","250g","500g","1 kg","2 kg","5 kg","10 kg","100 ml","200 ml","500 ml","1 L","2 L","1 piece","2 pcs","4 pcs","6 pcs","12 pcs","1 bunch","1 pack"];

const emptyVariant = () => ({ label:'', sku:'', price:'', compareAtPrice:'', stock:'100', lowStockThreshold:'10', isActive:true });

export default function EditProduct({ token }) {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name:'', description:'', category:'Fruits', subCategory:'Fresh', bestseller:false, isActive:true });
  const [variants, setVariants] = useState([]);
  const [imageSlots, setImageSlots] = useState([{existing:null,newFile:null},{existing:null,newFile:null},{existing:null,newFile:null},{existing:null,newFile:null}]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.post(backendUrl + '/api/product/single', { productId }, { headers: { token } });
        if (res.data.success) {
          const p = res.data.product;
          setForm({ name:p.name, description:p.description, category:p.category, subCategory:p.subCategory, bestseller:p.bestseller, isActive:p.isActive!==false });
          // Load variants — normalize legacy products
          const v = p.variants?.length > 0 ? p.variants : (p.sizes||['1 Unit']).map((s,i) => ({
            _id: `${p._id}_${i}`, label:s, sku:p.sku||'', price:p.price||0, compareAtPrice:p.salePrice||'', stock:i===0?(p.stock||0):0, lowStockThreshold:p.lowStockThreshold||10, isActive:true
          }));
          setVariants(v.map(vv => ({ ...vv, price:String(vv.price), compareAtPrice:vv.compareAtPrice?String(vv.compareAtPrice):'', stock:String(vv.stock||0), lowStockThreshold:String(vv.lowStockThreshold||10) })));
          const imgs = p.image || [];
          setImageSlots([0,1,2,3].map(i => ({ existing:imgs[i]||null, newFile:null })));
        } else { toast.error('Product not found'); navigate('/products'); }
      } catch { toast.error('Failed to load'); navigate('/products'); }
      setLoading(false);
    };
    load();
  }, [productId]);

  const addVariant = () => setVariants(v => [...v, emptyVariant()]);
  const removeVariant = (i) => setVariants(v => v.filter((_,idx) => idx!==i));
  const updateVariant = (i, field, value) => setVariants(v => v.map((item,idx) => idx===i ? {...item,[field]:value} : item));
  const addQuickLabel = (label) => { if (!variants.find(v=>v.label===label)) setVariants(v=>[...v,{...emptyVariant(),label}]); };

  const handleImageChange = (i, file) => setImageSlots(prev => prev.map((s,idx) => idx===i ? {...s,newFile:file} : s));
  const removeImage = (i) => setImageSlots(prev => prev.map((s,idx) => idx===i ? {existing:null,newFile:null} : s));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (variants.length === 0) { toast.error('Add at least one variant'); return; }
    const invalid = variants.find(v => !v.label.trim() || !v.price);
    if (invalid) { toast.error('Each variant needs a label and price'); return; }
    const hasAnyImage = imageSlots.some(s => s.existing || s.newFile);
    if (!hasAnyImage) { toast.error('At least one image is required'); return; }

    setSaving(true);
    try {
      const hasNewFiles = imageSlots.some(s => s.newFile);
      const variantsPayload = variants.map(v => ({
        _id: v._id,
        label: v.label.trim(),
        sku: v.sku?.trim() || '',
        price: Number(v.price),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : null,
        stock: Number(v.stock) || 0,
        lowStockThreshold: Number(v.lowStockThreshold) || 10,
        isActive: v.isActive,
      }));

      let payload, headers = { token };
      if (hasNewFiles) {
        const fd = new FormData();
        fd.append('id', productId);
        Object.entries(form).forEach(([k,v]) => fd.append(k, String(v)));
        fd.append('variants', JSON.stringify(variantsPayload));
        imageSlots.forEach((s,i) => { if (s.newFile) fd.append(`image${i+1}`, s.newFile); });
        const existingUrls = imageSlots.filter(s=>s.existing&&!s.newFile).map(s=>s.existing);
        fd.append('existingImages', JSON.stringify(existingUrls));
        payload = fd;
      } else {
        const existingUrls = imageSlots.filter(s=>s.existing).map(s=>s.existing);
        payload = { id:productId, ...form, variants:variantsPayload, existingImages:existingUrls };
      }

      const res = await axios.post(backendUrl + '/api/product/edit', payload, { headers });
      if (res.data.success) { toast.success('Product updated'); navigate('/products'); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed to update'); }
    setSaving(false);
  };

  if (loading) return <div className="flex justify-center py-16"><div className="spinner-page" /></div>;

  const subs = SUBCATEGORIES[form.category] || [];

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/products')} className="text-slate-400 hover:text-white text-sm font-medium">← Back</button>
        <h1 className="page-title">Edit Product</h1>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        {/* Images */}
        <div className="card p-5 space-y-3">
          <div>
            <p className="text-white font-semibold text-sm">Product Images</p>
            <p className="text-slate-500 text-xs mt-0.5">Click to replace. Hover and click × to remove.</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            {imageSlots.map((slot, i) => {
              const preview = slot.newFile ? URL.createObjectURL(slot.newFile) : slot.existing;
              return (
                <div key={i} className="relative group">
                  <label htmlFor={`edit-img-${i}`} className="cursor-pointer block">
                    <div className={`w-24 h-24 rounded-xl border-2 border-dashed overflow-hidden flex items-center justify-center transition-all ${preview ? 'border-emerald-500/40 bg-[#16161f]' : 'border-white/[0.1] bg-white/[0.03] hover:border-emerald-500/40'}`}>
                      {preview ? <img src={preview} className="w-full h-full object-cover" alt="" />
                               : <div className="flex flex-col items-center gap-1 text-slate-600"><svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg><span className="text-[10px]">Add</span></div>}
                    </div>
                    <input id={`edit-img-${i}`} type="file" accept="image/*" hidden onChange={e => { const f=e.target.files[0]; if(f) handleImageChange(i,f); }} />
                  </label>
                  {preview && <button type="button" onClick={() => removeImage(i)} className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 hover:bg-red-400 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">×</button>}
                  {slot.newFile && <span className="absolute bottom-1 left-1 text-[9px] font-bold bg-emerald-500 text-white px-1 py-0.5 rounded">NEW</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Basic Info */}
        <div className="card p-5 space-y-4">
          <p className="text-white font-semibold text-sm">Basic Information</p>
          <div><label className="section-label block mb-1.5">Product Name *</label>
            <input required value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} className="field" /></div>
          <div><label className="section-label block mb-1.5">Description *</label>
            <textarea required value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} rows={3} className="field resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="section-label block mb-1.5">Category *</label>
              <select value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value,subCategory:SUBCATEGORIES[e.target.value]?.[0]||''}))} className="field">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select></div>
            <div><label className="section-label block mb-1.5">Subcategory *</label>
              <select value={form.subCategory} onChange={e => setForm(f=>({...f,subCategory:e.target.value}))} className="field">
                {subs.map(s => <option key={s} value={s}>{s}</option>)}
              </select></div>
          </div>
        </div>

        {/* Variants */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-semibold text-sm">Variants *</p>
              <p className="text-slate-500 text-xs mt-0.5">Each variant has its own price and stock</p>
            </div>
            <button type="button" onClick={addVariant} className="btn-primary btn-sm">+ Add Variant</button>
          </div>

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

          <div className="space-y-3">
            <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-slate-600 uppercase tracking-wider px-1">
              <div className="col-span-3">Label *</div><div className="col-span-2">Price (₹) *</div>
              <div className="col-span-2">Compare At</div><div className="col-span-2">Stock *</div>
              <div className="col-span-2">SKU</div><div className="col-span-1"></div>
            </div>
            {variants.map((v, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-center bg-white/[0.02] rounded-xl p-2 border border-white/[0.06]">
                <div className="col-span-3"><input value={v.label} onChange={e=>updateVariant(i,'label',e.target.value)} placeholder="500g" className="field py-2 text-xs" /></div>
                <div className="col-span-2"><input type="number" min="0" value={v.price} onChange={e=>updateVariant(i,'price',e.target.value)} placeholder="99" className="field py-2 text-xs" /></div>
                <div className="col-span-2"><input type="number" min="0" value={v.compareAtPrice} onChange={e=>updateVariant(i,'compareAtPrice',e.target.value)} placeholder="—" className="field py-2 text-xs" /></div>
                <div className="col-span-2"><input type="number" min="0" value={v.stock} onChange={e=>updateVariant(i,'stock',e.target.value)} placeholder="100" className="field py-2 text-xs" /></div>
                <div className="col-span-2"><input value={v.sku||''} onChange={e=>updateVariant(i,'sku',e.target.value)} placeholder="SKU" className="field py-2 text-xs" /></div>
                <div className="col-span-1 flex items-center justify-center gap-1">
                  <button type="button" onClick={() => updateVariant(i,'isActive',!v.isActive)}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${v.isActive ? 'border-emerald-500 bg-emerald-500' : 'border-slate-600'}`}>
                    {v.isActive && <div className="w-2 h-2 bg-white rounded-full" />}
                  </button>
                  {variants.length > 1 && <button type="button" onClick={() => removeVariant(i)} className="text-red-400 hover:text-red-300 text-lg leading-none">×</button>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="card p-5 flex gap-8">
          {[['bestseller','Bestseller','bg-amber-500'],['isActive','Active (visible to customers)','bg-emerald-500']].map(([field,label,color]) => (
            <label key={field} className="flex items-center gap-3 cursor-pointer">
              <div className={`w-10 h-5 rounded-full transition-colors flex items-center px-0.5 ${form[field] ? color : 'bg-white/[0.1]'}`} onClick={() => setForm(f=>({...f,[field]:!f[field]}))}>
                <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${form[field] ? 'translate-x-5' : 'translate-x-0'}`} />
              </div>
              <span className="text-slate-300 text-sm font-medium">{label}</span>
            </label>
          ))}
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/products')} className="btn-secondary flex-1 py-3">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1 py-3">
            {saving ? <div className="spinner-sm" /> : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
