import React, { useContext, useEffect, useState } from "react";
import CartTotal from "../components/CartTotal";
import AddressModal from "../components/AddressModal";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { toast } from "react-toastify";

const inputClass = "w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors placeholder-gray-400 bg-gray-50 focus:bg-white";

const PlaceOrder = () => {
  const [method, setMethod] = useState("cod");
  const { navigate, backendUrl, token, cartItems, setCartItems, getCartAmount, delivery_fee, products } = useContext(ShopContext);
  const [loading, setLoading] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState(null);
  const [editingAddress, setEditingAddress] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Serviceability state
  const [zoneInfo, setZoneInfo] = useState(null);       // { deliveryFee, etaMinutes, city }
  const [zoneError, setZoneError] = useState('');
  const [zoneChecking, setZoneChecking] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "", lastName: "",
    street: "", city: "", state: "", zipcode: "", country: "", phone: "", email: "",
  });

  const onChange = (e) => setFormData(d => ({ ...d, [e.target.name]: e.target.value }));

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) return;
      try {
        const res = await axios.post(backendUrl + "/api/user/profile", {}, { headers: { token } });
        if (res.data.success && res.data.user) {
          const u = res.data.user;
          const addrs = u.addresses || [];
          setSavedAddresses(addrs);
          const def = addrs.find(a => a.isDefault) || addrs[0];
          if (def) {
            setSelectedAddrId(def._id);
            setFormData({ firstName: def.firstName, lastName: def.lastName,
              street: def.street, city: def.city, state: def.state,
              zipcode: def.zipcode, country: def.country, phone: def.phone, email: u.email || "" });
          } else {
            setFormData(f => ({ ...f, email: u.email || "" }));
          }
        }
      } catch (e) {}
    };
    fetchProfile();
  }, [token, backendUrl]);

  const selectSavedAddress = (addr) => {
    setSelectedAddrId(addr._id);
    setFormData(f => ({ ...f, firstName: addr.firstName, lastName: addr.lastName,
      street: addr.street, city: addr.city, state: addr.state,
      zipcode: addr.zipcode, country: addr.country, phone: addr.phone }));
  };

  const onAddressSaved = (updatedAddresses) => {
    setSavedAddresses(updatedAddresses);
    const edited = updatedAddresses.find(a => a._id === editingAddress?._id);
    if (edited) selectSavedAddress(edited);
  };

  // Check serviceability whenever zipcode changes
  const checkZone = async (zipcode) => {
    if (!zipcode || zipcode.length < 4) { setZoneInfo(null); setZoneError(''); return; }
    setZoneChecking(true);
    try {
      const res = await axios.post(backendUrl + '/api/zone/check', { pincode: zipcode });
      if (res.data.success) {
        setZoneInfo(res.data.zone);
        setZoneError('');
      } else {
        setZoneInfo(null);
        setZoneError(res.data.message || 'We do not deliver to this pincode yet.');
      }
    } catch { setZoneInfo(null); setZoneError('Could not check serviceability.'); }
    setZoneChecking(false);
  };

  // Re-check when formData.zipcode changes
  useEffect(() => {
    const t = setTimeout(() => checkZone(formData.zipcode), 500);
    return () => clearTimeout(t);
  }, [formData.zipcode]);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const res = await axios.post(backendUrl + '/api/coupon/validate',
        { code: couponCode, orderAmount: getCartAmount() },
        { headers: { token } }
      );
      if (res.data.success) {
        setAppliedCoupon({ code: couponCode.toUpperCase(), discount: res.data.discount, description: res.data.coupon.description });
        toast.success(`Coupon applied! You save ₹${res.data.discount} 🎉`);
      } else {
        toast.error(res.data.message);
      }
    } catch { toast.error('Failed to validate coupon'); }
    setCouponLoading(false);
  };

  const removeCoupon = () => { setAppliedCoupon(null); setCouponCode(''); };

  const finalAmount = getCartAmount() + delivery_fee - (appliedCoupon?.discount || 0);

  const onSubmit = async (e) => {
    e.preventDefault();
    // Block if pincode is not serviceable
    if (formData.zipcode && zoneError) {
      toast.error(zoneError);
      return;
    }
    setLoading(true);
    try {
      const orderItems = [];
      for (const productId in cartItems) {
        const product = products.find(p => p._id === productId);
        if (!product) continue;
        for (const variantId in cartItems[productId]) {
          const qty = cartItems[productId][variantId];
          if (qty <= 0) continue;
          const variant = product.variants?.find(v => v._id?.toString() === variantId || v._id === variantId);
          const price = variant?.price ?? product.price ?? 0;
          orderItems.push({
            productId,
            variantId,
            variantLabel: variant?.label ?? variantId,
            variantSku: variant?.sku ?? '',
            name: product.name,
            image: product.image,
            price,
            quantity: qty,
            // Legacy fields for display in order history
            _id: productId,
            size: variant?.label ?? variantId,
          });
        }
      }
      const orderData = {
        address: formData,
        items: orderItems,
        amount: Math.max(0, finalAmount),
        couponCode: appliedCoupon?.code || null,
        discount: appliedCoupon?.discount || 0,
      };

      if (method === "cod") {
        const res = await axios.post(backendUrl + "/api/order/place", orderData, { headers: { token } });
        if (res.data.success) {
          toast.success("Order placed successfully! 🎉");
          setCartItems({});
          setTimeout(() => navigate("/orders"), 1600);
        } else toast.error(res.data.message);
      } else {
        const res = await axios.post(backendUrl + "/api/order/stripe", orderData, { headers: { token } });
        if (res.data.success) {
          toast.success("Redirecting to payment… 💳");
          setTimeout(() => window.location.replace(res.data.session_url), 1200);
        } else toast.error(res.data.message);
      }
    } catch (err) {
      toast.error(err.message);
    }
    setLoading(false);
  };

  const paymentMethods = [
    { id: "cod",    icon: "💵", title: "Cash on Delivery", subtitle: "Pay when your order arrives" },
    { id: "stripe", icon: "💳", title: "Simulated Card",   subtitle: "Test payment (no real charge)" },
  ];

  return (
    <>
      <form onSubmit={onSubmit} className="pt-8 pb-20 border-t border-gray-100 min-h-[80vh]">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800 mb-8 tracking-tight">Checkout</h1>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* ── Left: Delivery Info ── */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="font-bold text-gray-800 text-lg mb-6 flex items-center gap-2">
                <span className="w-7 h-7 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-sm font-extrabold">1</span>
                Delivery Information
              </h2>

              <div className="flex flex-col gap-4">
                {savedAddresses.length > 0 ? (
                  /* ── Has saved addresses: show picker ── */
                  <>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Deliver To</label>
                      <button
                        type="button"
                        onClick={() => { setEditingAddress(null); setShowAddressModal(true); }}
                        className="text-xs text-emerald-600 font-semibold hover:text-emerald-700 flex items-center gap-1 hover:underline"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                        Add New Address
                      </button>
                    </div>

                    {/* Address cards */}
                    <div className="flex flex-col gap-3">
                      {savedAddresses.map(addr => (
                        <div
                          key={addr._id}
                          className={`w-full flex items-start gap-4 p-4 rounded-2xl border-2 transition-all ${
                            selectedAddrId === addr._id
                              ? 'border-emerald-500 bg-emerald-50 shadow-sm'
                              : 'border-gray-200 bg-white'
                          }`}
                        >
                          {/* Clickable area to select */}
                          <button
                            type="button"
                            onClick={() => selectSavedAddress(addr)}
                            className="flex items-start gap-4 flex-1 text-left"
                          >
                            {/* Radio dot */}
                            <div className={`mt-0.5 w-5 h-5 flex-shrink-0 rounded-full border-2 flex items-center justify-center ${
                              selectedAddrId === addr._id ? 'border-emerald-500 bg-emerald-500' : 'border-gray-300'
                            }`}>
                              {selectedAddrId === addr._id && <div className="w-2 h-2 bg-white rounded-full" />}
                            </div>
                            {/* Icon */}
                            <span className="text-2xl flex-shrink-0">
                              {addr.label === 'Home' ? '🏠' : addr.label === 'Work' ? '💼' : '📍'}
                            </span>
                            {/* Details */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className={`font-bold text-sm ${selectedAddrId === addr._id ? 'text-emerald-700' : 'text-gray-800'}`}>
                                  {addr.label}
                                </p>
                                {addr.isDefault && (
                                  <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full">Default</span>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5">{addr.firstName} {addr.lastName}</p>
                              <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">
                                {[addr.street, addr.city, addr.state, addr.zipcode].filter(Boolean).join(', ')}
                              </p>
                              {addr.phone && <p className="text-xs text-emerald-600 font-medium mt-1">📞 {addr.phone}</p>}
                            </div>
                          </button>

                          {/* Edit button */}
                          <button
                            type="button"
                            onClick={() => { setEditingAddress(addr); setShowAddressModal(true); }}
                            className="flex-shrink-0 flex items-center gap-1 text-xs font-bold text-blue-500 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors mt-0.5"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  /* ── No saved addresses: show manual form ── */
                  <>
                    <div className="flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 font-medium">
                      <span className="text-lg">💡</span>
                      No saved addresses. Fill in below or
                      <button type="button" onClick={() => { setEditingAddress(null); setShowAddressModal(true); }}
                        className="underline font-bold ml-1">
                        add one to your profile
                      </button>.
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">First Name *</label>
                        <input name="firstName" value={formData.firstName} onChange={onChange} placeholder="John" required className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Last Name</label>
                        <input name="lastName" value={formData.lastName} onChange={onChange} placeholder="Doe" className={inputClass} />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Street Address *</label>
                      <input name="street" value={formData.street} onChange={onChange} placeholder="123, MG Road" required className={inputClass} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">City *</label>
                        <input name="city" value={formData.city} onChange={onChange} placeholder="Mumbai" required className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">State</label>
                        <input name="state" value={formData.state} onChange={onChange} placeholder="Maharashtra" className={inputClass} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Pincode</label>
                        <input name="zipcode" value={formData.zipcode} onChange={onChange} type="number" placeholder="400001" className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Country</label>
                        <input name="country" value={formData.country} onChange={onChange} placeholder="India" className={inputClass} />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Phone Number *</label>
                      <input name="phone" value={formData.phone} onChange={onChange} type="tel" placeholder="+91 98765 43210" required className={inputClass} />
                    </div>

                    {/* Email is optional — only show if no phone */}
                    {!formData.phone && (
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">
                          Email <span className="text-gray-400 font-normal normal-case">(optional if phone provided)</span>
                        </label>
                        <input name="email" value={formData.email} onChange={onChange} type="email" placeholder="you@example.com" className={inputClass} />
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* ── Serviceability Banner ── */}
            {formData.zipcode && (
              <div className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2 ${
                zoneChecking ? 'bg-gray-50 text-gray-500 border border-gray-200' :
                zoneError    ? 'bg-red-50 text-red-600 border border-red-200' :
                zoneInfo     ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : ''
              }`}>
                {zoneChecking && <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin flex-shrink-0" />}
                {!zoneChecking && zoneError && <span>❌</span>}
                {!zoneChecking && zoneInfo && <span>✅</span>}
                {zoneChecking ? 'Checking delivery availability…' :
                 zoneError    ? zoneError :
                 zoneInfo     ? `Delivery available to ${zoneInfo.city || formData.zipcode} · ₹${zoneInfo.deliveryFee} fee · ~${zoneInfo.etaMinutes} min` : ''}
              </div>
            )}

            {/* ── Payment Method ── */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
              <h2 className="font-bold text-gray-800 text-lg mb-5 flex items-center gap-2">
                <span className="w-7 h-7 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-sm font-extrabold">2</span>
                Payment Method
              </h2>              <div className="flex flex-col sm:flex-row gap-3">
                {paymentMethods.map(pm => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setMethod(pm.id)}
                    className={`flex-1 flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                      method === pm.id ? "border-emerald-500 bg-emerald-50 shadow-sm" : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <span className="text-2xl">{pm.icon}</span>
                    <div>
                      <p className={`font-bold text-sm ${method === pm.id ? "text-emerald-700" : "text-gray-700"}`}>{pm.title}</p>
                      <p className="text-xs text-gray-400">{pm.subtitle}</p>
                    </div>
                    <div className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      method === pm.id ? "border-emerald-500 bg-emerald-500" : "border-gray-300"
                    }`}>
                      {method === pm.id && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right: Summary & Place Order ── */}
          <div className="w-full lg:w-[360px] flex-shrink-0">
            <div className="sticky top-24">
              <CartTotal discount={appliedCoupon?.discount || 0} />

              {/* Coupon Code */}
              <div className="mt-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">🏷️ Coupon Code</p>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                    <div>
                      <p className="font-mono font-bold text-emerald-700 text-sm">{appliedCoupon.code}</p>
                      <p className="text-xs text-emerald-600 mt-0.5">You save ₹{appliedCoupon.discount}</p>
                    </div>
                    <button onClick={removeCoupon} className="text-red-400 hover:text-red-600 text-xs font-bold">Remove</button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value.toUpperCase())}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), applyCoupon())}
                      placeholder="Enter coupon code"
                      className="flex-1 border-2 border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-400 bg-gray-50 placeholder-gray-400 font-mono uppercase"
                    />
                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition disabled:opacity-50 flex items-center gap-1"
                    >
                      {couponLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Apply'}
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold py-4 rounded-xl transition shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-base"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Place Order
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  </>
                )}
              </button>

              <div className="mt-4 bg-emerald-50 rounded-xl p-4 flex flex-col gap-2 text-xs text-gray-500">
                <div className="flex items-center gap-2"><span>🔒</span> Secure, encrypted checkout</div>
                <div className="flex items-center gap-2"><span>↩️</span> Easy 7-day returns</div>
                <div className="flex items-center gap-2"><span>⚡</span> Delivery in 10 minutes</div>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Address Modal */}
      {showAddressModal && (
        <AddressModal
          existingAddress={editingAddress}
          onClose={() => { setShowAddressModal(false); setEditingAddress(null); }}
          onSave={onAddressSaved}
        />
      )}
    </>
  );
};

export default PlaceOrder;
