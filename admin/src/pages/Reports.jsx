import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { backendUrl, currency } from '../App';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Reports = ({ token }) => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState('30d');

  useEffect(() => { load(); }, [range]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${backendUrl}/api/admin/reports?range=${range}`, { headers: { token } });
      if (res.data.success) setReport(res.data.report);
    } catch {}
    setLoading(false);
  };

  const exportCSV = () => {
    if (!report) return;
    const rows = [['Date', 'Orders', 'Revenue'], ...report.salesByDay.map(d => [d.date, d.orders, d.revenue])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `sales-report-${range}-${new Date().toISOString().split('T')[0]}.csv`; a.click();
  };

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-extrabold text-white">Reports</h1>
        <div className="flex gap-2">
          {['7d','30d','90d'].map(r => (
            <button key={r} onClick={() => setRange(r)} className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all ${range === r ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>{r.toUpperCase()}</button>
          ))}
          <button onClick={exportCSV} className="text-xs font-bold bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-1.5 rounded-lg border border-gray-700">📄 Export CSV</button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: report?.summary?.totalOrders, color: 'bg-blue-500/20', icon: '📦' },
          { label: 'Total Revenue', value: `${currency}${report?.summary?.totalRevenue?.toFixed(0)}`, color: 'bg-emerald-500/20', icon: '💰' },
          { label: 'Total Discount', value: `${currency}${report?.summary?.totalDiscount?.toFixed(0)}`, color: 'bg-amber-500/20', icon: '🏷️' },
          { label: 'Cancelled', value: report?.summary?.cancelledCount, color: 'bg-red-500/20', icon: '❌' },
        ].map(card => (
          <div key={card.label} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${card.color}`}>{card.icon}</div>
            <div>
              <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider">{card.label}</p>
              <p className="text-white text-2xl font-extrabold mt-0.5">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Sales chart */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h2 className="text-white font-bold mb-4">Sales Trend</h2>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={report?.salesByDay}>
            <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} interval={Math.floor((report?.salesByDay?.length || 1) / 7)} />
            <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
            <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 12 }} labelStyle={{ color: '#9ca3af' }} formatter={v => [`₹${v}`, 'Revenue']} />
            <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders chart */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-white font-bold mb-4">Orders per Day</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={report?.salesByDay}>
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} interval={Math.floor((report?.salesByDay?.length || 1) / 7)} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: 12 }} />
              <Bar dataKey="orders" fill="#60a5fa" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top products */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-800"><h2 className="text-white font-bold">Top Products</h2></div>
          <div className="divide-y divide-gray-800">
            {report?.topProducts?.slice(0, 8).map((p, i) => (
              <div key={i} className="flex items-center gap-3 px-5 py-3">
                <span className="text-gray-500 text-xs font-bold w-5">#{i+1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-semibold truncate">{p.name}</p>
                  <p className="text-gray-500 text-xs">{p.count} sold</p>
                </div>
                <p className="text-emerald-400 font-bold text-sm">{currency}{p.revenue?.toFixed(0)}</p>
              </div>
            ))}
            {!report?.topProducts?.length && <div className="text-center py-8 text-gray-600 text-sm">No data yet</div>}
          </div>
        </div>
      </div>

      {/* Coupon usage */}
      {report?.couponUsage?.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-800"><h2 className="text-white font-bold">Coupon Usage</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-5 py-3 text-left">Code</th><th className="px-5 py-3 text-left">Times Used</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-800">
                {report.couponUsage.map((c, i) => (
                  <tr key={i} className="hover:bg-gray-800/50">
                    <td className="px-5 py-3 font-mono font-bold text-emerald-400">{c.code}</td>
                    <td className="px-5 py-3 text-white font-bold">{c.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
