import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';

const statusColor = {
  'Order Placed':     'bg-blue-100 text-blue-600',
  'Packing':          'bg-yellow-100 text-yellow-700',
  'Shipped':          'bg-purple-100 text-purple-600',
  'Out for Delivery': 'bg-orange-100 text-orange-600',
  'Delivered':        'bg-emerald-100 text-emerald-700',
  'Cancelled':        'bg-red-100 text-red-500',
};

const statusIcon = {
  'Order Placed':     '📋',
  'Packing':          '📦',
  'Shipped':          '🚚',
  'Out for Delivery': '🛵',
  'Delivered':        '✅',
  'Cancelled':        '❌',
};

const Orders = () => {
  const { backendUrl, token, currency, navigate } = useContext(ShopContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  const FILTERS = ['All', 'Order Placed', 'Packing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

  const loadOrders = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await axios.post(backendUrl + '/api/order/userorders', {}, { headers: { token } });
      if (res.data.success) {
        // Keep full orders (not flattened) for the new UI
        setOrders(res.data.orders.reverse());
      }
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { loadOrders(); }, [token]);

  const filtered = filter === 'All' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="pt-8 pb-20 border-t border-gray-100 min-h-[80vh]">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800 tracking-tight">📦 My Orders</h1>
          <span className="text-sm text-gray-400 font-medium">{orders.length} order{orders.length !== 1 ? 's' : ''} total</span>
        </div>

        {/* Filter tabs */}
        {orders.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-none">
            {FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                  filter === f
                    ? 'bg-gray-800 text-white shadow-sm'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {f === 'All' ? `All (${orders.length})` : f}
              </button>
            ))}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="w-10 h-10 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Empty state */}
        {!loading && orders.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-6xl mb-4">🛒</div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">No orders yet!</h3>
            <p className="text-sm text-gray-400 mb-6">Start shopping and your orders will show up here.</p>
            <button
              onClick={() => navigate('/collection')}
              className="bg-emerald-600 text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-emerald-700 transition shadow-md"
            >
              Shop Now
            </button>
          </div>
        )}

        {/* No results for filter */}
        {!loading && orders.length > 0 && filtered.length === 0 && (
          <div className="flex flex-col items-center py-12 text-center">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-gray-500 font-semibold">No orders with status "{filter}"</p>
          </div>
        )}

        {/* Orders list */}
        {!loading && filtered.map((order) => (
          <div
            key={order._id}
            onClick={() => navigate(`/orders/${order._id}`)}
            className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all duration-200 cursor-pointer mb-4 overflow-hidden group"
          >
            {/* Order Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
              <div>
                <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">Order ID</p>
                <p className="font-mono text-xs text-gray-700 font-bold mt-0.5 truncate max-w-[180px] sm:max-w-xs">{order._id}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-[11px] font-extrabold px-3 py-1 rounded-full flex items-center gap-1 ${statusColor[order.status] || 'bg-gray-100 text-gray-500'}`}>
                  <span>{statusIcon[order.status]}</span>
                  {order.status}
                </span>
                <svg className="w-4 h-4 text-gray-300 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>

            {/* Items preview (up to 3) */}
            <div className="px-5 py-4 flex items-center gap-3">
              <div className="flex -space-x-3">
                {order.items.slice(0, 3).map((item, i) => (
                  <img
                    key={i}
                    src={item.image?.[0]}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover border-2 border-white shadow-sm flex-shrink-0"
                  />
                ))}
                {order.items.length > 3 && (
                  <div className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-500">
                    +{order.items.length - 3}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">
                  {order.items[0]?.name}{order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(order.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                  &nbsp;·&nbsp;
                  {order.paymentMethod}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-extrabold text-gray-800">{currency}{order.amount.toFixed(2)}</p>
                <p className="text-[11px] text-gray-400">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;
