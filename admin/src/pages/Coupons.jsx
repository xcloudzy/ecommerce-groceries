import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';

const empty = { code: '', description: '', type: 'percentage', value: '', minOrderAmount: '', maxDiscount: '', usageLimit: '', usagePerUser: '1', startsAt: '', endsAt: '' };

const Coupons = ({ token }) => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadCoupons(); }, []);

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const res = await axios.get(backendUrl + '/api/coupon/list', { headers: { token } });
      if (res.data.success) setCoupons(res.data.coupons);
    } catch {}
    setLoading(false);
  };

  const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const createCoupon = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axios.post(backendUrl + '/api/coupon/create', form, { headers: { token } });
      if (res.data.success) {
        toast.success('Coupon created');
        setCoupons(prev => [res.data.coupon, ...prev]);
        setShowModal(false); setForm(empty);
      } else toast.error(res.data.message);
    } catch { toast.error('Failed to create coupon'); }
    setSaving(false);
  };

  const toggleActive = async (couponId, isActive) => {
    try {
      const res = await axios.post(backendUrl + '/api/coupon/update', { couponId, isActive: !isActive }, { headers: { token } });
      if (res.data.success) {
        setCoupons(prev => prev.map(c => c._id === couponId ? { ...c, isActive: !isActive } : c));
        toast.success(isActive ? 'Coupon deactivated' : 'Coupon activated');
      }
    } catch { toast.error('Failed to update'); }
  };

  const deleteCoupon = async (couponId) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      const res = await axios.post(backendUrl + '/api/coupon/delete', { couponId }, { headers: { token } });
      if (res.data.success) { setCoupons(prev => prev.filter(c => c._id !== couponId)); toast.success('Deleted'); }
    } catch { toast.error('Failed to delete'); }
  };

  const inputClass = "w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500";
  const labelClass = "text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">Coupons</h1>
        <button onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl transition-all">
          ➕ New Coupon
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          {coupons.length === 0 ? (
            <div className="text-center py-16 text-gray-600">No coupons yet. Create your first one!</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-wider">
                    <th className="px-5 py-3 text-left">Code</th>
                    <th className="px-5 py-3 text-left">Type</th>
                    <th className="px-5 py-3 text-left">Value</th>
                    <th className="px-5 py-3 text-left">Min Order</th>
                    <th className="px-5 py-3 text-left">Used</th>
                    <th className="px-5 py-3 text-left">Expires</th>
                    <th className="px-5 py-3 text-left">Status</th>
                    <th className="px-5 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {coupons.map(c => (
                    <tr key={c._id} className="hover:bg-gray-800/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg text-xs">{c.code}</span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs capitalize">{c.type}</td>
                      <td className="px-5 py-3.5 text-white font-bold">
                        {c.type === 'percentage' ? `${c.value}%` : `₹${c.value}`}
                        {c.maxDiscount && <span className="text-gray-500 text-xs ml-1">(max ₹{c.maxDiscount})</span>}
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">₹{c.minOrderAmount || 0}</td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">
                        {c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ''}
                      </td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">
                        {c.endsAt ? new Date(c.endsAt).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${c.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-700 text-gray-500'}`}>
                          {c.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 flex gap-2">
                        <button onClick={() => toggleActive(c._id, c.isActive)}
                          className={`text-xs font-bold px-3 py-1 rounded-lg transition-colors ${c.isActive ? 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20' : 'text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20'}`}>
                          {c.isActive ? 'Disable' : 'Enable'}
                        </button>
                        <button onClick={() => deleteCoupon(c._id)}
                          className="text-xs font-bold text-red-400 bg-red-500/10 hover:bg-red-500/20 px-3 py-1 rounded-lg transition-colors">
                          🗑
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-bold text-lg">Create Coupon</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-300 text-xl">×</button>
            </div>
            <form onSubmit={createCoupon} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Code *</label>
                  <input required name="code" value={form.code} onChange={onChange} placeholder="SAVE20" className={inputClass} style={{ textTransform: 'uppercase' }} />
                </div>
                <div>
                  <label className={labelClass}>Type *</label>
                  <select name="type" value={form.type} onChange={onChange} className={inputClass}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed (₹)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <input name="description" value={form.description} onChange={onChange} placeholder="e.g. 20% off on first order" className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Value * {form.type === 'percentage' ? '(%)' : '(₹)'}</label>
                  <input required type="number" min="0" name="value" value={form.value} onChange={onChange} placeholder={form.type === 'percentage' ? '20' : '50'} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Min Order (₹)</label>
                  <input type="number" min="0" name="minOrderAmount" value={form.minOrderAmount} onChange={onChange} placeholder="0" className={inputClass} />
                </div>
              </div>
              {form.type === 'percentage' && (
                <div>
                  <label className={labelClass}>Max Discount (₹)</label>
                  <input type="number" min="0" name="maxDiscount" value={form.maxDiscount} onChange={onChange} placeholder="Optional cap" className={inputClass} />
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Total Usage Limit</label>
                  <input type="number" min="0" name="usageLimit" value={form.usageLimit} onChange={onChange} placeholder="Unlimited" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Per User Limit</label>
                  <input type="number" min="1" name="usagePerUser" value={form.usagePerUser} onChange={onChange} placeholder="1" className={inputClass} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Starts At</label>
                  <input type="datetime-local" name="startsAt" value={form.startsAt} onChange={onChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Ends At</label>
                  <input type="datetime-local" name="endsAt" value={form.endsAt} onChange={onChange} className={inputClass} />
                </div>
              </div>
              <button type="submit" disabled={saving}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Create Coupon'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coupons;
