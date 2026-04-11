import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';

const inputClass = "w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500";
const labelClass = "text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5";

const DEFAULTS = {
  siteName: 'FreshCart',
  supportEmail: 'support@freshcart.com',
  deliveryFee: '10',
  freeDeliveryAbove: '499',
  estimatedDelivery: '10 minutes',
  minOrderValue: '0',
  acceptCOD: true,
  acceptOnline: true,
  maintenanceMode: false,
};

const Settings = ({ token }) => {
  const [form, setForm] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get(backendUrl + '/api/admin/settings', { headers: { token } });
      if (res.data.success && res.data.settings) {
        setForm(prev => ({ ...prev, ...res.data.settings }));
      }
    } catch {}
    setLoading(false);
  };

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }));

  const save = async () => {
    setSaving(true);
    try {
      const res = await axios.post(backendUrl + '/api/admin/settings', form, { headers: { token } });
      if (res.data.success) {
        toast.success('Settings saved');
        setForm(prev => ({ ...prev, ...res.data.settings }));
      } else toast.error(res.data.message);
    } catch { toast.error('Failed to save settings'); }
    setSaving(false);
  };

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;

  const Toggle = ({ field, label, desc }) => (
    <label className="flex items-center justify-between cursor-pointer">
      <div>
        <p className="text-white text-sm font-semibold">{label}</p>
        {desc && <p className="text-gray-500 text-xs">{desc}</p>}
      </div>
      <div className={`w-12 h-6 rounded-full relative transition-colors ${form[field] ? 'bg-emerald-600' : 'bg-gray-700'}`}
        onClick={() => set(field, !form[field])}>
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form[field] ? 'right-1' : 'left-1'}`} />
      </div>
    </label>
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-extrabold text-white">Settings</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Site Info */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <h2 className="text-white font-bold">Site Information</h2>
          <div>
            <label className={labelClass}>Site Name</label>
            <input value={form.siteName} onChange={e => set('siteName', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Support Email</label>
            <input type="email" value={form.supportEmail} onChange={e => set('supportEmail', e.target.value)} className={inputClass} />
          </div>
        </div>

        {/* Delivery */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <h2 className="text-white font-bold">Delivery Settings</h2>
          <div>
            <label className={labelClass}>Delivery Fee (₹)</label>
            <input type="number" min="0" value={form.deliveryFee} onChange={e => set('deliveryFee', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Free Delivery Above (₹)</label>
            <input type="number" min="0" value={form.freeDeliveryAbove} onChange={e => set('freeDeliveryAbove', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Estimated Delivery Time</label>
            <input value={form.estimatedDelivery} onChange={e => set('estimatedDelivery', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Minimum Order Value (₹)</label>
            <input type="number" min="0" value={form.minOrderValue} onChange={e => set('minOrderValue', e.target.value)} className={inputClass} />
          </div>
        </div>

        {/* Order Settings */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <h2 className="text-white font-bold">Order Settings</h2>
          <Toggle field="acceptCOD"    label="Accept COD Orders"     desc="Allow cash on delivery" />
          <Toggle field="acceptOnline" label="Accept Online Payments" desc="Stripe / card payments" />
          <Toggle field="maintenanceMode" label="Maintenance Mode" desc="Temporarily disable the storefront" />
        </div>

        {/* Danger Zone */}
        <div className="bg-gray-900 border border-red-900/40 rounded-2xl p-5">
          <h2 className="text-red-400 font-bold mb-1">Danger Zone</h2>
          <p className="text-gray-500 text-xs mb-4">These actions are irreversible. Use with extreme care.</p>
          <div className="space-y-2">
            <button className="w-full text-sm font-bold text-red-400 border border-red-900/50 hover:bg-red-900/20 py-3 rounded-xl transition-all text-left px-4">
              🗑 Clear All Cart Data
            </button>
            <button className="w-full text-sm font-bold text-red-400 border border-red-900/50 hover:bg-red-900/20 py-3 rounded-xl transition-all text-left px-4">
              📦 Reset All Orders (Test Mode)
            </button>
          </div>
        </div>
      </div>

      <button onClick={save} disabled={saving}
        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-lg shadow-emerald-600/30 flex items-center gap-2 disabled:opacity-50">
        {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : '💾 Save Settings'}
      </button>
    </div>
  );
};

export default Settings;
