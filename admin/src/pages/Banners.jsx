import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';

const empty = { title: '', subtitle: '', imageUrl: '', link: '', position: 'hero', sortOrder: 0, startsAt: '', endsAt: '' };
const inputClass = "w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500";
const POSITIONS = ['hero', 'category', 'promo'];

const Banners = ({ token }) => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get(backendUrl + '/api/banner/list', { headers: { token } });
      if (res.data.success) setBanners(res.data.banners);
    } catch {}
    setLoading(false);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? backendUrl + '/api/banner/update' : backendUrl + '/api/banner/create';
      const payload = editing ? { ...form, bannerId: editing._id } : form;
      const res = await axios.post(url, payload, { headers: { token } });
      if (res.data.success) { toast.success(editing ? 'Banner updated' : 'Banner created'); setShowModal(false); load(); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed'); }
    setSaving(false);
  };

  const toggleActive = async (banner) => {
    try {
      const res = await axios.post(backendUrl + '/api/banner/update', { bannerId: banner._id, isActive: !banner.isActive }, { headers: { token } });
      if (res.data.success) { setBanners(prev => prev.map(b => b._id === banner._id ? { ...b, isActive: !banner.isActive } : b)); toast.success('Updated'); }
    } catch { toast.error('Failed'); }
  };

  const deleteBanner = async (banner) => {
    if (!window.confirm('Delete this banner?')) return;
    try {
      const res = await axios.post(backendUrl + '/api/banner/delete', { bannerId: banner._id }, { headers: { token } });
      if (res.data.success) { setBanners(prev => prev.filter(b => b._id !== banner._id)); toast.success('Deleted'); }
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">Banners</h1>
        <button onClick={() => { setEditing(null); setForm(empty); setShowModal(true); }} className="flex items-center gap-1.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl transition-all">➕ New Banner</button>
      </div>

      {loading ? <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {banners.map(banner => (
            <div key={banner._id} className={`bg-gray-900 border rounded-2xl overflow-hidden transition-all ${banner.isActive ? 'border-gray-800' : 'border-gray-700 opacity-60'}`}>
              <div className="relative h-36 bg-gray-800">
                <img src={banner.imageUrl} className="w-full h-full object-cover" alt={banner.title} onError={e => { e.target.style.display='none'; }} />
                <div className="absolute top-2 left-2 flex gap-1.5">
                  <span className="text-[10px] font-bold bg-black/60 text-white px-2 py-0.5 rounded-full capitalize">{banner.position}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${banner.isActive ? 'bg-emerald-500/80 text-white' : 'bg-gray-600 text-gray-300'}`}>{banner.isActive ? 'Live' : 'Off'}</span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-white font-bold text-sm truncate">{banner.title}</p>
                {banner.subtitle && <p className="text-gray-500 text-xs mt-0.5 truncate">{banner.subtitle}</p>}
                {banner.link && <p className="text-emerald-400 text-xs mt-1 truncate">🔗 {banner.link}</p>}
                <div className="flex gap-1.5 mt-3">
                  <button onClick={() => { setEditing(banner); setForm({ title: banner.title, subtitle: banner.subtitle, imageUrl: banner.imageUrl, link: banner.link, position: banner.position, sortOrder: banner.sortOrder, startsAt: '', endsAt: '' }); setShowModal(true); }} className="flex-1 text-xs font-bold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 py-1.5 rounded-lg">Edit</button>
                  <button onClick={() => toggleActive(banner)} className={`flex-1 text-xs font-bold py-1.5 rounded-lg ${banner.isActive ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'}`}>{banner.isActive ? 'Disable' : 'Enable'}</button>
                  <button onClick={() => deleteBanner(banner)} className="text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-2.5 py-1.5 rounded-lg">🗑</button>
                </div>
              </div>
            </div>
          ))}
          {banners.length === 0 && <div className="col-span-3 text-center py-12 text-gray-600">No banners yet. Create your first one!</div>}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold text-lg">{editing ? 'Edit Banner' : 'New Banner'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-300 text-xl">×</button>
            </div>
            <form onSubmit={save} className="space-y-4">
              <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Title *</label>
                <input required value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} placeholder="e.g. Fresh Deals This Week" className={inputClass} /></div>
              <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Subtitle</label>
                <input value={form.subtitle} onChange={e => setForm(f => ({...f, subtitle: e.target.value}))} placeholder="Optional subtitle" className={inputClass} /></div>
              <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Image URL *</label>
                <input required value={form.imageUrl} onChange={e => setForm(f => ({...f, imageUrl: e.target.value}))} placeholder="https://..." className={inputClass} />
                {form.imageUrl && <img src={form.imageUrl} className="mt-2 w-full h-24 object-cover rounded-xl" alt="" onError={e => e.target.style.display='none'} />}</div>
              <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">CTA Link</label>
                <input value={form.link} onChange={e => setForm(f => ({...f, link: e.target.value}))} placeholder="/collection or https://..." className={inputClass} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Position</label>
                  <select value={form.position} onChange={e => setForm(f => ({...f, position: e.target.value}))} className={inputClass}>
                    {POSITIONS.map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
                  </select></div>
                <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Sort Order</label>
                  <input type="number" value={form.sortOrder} onChange={e => setForm(f => ({...f, sortOrder: Number(e.target.value)}))} className={inputClass} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Starts At</label>
                  <input type="datetime-local" value={form.startsAt} onChange={e => setForm(f => ({...f, startsAt: e.target.value}))} className={inputClass} /></div>
                <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Ends At</label>
                  <input type="datetime-local" value={form.endsAt} onChange={e => setForm(f => ({...f, endsAt: e.target.value}))} className={inputClass} /></div>
              </div>
              <button type="submit" disabled={saving} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (editing ? 'Update Banner' : 'Create Banner')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Banners;
