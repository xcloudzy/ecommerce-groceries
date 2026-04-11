import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';

const empty = { pincode: '', city: '', state: '', deliveryFee: 10, minOrder: 0, etaMinutes: 30 };
const inputClass = "w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500";

const DeliveryZones = ({ token }) => {
  const [zones, setZones] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [showBulk, setShowBulk] = useState(false);

  useEffect(() => { load(); }, []);
  useEffect(() => {
    setFiltered(search ? zones.filter(z => z.pincode.includes(search) || z.city?.toLowerCase().includes(search.toLowerCase())) : zones);
  }, [zones, search]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get(backendUrl + '/api/zone/list', { headers: { token } });
      if (res.data.success) setZones(res.data.zones);
    } catch {}
    setLoading(false);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing ? backendUrl + '/api/zone/update' : backendUrl + '/api/zone/create';
      const payload = editing ? { ...form, zoneId: editing._id } : form;
      const res = await axios.post(url, payload, { headers: { token } });
      if (res.data.success) { toast.success(editing ? 'Zone updated' : 'Zone created'); setShowModal(false); load(); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed'); }
    setSaving(false);
  };

  const toggleActive = async (zone) => {
    try {
      const res = await axios.post(backendUrl + '/api/zone/update', { zoneId: zone._id, isActive: !zone.isActive }, { headers: { token } });
      if (res.data.success) { setZones(prev => prev.map(z => z._id === zone._id ? { ...z, isActive: !zone.isActive } : z)); toast.success('Updated'); }
    } catch { toast.error('Failed'); }
  };

  const deleteZone = async (zone) => {
    if (!window.confirm(`Remove pincode ${zone.pincode}?`)) return;
    try {
      const res = await axios.post(backendUrl + '/api/zone/delete', { zoneId: zone._id }, { headers: { token } });
      if (res.data.success) { setZones(prev => prev.filter(z => z._id !== zone._id)); toast.success('Removed'); }
    } catch { toast.error('Failed'); }
  };

  const bulkImport = async () => {
    const lines = bulkText.trim().split('\n').filter(Boolean);
    const zonesData = lines.map(line => {
      const [pincode, city, state, deliveryFee, minOrder, etaMinutes] = line.split(',').map(s => s.trim());
      return { pincode, city: city || '', state: state || '', deliveryFee: Number(deliveryFee) || 10, minOrder: Number(minOrder) || 0, etaMinutes: Number(etaMinutes) || 30 };
    }).filter(z => z.pincode);
    try {
      const res = await axios.post(backendUrl + '/api/zone/bulk-import', { zones: zonesData }, { headers: { token } });
      if (res.data.success) { toast.success(`Created ${res.data.created}, skipped ${res.data.skipped}`); setShowBulk(false); setBulkText(''); load(); }
      else toast.error(res.data.message);
    } catch { toast.error('Import failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-extrabold text-white">Delivery Zones</h1>
        <div className="flex gap-2">
          <button onClick={() => setShowBulk(true)} className="text-xs font-bold bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-xl border border-gray-700">📥 Bulk Import</button>
          <button onClick={() => { setEditing(null); setForm(empty); setShowModal(true); }} className="flex items-center gap-1.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl">➕ Add Pincode</button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search pincode or city..." className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 w-64" />
        <span className="text-gray-500 text-xs">{filtered.length} zones</span>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        {loading ? <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left">Pincode</th>
                <th className="px-5 py-3 text-left">City / State</th>
                <th className="px-5 py-3 text-left">Fee</th>
                <th className="px-5 py-3 text-left">Min Order</th>
                <th className="px-5 py-3 text-left">ETA</th>
                <th className="px-5 py-3 text-left">Status</th>
                <th className="px-5 py-3 text-left">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-800">
                {filtered.map(zone => (
                  <tr key={zone._id} className="hover:bg-gray-800/50 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-bold text-white">{zone.pincode}</td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs">{[zone.city, zone.state].filter(Boolean).join(', ') || '—'}</td>
                    <td className="px-5 py-3.5 text-emerald-400 font-bold">₹{zone.deliveryFee}</td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs">₹{zone.minOrder}</td>
                    <td className="px-5 py-3.5 text-gray-400 text-xs">{zone.etaMinutes} min</td>
                    <td className="px-5 py-3.5"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${zone.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-700 text-gray-500'}`}>{zone.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td className="px-5 py-3.5 flex gap-2">
                      <button onClick={() => { setEditing(zone); setForm({ pincode: zone.pincode, city: zone.city, state: zone.state, deliveryFee: zone.deliveryFee, minOrder: zone.minOrder, etaMinutes: zone.etaMinutes }); setShowModal(true); }} className="text-xs font-bold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1 rounded-lg">Edit</button>
                      <button onClick={() => toggleActive(zone)} className={`text-xs font-bold px-3 py-1 rounded-lg ${zone.isActive ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'}`}>{zone.isActive ? 'Disable' : 'Enable'}</button>
                      <button onClick={() => deleteZone(zone)} className="text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-3 py-1 rounded-lg">🗑</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="text-center py-12 text-gray-600">No delivery zones configured</div>}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold text-lg">{editing ? 'Edit Zone' : 'Add Pincode'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-300 text-xl">×</button>
            </div>
            <form onSubmit={save} className="space-y-4">
              <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Pincode *</label>
                <input required value={form.pincode} onChange={e => setForm(f => ({...f, pincode: e.target.value}))} placeholder="400001" className={inputClass} disabled={!!editing} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">City</label>
                  <input value={form.city} onChange={e => setForm(f => ({...f, city: e.target.value}))} placeholder="Mumbai" className={inputClass} /></div>
                <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">State</label>
                  <input value={form.state} onChange={e => setForm(f => ({...f, state: e.target.value}))} placeholder="Maharashtra" className={inputClass} /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Fee (₹)</label>
                  <input type="number" value={form.deliveryFee} onChange={e => setForm(f => ({...f, deliveryFee: Number(e.target.value)}))} className={inputClass} /></div>
                <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Min Order</label>
                  <input type="number" value={form.minOrder} onChange={e => setForm(f => ({...f, minOrder: Number(e.target.value)}))} className={inputClass} /></div>
                <div><label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">ETA (min)</label>
                  <input type="number" value={form.etaMinutes} onChange={e => setForm(f => ({...f, etaMinutes: Number(e.target.value)}))} className={inputClass} /></div>
              </div>
              <button type="submit" disabled={saving} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (editing ? 'Update' : 'Add Zone')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showBulk && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-bold text-lg">Bulk Import Pincodes</h2>
              <button onClick={() => setShowBulk(false)} className="text-gray-500 hover:text-gray-300 text-xl">×</button>
            </div>
            <p className="text-gray-500 text-xs mb-3">One per line: <code className="text-emerald-400">pincode, city, state, fee, minOrder, etaMinutes</code></p>
            <textarea value={bulkText} onChange={e => setBulkText(e.target.value)} rows={8} placeholder={"400001, Mumbai, Maharashtra, 10, 0, 30\n400002, Mumbai, Maharashtra, 10, 0, 30"} className={inputClass + " resize-none font-mono text-xs"} />
            <button onClick={bulkImport} className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all">Import</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryZones;
