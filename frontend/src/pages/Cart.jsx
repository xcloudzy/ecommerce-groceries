import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import CartTotal from "../components/CartTotal";

const Cart = () => {
  const { products, currency, cartItems, updateQuantity, navigate } = useContext(ShopContext);
  const [cartData, setCartData] = useState([]);

  useEffect(() => {
    if (products.length > 0) {
      const tempData = [];
      for (const items in cartItems) {
        for (const item in cartItems[items]) {
          if (cartItems[items][item] > 0) {
            tempData.push({ _id: items, size: item, quantity: cartItems[items][item] });
          }
        }
      }
      setCartData(tempData);
    }
  }, [cartItems, products]);

  const isEmpty = cartData.length === 0;

  return (
    <div className="pt-8 pb-20 border-t border-gray-100 min-h-[80vh]">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-800 mb-8 tracking-tight">
        🛒 Your Cart
        {!isEmpty && (
          <span className="ml-3 text-base font-bold text-gray-400">({cartData.length} item{cartData.length !== 1 ? "s" : ""})</span>
        )}
      </h1>

      {isEmpty ? (
        /* ── Empty State ── */
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="text-7xl mb-5">🛒</div>
          <h3 className="text-xl font-bold text-gray-700 mb-2">Your cart is empty</h3>
          <p className="text-gray-400 text-sm mb-6">Looks like you haven't added any items yet.</p>
          <button
            onClick={() => navigate("/collection")}
            className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-emerald-700 transition shadow-md"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          {/* ── Cart Items ── */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {cartData.map((item, index) => {
                const productData = products.find((p) => p._id === item._id);
                if (!productData) return null;
                return (
                  <div
                    key={index}
                    className={`flex items-center gap-4 p-5 ${index < cartData.length - 1 ? "border-b border-gray-50" : ""} hover:bg-gray-50/50 transition-colors`}
                  >
                    {/* Image */}
                    <div className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 border border-gray-100">
                      <img
                        src={productData.image[0]}
                        alt={productData.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm sm:text-base truncate">{productData.name}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-emerald-600 font-bold text-base">{currency}{productData.price}</span>
                        <span className="text-[11px] bg-gray-100 text-gray-500 font-semibold px-2.5 py-0.5 rounded-full">{item.size}</span>
                      </div>
                    </div>

                    {/* Quantity stepper */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => item.quantity > 1 && updateQuantity(item._id, item.size, item.quantity - 1)}
                        className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-emerald-100 hover:text-emerald-700 text-gray-600 flex items-center justify-center font-bold text-lg transition-colors disabled:opacity-40"
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-bold text-gray-800 text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.size, item.quantity + 1)}
                        className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-emerald-100 hover:text-emerald-700 text-gray-600 flex items-center justify-center font-bold text-lg transition-colors"
                      >
                        +
                      </button>
                    </div>

                    {/* Line total */}
                    <div className="hidden sm:block text-right flex-shrink-0 w-20">
                      <p className="font-bold text-gray-800">{currency}{(productData.price * item.quantity).toFixed(2)}</p>
                    </div>

                    {/* Remove */}
                    <button
                      onClick={() => updateQuantity(item._id, item.size, 0)}
                      className="flex-shrink-0 w-8 h-8 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 flex items-center justify-center transition-colors"
                      aria-label="Remove item"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Continue Shopping */}
            <button
              onClick={() => navigate("/collection")}
              className="mt-4 flex items-center gap-2 text-sm text-emerald-600 font-semibold hover:text-emerald-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Continue Shopping
            </button>
          </div>

          {/* ── Order Summary ── */}
          <div className="w-full lg:w-[360px] flex-shrink-0">
            <CartTotal />
            <button
              onClick={() => navigate("/place-order")}
              className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-base"
            >
              Proceed to Checkout
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
            <p className="text-center text-xs text-gray-400 mt-3">🔒 Safe & secure checkout</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
