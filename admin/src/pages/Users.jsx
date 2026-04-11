import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl } from '../App';

export default function Users({ token }) {
  const [users, setUsers]     = useState([]);
  const [total, setTotal]     = useState(0);
  const [pages, setPages]     = useState(1);
  const [page, setPage]       = useState(1);
  const [search, setSearch]   = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail]   = useState(null);

  useEffect(() => { loadUsers(); }, [page, search]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${backendUrl}/api/admin/users?page=${page}&limit=20&search=${search}`, { headers: { token } });
      if (res.data.success) { setUsers(res.data.users); setTotal(res.data.total); setPages(res.data.pages); }
    } catch {}
    setLoading(false);
  };

  const toggleBan = async (userId) => {
    try {
      const res = await axios.post(backendUrl + '/api/admin/users/ban', { userId }, { headers: { token } });
      if (res.data.success) {
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, isBanned: res.data.isBanned } : u));
        toast.success(res.data.isBanned ? 'User banned' : 'User unbanned');
        if (detail?.user?._id === userId) setDetail(d => ({ ...d, user: { ...d.user, isBanned: res.data.isBanned } }));
      }
    } catch { toast.error('Failed'); }
  };

  const viewDetail = async (userId) => {
    try {
      const res = await axios.post(backendUrl + '/api/admin/users/detail', { userId }, { headers: { token } });
      if (res.data.success) setDetail(res.data);
    } catch {}
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Users <span className="text-slate-600 font-normal text-base">({total})</span></h1>
      </div>

      <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
        placeholder="Search by name or email…" className="field w-72 py-2" />

      <div className="flex gap-5">
        <div className="flex-1 card overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16"><div className="spinner-page" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead><tr><th>User</th><th>Orders</th><th>Spent</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user._id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {user.name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p className="text-white font-medium text-sm">{user.name}</p>
                            <p className="text-slate-500 text-xs truncate max-w-[160px]">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="text-emerald-400 font-semibold">{user.orderCount}</td>
                      <td className="text-white text-sm">₹{user.totalSpent?.toFixed(0)}</td>
                      <td><span className={user.isBanned ? 'badge-red' : 'badge-green'}>{user.isBanned ? 'Banned' : 'Active'}</span></td>
                      <td>
                        <div className="flex gap-2">
                          <button onClick={() => viewDetail(user._id)} className="btn-secondary btn-sm">View</button>
                          <button onClick={() => toggleBan(user._id)}
                            className={`btn-sm btn ${user.isBanned ? 'btn-secondary' : 'btn-danger'}`}>
                            {user.isBanned ? 'Unban' : 'Ban'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 py-4 border-t border-white/[0.06]">
              <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} className="btn-secondary btn-sm disabled:opacity-40">←</button>
              <span className="text-slate-500 text-xs">{page} / {pages}</span>
              <button onClick={() => setPage(p => Math.min(pages,p+1))} disabled={page===pages} className="btn-secondary btn-sm disabled:opacity-40">→</button>
            </div>
          )}
        </div>

        {detail && (
          <div className="w-72 card overflow-hidden flex-shrink-0">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
              <p className="text-white font-semibold text-sm">{detail.user.name}</p>
              <button onClick={() => setDetail(null)} className="text-slate-500 hover:text-slate-300 text-lg leading-none">×</button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <p className="text-slate-500 text-xs">{detail.user.email}</p>
                <span className={`mt-1 inline-block ${detail.user.isBanned ? 'badge-red' : 'badge-green'}`}>
                  {detail.user.isBanned ? 'Banned' : 'Active'}
                </span>
              </div>
              <div>
                <p className="section-label mb-2">Order History ({detail.orders?.length})</p>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {detail.orders?.map(o => (
                    <div key={o._id} className="bg-white/[0.03] rounded-xl px-3 py-2">
                      <div className="flex justify-between items-center">
                        <p className="text-slate-400 text-xs font-mono">#{o._id.slice(-6).toUpperCase()}</p>
                        <p className="text-emerald-400 font-semibold text-xs">₹{o.amount}</p>
                      </div>
                      <p className="text-slate-600 text-[10px] mt-0.5">{new Date(o.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })} · {o.status}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
