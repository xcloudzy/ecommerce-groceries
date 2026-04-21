import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl, currency } from '../App';

const TYPE_LABELS = {
  manual_increase: { label: 'Manual Increase', color: 'text-emerald-400 bg-emerald-500/10' },
  manual_decrease: { label: 'Manual Decrease', color: 'text-red-400 bg-red-500/10' },
  order_deduction: { label: 'Order Deduction', color: 'text-blue-400 bg-blue-500/10' },
  return:          { label: 'Return',           color: 'text-purple-400 bg-purple-500/10' },
  damaged:         { label: 'Damaged',          color: 'text-amber-400 bg-amber-500/10' },
  correction:      { label: 'Correction',       color: 'text-gray-400 bg-gray-700' },
  restock:         { label: 'Restock',          color: 'text-teal-400 bg-teal-500/10' },
};

const Inventory = ({ token }) => {
  const [tab, setTab] = useState('stock'); // stock | history
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [adjustModal, setAdjustModal] = useState(null);
  const [adjustment, setAdjustment] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  // History state
  const [movements, setMovements] = useState([]);
  const [movLoading, setMovLoading] = useState(false);
  const [movPage, setMovPage] = useState(1);
  const [movPages, setMovPages] = useState(1);
  const [movSearch, setMovSearch] = useState('');

  useEffect(() => { loadInventory(); }, []);
  useEffect(() => { if (tab === 'history') loadMovements(); }, [tab, movPage]);
  useEffect(() => {
    let list = products;
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase()));
    if (filter === 'low') list = list.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold);
    if (filter === 'out') list = list.filter(p => p.stock === 0);
    setFiltered(list);
  }, [products, search, filter]);

  const loadInventory = async () => {
    setLoading(true);
    try {
      const res = await axios.get(backendUrl + '/api/admin/inventory', { headers: { token } });
      if (res.data.success) setProducts(res.data.products);
    } catch {}
    setLoading(false);
  };

  const loadMovements = async () => {
    setMovLoading(true);
    try {
      const res = await axios.get(`${backendUrl}/api/admin/inventory/movements?page=${movPage}&limit=50`, { headers: { token } });
      if (res.data.success) { setMovements(res.data.movements); setMovPages(res.data.pages); }
    } catch {}
    setMovLoading(false);
  };

  const submitAdjustment = async () => {
    if (!adjustment || isNaN(Number(adjustment))) { toast.error('Enter a valid number'); return; }
    setSaving(true);
    try {
      const res = await axios.post(backendUrl + '/api/admin/inventory/adjust', {
        productId: adjustModal.productId,
        variantId: adjustModal.variantId || null,
        adjustment: Number(adjustment),
        reason
      }, { headers: { token } });
      if (res.data.success) {
        setProducts(prev => prev.map(p =>
          p.productId === adjustModal.productId && p.variantId === adjustModal.variantId
            ? { ...p, stock: res.data.stock }
            : p
        ));
        toast.success(`Stock updated to ${res.data.stock}`);
        setAdjustModal(null); setAdjustment(''); setReason('');
      } else toast.error(res.data.message);
    } catch { toast.error('Failed to adjust stock'); }
    setSaving(false);
  };

  const lowCount = products.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
  const outCount = products.filter(p => p.stock === 0).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-extrabold text-white">Inventory</h1>
        <button onClick={loadInventory} className="text-xs text-emerald-400 font-bold">↻ Refresh</button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[['stock','📋 Stock'],['history','📜 Movement History']].map(([t,l]) => (
          <button key={t} onClick={() => setTab(t)}
            className={`text-xs font-bold px-4 py-2 rounded-xl transition-all ${tab===t ? 'bg-emerald-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === 'history' && (
        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            {movLoading ? <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-wider">
                    <th className="px-5 py-3 text-left">Time</th>
                    <th className="px-5 py-3 text-left">Product</th>
                    <th className="px-5 py-3 text-left">Type</th>
                    <th className="px-5 py-3 text-left">Change</th>
                    <th className="px-5 py-3 text-left">Old → New</th>
                    <th className="px-5 py-3 text-left">Reason</th>
                  </tr></thead>
                  <tbody className="divide-y divide-gray-800">
                    {movements.map(m => {
                      const t = TYPE_LABELS[m.type] || { label: m.type, color: 'text-gray-400 bg-gray-700' };
                      return (
                        <tr key={m._id} className="hover:bg-gray-800/50">
                          <td className="px-5 py-3 text-gray-500 text-xs whitespace-nowrap">{new Date(m.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</td>
                          <td className="px-5 py-3 text-white text-xs font-medium max-w-[160px] truncate">{m.productName}</td>
                          <td className="px-5 py-3"><span className={`text-xs font-bold px-2 py-0.5 rounded-full ${t.color}`}>{t.label}</span></td>
                          <td className="px-5 py-3">
                            <span className={`font-bold text-sm ${m.delta > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                              {m.delta > 0 ? '+' : ''}{m.delta}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-gray-400 text-xs">{m.oldStock} → <span className="text-white font-bold">{m.newStock}</span></td>
                          <td className="px-5 py-3 text-gray-500 text-xs max-w-[200px] truncate">{m.reason || '—'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {movements.length === 0 && <div className="text-center py-12 text-gray-600">No movement history yet</div>}
              </div>
            )}
          </div>
          {movPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button onClick={() => setMovPage(p => Math.max(1,p-1))} disabled={movPage===1} className="px-4 py-2 text-xs font-bold bg-gray-800 text-gray-400 rounded-lg hover:text-white disabled:opacity-40">← Prev</button>
              <span className="text-gray-400 text-xs">{movPage} / {movPages}</span>
              <button onClick={() => setMovPage(p => Math.min(movPages,p+1))} disabled={movPage===movPages} className="px-4 py-2 text-xs font-bold bg-gray-800 text-gray-400 rounded-lg hover:text-white disabled:opacity-40">Next →</button>
            </div>
          )}
        </div>
      )}

      {tab === 'stock' && (<>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4 text-center">
          <p className="text-2xl font-extrabold text-white">{products.length}</p>
          <p className="text-gray-500 text-xs mt-1">Total Products</p>
        </div>
        <div className={`bg-gray-900 border rounded-2xl p-4 text-center cursor-pointer transition-all ${filter === 'low' ? 'border-amber-500/50' : 'border-gray-800'}`}
          onClick={() => setFilter(f => f === 'low' ? 'all' : 'low')}>
          <p className="text-2xl font-extrabold text-amber-400">{lowCount}</p>
          <p className="text-gray-500 text-xs mt-1">Low Stock</p>
        </div>
        <div className={`bg-gray-900 border rounded-2xl p-4 text-center cursor-pointer transition-all ${filter === 'out' ? 'border-red-500/50' : 'border-gray-800'}`}
          onClick={() => setFilter(f => f === 'out' ? 'all' : 'out')}>
          <p className="text-2xl font-extrabold text-red-400">{outCount}</p>
          <p className="text-gray-500 text-xs mt-1">Out of Stock</p>
        </div>
      </div>

      {/* Search */}
      <input value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search by name or SKU..."
        className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 w-72" />

      {/* Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-5 py-3 text-left">Product</th>
                  <th className="px-5 py-3 text-left">SKU</th>
                  <th className="px-5 py-3 text-left">Category</th>
                  <th className="px-5 py-3 text-left">Price</th>
                  <th className="px-5 py-3 text-left">Stock</th>
                  <th className="px-5 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {filtered.map(p => {
                  const isOut = p.stock === 0;
                  const isLow = !isOut && p.stock <= p.lowStockThreshold;
                  return (
                    <tr key={`${p.productId}-${p.variantId}`} className="hover:bg-gray-800/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img src={p.productImage} className="w-9 h-9 rounded-lg object-cover flex-shrink-0" alt="" />
                          <div>
                            <p className="text-white font-medium text-sm truncate max-w-[140px]">{p.productName}</p>
                            <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">{p.label}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-gray-500 text-xs font-mono">{p.sku || '—'}</td>
                      <td className="px-5 py-3.5 text-gray-400 text-xs">{p.category}</td>
                      <td className="px-5 py-3.5 text-emerald-400 font-bold">{currency}{p.price}</td>
                      <td className="px-5 py-3.5">
                        <span className={`text-sm font-extrabold ${isOut ? 'text-red-400' : isLow ? 'text-amber-400' : 'text-white'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        {isOut
                          ? <span className="text-xs font-bold bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">Out of Stock</span>
                          : isLow
                          ? <span className="text-xs font-bold bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">⚠ Low Stock</span>
                          : <span className="text-xs font-bold bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">In Stock</span>
                        }
                      </td>
                      <td className="px-5 py-3.5">
                        <button onClick={() => { setAdjustModal(p); setAdjustment(''); setReason(''); }}
                          className="text-xs font-bold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-1 rounded-lg transition-colors">
                          Adjust
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="text-center py-12 text-gray-600">No products found</div>}
          </div>
        )}
      </div>
      </>)}

      {/* Adjust Modal */}
      {adjustModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-bold">Adjust Stock</h2>
              <button onClick={() => setAdjustModal(null)} className="text-gray-500 hover:text-gray-300 text-xl">×</button>
            </div>
            <div className="flex items-center gap-3 mb-4 bg-gray-800 rounded-xl p-3">
              <img src={adjustModal.productImage} className="w-10 h-10 rounded-lg object-cover" alt="" />
              <div>
                <p className="text-white text-sm font-semibold">{adjustModal.productName}</p>
                <p className="text-emerald-400 text-xs font-bold">{adjustModal.label}</p>
                <p className="text-gray-500 text-xs">Current stock: <span className="text-white font-bold">{adjustModal.stock}</span></p>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                  Adjustment (use + or − number)
                </label>
                <input type="number" value={adjustment} onChange={e => setAdjustment(e.target.value)}
                  placeholder="e.g. +50 or -10"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
                {adjustment && !isNaN(Number(adjustment)) && (
                  <p className="text-xs text-gray-500 mt-1">
                    New stock: <span className={`font-bold ${Math.max(0, adjustModal.stock + Number(adjustment)) === 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {Math.max(0, adjustModal.stock + Number(adjustment))}
                    </span>
                  </p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Reason (optional)</label>
                <input value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Supplier restock"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500" />
              </div>
              <button onClick={submitAdjustment} disabled={saving}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Update Stock'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;