import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl, currency } from '../App';

const STATUS_TABS = [
  { key: 'pending_review',    label: '⏳ Pending Review',     color: 'text-amber-400' },
  { key: 'changes_requested', label: '✏️ Changes Requested',  color: 'text-blue-400' },
  { key: 'approved',          label: '✅ Approved',            color: 'text-emerald-400' },
  { key: 'rejected',          label: '❌ Rejected',            color: 'text-red-400' },
];

const ModerationQueue = ({ token }) => {
  const [tab, setTab] = useState('pending_review');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionModal, setActionModal] = useState(null); // { product, action }
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { load(); }, [tab]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${backendUrl}/api/admin/moderation?status=${tab}`, { headers: { token } });
      if (res.data.success) setProducts(res.data.products);
    } catch {}
    setLoading(false);
  };

  const moderate = async () => {
    if (!actionModal) return;
    setSaving(true);
    try {
      const res = await axios.post(backendUrl + '/api/admin/moderation/action', {
        productId: actionModal.product._id,
        action: actionModal.action,
        note,
      }, { headers: { token } });
      if (res.data.success) {
        toast.success(`Product ${actionModal.action === 'approve' ? 'approved' : actionModal.action === 'reject' ? 'rejected' : 'changes requested'}`);
        setProducts(prev => prev.filter(p => p._id !== actionModal.product._id));
        setActionModal(null);
        setNote('');
      } else toast.error(res.data.message);
    } catch { toast.error('Failed'); }
    setSaving(false);
  };

  const ACTION_LABELS = {
    approve:         { label: 'Approve',          color: 'bg-emerald-600 hover:bg-emerald-500' },
    reject:          { label: 'Reject',           color: 'bg-red-600 hover:bg-red-500' },
    request_changes: { label: 'Request Changes',  color: 'bg-blue-600 hover:bg-blue-500' },
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-white">Product Moderation</h1>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`text-xs font-bold px-4 py-2 rounded-xl transition-all ${tab === t.key ? 'bg-gray-700 text-white' : 'bg-gray-900 text-gray-500 hover:text-white border border-gray-800'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>
      ) : products.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center text-gray-600">
          No products in this queue
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map(product => (
            <div key={product._id} className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <div className="relative h-40 bg-gray-800">
                <img src={product.image?.[0]} className="w-full h-full object-cover" alt={product.name} />
                <div className="absolute top-2 left-2">
                  <span className="text-[10px] font-bold bg-black/60 text-white px-2 py-0.5 rounded-full">{product.category}</span>
                </div>
              </div>
              <div className="p-4">
                <p className="text-white font-bold text-sm truncate">{product.name}</p>
                <p className="text-gray-500 text-xs mt-0.5 line-clamp-2">{product.description}</p>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-emerald-400 font-bold">{currency}{product.price}</p>
                  <p className="text-gray-500 text-xs">Stock: {product.stock}</p>
                </div>
                {product.moderationNote && (
                  <div className="mt-2 bg-gray-800 rounded-lg px-3 py-2 text-xs text-gray-400">
                    📝 {product.moderationNote}
                  </div>
                )}
                {tab === 'pending_review' && (
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => { setActionModal({ product, action: 'approve' }); setNote(''); }}
                      className="flex-1 text-xs font-bold bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 py-2 rounded-lg transition-colors">
                      ✅ Approve
                    </button>
                    <button onClick={() => { setActionModal({ product, action: 'request_changes' }); setNote(''); }}
                      className="flex-1 text-xs font-bold bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 py-2 rounded-lg transition-colors">
                      ✏️ Changes
                    </button>
                    <button onClick={() => { setActionModal({ product, action: 'reject' }); setNote(''); }}
                      className="flex-1 text-xs font-bold bg-red-600/20 text-red-400 hover:bg-red-600/30 py-2 rounded-lg transition-colors">
                      ❌ Reject
                    </button>
                  </div>
                )}
                {tab === 'changes_requested' && (
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => { setActionModal({ product, action: 'approve' }); setNote(''); }}
                      className="flex-1 text-xs font-bold bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 py-2 rounded-lg transition-colors">
                      ✅ Approve Now
                    </button>
                    <button onClick={() => { setActionModal({ product, action: 'reject' }); setNote(''); }}
                      className="flex-1 text-xs font-bold bg-red-600/20 text-red-400 hover:bg-red-600/30 py-2 rounded-lg transition-colors">
                      ❌ Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Action Modal */}
      {actionModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-bold text-lg capitalize">{actionModal.action.replace('_', ' ')}</h2>
              <button onClick={() => setActionModal(null)} className="text-gray-500 hover:text-gray-300 text-xl">×</button>
            </div>
            <p className="text-gray-400 text-sm mb-4">Product: <span className="text-white font-semibold">{actionModal.product.name}</span></p>
            <div className="mb-4">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                {actionModal.action === 'approve' ? 'Note (optional)' : 'Reason *'}
              </label>
              <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
                placeholder={actionModal.action === 'approve' ? 'Optional approval note…' : 'Explain what needs to change…'}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500 resize-none" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setActionModal(null)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold py-3 rounded-xl transition-all">Cancel</button>
              <button onClick={moderate} disabled={saving || (actionModal.action !== 'approve' && !note.trim())}
                className={`flex-1 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${ACTION_LABELS[actionModal.action]?.color}`}>
                {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : ACTION_LABELS[actionModal.action]?.label}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModerationQueue;
