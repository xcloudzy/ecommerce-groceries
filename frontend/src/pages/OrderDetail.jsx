import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { toast } from "react-toastify";

// Status pipeline for tracking (Cancelled is handled separately)
const STEPS = [
  { key: "Order Placed",      icon: "📋", label: "Order Placed",      desc: "Your order has been received" },
  { key: "Packing",           icon: "📦", label: "Packing",           desc: "We're carefully packing your items" },
  { key: "Shipped",           icon: "🚚", label: "Shipped",           desc: "Your order is on the way" },
  { key: "Out for Delivery",  icon: "🛵", label: "Out for Delivery",  desc: "Arriving at your doorstep soon" },
  { key: "Delivered",         icon: "✅", label: "Delivered",         desc: "Enjoy your fresh groceries!" },
];

const CANCELLABLE = ["Order Placed", "Packing"];

const statusColor = {
  "Order Placed":     "bg-blue-100 text-blue-600 border-blue-200",
  Packing:            "bg-yellow-100 text-yellow-700 border-yellow-200",
  Shipped:            "bg-purple-100 text-purple-600 border-purple-200",
  "Out for Delivery": "bg-orange-100 text-orange-600 border-orange-200",
  Delivered:          "bg-emerald-100 text-emerald-700 border-emerald-200",
  Cancelled:          "bg-red-100 text-red-600 border-red-200",
};

// Fake estimated time based on status
const etaText = (status, date) => {
  const placed = new Date(date);
  const add = (d, h) => { const t = new Date(d); t.setHours(t.getHours() + h); return t; };
  const fmt = (d) => d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  switch (status) {
    case "Order Placed":    return `Estimated delivery by ${fmt(add(placed, 10))}`;
    case "Packing":         return `Estimated delivery by ${fmt(add(placed, 8))}`;
    case "Shipped":         return `Estimated delivery by ${fmt(add(placed, 4))}`;
    case "Out for Delivery":return `Arriving by ${fmt(add(placed, 1))}`;
    case "Delivered":       return `Delivered on ${fmt(add(placed, 6))}`;
    default: return "";
  }
};

const OrderDetail = () => {
  const { orderId } = useParams();
  const { backendUrl, token, navigate, currency, tokenReady } = useContext(ShopContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (!tokenReady) return; // wait for startup token check
    if (!token) { navigate("/login"); return; }
    fetchOrder();
  }, [token, tokenReady, orderId]);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const res = await axios.post(backendUrl + "/api/order/detail", { orderId }, { headers: { token } });
      if (res.data.success) setOrder(res.data.order);
      else { toast.error(res.data.message); navigate("/orders"); }
    } catch { toast.error("Failed to load order"); navigate("/orders"); }
    setLoading(false);
  };

  const cancelOrder = async () => {
    setCancelling(true);
    try {
      const res = await axios.post(backendUrl + "/api/order/cancel", { orderId }, { headers: { token } });
      if (res.data.success) {
        toast.success("Order cancelled successfully");
        setOrder(prev => ({ ...prev, status: "Cancelled" }));
      } else {
        toast.error(res.data.message);
      }
    } catch { toast.error("Failed to cancel order"); }
    setCancelling(false);
    setShowConfirm(false);
  };

  if (loading) return (
    <div className="min-h-[60vh] flex justify-center items-center">
      <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!order) return null;

  const currentStep = STEPS.findIndex(s => s.key === order.status);
  const isCancelled = order.status === "Cancelled";
  const canCancel = CANCELLABLE.includes(order.status);
  const total = order.amount;

  return (
    <div className="pt-8 pb-20 border-t border-gray-100">
      {/* Back button */}
      <button onClick={() => navigate("/orders")} className="flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-600 transition-colors mb-6 font-medium">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to My Orders
      </button>

      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">Order ID</p>
              <p className="font-mono text-sm text-gray-700 font-bold">{order._id}</p>
              <p className="text-xs text-gray-400 mt-1">{new Date(order.date).toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short" })}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={`text-xs font-extrabold px-3 py-1.5 rounded-full border ${statusColor[order.status] || "bg-gray-100 text-gray-500 border-gray-200"}`}>
                {order.status}
              </span>
              <p className="text-xs text-gray-400 font-medium">{order.paymentMethod} · {order.payment ? "Paid" : "Pay on delivery"}</p>
            </div>
          </div>
        </div>

        {/* ── Tracking Timeline ── */}
        {!isCancelled ? (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
            <h2 className="font-bold text-gray-800 mb-6">Track Order</h2>
            <div className="relative">
              {/* Progress bar */}
              <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gray-100" />
              <div
                className="absolute left-5 top-5 w-0.5 bg-emerald-400 transition-all duration-700"
                style={{ height: currentStep > 0 ? `${Math.min((currentStep / (STEPS.length - 1)) * 100, 100)}%` : "0" }}
              />
              <div className="flex flex-col gap-6">
                {STEPS.map((step, i) => {
                  const done   = i < currentStep;
                  const active = i === currentStep;
                  return (
                    <div key={step.key} className="flex items-start gap-5 relative">
                      {/* Circle */}
                      <div className={`w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center text-lg z-10 border-2 transition-all
                        ${done   ? "bg-emerald-500 border-emerald-500 text-white shadow-md" :
                          active ? "bg-white border-emerald-500 shadow-lg scale-110" :
                                   "bg-white border-gray-200 text-gray-300"}`}
                      >
                        {done ? "✓" : step.icon}
                      </div>
                      {/* Text */}
                      <div className="pt-1.5">
                        <p className={`font-bold text-sm ${active ? "text-emerald-700" : done ? "text-gray-700" : "text-gray-400"}`}>
                          {step.label}
                        </p>
                        <p className={`text-xs mt-0.5 ${active ? "text-emerald-500" : done ? "text-gray-400" : "text-gray-300"}`}>
                          {active ? step.desc : done ? "Completed" : step.desc}
                        </p>
                        {active && (
                          <p className="text-xs mt-1 font-medium text-gray-500 bg-emerald-50 px-2 py-0.5 rounded-md inline-block">
                            {etaText(order.status, order.date)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-2xl">❌</div>
            <div>
              <p className="font-bold text-red-700">Order Cancelled</p>
              <p className="text-red-500 text-sm mt-0.5">This order has been cancelled and will not be processed.</p>
            </div>
          </div>
        )}

        {/* ── Order Items ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          <h2 className="font-bold text-gray-800 mb-4">Items Ordered</h2>
          <div className="flex flex-col gap-4">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center gap-4 pb-4 border-b border-gray-50 last:border-0 last:pb-0">
                <img src={item.image?.[0]} alt={item.name} className="w-16 h-16 object-cover rounded-xl border border-gray-100 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">{item.name}</p>
                  <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                    <span className="bg-gray-100 px-2 py-0.5 rounded-full font-medium">{item.size}</span>
                    <span>×{item.quantity}</span>
                  </div>
                </div>
                <p className="font-bold text-gray-800 flex-shrink-0">{currency}{(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Delivery Address ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          <h2 className="font-bold text-gray-800 mb-3">Delivery Address</h2>
          <div className="text-sm text-gray-600 space-y-0.5">
            <p className="font-semibold text-gray-800">{order.address.firstName} {order.address.lastName}</p>
            <p>{order.address.street}</p>
            <p>{order.address.city}, {order.address.state} - {order.address.zipcode}</p>
            <p>{order.address.country}</p>
            <p className="text-emerald-600 font-medium mt-1">📞 {order.address.phone}</p>
          </div>
        </div>

        {/* ── Price Summary ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          <h2 className="font-bold text-gray-800 mb-4">Price Summary</h2>
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal ({order.items.length} items)</span>
              <span>{currency}{(total - 10).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span>{currency}10.00</span>
            </div>
            <div className="border-t border-dashed border-gray-200 my-1" />
            <div className="flex justify-between font-extrabold text-base text-gray-800">
              <span>Total Paid</span>
              <span className="text-emerald-600">{currency}{total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* ── Cancel Button ── */}
        {canCancel && (
          <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-6">
            <h2 className="font-bold text-gray-800 mb-1">Cancel Order</h2>
            <p className="text-sm text-gray-500 mb-4">
              You can cancel this order because it hasn't been shipped yet. Once shipped, cancellation is not possible.
            </p>
            {!showConfirm ? (
              <button
                onClick={() => setShowConfirm(true)}
                className="flex items-center gap-2 border-2 border-red-300 text-red-500 hover:bg-red-50 hover:border-red-400 font-bold text-sm px-6 py-3 rounded-xl transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel This Order
              </button>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-sm font-semibold text-red-700 mb-3">Are you sure you want to cancel this order?</p>
                <div className="flex gap-3">
                  <button
                    onClick={cancelOrder}
                    disabled={cancelling}
                    className="bg-red-500 hover:bg-red-600 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition flex items-center gap-2 disabled:opacity-60"
                  >
                    {cancelling ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : "Yes, Cancel"}
                  </button>
                  <button
                    onClick={() => setShowConfirm(false)}
                    className="border-2 border-gray-200 text-gray-600 font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-gray-50 transition"
                  >
                    Keep Order
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderDetail;
