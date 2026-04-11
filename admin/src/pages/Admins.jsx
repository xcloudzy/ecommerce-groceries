import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';

export default function Admins({ token, adminInfo }) {
  const [admins, setAdmins]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'admin' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadAdmins(); }, []);

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const res = await axios.get(backendUrl + '/api/admin/admins', { headers: { token } });
      if (res.data.success) setAdmins(res.data.admins);
    } catch {}
    setLoading(false);
  };

  const createAdmin = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const res = await axios.post(backendUrl + '/api/admin/admins/create', form, { headers: { token } });
      if (res.data.success) { toast.success('Admin created'); setAdmins(prev => [res.data.admin, ...prev]); setShowModal(false); setForm({ name:'', email:'', password:'', role:'admin' }); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed'); }
    setSaving(false);
  };

  const toggleActive = async (adminId, isActive) => {
    try {
      const res = await axios.post(backendUrl + '/api/admin/admins/update', { adminId, isActive: !isActive }, { headers: { token } });
      if (res.data.success) { setAdmins(prev => prev.map(a => a._id === adminId ? { ...a, isActive: !isActive } : a)); toast.success('Updated'); }
    } catch { toast.error('Failed'); }
  };

  const deleteAdmin = async (adminId) => {
    if (!window.confirm('Delete this admin?')) return;
    try {
      const res = await axios.post(backendUrl + '/api/admin/admins/delete', { adminId }, { headers: { token } });
      if (res.data.success) { setAdmins(prev => prev.filter(a => a._id !== adminId)); toast.success('Deleted'); }
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Staff Accounts</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary btn-sm">+ New Admin</button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="spinner-page" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {admins.map(admin => (
            <div key={admin._id} className={`card p-5 space-y-4 ${!admin.isActive ? 'opacity-50' : ''}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {admin.name?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-semibold text-sm truncate">{admin.name}</p>
                    {admin._id === adminInfo?._id && <span className="badge badge-blue text-[9px]">You</span>}
                  </div>
                  <p className="text-slate-500 text-xs truncate">{admin.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={admin.role === 'superadmin' ? 'badge-amber' : 'badge-green'}>
                  {admin.role === 'superadmin' ? 'Super Admin' : 'Admin'}
                </span>
                <span className={admin.isActive ? 'badge-green' : 'badge-red'}>{admin.isActive ? 'Active' : 'Inactive'}</span>
              </div>
              {admin.lastLogin && <p className="text-slate-600 text-[10px]">Last login: {new Date(admin.lastLogin).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>}
              {admin._id !== adminInfo?._id && (
                <div className="flex gap-2 pt-1">
                  <button onClick={() => toggleActive(admin._id, admin.isActive)}
                    className={`flex-1 btn-sm btn ${admin.isActive ? 'btn-danger' : 'btn-secondary'}`}>
                    {admin.isActive ? 'Deactivate' : 'Reactivate'}
                  </button>
                  <button onClick={() => deleteAdmin(admin._id)} className="btn-danger btn-sm">🗑</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-md space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-white font-bold text-lg">New Admin</h2>
              <button onClick={() => setShowModal(false)} className="btn-ghost w-8 h-8 rounded-lg p-0 flex items-center justify-center">×</button>
            </div>
            <form onSubmit={createAdmin} className="space-y-4">
              {[['Full Name','text','name','John Doe'],['Email','email','email','admin@freshcart.com'],['Password','password','password','min 8 chars']].map(([label,type,key,ph]) => (
                <div key={key}>
                  <label className="section-label block mb-1.5">{label}</label>
                  <input required type={type} placeholder={ph} value={form[key]} onChange={e => setForm(f => ({...f,[key]:e.target.value}))} className="field" />
                </div>
              ))}
              <div>
                <label className="section-label block mb-1.5">Role</label>
                <select value={form.role} onChange={e => setForm(f => ({...f,role:e.target.value}))} className="field">
                  <option value="admin">Admin</option>
                  <option value="superadmin">Super Admin</option>
                </select>
              </div>
              <button type="submit" disabled={saving} className="btn-primary w-full py-3">
                {saving ? <div className="spinner-sm" /> : 'Create Admin'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
