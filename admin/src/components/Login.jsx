import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';

export default function Login({ setToken, setAdminInfo }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post(backendUrl + '/api/admin/login', { email, password });
      if (res.data.success) {
        setToken(res.data.token);
        setAdminInfo(res.data.admin);
        toast.success(`Welcome, ${res.data.admin.name}`);
      } else {
        toast.error(res.data.message);
      }
    } catch {
      toast.error('Server error. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-white font-black text-2xl mb-4 glow-emerald">
            F
          </div>
          <h1 className="text-2xl font-bold text-white">FreshCart Admin</h1>
          <p className="text-slate-500 text-sm mt-1">Sign in to your control panel</p>
        </div>

        {/* Card */}
        <div className="card p-6 space-y-5">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="section-label block mb-2">Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="admin@freshcart.com" required
                className="field"
              />
            </div>
            <div>
              <label className="section-label block mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••" required
                  className="field pr-16"
                />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-500 hover:text-slate-300 transition-colors">
                  {showPass ? 'HIDE' : 'SHOW'}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3 mt-2 text-sm font-semibold">
              {loading
                ? <><div className="spinner-sm" /> Signing in…</>
                : 'Sign In'
              }
            </button>
          </form>

          <p className="text-center text-[11px] text-slate-600 leading-relaxed">
            Restricted access — all activity is logged
          </p>
        </div>
      </div>
    </div>
  );
}
