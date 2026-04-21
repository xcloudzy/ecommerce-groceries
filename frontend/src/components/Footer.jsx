import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="w-full bg-gray-50 border-t border-gray-200 mt-16">

      {/* ── Main footer content ── */}
      <div className="w-full px-[5%] sm:px-[7%] md:px-[9%] lg:px-[11%] py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-14">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center text-white font-black text-base">F</div>
              <span className="text-xl font-extrabold text-gray-800">FreshCart</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-500 mb-6">
              Your neighbourhood grocery store, now online. Fresh produce, dairy, bakery, and daily essentials delivered in under 10 minutes.
            </p>
            {/* Trust badges */}
            <div className="flex flex-wrap gap-2 mb-6">
              {[['⚡','10 Min Delivery'],['🥬','100% Fresh'],['↩️','7-Day Returns'],['🔒','Secure Pay']].map(([icon, label]) => (
                <span key={label} className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1.5 rounded-full">
                  {icon} {label}
                </span>
              ))}
            </div>

            {/* Social links */}            <div className="flex gap-3">
              {[
                { label: 'Instagram', icon: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg> },
                { label: 'Twitter', icon: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg> },
                { label: 'Facebook', icon: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg> },
              ].map(s => (
                <button key={s.label} aria-label={s.label}
                  className="w-9 h-9 rounded-xl bg-gray-200 hover:bg-emerald-100 hover:text-emerald-600 text-gray-500 flex items-center justify-center transition-all">
                  {s.icon}
                </button>
              ))}
            </div>
          </div>

          {/* Shop */}
          <div>
            <p className="text-gray-800 font-bold text-sm uppercase tracking-wider mb-5">Shop</p>
            <ul className="space-y-3 text-sm text-gray-500">
              {[['All Groceries', '/collection'], ['Fruits & Vegetables', '/collection'], ['Dairy & Eggs', '/collection'], ['Snacks & Beverages', '/collection'], ['Bakery', '/collection']].map(([label, path]) => (
                <li key={label}>
                  <span onClick={() => navigate(path)} className="hover:text-emerald-600 cursor-pointer transition-colors flex items-center gap-2 group">
                    <span className="w-1 h-1 rounded-full bg-gray-300 group-hover:bg-emerald-500 transition-colors flex-shrink-0" />
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <p className="text-gray-800 font-bold text-sm uppercase tracking-wider mb-5">Account</p>
            <ul className="space-y-3 text-sm text-gray-500">
              {[['My Profile', '/profile'], ['My Orders', '/orders'], ['Cart', '/cart'], ['Login / Sign Up', '/login'], ['Contact Us', '/contact']].map(([label, path]) => (
                <li key={label}>
                  <span onClick={() => navigate(path)} className="hover:text-emerald-600 cursor-pointer transition-colors flex items-center gap-2 group">
                    <span className="w-1 h-1 rounded-full bg-gray-300 group-hover:bg-emerald-500 transition-colors flex-shrink-0" />
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <p className="text-gray-800 font-bold text-sm uppercase tracking-wider mb-5">Contact</p>
            <div className="space-y-2.5 text-sm text-gray-500 mb-7">
              <p className="flex items-center gap-2"><span>📞</span> +91-776-013-7012</p>
              <p className="flex items-center gap-2"><span>✉️</span> support@freshcart.in</p>
              <p className="flex items-center gap-2"><span>📍</span> Mumbai, Maharashtra, India</p>
              <p className="flex items-center gap-2"><span>🕐</span> Mon–Sun, 6 AM – 11 PM</p>
            </div>

            <p className="text-gray-800 font-bold text-xs uppercase tracking-wider mb-3">Get 20% off your first order</p>
            {subscribed ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-emerald-600 text-xs font-semibold">
                ✅ You're subscribed! Check your inbox.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-emerald-400 transition-colors"
                />
                <button type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap">
                  Subscribe
                </button>
              </form>
            )}
          </div>

        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="w-full border-t border-gray-200 bg-gray-100 px-[5%] sm:px-[7%] md:px-[9%] lg:px-[11%] py-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} FreshCart. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-gray-600 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="text-gray-300">·</span>
            <span className="hover:text-gray-600 cursor-pointer transition-colors">Terms of Service</span>
            <span className="text-gray-300">·</span>
            <span className="hover:text-gray-600 cursor-pointer transition-colors">Refund Policy</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-400">Payments:</span>
            {['COD', 'UPI', 'Card'].map(m => (
              <span key={m} className="text-[10px] font-bold bg-white border border-gray-200 px-2.5 py-1 rounded-full text-gray-500">{m}</span>
            ))}
          </div>
        </div>
      </div>

    </footer>
  );
};

export default Footer;
