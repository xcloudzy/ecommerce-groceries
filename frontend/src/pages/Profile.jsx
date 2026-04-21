import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import AddressModal from '../components/AddressModal';

const PREVIEW_LIMIT = 5;

const statusColor = {
  'Order Placed':     'bg-blue-100 text-blue-600',
  'Packing':          'bg-yellow-100 text-yellow-700',
  'Shipped':          'bg-purple-100 text-purple-600',
  'Out for Delivery': 'bg-orange-100 text-orange-600',
  'Delivered':        'bg-emerald-100 text-emerald-700',
  'Cancelled':        'bg-red-100 text-red-500',
};

const statusIcon = {
  'Order Placed': '📋', 'Packing': '📦', 'Shipped': '🚚',
  'Out for Delivery': '🛵', 'Delivered': '✅', 'Cancelled': '❌',
};

const Profile = () => {
  const { token, setToken, setCartItems, backendUrl, navigate, currency, tokenReady } = useContext(ShopContext);
  const [userData, setUserData]               = useState(null);
  const [orders, setOrders]                   = useState([]);
  const [ordersLoading, setOrdersLoading]     = useState(true);
  const [addresses, setAddresses]             = useState([]);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [editingAddress, setEditingAddress]   = useState(null);

  useEffect(() => {
    if (!tokenReady) return; // wait for startup token check before redirecting
    if (!token) { navigate('/login'); return; }
    getUserProfile();
    loadOrders();
  }, [token, tokenReady]);

  const getUserProfile = async () => {
    try {
      const res = await axios.post(backendUrl + '/api/user/profile', {}, { headers: { token } });
      if (res.data.success) {
        setUserData(res.data.user);
        setAddresses(res.data.user.addresses || []);
      } else {
        toast.error('Session expired. Please log in again.');
        localStorage.removeItem('token'); setToken(''); setCartItems({}); navigate('/login');
      }
    } catch {
      toast.error('Session expired. Please log in again.');
      localStorage.removeItem('token'); setToken(''); setCartItems({}); navigate('/login');
    }
  };

  const loadOrders = async () => {
    setOrdersLoading(true);
    try {
      const res = await axios.post(backendUrl + '/api/order/userorders', {}, { headers: { token } });
      if (res.data.success) setOrders(res.data.orders.reverse());
    } catch { /* silent */ }
    finally { setOrdersLoading(false); }
  };

  const logout = () => {
    localStorage.removeItem('token'); setToken(''); setCartItems({}); navigate('/login');
  };

  const deleteAddress = async (addressId) => {
    try {
      const res = await axios.post(backendUrl + '/api/user/address/delete', { addressId }, { headers: { token } });
      if (res.data.success) { setAddresses(res.data.addresses); toast.success('Address removed'); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed to delete address'); }
  };

  const setDefaultAddress = async (addressId) => {
    try {
      const res = await axios.post(backendUrl + '/api/user/address/set-default', { addressId }, { headers: { token } });
      if (res.data.success) { setAddresses(res.data.addresses); toast.success('Default address updated'); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed to update default'); }
  };

  if (!userData) return (
    <div className="min-h-[80vh] flex justify-center items-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">Loading your profile…</p>
      </div>
    </div>
  );

  const initials = userData.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const previewOrders = orders.slice(0, PREVIEW_LIMIT);
  const hasMore = orders.length > PREVIEW_LIMIT;

  return (
    <>
      <div className="pt-10 pb-20 min-h-[80vh] flex flex-col items-center">
        <div className="w-full max-w-xl">

          {/* ── Profile Header ─────────────────────────────── */}
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-8 text-white shadow-xl mb-6 relative overflow-hidden">
            <div className="absolute -top-6 -right-6 w-32 h-32 bg-white/10 rounded-full" />
            <div className="absolute -bottom-8 -left-4 w-24 h-24 bg-white/10 rounded-full" />
            <div className="relative flex items-center gap-5">
              <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-3xl font-extrabold shadow-lg border-2 border-white/30">
                {initials}
              </div>
              <div>
                <h1 className="text-2xl font-bold">{userData.name}</h1>
                <p className="text-emerald-100 text-sm mt-0.5">{userData.email}</p>
                <span className="inline-block mt-2 text-[11px] font-semibold bg-white/20 px-3 py-0.5 rounded-full">
                  Member since {new Date().getFullYear()}
                </span>
              </div>
            </div>
          </div>

          {/* ── Info Tiles ─────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Email</p>
              <p className="text-gray-800 font-semibold text-sm truncate">{userData.email}</p>
            </div>
            <div
              onClick={() => navigate('/orders')}
              className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 cursor-pointer hover:border-emerald-300 hover:bg-emerald-50 transition-all group"
            >
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-1">Total Orders</p>
              <div className="flex items-center justify-between">
                <p className="text-gray-800 font-bold text-xl">{orders.length}</p>
                <svg className="w-4 h-4 text-gray-300 group-hover:text-emerald-500 transition-colors" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>

          {/* ── Saved Addresses ─────────────────────────────── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-5 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
              <h2 className="font-bold text-gray-800 text-base">📍 Saved Addresses</h2>
              <button
                onClick={() => { setEditingAddress(null); setShowAddressModal(true); }}
                className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Add New
              </button>
            </div>

            {addresses.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-8 text-center px-6">
                <div className="text-4xl">📍</div>
                <p className="font-semibold text-gray-700 text-sm">No saved addresses yet</p>
                <p className="text-xs text-gray-400">Add an address to speed up checkout</p>
                <button
                  onClick={() => { setEditingAddress(null); setShowAddressModal(true); }}
                  className="mt-1 bg-emerald-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-emerald-700 transition"
                >
                  + Add Address
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {addresses.map((addr) => (
                  <div key={addr._id} className={`px-5 py-4 transition-colors ${addr.isDefault ? 'bg-emerald-50/50' : 'hover:bg-gray-50'}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center text-xl mt-0.5 ${addr.isDefault ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                        {addr.label === 'Home' ? '🏠' : addr.label === 'Work' ? '💼' : '📍'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-gray-800 text-sm">{addr.label}</span>
                          {addr.isDefault && (
                            <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full">✓ Default</span>
                          )}
                          <span className="text-xs text-gray-500 font-medium">{addr.firstName} {addr.lastName}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                          {[addr.street, addr.city, addr.state, addr.zipcode].filter(Boolean).join(', ')}
                        </p>
                        {addr.phone && <p className="text-xs text-emerald-600 font-medium mt-0.5">📞 {addr.phone}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-3 pl-[52px]">
                      <button onClick={() => { setEditingAddress(addr); setShowAddressModal(true); }}
                        className="text-xs font-bold text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-lg transition-colors">
                        ✏️ Edit
                      </button>
                      {!addr.isDefault && (
                        <button onClick={() => setDefaultAddress(addr._id)}
                          className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1 rounded-lg transition-colors">
                          ⭐ Set Default
                        </button>
                      )}
                      <button onClick={() => deleteAddress(addr._id)}
                        className="text-xs font-bold text-red-400 hover:text-red-600 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-lg transition-colors">
                        🗑 Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Recent Orders ───────────────────────────────── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-5 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
              <h2 className="font-bold text-gray-800 text-base">Recent Orders</h2>
              {orders.length > 0 && <span className="text-xs text-gray-400">{orders.length} total</span>}
            </div>

            {/* Scrollable list — hidden scrollbar */}
            <div className="max-h-[340px] overflow-y-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>

              {/* Loading */}
              {ordersLoading && (
                <div className="flex justify-center items-center py-10">
                  <div className="w-7 h-7 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                </div>
              )}

              {/* Empty state */}
              {!ordersLoading && orders.length === 0 && (
                <div className="flex flex-col items-center gap-3 py-10 text-center px-6">
                  <div className="text-4xl">🛒</div>
                  <p className="font-semibold text-gray-700">No orders yet!</p>
                  <p className="text-sm text-gray-400">Start shopping and your orders will appear here.</p>
                  <button onClick={() => navigate('/collection')}
                    className="mt-2 bg-emerald-600 text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-emerald-700 transition">
                    Shop Now
                  </button>
                </div>
              )}

              {/* Order rows — clickable */}
              {!ordersLoading && previewOrders.map((order, i) => (
                <div
                  key={order._id}
                  onClick={() => navigate(`/orders/${order._id}`)}
                  className={`flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-emerald-50/50 transition-colors group
                    ${i < previewOrders.length - 1 ? 'border-b border-gray-50' : ''}`}
                >
                  {/* Stacked thumbnails */}
                  <div className="flex -space-x-2 flex-shrink-0">
                    {order.items.slice(0, 2).map((item, j) => (
                      <img key={j} src={item.image?.[0]} alt={item.name}
                        className="w-12 h-12 object-cover rounded-xl border-2 border-white shadow-sm" />
                    ))}
                    {order.items.length > 2 && (
                      <div className="w-12 h-12 rounded-xl bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-500">
                        +{order.items.length - 2}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">
                      {order.items[0]?.name}{order.items.length > 1 ? ` +${order.items.length - 1}` : ''}
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{new Date(order.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>
                    <p className="font-bold text-gray-700 text-sm mt-0.5">{currency}{order.amount.toFixed(2)}</p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${statusColor[order.status] || 'bg-gray-100 text-gray-500'}`}>
                      {statusIcon[order.status]} {order.status}
                    </span>
                    <svg className="w-4 h-4 text-gray-300 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all"
                      fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              ))}
            </div>{/* end scrollable */}

            {/* Show all link */}
            {!ordersLoading && hasMore && (
              <div className="px-5 py-4 border-t border-gray-50">
                <button onClick={() => navigate('/orders')}
                  className="w-full text-center text-sm font-semibold text-emerald-600 hover:text-emerald-700 py-1 flex items-center justify-center gap-1.5 hover:gap-2.5 transition-all">
                  Show all {orders.length} orders
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* ── Logout ─────────────────────────────────────── */}
          <button onClick={logout}
            className="w-full flex items-center justify-center gap-2 bg-white text-red-500 py-3.5 rounded-xl border-2 border-red-200 hover:bg-red-50 hover:border-red-400 transition font-semibold">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>

        </div>
      </div>

      {/* ── Address Modal ─────────────────────────────── */}
      {showAddressModal && (
        <AddressModal
          existingAddress={editingAddress}
          onClose={() => { setShowAddressModal(false); setEditingAddress(null); }}
          onSave={setAddresses}
        />
      )}
    </>
  );
};

export default Profile;
