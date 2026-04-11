import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { backendUrl } from '../App';
import { toast } from 'react-toastify';

const CATEGORIES = ["Fruits","Vegetables","Dairy & Eggs","Bakery","Beverages","Snacks","Staples","Meat & Seafood","Frozen","Personal Care"];
const SUBCATEGORIES = { "Fruits":["Fresh","Exotic","Dried"],"Vegetables":["Fresh","Leafy Greens","Root Vegetables","Exotic"],"Dairy & Eggs":["Milk","Eggs","Yogurt","Cheese","Butter & Cream"],"Bakery":["Bread","Pastry","Muffins","Cakes"],"Beverages":["Coffee","Tea","Juice","Water","Soft Drinks"],"Snacks":["Chips","Biscuits","Nuts","Chocolates"],"Staples":["Rice","Flour","Pulses","Oil","Spices"],"Meat & Seafood":["Chicken","Mutton","Fish","Prawns"],"Frozen":["Frozen Vegetables","Frozen Snacks","Ice Cream"],"Personal Care":["Skincare","Haircare","Hygiene"] };
const COMMON_UNITS = ["100g","200g","250g","500g","1 kg","2 kg","5 kg","100 ml","200 ml","500 ml","1 L","2 L","1 piece","2 pcs","4 pcs","6 pcs","12 pcs","1 bunch","1 pack"];

const EditProduct = ({ token }) => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name:'', description:'', price:'', salePrice:'', category:'Fruits', subCategory:'Fresh', stock:'', sku:'', bestseller:false, isActive:true });
  const [units, setUnits] = useState([]);
  const [customUnit, setCustomUnit] = useState('');

  // Image state: 4 slots, each is { existing: url | null, newFile: File | null }
  const [imageSlots, setImageSlots] = useState([
    { existing: null, newFile: null },
    { existing: null, newFile: null },
    { existing: null, newFile: null },
    { existing: null, newFile: null },
  ]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.post(backendUrl + '/api/product/single', { productId }, { headers: { token } });
        if (res.data.success) {
          const p = res.data.product;
          setForm({ name: p.name, description: p.description, price: p.price, salePrice: p.salePrice || '', category: p.category, subCategory: p.subCategory, stock: p.stock || 0, sku: p.sku || '', bestseller: p.bestseller, isActive: p.isActive !== false });
          setUnits(p.sizes || []);
          // Populate image slots with existing URLs
          const imgs = p.image || [];
          setImageSlots([0,1,2,3].map(i => ({ existing: imgs[i] || null, newFile: null })));
        } else { toast.error('Product not found'); navigate('/products'); }
      } catch { toast.error('Failed to load'); navigate('/products'); }
      setLoading(false);
    };
    load();
  }, [productId]);

  const handleImageChange = (index, file) => {
    setImageSlots(prev => prev.map((slot, i) => i === index ? { ...slot, newFile: file } : slot));
  };

  const removeImage = (index) => {
    setImageSlots(prev => prev.map((slot, i) => i === index ? { existing: null, newFile: null } : slot));
  };

  const toggleUnit = (u) => setUnits(prev => prev.includes(u) ? prev.filter(x => x !== u) : [...prev, u]);
  const addCustomUnit = () => { const u = customUnit.trim(); if (u && !units.includes(u)) { setUnits(prev => [...prev, u]); setCustomUnit(''); } };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (units.length === 0) { toast.error('Add at least one unit'); return; }

    const hasAnyImage = imageSlots.some(s => s.existing || s.newFile);
    if (!hasAnyImage) { toast.error('At least one image is required'); return; }

    setSaving(true);
    try {
      // Check if any new files need uploading
      const hasNewFiles = imageSlots.some(s => s.newFile);

      let payload;
      let headers = { token };

      if (hasNewFiles) {
        // Use FormData to send files
        const formData = new FormData();
        formData.append('id', productId);
        Object.entries(form).forEach(([k, v]) => formData.append(k, String(v)));
        formData.append('sizes', JSON.stringify(units));

        imageSlots.forEach((slot, i) => {
          if (slot.newFile) formData.append(`image${i + 1}`, slot.newFile);
        });

        // Also send existing URLs for slots that weren't changed
        const existingUrls = imageSlots.filter(s => s.existing && !s.newFile).map(s => s.existing);
        formData.append('existingImages', JSON.stringify(existingUrls));

        payload = formData;
        headers = { token }; // multer handles content-type
      } else {
        // No new files — just send JSON with existing image URLs
        const existingUrls = imageSlots.filter(s => s.existing).map(s => s.existing);
        payload = { id: productId, ...form, sizes: units, existingImages: existingUrls };
      }

      const res = hasNewFiles
        ? await axios.post(backendUrl + '/api/product/edit', payload, { headers })
        : await axios.post(backendUrl + '/api/product/edit', payload, { headers });

      if (res.data.success) { toast.success('Product updated'); navigate('/products'); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed to update'); }
    setSaving(false);
  };

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;

  const subs = SUBCATEGORIES[form.category] || [];

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/products')} className="text-slate-400 hover:text-white text-sm font-medium">← Back</button>
        <h1 className="page-title">Edit Product</h1>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">

        {/* Images */}
        <div className="card p-5 space-y-4">
          <div>
            <p className="text-white font-semibold text-sm">Product Images</p>
            <p className="text-slate-500 text-xs mt-0.5">Click a slot to replace the image. Click × to remove.</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            {imageSlots.map((slot, i) => {
              const preview = slot.newFile ? URL.createObjectURL(slot.newFile) : slot.existing;
              return (
                <div key={i} className="relative group">
                  <label htmlFor={`edit-img-${i}`} className="cursor-pointer block">
                    <div className={`w-24 h-24 rounded-xl border-2 border-dashed overflow-hidden flex items-center justify-center transition-all ${
                      preview
                        ? 'border-emerald-500/40 bg-[#16161f]'
                        : 'border-white/[0.1] bg-white/[0.03] hover:border-emerald-500/40 hover:bg-emerald-500/5'
                    }`}>
                      {preview
                        ? <img src={preview} className="w-full h-full object-cover" alt="" />
                        : <div className="flex flex-col items-center gap-1 text-slate-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg>
                            <span className="text-[10px]">Add</span>
                          </div>
                      }
                    </div>
                    <input id={`edit-img-${i}`} type="file" accept="image/*" hidden
                      onChange={e => { const f = e.target.files[0]; if (f) handleImageChange(i, f); }} />
                  </label>
                  {preview && (
                    <button type="button" onClick={() => removeImage(i)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 hover:bg-red-400 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                      ×
                    </button>
                  )}
                  {slot.newFile && (
                    <span className="absolute bottom-1 left-1 text-[9px] font-bold bg-emerald-500 text-white px-1 py-0.5 rounded">NEW</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Basic Info */}
        <div className="card p-5 space-y-4">
          <p className="text-white font-semibold text-sm">Basic Information</p>
          <div>
            <label className="section-label block mb-1.5">Product Name *</label>
            <input required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} className="field" />
          </div>
          <div>
            <label className="section-label block mb-1.5">Description *</label>
            <textarea required value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} rows={3} className="field resize-none" />
          </div>
          <div>
            <label className="section-label block mb-1.5">SKU</label>
            <input value={form.sku} onChange={e => setForm(f => ({...f, sku: e.target.value}))} className="field" />
          </div>
        </div>

        {/* Category */}
        <div className="card p-5 space-y-4">
          <p className="text-white font-semibold text-sm">Category</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="section-label block mb-1.5">Category *</label>
              <select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value, subCategory: SUBCATEGORIES[e.target.value]?.[0] || ''}))} className="field">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="section-label block mb-1.5">Subcategory *</label>
              <select value={form.subCategory} onChange={e => setForm(f => ({...f, subCategory: e.target.value}))} className="field">
                {subs.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Pricing & Stock */}
        <div className="card p-5 space-y-4">
          <p className="text-white font-semibold text-sm">Pricing & Stock</p>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="section-label block mb-1.5">Base Price (₹) *</label>
              <input required type="number" min="0" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} className="field" />
            </div>
            <div>
              <label className="section-label block mb-1.5">Sale Price (₹)</label>
              <input type="number" min="0" value={form.salePrice} onChange={e => setForm(f => ({...f, salePrice: e.target.value}))} className="field" />
            </div>
            <div>
              <label className="section-label block mb-1.5">Stock Qty *</label>
              <input required type="number" min="0" value={form.stock} onChange={e => setForm(f => ({...f, stock: e.target.value}))} className="field" />
            </div>
          </div>
        </div>

        {/* Units */}
        <div className="card p-5 space-y-4">
          <p className="text-white font-semibold text-sm">Units / Sizes *</p>
          <div className="flex flex-wrap gap-2">
            {COMMON_UNITS.map(u => (
              <button key={u} type="button" onClick={() => toggleUnit(u)}
                className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-all ${units.includes(u) ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'border-white/[0.08] text-slate-500 hover:border-emerald-500/30 hover:text-slate-300'}`}>
                {u}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={customUnit} onChange={e => setCustomUnit(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomUnit())}
              placeholder="Custom unit" className="field flex-1" />
            <button type="button" onClick={addCustomUnit} className="btn-secondary btn-sm px-4">Add</button>
          </div>
          {units.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {units.map(u => (
                <span key={u} className="flex items-center gap-1.5 badge-green text-xs px-3 py-1">
                  {u}
                  <button type="button" onClick={() => toggleUnit(u)} className="text-emerald-300 hover:text-red-400 leading-none">×</button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Toggles */}
        <div className="card p-5 flex gap-8">
          {[['bestseller','Bestseller','bg-amber-500'],['isActive','Active (visible to customers)','bg-emerald-500']].map(([field, label, color]) => (
            <label key={field} className="flex items-center gap-3 cursor-pointer">
              <div className={`w-10 h-5 rounded-full transition-colors flex items-center px-0.5 ${form[field] ? color : 'bg-white/[0.1]'}`}
                onClick={() => setForm(f => ({...f, [field]: !f[field]}))}>
                <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${form[field] ? 'translate-x-5' : 'translate-x-0'}`} />
              </div>
              <span className="text-slate-300 text-sm font-medium">{label}</span>
            </label>
          ))}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/products')} className="btn-secondary flex-1 py-3">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1 py-3">
            {saving ? <div className="spinner-sm" /> : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
