import React, { useContext } from 'react';
import { ShopContext } from '../context/ShopContext';

const CartTotal = ({ discount = 0 }) => {
  const { currency, delivery_fee, getCartAmount } = useContext(ShopContext);
  const subtotal = getCartAmount();
  const total = subtotal === 0 ? 0 : Math.max(0, subtotal + delivery_fee - discount);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
      <h3 className="font-bold text-gray-800 text-lg mb-5">Order Summary</h3>

      <div className="flex flex-col gap-3 text-sm">
        <div className="flex justify-between items-center text-gray-600">
          <span>Subtotal</span>
          <span className="font-semibold text-gray-800">{currency}{subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between items-center text-gray-600">
          <span className="flex items-center gap-1.5">
            Delivery Fee
            <span className="text-[10px] bg-emerald-100 text-emerald-600 font-bold px-1.5 py-0.5 rounded-full">⚡ 10 min</span>
          </span>
          <span className="font-semibold text-gray-800">{subtotal === 0 ? "—" : `${currency}${delivery_fee.toFixed(2)}`}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between items-center text-emerald-600">
            <span className="flex items-center gap-1.5">
              🏷️ Coupon Discount
            </span>
            <span className="font-bold">−{currency}{discount.toFixed(2)}</span>
          </div>
        )}
        <div className="border-t border-dashed border-gray-200 my-1" />
        <div className="flex justify-between items-center">
          <span className="font-bold text-gray-800 text-base">Total</span>
          <span className="font-extrabold text-emerald-600 text-xl">{currency}{total.toFixed(2)}</span>
        </div>
      </div>

      {subtotal > 0 && (
        <p className="text-[11px] text-gray-400 mt-4 text-center">
          🔒 Secure checkout · All prices inclusive of taxes
        </p>
      )}
    </div>
  );
};

export default CartTotal;
