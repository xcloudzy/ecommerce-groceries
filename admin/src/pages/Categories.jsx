import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';

const empty = { name: '', description: '', imageUrl: '', sortOrder: 0, showOnHome: false };
const inputClass = "w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500";

const Categories = ({ token }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get(backendUrl + '/api/category/list', { headers: { token } });
      if (res.data.success) setCategories(res.data.categories);
    } catch {}
    setLoading(false);
  };

  const openCreate = () => { setEditing(null); setForm(empty); setShowModal(true); };
  const openEdit = (cat) => { setEditing(cat); setForm({ name: cat.name, description: cat.description, imageUrl: cat.imageUrl, sortOrder: cat.sortOrder, showOnHome: cat.showOnHome }); setShowModal(true); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? backendUrl + '/api/category/update' : backendUrl + '/api/category/create';
      const payload = editing ? { ...form, categoryId: editing._id } : form;
      const res = await axios.post(url, payload, { headers: { token } });
      if (res.data.success) {
        toast.success(editing ? 'Category updated' : 'Category created');
        setShowModal(false);
        load();
      } else toast.error(res.data.message);
    } catch { toast.error('Failed to save'); }
    setSaving(false);
  };

  const toggleActive = async (cat) => {
    try {
      const res = await axios.post(backendUrl + '/api/category/update', { categoryId: cat._id, isActive: !cat.isActive }, { headers: { token } });
      if (res.data.success) { setCategories(prev => prev.map(c => c._id === cat._id ? { ...c, isActive: !cat.isActive } : c)); toast.success('Updated'); }
    } catch { toast.error('Failed'); }
  };

  const deleteCategory = async (cat) => {
    if (!window.confirm(`Delete "${cat.name}"?`)) return;
    try {
      const res = await axios.post(backendUrl + '/api/category/delete', { categoryId: cat._id }, { headers: { token } });
      if (res.data.success) { setCategories(prev => prev.filter(c => c._id !== cat._id)); toast.success('Deleted'); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">Categories</h1>
        <button onClick={openCreate} className="flex items-center gap-1.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl transition-all">➕ New Category</button>
      </div>

      {loading ? <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-wider">
              <th className="px-5 py-3 text-left">Category</th>
              <th className="px-5 py-3 text-left">Products</th>
              <th className="px-5 py-3 text-left">Sort</th>
              <th className="px-5 py-3 text-left">Home</th>
              <th className="px-5 py-3 text-left">Status</th>
              <th className="px-5 py-3 text-left">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-800">
              {categories.map(cat => (
                <tr key={cat._id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {cat.imageUrl ? <img src={cat.imageUrl} className="w-9 h-9 rounded-lg object-cover" alt="" /> : <div className="w-9 h-9 rounded-lg bg-gray-700 flex items-center justify-center text-lg">📁</div>}
                      <div>
                        <p className="text-white font-semibold text-sm">{cat.name}</p>
                        <p className="text-gray-500 text-xs font-mono">{cat.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-emerald-400 font-bold">{cat.productCount || 0}</td>
                  <td className="px-5 py-3.5 text-gray-400 text-xs">{cat.sortOrder}</td>
                  <td className="px-5 py-3.5">{cat.showOnHome ? <span className="text-xs font-bold bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">✓ Yes</span> : <span className="text-xs text-gray-600">—</span>}</td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cat.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-700 text-gray-500'}`}>{cat.isActive ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-5 py-3.5 flex gap-2">
                    <button onClick={() => openEdit(cat)} className="text-xs font-bold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1 rounded-lg">Edit</button>
                    <button onClick={() => toggleActive(cat)} className={`text-xs font-bold px-3 py-1 rounded-lg ${cat.isActive ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'}`}>{cat.isActive ? 'Disable' : 'Enable'}</button>
                    <button onClick={() => deleteCategory(cat)} className="text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-3 py-1 rounded-lg">🗑</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {categories.length === 0 && <div className="text-center py-12 text-gray-600">No categories yet</div>}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold text-lg">{editing ? 'Edit Category' : 'New Category'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-300 text-xl">×</button>
            </div>
            <form onSubmit={save} className="space-y-4">
              <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Name *</label>
                <input required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="e.g. Fruits" className={inputClass} /></div>
              <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Description</label>
                <input value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} placeholder="Short description" className={inputClass} /></div>
              <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Image URL</label>
                <input value={form.imageUrl} onChange={e => setForm(f => ({...f, imageUrl: e.target.value}))} placeholder="https://..." className={inputClass} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Sort Order</label>
                  <input type="number" value={form.sortOrder} onChange={e => setForm(f => ({...f, sortOrder: Number(e.target.value)}))} className={inputClass} /></div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div className={`w-10 h-5 rounded-full transition-colors flex items-center px-0.5 ${form.showOnHome ? 'bg-emerald-500' : 'bg-gray-700'}`} onClick={() => setForm(f => ({...f, showOnHome: !f.showOnHome}))}>
                      <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${form.showOnHome ? 'translate-x-5' : 'translate-x-0'}`} />
                    </div>
                    <span className="text-xs text-gray-400 font-semibold">Show on Home</span>
                  </label>
                </div>
              </div>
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

export default Categories;
