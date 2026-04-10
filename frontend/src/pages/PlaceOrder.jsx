import React, { useContext, useEffect, useState } from "react";
import CartTotal from "../components/CartTotal";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { toast } from "react-toastify";

const inputClass = "w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-400 transition-colors placeholder-gray-400 bg-gray-50 focus:bg-white";

const PlaceOrder = () => {
  const [method, setMethod] = useState("cod");
  const { navigate, backendUrl, token, cartItems, setCartItems, getCartAmount, delivery_fee, products } = useContext(ShopContext);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "",
    street: "", city: "", state: "", zipcode: "", country: "", phone: "",
  });

  const onChange = (e) => setFormData(d => ({ ...d, [e.target.name]: e.target.value }));

  useEffect(() => {
    const fetchProfile = async () => {
      if (!token) return;
      try {
        const res = await axios.post(backendUrl + "/api/user/profile", {}, { headers: { token } });
        if (res.data.success && res.data.user) {
          const u = res.data.user;
          setFormData({
            firstName: u.address?.firstName || "",
            lastName: u.address?.lastName || "",
            email: u.email || "",
            street: u.address?.street || "",
            city: u.address?.city || "",
            state: u.address?.state || "",
            zipcode: u.address?.zipcode || "",
            country: u.address?.country || "",
            phone: u.address?.phone || "",
          });
        }
      } catch (e) {}
    };
    fetchProfile();
  }, [token, backendUrl]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const orderItems = [];
      for (const id in cartItems) {
        for (const size in cartItems[id]) {
          if (cartItems[id][size] > 0) {
            const info = structuredClone(products.find(p => p._id === id));
            if (info) { info.size = size; info.quantity = cartItems[id][size]; orderItems.push(info); }
          }
        }
      }
      const orderData = { address: formData, items: orderItems, amount: getCartAmount() + delivery_fee };

      if (method === "cod") {
        const res = await axios.post(backendUrl + "/api/order/place", orderData, { headers: { token } });
        if (res.data.success) {
          toast.success("Order placed successfully! 🎉");
          setCartItems({});
          setTimeout(() => navigate("/orders"), 1600); // wait for toast to show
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
    {
      id: "cod",
      icon: "💵",
      title: "Cash on Delivery",
      subtitle: "Pay when your order arrives",
    },
    {
      id: "stripe",
      icon: "💳",
      title: "Simulated Card",
      subtitle: "Test payment (no real charge)",
    },
  ];

  return (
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">First Name</label>
                  <input name="firstName" value={formData.firstName} onChange={onChange} placeholder="John" required className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Last Name</label>
                  <input name="lastName" value={formData.lastName} onChange={onChange} placeholder="Doe" required className={inputClass} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Email</label>
                <input name="email" value={formData.email} onChange={onChange} type="email" placeholder="you@example.com" required className={inputClass} />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Street Address</label>
                <input name="street" value={formData.street} onChange={onChange} placeholder="123, MG Road" required className={inputClass} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">City</label>
                  <input name="city" value={formData.city} onChange={onChange} placeholder="Mumbai" required className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">State</label>
                  <input name="state" value={formData.state} onChange={onChange} placeholder="Maharashtra" required className={inputClass} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Pincode</label>
                  <input name="zipcode" value={formData.zipcode} onChange={onChange} type="number" placeholder="400001" required className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Country</label>
                  <input name="country" value={formData.country} onChange={onChange} placeholder="India" required className={inputClass} />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1.5 uppercase tracking-wider">Phone Number</label>
                <input name="phone" value={formData.phone} onChange={onChange} type="tel" placeholder="+91 98765 43210" required className={inputClass} />
              </div>
            </div>
          </div>

          {/* ── Payment Method ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
            <h2 className="font-bold text-gray-800 text-lg mb-5 flex items-center gap-2">
              <span className="w-7 h-7 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-sm font-extrabold">2</span>
              Payment Method
            </h2>
            <div className="flex flex-col sm:flex-row gap-3">
              {paymentMethods.map(pm => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setMethod(pm.id)}
                  className={`flex-1 flex items-center gap-4 p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                    method === pm.id
                      ? "border-emerald-500 bg-emerald-50 shadow-sm"
                      : "border-gray-200 hover:border-gray-300"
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
            <CartTotal />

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
  );
};

export default PlaceOrder;
