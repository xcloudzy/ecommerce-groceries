import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl, currency } from '../App';
import { useNavigate } from 'react-router-dom';

const STATUSES = ['Order Placed','Packing','Shipped','Out for Delivery','Delivered','Cancelled'];
const STATUS_BADGE = {
  'Order Placed':    'badge-blue',
  'Packing':         'badge-amber',
  'Shipped':         'badge-purple',
  'Out for Delivery':'badge bg-orange-500/15 text-orange-400 border border-orange-500/20',
  'Delivered':       'badge-green',
  'Cancelled':       'badge-red',
};

export default function Orders({ token }) {
  const [orders, setOrders]     = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState('All');
  const [search, setSearch]     = useState('');
  const [page, setPage]         = useState(1);
  const PER_PAGE = 15;
  const navigate = useNavigate();

  useEffect(() => { loadOrders(); }, []);
  useEffect(() => {
    let list = orders;
    if (filter !== 'All') list = list.filter(o => o.status === filter);
    if (search) list = list.filter(o =>
      o._id.toLowerCase().includes(search.toLowerCase()) ||
      (o.address?.firstName + ' ' + o.address?.lastName).toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(list); setPage(1);
  }, [orders, filter, search]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.post(backendUrl + '/api/order/list', {}, { headers: { token } });
      if (res.data.success) setOrders(res.data.orders.reverse());
    } catch {}
    setLoading(false);
  };

  const updateStatus = async (orderId, status) => {
    try {
      const res = await axios.post(backendUrl + '/api/order/status', { orderId, status }, { headers: { token } });
      if (res.data.success) { setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o)); toast.success('Updated'); }
    } catch { toast.error('Failed'); }
  };

  const paged = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Orders</h1>
        <button onClick={loadOrders} className="btn-ghost btn-sm flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order or customer…"
          className="field w-60 py-2" />
        <div className="flex gap-1 flex-wrap">
          {['All', ...STATUSES].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${filter===s ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'text-slate-500 hover:text-slate-300 border border-white/[0.06] hover:border-white/[0.12]'}`}>
              {s}
            </button>
          ))}
        </div>
        <span className="text-slate-600 text-xs ml-auto">{filtered.length} orders</span>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><div className="spinner-page" /></div>
        ) : paged.length === 0 ? (
          <div className="text-center py-16 text-slate-600 text-sm">No orders found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Order</th><th>Customer</th><th>Date</th>
                  <th>Amount</th><th>Payment</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map(order => (
                  <tr key={order._id}>
                    <td className="font-mono text-xs text-slate-400">#{order._id.slice(-8).toUpperCase()}</td>
                    <td className="font-medium text-white text-sm">{order.address?.firstName} {order.address?.lastName}</td>
                    <td className="text-xs text-slate-500">{new Date(order.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</td>
                    <td className="text-emerald-400 font-semibold">{currency}{order.amount}</td>
                    <td>
                      <span className={`badge ${order.payment ? 'badge-green' : 'badge-gray'}`}>
                        {order.paymentMethod} {order.payment ? '✓' : '⏳'}
                      </span>
                    </td>
                    <td><span className={STATUS_BADGE[order.status] || 'badge-gray'}>{order.status}</span></td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button onClick={() => navigate(`/orders/${order._id}`)}
                          className="btn-secondary btn-sm">View</button>
                        <select value={order.status} onChange={e => updateStatus(order._id, e.target.value)}
                          className="field py-1.5 text-xs w-36">
                          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1} className="btn-secondary btn-sm disabled:opacity-40">← Prev</button>
          <span className="text-slate-500 text-xs">{page} / {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages} className="btn-secondary btn-sm disabled:opacity-40">Next →</button>
        </div>
      )}
    </div>
  );
}
