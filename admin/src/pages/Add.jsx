import React, { useState } from "react";
import { assets } from "../assets/assets";
import axios from "axios";
import { backendUrl } from "../App";
import { toast } from "react-toastify";

const CATEGORIES = ["Fruits", "Vegetables", "Dairy & Eggs", "Bakery", "Beverages", "Snacks", "Staples", "Meat & Seafood", "Frozen", "Personal Care"];

const SUBCATEGORIES = {
  "Fruits":         ["Fresh", "Exotic", "Dried"],
  "Vegetables":     ["Fresh", "Leafy Greens", "Root Vegetables", "Exotic"],
  "Dairy & Eggs":   ["Milk", "Eggs", "Yogurt", "Cheese", "Butter & Cream"],
  "Bakery":         ["Bread", "Pastry", "Muffins", "Cakes"],
  "Beverages":      ["Coffee", "Tea", "Juice", "Water", "Soft Drinks", "Energy Drinks"],
  "Snacks":         ["Chips", "Biscuits", "Nuts", "Chocolates"],
  "Staples":        ["Rice", "Flour", "Pulses", "Oil", "Spices"],
  "Meat & Seafood": ["Chicken", "Mutton", "Fish", "Prawns"],
  "Frozen":         ["Frozen Vegetables", "Frozen Snacks", "Ice Cream"],
  "Personal Care":  ["Skincare", "Haircare", "Hygiene"],
};

const COMMON_UNITS = ["100g", "200g", "250g", "500g", "1 kg", "2 kg", "5 kg", "100 ml", "200 ml", "500 ml", "1 L", "2 L", "1 piece", "2 pcs", "4 pcs", "6 pcs", "12 pcs", "1 bunch", "1 pack"];

const inputClass = "w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500";
const labelClass = "text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5";

const Add = ({ token }) => {
  const [images, setImages] = useState([null, null, null, null]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [category, setCategory] = useState("Fruits");
  const [subCategory, setSubCategory] = useState("Fresh");
  const [bestseller, setBestseller] = useState(false);
  const [stock, setStock] = useState("100");
  const [sku, setSku] = useState("");
  const [units, setUnits] = useState([]);
  const [customUnit, setCustomUnit] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleUnit = (u) => setUnits(prev => prev.includes(u) ? prev.filter(x => x !== u) : [...prev, u]);

  const addCustomUnit = () => {
    const u = customUnit.trim();
    if (u && !units.includes(u)) { setUnits(prev => [...prev, u]); setCustomUnit(""); }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (units.length === 0) { toast.error("Add at least one unit/size"); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      if (salePrice) formData.append("salePrice", salePrice);
      formData.append("category", category);
      formData.append("subCategory", subCategory);
      formData.append("bestseller", String(bestseller));
      formData.append("sizes", JSON.stringify(units));
      formData.append("stock", stock);
      formData.append("sku", sku);

      images.forEach((img, i) => { if (img) formData.append(`image${i + 1}`, img); });

      const res = await axios.post(backendUrl + "/api/product/add", formData, { headers: { token } });
      if (res.data.success) {
        toast.success("Product added successfully");
        setName(""); setDescription(""); setPrice(""); setSalePrice(""); setStock("100"); setSku("");
        setImages([null, null, null, null]); setUnits([]); setBestseller(false);
        setCategory("Fruits"); setSubCategory("Fresh");
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.message);
    }
    setLoading(false);
  };

  const subs = SUBCATEGORIES[category] || [];

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <h1 className="text-2xl font-extrabold text-white">Add Product</h1>

      <form onSubmit={onSubmit} className="space-y-5">
        {/* Images */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <p className={labelClass}>Product Images (up to 4)</p>
          <div className="flex gap-3 flex-wrap">
            {images.map((img, i) => (
              <label key={i} htmlFor={`img${i}`} className="cursor-pointer">
                <div className="w-20 h-20 rounded-xl border-2 border-dashed border-gray-700 hover:border-emerald-500 overflow-hidden flex items-center justify-center bg-gray-800 transition-colors">
                  {img
                    ? <img src={URL.createObjectURL(img)} className="w-full h-full object-cover" alt="" />
                    : <span className="text-gray-600 text-2xl">+</span>
                  }
                </div>
                <input id={`img${i}`} type="file" accept="image/*" hidden
                  onChange={e => { const f = e.target.files[0]; if (f) setImages(prev => { const n = [...prev]; n[i] = f; return n; }); }} />
              </label>
            ))}
          </div>
        </div>

        {/* Basic Info */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <p className="text-white font-bold">Basic Information</p>
          <div>
            <label className={labelClass}>Product Name *</label>
            <input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Organic Bananas" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Description *</label>
            <textarea required value={description} onChange={e => setDescription(e.target.value)} rows={3}
              placeholder="Describe the product..." className={inputClass + " resize-none"} />
          </div>
          <div>
            <label className={labelClass}>SKU (optional)</label>
            <input value={sku} onChange={e => setSku(e.target.value)} placeholder="e.g. FRT-BAN-001" className={inputClass} />
          </div>
        </div>

        {/* Category */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <p className="text-white font-bold">Category</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Category *</label>
              <select value={category} onChange={e => { setCategory(e.target.value); setSubCategory(SUBCATEGORIES[e.target.value]?.[0] || ''); }}
                className={inputClass}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass}>Subcategory *</label>
              <select value={subCategory} onChange={e => setSubCategory(e.target.value)} className={inputClass}>
                {subs.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Pricing & Stock */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <p className="text-white font-bold">Pricing & Stock</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Base Price (₹) *</label>
              <input required type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} placeholder="99" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Sale Price (₹)</label>
              <input type="number" min="0" value={salePrice} onChange={e => setSalePrice(e.target.value)} placeholder="Optional" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Stock Qty *</label>
              <input required type="number" min="0" value={stock} onChange={e => setStock(e.target.value)} placeholder="100" className={inputClass} />
            </div>
          </div>
        </div>

        {/* Units / Sizes */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <p className="text-white font-bold">Units / Sizes *</p>
          <div className="flex flex-wrap gap-2">
            {COMMON_UNITS.map(u => (
              <button key={u} type="button" onClick={() => toggleUnit(u)}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg border transition-all ${units.includes(u) ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-gray-700 text-gray-400 hover:border-emerald-500 hover:text-white'}`}>
                {u}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={customUnit} onChange={e => setCustomUnit(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCustomUnit())}
              placeholder="Custom unit (e.g. 750ml)" className={inputClass + " flex-1"} />
            <button type="button" onClick={addCustomUnit}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm font-bold rounded-xl transition-colors">
              Add
            </button>
          </div>
          {units.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {units.map(u => (
                <span key={u} className="flex items-center gap-1.5 bg-emerald-600/20 text-emerald-400 text-xs font-bold px-3 py-1 rounded-full border border-emerald-600/30">
                  {u}
                  <button type="button" onClick={() => toggleUnit(u)} className="text-emerald-300 hover:text-red-400">×</button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Options */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <label className="flex items-center gap-3 cursor-pointer">
            <div className={`w-11 h-6 rounded-full transition-colors flex items-center px-0.5 ${bestseller ? 'bg-amber-500' : 'bg-gray-700'}`}
              onClick={() => setBestseller(v => !v)}>
              <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${bestseller ? 'translate-x-5' : 'translate-x-0'}`} />
            </div>
            <div>
              <p className="text-white text-sm font-semibold">Mark as Bestseller</p>
              <p className="text-gray-500 text-xs">Shows 🔥 badge on product card</p>
            </div>
          </label>
        </div>

        <button type="submit" disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50">
          {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : '➕ Add Product'}
        </button>
      </form>
    </div>
  );
};

export default Add;
