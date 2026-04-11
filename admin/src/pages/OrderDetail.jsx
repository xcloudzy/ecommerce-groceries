import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { backendUrl, currency } from '../App';

const STATUSES = ['Order Placed','Packing','Shipped','Out for Delivery','Delivered','Cancelled'];
const STATUS_COLORS = {
  'Order Placed':'bg-blue-500/20 text-blue-400','Packing':'bg-amber-500/20 text-amber-400',
  'Shipped':'bg-purple-500/20 text-purple-400','Out for Delivery':'bg-orange-500/20 text-orange-400',
  'Delivered':'bg-emerald-500/20 text-emerald-400','Cancelled':'bg-red-500/20 text-red-400',
};

const STEPS = ['Order Placed','Packing','Shipped','Out for Delivery','Delivered'];

const OrderDetail = ({ token }) => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => { load(); }, [orderId]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await axios.post(backendUrl + '/api/order/admin-detail', { orderId }, { headers: { token } });
      if (res.data.success) setOrder(res.data.order);
      else { toast.error(res.data.message); navigate('/orders'); }
    } catch { toast.error('Failed to load order'); navigate('/orders'); }
    setLoading(false);
  };

  const updateStatus = async (status) => {
    setUpdatingStatus(true);
    try {
      const res = await axios.post(backendUrl + '/api/order/status', { orderId, status }, { headers: { token } });
      if (res.data.success) { setOrder(o => ({ ...o, status })); toast.success('Status updated'); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed'); }
    setUpdatingStatus(false);
  };

  const addNote = async () => {
    if (!noteText.trim()) return;
    setSavingNote(true);
    try {
      const res = await axios.post(backendUrl + '/api/order/note', { orderId, note: noteText }, { headers: { token } });
      if (res.data.success) {
        setOrder(o => ({ ...o, internalNotes: res.data.notes }));
        setNoteText('');
        toast.success('Note added');
      } else toast.error(res.data.message);
    } catch { toast.error('Failed to add note'); }
    setSavingNote(false);
  };

  if (loading) return <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!order) return null;

  const currentStep = STEPS.indexOf(order.status);
  const isCancelled = order.status === 'Cancelled';

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/orders')} className="text-gray-400 hover:text-white text-sm font-bold">← Orders</button>
        <h1 className="text-xl font-extrabold text-white">Order #{order._id.slice(-8).toUpperCase()}</h1>
        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-700 text-gray-400'}`}>{order.status}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-5">

          {/* Order Timeline */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="text-white font-bold mb-4">Order Timeline</h2>
            {isCancelled ? (
              <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                <span className="text-2xl">❌</span>
                <div>
                  <p className="text-red-400 font-bold">Order Cancelled</p>
                  {order.cancelledAt && <p className="text-gray-500 text-xs mt-0.5">{new Date(order.cancelledAt).toLocaleString('en-IN')}</p>}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {STEPS.map((step, i) => {
                  const done = i < currentStep;
                  const active = i === currentStep;
                  return (
                    <div key={step} className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 border-2 ${done ? 'bg-emerald-500 border-emerald-500 text-white' : active ? 'border-emerald-500 bg-gray-900 text-emerald-400' : 'border-gray-700 bg-gray-900 text-gray-600'}`}>
                        {done ? '✓' : i + 1}
                      </div>
                      <p className={`text-sm font-semibold ${active ? 'text-emerald-400' : done ? 'text-gray-300' : 'text-gray-600'}`}>{step}</p>
                      {active && <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold ml-auto">Current</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Items */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="text-white font-bold mb-4">Items ({order.items?.length})</h2>
            <div className="space-y-3">
              {order.items?.map((item, i) => (
                <div key={i} className="flex items-center gap-3 pb-3 border-b border-gray-800 last:border-0 last:pb-0">
                  <img src={item.image?.[0]} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" alt="" />
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold truncate">{item.name}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{item.size} × {item.quantity}</p>
                  </div>
                  <p className="text-emerald-400 font-bold">{currency}{(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Internal Notes */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="text-white font-bold mb-4">Internal Notes</h2>
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
              {(order.internalNotes || []).length === 0 && <p className="text-gray-600 text-sm">No notes yet</p>}
              {(order.internalNotes || []).map((n, i) => (
                <div key={i} className="bg-gray-800 rounded-xl px-4 py-3">
                  <p className="text-gray-300 text-sm">{n.text}</p>
                  <p className="text-gray-600 text-xs mt-1">{n.author} · {new Date(n.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={noteText} onChange={e => setNoteText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addNote()}
                placeholder="Add internal note…"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-emerald-500" />
              <button onClick={addNote} disabled={savingNote || !noteText.trim()}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition disabled:opacity-50">
                {savingNote ? '…' : 'Add'}
              </button>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Update Status */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="text-white font-bold mb-3">Update Status</h2>
            <select value={order.status} onChange={e => updateStatus(e.target.value)} disabled={updatingStatus}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50">
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Pricing */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="text-white font-bold mb-3">Pricing</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-400"><span>Subtotal</span><span>{currency}{(order.amount - 10 + (order.discount || 0)).toFixed(2)}</span></div>
              <div className="flex justify-between text-gray-400"><span>Delivery</span><span>{currency}10.00</span></div>
              {order.discount > 0 && <div className="flex justify-between text-emerald-400"><span>Coupon ({order.couponCode})</span><span>−{currency}{order.discount}</span></div>}
              <div className="border-t border-gray-700 pt-2 flex justify-between text-white font-bold"><span>Total</span><span>{currency}{order.amount.toFixed(2)}</span></div>
              <div className="flex justify-between text-xs text-gray-500 pt-1">
                <span>Payment</span>
                <span className={order.payment ? 'text-emerald-400' : 'text-amber-400'}>{order.paymentMethod} · {order.payment ? 'Paid' : 'Pending'}</span>
              </div>
            </div>
          </div>

          {/* Customer & Address */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="text-white font-bold mb-3">Delivery Address</h2>
            <div className="text-sm text-gray-400 space-y-0.5">
              <p className="text-white font-semibold">{order.address?.firstName} {order.address?.lastName}</p>
              <p>{order.address?.street}</p>
              <p>{order.address?.city}, {order.address?.state} {order.address?.zipcode}</p>
              <p>{order.address?.country}</p>
              {order.address?.phone && <p className="text-emerald-400 font-medium pt-1">📞 {order.address.phone}</p>}
            </div>
          </div>

          {/* Meta */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="text-white font-bold mb-3">Order Info</h2>
            <div className="text-xs text-gray-500 space-y-1.5">
              <div className="flex justify-between"><span>Placed</span><span className="text-gray-300">{new Date(order.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span></div>
              {order.deliveredAt && <div className="flex justify-between"><span>Delivered</span><span className="text-emerald-400">{new Date(order.deliveredAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span></div>}
              {order.cancelledAt && <div className="flex justify-between"><span>Cancelled</span><span className="text-red-400">{new Date(order.cancelledAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span></div>}
              <div className="flex justify-between"><span>Order ID</span><span className="text-gray-300 font-mono">{order._id}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
