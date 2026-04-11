import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';

const inputClass = "w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500";

const Brands = ({ token }) => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', logoUrl: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get(backendUrl + '/api/brand/list', { headers: { token } });
      if (res.data.success) setBrands(res.data.brands);
    } catch {}
    setLoading(false);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? backendUrl + '/api/brand/update' : backendUrl + '/api/brand/create';
      const payload = editing ? { ...form, brandId: editing._id } : form;
      const res = await axios.post(url, payload, { headers: { token } });
      if (res.data.success) { toast.success(editing ? 'Brand updated' : 'Brand created'); setShowModal(false); load(); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed'); }
    setSaving(false);
  };

  const toggleActive = async (brand) => {
    try {
      const res = await axios.post(backendUrl + '/api/brand/update', { brandId: brand._id, isActive: !brand.isActive }, { headers: { token } });
      if (res.data.success) { setBrands(prev => prev.map(b => b._id === brand._id ? { ...b, isActive: !brand.isActive } : b)); toast.success('Updated'); }
    } catch { toast.error('Failed'); }
  };

  const deleteBrand = async (brand) => {
    if (!window.confirm(`Delete "${brand.name}"?`)) return;
    try {
      const res = await axios.post(backendUrl + '/api/brand/delete', { brandId: brand._id }, { headers: { token } });
      if (res.data.success) { setBrands(prev => prev.filter(b => b._id !== brand._id)); toast.success('Deleted'); }
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">Brands</h1>
        <button onClick={() => { setEditing(null); setForm({ name: '', logoUrl: '' }); setShowModal(true); }} className="flex items-center gap-1.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl transition-all">➕ New Brand</button>
      </div>

      {loading ? <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {brands.map(brand => (
            <div key={brand._id} className={`bg-gray-900 border rounded-2xl p-4 transition-all ${brand.isActive ? 'border-gray-800' : 'border-gray-700 opacity-60'}`}>
              <div className="flex items-center gap-3 mb-3">
                {brand.logoUrl ? <img src={brand.logoUrl} className="w-10 h-10 rounded-xl object-contain bg-white p-1" alt="" /> : <div className="w-10 h-10 rounded-xl bg-gray-700 flex items-center justify-center text-lg">🏷️</div>}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold text-sm truncate">{brand.name}</p>
                  <p className="text-gray-500 text-xs font-mono truncate">{brand.slug}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-gray-500">{brand.productCount || 0} products</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${brand.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-700 text-gray-500'}`}>{brand.isActive ? 'Active' : 'Inactive'}</span>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => { setEditing(brand); setForm({ name: brand.name, logoUrl: brand.logoUrl }); setShowModal(true); }} className="flex-1 text-xs font-bold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 py-1.5 rounded-lg">Edit</button>
                <button onClick={() => toggleActive(brand)} className={`flex-1 text-xs font-bold py-1.5 rounded-lg ${brand.isActive ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'}`}>{brand.isActive ? 'Disable' : 'Enable'}</button>
                <button onClick={() => deleteBrand(brand)} className="text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-2.5 py-1.5 rounded-lg">🗑</button>
              </div>
            </div>
          ))}
          {brands.length === 0 && <div className="col-span-4 text-center py-12 text-gray-600">No brands yet</div>}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold text-lg">{editing ? 'Edit Brand' : 'New Brand'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-300 text-xl">×</button>
            </div>
            <form onSubmit={save} className="space-y-4">
              <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Brand Name *</label>
                <input required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="e.g. Amul" className={inputClass} /></div>
              <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Logo URL</label>
                <input value={form.logoUrl} onChange={e => setForm(f => ({...f, logoUrl: e.target.value}))} placeholder="https://..." className={inputClass} />
                {form.logoUrl && <img src={form.logoUrl} className="mt-2 w-12 h-12 rounded-lg object-contain bg-white p-1" alt="" />}</div>
              <button type="submit" disabled={saving} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (editing ? 'Update' : 'Create')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Brands;
