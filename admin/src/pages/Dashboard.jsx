import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { backendUrl, currency } from '../App';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';

const STATUS_COLORS = {
  'Order Placed':'#60a5fa','Packing':'#fbbf24','Shipped':'#a78bfa',
  'Out for Delivery':'#fb923c','Delivered':'#34d399','Cancelled':'#f87171',
};

function KpiCard({ label, value, sub, color, onClick }) {
  return (
    <div onClick={onClick} className={`card p-5 flex flex-col gap-3 ${onClick ? 'cursor-pointer hover:border-white/[0.12] transition-all' : ''}`}>
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg ${color}`}>{sub?.icon}</div>
      <div>
        <p className="section-label">{label}</p>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
        {sub?.text && <p className="text-xs text-slate-500 mt-0.5">{sub.text}</p>}
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card px-3 py-2 text-xs">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="text-emerald-400 font-bold">{currency}{payload[0].value?.toFixed(0)}</p>
    </div>
  );
};

export default function Dashboard({ token }) {
  const [stats, setStats] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chart, setChart] = useState('7d');
  const navigate = useNavigate();

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [s, t] = await Promise.all([
        axios.get(backendUrl + '/api/admin/dashboard', { headers: { token } }),
        axios.get(backendUrl + '/api/admin/top-products', { headers: { token } }),
      ]);
      if (s.data.success) setStats(s.data.stats);
      if (t.data.success) setTopProducts(t.data.products);
    } catch {}
    setLoading(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="spinner-page" />
    </div>
  );

  const pieData = stats ? Object.entries(stats.statusBreakdown).map(([name, value]) => ({ name, value })) : [];
  const chartData = chart === '7d' ? stats?.revenueByDay : stats?.revenueByMonth;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="page-title">Dashboard</h1>
        <button onClick={loadAll} className="btn-ghost btn-sm flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Revenue"   value={`${currency}${stats?.totalRevenue?.toFixed(0)}`} color="bg-emerald-500/10 text-emerald-400" sub={{ icon: '₹', text: 'All time' }} />
        {/* Total Orders — with delivered & cancelled sub-stats */}
        <div onClick={() => navigate('/orders')}
          className="card p-5 flex flex-col gap-3 cursor-pointer hover:border-white/[0.12] transition-all">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center text-lg flex-shrink-0">📦</div>
            <div>
              <p className="section-label">Total Orders</p>
              <p className="text-xs text-slate-500">{stats?.todayOrders} today</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3">
            <div>
              <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold">Total</p>
              <p className="text-2xl font-bold text-white mt-1">{stats?.totalOrders}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold">Delivered</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">{stats?.statusBreakdown?.['Delivered'] || 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold">Cancelled</p>
              <p className="text-2xl font-bold text-red-400 mt-1">{stats?.statusBreakdown?.['Cancelled'] || 0}</p>
            </div>
          </div>
        </div>
        {/* Total Users — with online sub-stat */}
        <div onClick={() => navigate('/users')}
          className="card p-5 flex flex-col gap-3 cursor-pointer hover:border-white/[0.12] transition-all">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center text-lg flex-shrink-0">👤</div>
            <div>
              <p className="section-label">Total Users</p>
              <p className="text-xs text-slate-500">{stats?.newUsersToday} new today</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-white/[0.06] pt-3">
            <div>
              <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold">Total</p>
              <p className="text-2xl font-bold text-white mt-1">{stats?.totalUsers}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-600 uppercase tracking-wider font-semibold">Online now</p>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
                <p className="text-2xl font-bold text-emerald-400">{stats?.recentlyActive || 0}</p>
              </div>
            </div>
          </div>
        </div>
        <KpiCard label="Products"        value={stats?.totalProducts}  color="bg-amber-500/10 text-amber-400"  sub={{ icon: '🛒' }} onClick={() => navigate('/products')} />
      </div>

      {/* Alert KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Pending Orders',  value: stats?.pendingOrders,  color: 'text-blue-400',   bg: 'bg-blue-500/10',   link: '/orders' },
          { label: 'Low Stock',       value: stats?.lowStockCount,  color: stats?.lowStockCount > 0 ? 'text-amber-400' : 'text-slate-400', bg: 'bg-amber-500/10', link: '/inventory' },
          { label: 'Active Coupons',  value: stats?.activeCoupons,  color: 'text-emerald-400', bg: 'bg-emerald-500/10', link: '/coupons' },
          { label: 'New Products',    value: stats?.totalProducts,  color: 'text-purple-400',  bg: 'bg-purple-500/10', link: '/products' },
        ].map(c => (
          <div key={c.label} onClick={() => navigate(c.link)}
            className="card p-4 flex items-center gap-3 cursor-pointer hover:border-white/[0.12] transition-all">
            <div className={`w-2 h-8 rounded-full ${c.bg}`} />
            <div>
              <p className="section-label">{c.label}</p>
              <p className={`text-xl font-bold mt-0.5 ${c.color}`}>{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Revenue chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <p className="font-semibold text-white text-sm">Revenue</p>
            <div className="flex gap-1">
              {['7d','30d'].map(r => (
                <button key={r} onClick={() => setChart(r)}
                  className={`text-xs font-semibold px-3 py-1 rounded-lg transition-all ${chart===r ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'text-slate-500 hover:text-slate-300'}`}>
                  {r.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <XAxis dataKey="date" tick={{ fill:'#475569', fontSize:10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'#475569', fontSize:10 }} axisLine={false} tickLine={false} tickFormatter={v=>`₹${v}`} width={50} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Orders by status */}
        <div className="card p-5">
          <p className="font-semibold text-white text-sm mb-5">Order Status</p>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={140}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="value">
                    {pieData.map((_, i) => <Cell key={i} fill={Object.values(STATUS_COLORS)[i % 6]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background:'#111118', border:'1px solid rgba(255,255,255,0.06)', borderRadius:12, fontSize:12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-3">
                {pieData.slice(0,4).map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: Object.values(STATUS_COLORS)[i] }} />
                      <span className="text-slate-400">{d.name}</span>
                    </div>
                    <span className="text-slate-300 font-medium">{d.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <p className="text-slate-600 text-sm text-center py-8">No orders yet</p>}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent orders */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <p className="font-semibold text-white text-sm">Recent Orders</p>
            <button onClick={() => navigate('/orders')} className="text-xs text-emerald-400 hover:text-emerald-300 font-medium">View all →</button>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {stats?.recentOrders?.slice(0,6).map(o => (
              <div key={o._id} className="flex items-center gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={() => navigate(`/orders/${o._id}`)}>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-medium">#{o._id.slice(-6).toUpperCase()}</p>
                  <p className="text-slate-500 text-[11px]">{new Date(o.date).toLocaleDateString('en-IN', { dateStyle: 'short' })}</p>
                </div>
                <p className="text-emerald-400 font-semibold text-sm">{currency}{o.amount}</p>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: STATUS_COLORS[o.status] + '22', color: STATUS_COLORS[o.status] }}>
                  {o.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent products */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
            <p className="font-semibold text-white text-sm">Recently Added</p>
            <button onClick={() => navigate('/products')} className="text-xs text-emerald-400 hover:text-emerald-300 font-medium">View all →</button>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {stats?.recentProducts?.map((p, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={() => navigate('/products')}>
                <img src={p.image?.[0]} className="w-9 h-9 rounded-lg object-cover flex-shrink-0" alt="" />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-medium truncate">{p.name}</p>
                  <p className="text-slate-500 text-[11px]">{p.category}</p>
                </div>
                <p className="text-emerald-400 font-semibold text-sm flex-shrink-0">{currency}{p.price}</p>
              </div>
            ))}
            {!stats?.recentProducts?.length && <p className="text-slate-600 text-sm text-center py-8">No products yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
